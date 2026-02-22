
import { useState } from 'react';
import { supabase } from '../../utils/supabaseClient';
import { useAuth } from '../../hooks/useAuth';
import { useIntegration } from '../../hooks/IntegrationContext';
import { addLog } from '../../utils/logsDB';
import Sidebar from '../../components/feature/Sidebar';
import SaleForm, { type SaleFormData } from './components/SaleForm';

export default function VendasPage() {
  const { getCurrentUser } = useAuth();
  const { isGoogleSheetsConnected, loading: isCheckingIntegration } = useIntegration();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const parseCurrency = (val: string): number => {
    if (!val) return 0;
    return parseFloat(val.replace(/\./g, '').replace(',', '.')) || 0;
  };

  const handleSubmit = async (formData: SaleFormData) => {
    setIsSubmitting(true);
    setMessage(null);
    
    try {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        setMessage({ type: 'error', text: 'Você precisa estar logado para registrar vendas' });
        setIsSubmitting(false);
        return;
      }

      console.log('🔍 [VENDAS] Usuário logado:', currentUser.id, currentUser.email);

      const valorEntrada = parseCurrency(formData.valorEntrada);
      const precoPorCurso = parseCurrency(formData.precoPorCurso);
      const qtdCursos = parseInt(formData.quantidadeCursos, 10) || 0;
      const valorTotal = precoPorCurso * qtdCursos;

      const produto = `${qtdCursos} curso${qtdCursos > 1 ? 's' : ''}`;

      console.log('💾 [VENDAS] Salvando venda no banco...');

      // ✅ INSERÇÃO DIRETA - vinculada ao usuário logado
      const { data: saleResult, error: saleError } = await supabase
        .from('sales')
        .insert([
          {
            user_id: currentUser.id,
            consultor: formData.consultor,
            data_primeiro_pagamento: formData.dataPrimeiroPagamento,
            codigo_checkout: formData.codigoCheckout,
            numero_autorizacao: formData.numeroAutorizacao,
            classificacao_lead: formData.classificacaoLead,
            cpf: formData.cpf,
            cliente: formData.nomeCompleto,
            pagamento: formData.formaPagamento,
            valor_entrada: valorEntrada,
            parcelas: parseInt(formData.parcelas, 10),
            quantidade_cursos: qtdCursos,
            preco_por_curso: precoPorCurso,
            codigo_crm: formData.codigoCrm,
            valor: valorTotal,
            produto: produto,
            data: formData.dataPrimeiroPagamento,
            created_at: new Date().toISOString(),
          },
        ])
        .select();

      if (saleError) {
        console.error('❌ [VENDAS] Erro ao salvar venda:', saleError);
        setMessage({ type: 'error', text: `Erro ao salvar venda: ${saleError.message}` });
        
        await addLog({
          cliente: formData.nomeCompleto,
          produto,
          valor: valorTotal,
          pagamento: formData.formaPagamento,
          status: 'erro',
          mensagem: saleError.message,
        });
        setIsSubmitting(false);
        return;
      }

      console.log('✅ [VENDAS] Venda salva no banco com sucesso!');
      console.log('📦 [VENDAS] Dados salvos:', saleResult);

      await addLog({
        cliente: formData.nomeCompleto,
        produto,
        valor: valorTotal,
        pagamento: formData.formaPagamento,
        status: 'sucesso',
        mensagem: 'Venda registrada com sucesso',
        user_id: currentUser.id,
        dadosCompletos: {
          consultor: formData.consultor,
          cpf: formData.cpf,
          checkout: formData.codigoCheckout,
          autorizacao: formData.numeroAutorizacao,
          lead: formData.classificacaoLead,
          parcelas: formData.parcelas,
          entrada: formData.valorEntrada,
          crm: formData.codigoCrm,
        },
      });

      // ✅ SINCRONIZAR COM GOOGLE SHEETS
      if (isGoogleSheetsConnected) {
        console.log('📤 [VENDAS] Iniciando sincronização com Google Sheets...');

        try {
          const vendaData = {
            nome: formData.nomeCompleto,
            cpf: formData.cpf,
            telefone: '',
            email: '',
            consultor: formData.consultor,
            produto: produto,
            valor: valorTotal.toFixed(2),
            formaPagamento: formData.formaPagamento,
            dataVenda: formData.dataPrimeiroPagamento,
            dataPrimeiroPagamento: formData.dataPrimeiroPagamento,
            codigoCheckout: formData.codigoCheckout,
            numeroAutorizacao: formData.numeroAutorizacao,
            classificacao: formData.classificacaoLead,
            valorEntrada: valorEntrada.toFixed(2),
            parcelas: formData.parcelas,
            quantidadeCursos: qtdCursos.toString(),
            precoPorCurso: precoPorCurso.toFixed(2),
            codigoCrm: formData.codigoCrm,
            observacoes: '',
          };

          console.log('📦 [VENDAS] Dados preparados:', JSON.stringify(vendaData, null, 2));

          const authData = localStorage.getItem('auth_user');
          if (!authData) {
            console.error('❌ [VENDAS] Dados de autenticação não encontrados');
            setMessage({
              type: 'success',
              text: 'Venda registrada! (Erro: sessão expirada)',
            });
            setIsSubmitting(false);
            return;
          }

          const { token } = JSON.parse(authData);
          if (!token) {
            console.error('❌ [VENDAS] Token não encontrado');
            setMessage({
              type: 'success',
              text: 'Venda registrada! (Erro: token não encontrado)',
            });
            setIsSubmitting(false);
            return;
          }

          console.log('🔑 [VENDAS] Token obtido, enviando para Edge Function...');

          const response = await fetch(
            `${import.meta.env.VITE_PUBLIC_SUPABASE_URL}/functions/v1/google-sheets-sync`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
              },
              body: JSON.stringify({
                vendaData: vendaData,
              }),
            }
          );

          console.log('📡 [VENDAS] Status da resposta:', response.status);

          if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ [VENDAS] Erro na sincronização:', errorText);
            
            let errorMessage = 'Erro ao sincronizar com Google Sheets';
            try {
              const errorJson = JSON.parse(errorText);
              errorMessage = errorJson.message || errorMessage;
            } catch (e) {
              errorMessage = errorText;
            }

            setMessage({
              type: 'success',
              text: `Venda registrada! (Erro no Sheets: ${errorMessage})`,
            });
            setIsSubmitting(false);
            return;
          }

          const result = await response.json();
          console.log('✅ [VENDAS] Resposta da Edge Function:', JSON.stringify(result, null, 2));

          if (result.success === true) {
            console.log('✅ [VENDAS] Sincronização concluída com sucesso!');
            setMessage({
              type: 'success',
              text: 'Venda registrada e sincronizada com Google Sheets!',
            });
          } else {
            console.error('⚠️ [VENDAS] Sincronização falhou:', result.message);
            setMessage({
              type: 'success',
              text: `Venda registrada! (Erro no Sheets: ${result.message})`,
            });
          }
        } catch (error: any) {
          console.error('❌ [VENDAS] Erro ao sincronizar:', error);
          setMessage({
            type: 'success',
            text: `Venda registrada! (Erro ao sincronizar: ${error.message})`,
          });
        }
      } else {
        setMessage({ type: 'success', text: 'Venda registrada com sucesso!' });
      }
    } catch (error: any) {
      console.error('❌ [VENDAS] Erro ao registrar venda:', error);
      setMessage({ type: 'error', text: 'Erro ao registrar venda. Tente novamente.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
      <Sidebar />

      <div className="lg:ml-64 p-4 md:p-6 lg:p-8">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-[#1e3a5f] to-[#2d5a8e] flex items-center justify-center">
                    <i className="ri-shopping-cart-line text-white text-lg"></i>
                  </div>
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Enviar Venda</h1>
                </div>
                <p className="text-sm text-gray-500 ml-[52px]">
                  Preencha os dados abaixo para registrar uma nova venda
                </p>
              </div>

              {/* Status Integração */}
              <div className="ml-[52px] sm:ml-0">
                {isCheckingIntegration ? (
                  <div className="flex items-center gap-2 text-gray-400 text-sm">
                    <i className="ri-loader-4-line animate-spin"></i>
                    <span>Verificando...</span>
                  </div>
                ) : isGoogleSheetsConnected ? (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                    <span className="text-xs font-medium text-emerald-700">
                      Google Sheets conectado
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-lg">
                    <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                    <span className="text-xs font-medium text-amber-700">Sheets</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mensagem */}
          {message && (
            <div
              className={`rounded-xl p-4 mb-6 flex items-center gap-3 animate-[fadeIn_0.3s_ease] ${
                message.type === 'success'
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border border-red-200 text-red-800'
              }`}
            >
              <i
                className={`text-lg ${
                  message.type === 'success'
                    ? 'ri-checkbox-circle-fill'
                    : 'ri-error-warning-fill'
                }`}
              ></i>
              <span className="text-sm font-medium flex-1">{message.text}</span>
              <button
                onClick={() => setMessage(null)}
                className="w-6 h-6 flex items-center justify-center cursor-pointer hover:opacity-70"
              >
                <i className="ri-close-line"></i>
              </button>
            </div>
          )}

          {/* Formulário */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
            <SaleForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
          </div>
        </div>
      </div>
    </div>
  );
}
