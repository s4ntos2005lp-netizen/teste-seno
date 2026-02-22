
import { useState } from 'react';

export interface SaleFormData {
  consultor: string;
  dataPrimeiroPagamento: string;
  comprovanteFile: File | null;
  codigoCheckout: string;
  tipoCheckout: string;
  numeroAutorizacao: string;
  tipoAutorizacao: string;
  classificacaoLead: string;
  cpf: string;
  nomeCompleto: string;
  formaPagamento: string;
  valorEntrada: string;
  parcelas: string;
  quantidadeCursos: string;
  precoPorCurso: string;
  codigoCrm: string;
}

interface SaleFormProps {
  onSubmit: (data: SaleFormData) => Promise<void>;
  isSubmitting: boolean;
}

const checkoutOptions = [
  { value: 'cartao_link_rede', label: 'Cart\u00e3o link rede (link manual)', codigoPlaceholder: 'C\u00f3digo do link de pagamento REDE', autorizacaoPlaceholder: 'Inserir o n\u00famero da autoriza\u00e7\u00e3o' },
  { value: 'outros_pagamentos', label: 'Outros Pagamentos (Boleto, Pix)', codigoDefault: 'NOCODE0090', autorizacaoDefault: 'NOCODE' },
  { value: 'cartao_crm', label: 'Cart\u00e3o direto do CRM', codigoDefault: '#CAR09CRM0', autorizacaoDefault: 'C09R0T' },
];

const classificacaoOptions = [
  { value: 'crm', label: 'CRM' },
  { value: 'indicacao', label: 'Indica\u00e7\u00e3o' },
  { value: 'recompra', label: 'Recompra' },
  { value: 'follow_up', label: 'Follow-up' },
];

const pagamentoOptions = [
  { value: 'cartao', label: 'Cart\u00e3o' },
  { value: 'pix', label: 'Pix' },
  { value: 'boleto', label: 'Boleto' },
  { value: 'boleto_a_vista', label: 'Boleto \u00e0 vista' },
];

const parcelasOptions = Array.from({ length: 18 }, (_, i) => i + 1);

export default function SaleForm({ onSubmit, isSubmitting }: SaleFormProps) {
  const [formData, setFormData] = useState<SaleFormData>({
    consultor: '',
    dataPrimeiroPagamento: '',
    comprovanteFile: null,
    codigoCheckout: '',
    tipoCheckout: '',
    numeroAutorizacao: '',
    tipoAutorizacao: '',
    classificacaoLead: '',
    cpf: '',
    nomeCompleto: '',
    formaPagamento: '',
    valorEntrada: '',
    parcelas: '1',
    quantidadeCursos: '',
    precoPorCurso: '',
    codigoCrm: '',
  });

  const [comprovantePreview, setComprovantePreview] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckoutTypeChange = (value: string) => {
    const option = checkoutOptions.find(o => o.value === value);
    setFormData(prev => ({
      ...prev,
      tipoCheckout: value,
      codigoCheckout: option?.codigoDefault || '',
      tipoAutorizacao: value,
      numeroAutorizacao: option?.autorizacaoDefault || '',
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFormData(prev => ({ ...prev, comprovanteFile: file }));
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setComprovantePreview(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      setComprovantePreview(null);
    }
  };

  const formatCPF = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
    if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
  };

  const handleCPFChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, cpf: formatCPF(e.target.value) }));
  };

  const formatCurrency = (value: string) => {
    const digits = value.replace(/\D/g, '');
    if (!digits) return '';
    const num = parseInt(digits, 10) / 100;
    return num.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const handleCurrencyChange = (name: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [name]: formatCurrency(e.target.value) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
    setFormData({
      consultor: '',
      dataPrimeiroPagamento: '',
      comprovanteFile: null,
      codigoCheckout: '',
      tipoCheckout: '',
      numeroAutorizacao: '',
      tipoAutorizacao: '',
      classificacaoLead: '',
      cpf: '',
      nomeCompleto: '',
      formaPagamento: '',
      valorEntrada: '',
      parcelas: '1',
      quantidadeCursos: '',
      precoPorCurso: '',
      codigoCrm: '',
    });
    setComprovantePreview(null);
  };

  const selectedCheckout = checkoutOptions.find(o => o.value === formData.tipoCheckout);

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Seção 1: Consultor e Data */}
      <div className="space-y-1 mb-2">
        <h3 className="text-base font-bold text-[#1e3a5f] flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-[#1e3a5f] flex items-center justify-center">
            <i className="ri-user-star-line text-white text-xs"></i>
          </div>
          Dados do Consultor
        </h3>
        <div className="h-px bg-gradient-to-r from-[#1e3a5f]/20 to-transparent"></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Consultor responsável *</label>
          <input
            type="text"
            name="consultor"
            value={formData.consultor}
            onChange={handleChange}
            required
            placeholder="Nome do consultor"
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f]/30 focus:border-[#1e3a5f] transition-all text-sm bg-gray-50/50"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Data do pagamento&nbsp; *</label>
          <input
            type="date"
            name="dataPrimeiroPagamento"
            value={formData.dataPrimeiroPagamento}
            onChange={handleChange}
            required
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f]/30 focus:border-[#1e3a5f] transition-all text-sm bg-gray-50/50"
          />
        </div>
      </div>

      {/* Comprovante */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Anexe o comprovante de pagamento</label>
        <div className="relative">
          <input
            type="file"
            accept="image/*,.pdf"
            onChange={handleFileChange}
            className="hidden"
            id="comprovante-upload"
          />
          <label
            htmlFor="comprovante-upload"
            className="flex items-center gap-3 w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-[#1e3a5f]/50 transition-all cursor-pointer bg-gray-50/50"
          >
            <div className="w-10 h-10 rounded-lg bg-[#1e3a5f]/10 flex items-center justify-center">
              <i className="ri-upload-cloud-2-line text-[#1e3a5f] text-lg"></i>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">
                {formData.comprovanteFile ? formData.comprovanteFile.name : 'Clique para anexar'}
              </p>
              <p className="text-xs text-gray-400">Imagem ou PDF</p>
            </div>
          </label>
          {comprovantePreview && (
            <div className="mt-2 relative inline-block">
              <img src={comprovantePreview} alt="Preview" className="h-20 w-20 object-cover rounded-lg border border-gray-200" />
              <button
                type="button"
                onClick={() => { setFormData(prev => ({ ...prev, comprovanteFile: null })); setComprovantePreview(null); }}
                className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center cursor-pointer text-xs"
              >
                <i className="ri-close-line"></i>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Seção 2: Checkout e Autorização */}
      <div className="space-y-1 mb-2">
        <h3 className="text-base font-bold text-[#1e3a5f] flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-[#1e3a5f] flex items-center justify-center">
            <i className="ri-secure-payment-line text-white text-xs"></i>
          </div>
          Informações de Checkout&nbsp;
        </h3>
        <div className="h-px bg-gradient-to-r from-[#1e3a5f]/20 to-transparent"></div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo de Checkout *</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {checkoutOptions.map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleCheckoutTypeChange(opt.value)}
              className={`px-3 py-3 rounded-lg border-2 text-left transition-all cursor-pointer ${
                formData.tipoCheckout === opt.value
                  ? 'border-[#1e3a5f] bg-[#1e3a5f]/5 text-[#1e3a5f]'
                  : 'border-gray-200 hover:border-gray-300 text-gray-600'
              }`}
            >
              <p className="text-xs font-semibold leading-tight">{opt.label}</p>
              {opt.codigoDefault && (
                <p className="text-[10px] text-gray-400 mt-1">👉 {opt.codigoDefault}</p>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Código Checkout Pagamento *</label>
          <input
            type="text"
            name="codigoCheckout"
            value={formData.codigoCheckout}
            onChange={handleChange}
            required
            readOnly={formData.tipoCheckout === 'outros_pagamentos' || formData.tipoCheckout === 'cartao_crm'}
            placeholder={selectedCheckout?.codigoPlaceholder || 'Selecione o tipo de checkout acima'}
            className={`w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f]/30 focus:border-[#1e3a5f] transition-all text-sm ${
              formData.tipoCheckout === 'outros_pagamentos' || formData.tipoCheckout === 'cartao_crm'
                ? 'bg-gray-100 text-gray-500'
                : 'bg-gray-50/50'
            }`}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Número Autorização *</label>
          <input
            type="text"
            name="numeroAutorizacao"
            value={formData.numeroAutorizacao}
            onChange={handleChange}
            required
            readOnly={formData.tipoAutorizacao === 'outros_pagamentos' || formData.tipoAutorizacao === 'cartao_crm'}
            placeholder={selectedCheckout?.autorizacaoPlaceholder || 'Selecione o tipo de checkout acima'}
            className={`w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f]/30 focus:border-[#1e3a5f] transition-all text-sm ${
              formData.tipoAutorizacao === 'outros_pagamentos' || formData.tipoAutorizacao === 'cartao_crm'
                ? 'bg-gray-100 text-gray-500'
                : 'bg-gray-50/50'
            }`}
          />
        </div>
      </div>

      {/* Seção 3: Classificação do Lead */}
      <div className="space-y-1 mb-2">
        <h3 className="text-base font-bold text-[#1e3a5f] flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-[#1e3a5f] flex items-center justify-center">
            <i className="ri-price-tag-3-line text-white text-xs"></i>
          </div>
          Classificação do Lead
        </h3>
        <div className="h-px bg-gradient-to-r from-[#1e3a5f]/20 to-transparent"></div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {classificacaoOptions.map(opt => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setFormData(prev => ({ ...prev, classificacaoLead: opt.value }))}
            className={`px-4 py-3 rounded-lg border-2 font-semibold text-sm transition-all cursor-pointer ${
              formData.classificacaoLead === opt.value
                ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white shadow-md'
                : 'border-gray-200 hover:border-gray-300 text-gray-600'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Seção 4: Identificação do Aluno */}
      <div className="space-y-1 mb-2">
        <h3 className="text-base font-bold text-[#1e3a5f] flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-[#1e3a5f] flex items-center justify-center">
            <i className="ri-user-line text-white text-xs"></i>
          </div>
          Identifica\u00e7\u00e3o do Aluno
        </h3>
        <div className="h-px bg-gradient-to-r from-[#1e3a5f]/20 to-transparent"></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">CPF *</label>
          <input
            type="text"
            name="cpf"
            value={formData.cpf}
            onChange={handleCPFChange}
            required
            placeholder="000.000.000-00"
            maxLength={14}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f]/30 focus:border-[#1e3a5f] transition-all text-sm bg-gray-50/50"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nome completo *</label>
          <input
            type="text"
            name="nomeCompleto"
            value={formData.nomeCompleto}
            onChange={handleChange}
            required
            placeholder="Nome completo do aluno"
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f]/30 focus:border-[#1e3a5f] transition-all text-sm bg-gray-50/50"
          />
        </div>
      </div>

      {/* Seção 5: Pagamento */}
      <div className="space-y-1 mb-2">
        <h3 className="text-base font-bold text-[#1e3a5f] flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-[#1e3a5f] flex items-center justify-center">
            <i className="ri-money-dollar-circle-line text-white text-xs"></i>
          </div>
          Forma de Pagamento
        </h3>
        <div className="h-px bg-gradient-to-r from-[#1e3a5f]/20 to-transparent"></div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {pagamentoOptions.map(opt => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setFormData(prev => ({ ...prev, formaPagamento: opt.value }))}
            className={`px-4 py-3 rounded-lg border-2 font-semibold text-sm transition-all cursor-pointer ${
              formData.formaPagamento === opt.value
                ? 'border-emerald-500 bg-emerald-500 text-white shadow-md'
                : 'border-gray-200 hover:border-gray-300 text-gray-600'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Entrada (R$)</label>
          <input
            type="text"
            name="valorEntrada"
            value={formData.valorEntrada}
            onChange={handleCurrencyChange('valorEntrada')}
            placeholder="0,00"
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f]/30 focus:border-[#1e3a5f] transition-all text-sm bg-gray-50/50"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Parcelas *</label>
          <select
            name="parcelas"
            value={formData.parcelas}
            onChange={handleChange}
            required
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f]/30 focus:border-[#1e3a5f] transition-all text-sm bg-gray-50/50"
          >
            {parcelasOptions.map(n => (
              <option key={n} value={n}>{n}x</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Pre\u00e7o por curso (R$) *</label>
          <input
            type="text"
            name="precoPorCurso"
            value={formData.precoPorCurso}
            onChange={handleCurrencyChange('precoPorCurso')}
            required
            placeholder="0,00"
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f]/30 focus:border-[#1e3a5f] transition-all text-sm bg-gray-50/50"
          />
        </div>
      </div>

      {/* Seção 6: Cursos e CRM */}
      <div className="space-y-1 mb-2">
        <h3 className="text-base font-bold text-[#1e3a5f] flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-[#1e3a5f] flex items-center justify-center">
            <i className="ri-book-open-line text-white text-xs"></i>
          </div>
          Cursos &amp; CRM
        </h3>
        <div className="h-px bg-gradient-to-r from-[#1e3a5f]/20 to-transparent"></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Quantidade de cursos *</label>
          <input
            type="number"
            name="quantidadeCursos"
            value={formData.quantidadeCursos}
            onChange={handleChange}
            required
            min="1"
            placeholder="Ex: 2"
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f]/30 focus:border-[#1e3a5f] transition-all text-sm bg-gray-50/50"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Código gerado no CRM (tela de pedidos) *</label>
          <input
            type="text"
            name="codigoCrm"
            value={formData.codigoCrm}
            onChange={handleChange}
            required
            placeholder="Insira o c\u00f3digo do CRM"
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f]/30 focus:border-[#1e3a5f] transition-all text-sm bg-gray-50/50"
          />
        </div>
      </div>

      {/* Botão Enviar */}
      <button
        type="submit"
        disabled={isSubmitting || !formData.tipoCheckout || !formData.classificacaoLead || !formData.formaPagamento}
        className="w-full bg-gradient-to-r from-[#1e3a5f] to-[#2d5a8e] text-white font-bold py-4 rounded-xl hover:shadow-lg hover:from-[#162d4a] hover:to-[#1e3a5f] transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
      >
        {isSubmitting ? (
          <>
            <i className="ri-loader-4-line animate-spin text-xl"></i>
            <span>Registrando venda...</span>
          </>
        ) : (
          <>
            <i className="ri-send-plane-fill text-xl"></i>
            <span>Registrar Venda</span>
          </>
        )}
      </button>
    </form>
  );
}
