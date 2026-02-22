
import { useState } from 'react';

export interface SaleRecord {
  id: string;
  consultor: string;
  data_primeiro_pagamento: string;
  codigo_checkout: string;
  tipo_checkout: string;
  numero_autorizacao: string;
  classificacao_lead: string;
  cpf: string;
  cliente: string;
  pagamento: string;
  valor_entrada: number;
  parcelas: number;
  quantidade_cursos: number;
  preco_por_curso: number;
  codigo_crm: string;
  created_at: string;
}

interface SaleRecordsProps {
  records: SaleRecord[];
  isLoading: boolean;
  onRefresh: () => void;
}

const checkoutLabels: Record<string, string> = {
  cartao_link_rede: 'Cartão link rede',
  outros_pagamentos: 'Outros (Boleto/Pix)',
  cartao_crm: 'Cartão CRM',
};

const classificacaoLabels: Record<string, string> = {
  crm: 'CRM',
  indicacao: 'Indicação',
  recompra: 'Recompra',
  follow_up: 'Follow-up',
};

const pagamentoLabels: Record<string, string> = {
  cartao: 'Cartão',
  pix: 'Pix',
  boleto: 'Boleto',
  boleto_a_vista: 'Boleto à vista',
};

function formatDate(dateStr: string) {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('pt-BR');
  } catch {
    return dateStr;
  }
}

function formatDateTime(dateStr: string) {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return dateStr;
  }
}

function formatCurrency(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export default function SaleRecords({ records, isLoading, onRefresh }: SaleRecordsProps) {
  const [selectedRecord, setSelectedRecord] = useState<SaleRecord | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = records.filter(r => {
    const term = searchTerm.toLowerCase();
    return (
      r.cliente?.toLowerCase().includes(term) ||
      r.consultor?.toLowerCase().includes(term) ||
      r.cpf?.toLowerCase().includes(term) ||
      r.codigo_crm?.toLowerCase().includes(term)
    );
  });

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-r from-[#1e3a5f] to-[#2d5a8e] flex items-center justify-center">
              <i className="ri-history-line text-white text-base"></i>
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Registros de Vendas</h2>
              <p className="text-xs text-gray-500">{records.length} venda{records.length !== 1 ? 's' : ''} registrada{records.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:flex-none">
              <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
              <input
                type="text"
                placeholder="Buscar..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#1e3a5f]/30 focus:border-[#1e3a5f] w-full sm:w-56"
              />
            </div>
            <button
              onClick={onRefresh}
              className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-refresh-line text-gray-600"></i>
            </button>
          </div>
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="text-center py-16">
            <div className="w-12 h-12 rounded-full border-3 border-[#1e3a5f] border-t-transparent animate-spin mx-auto mb-3"></div>
            <p className="text-gray-500 text-sm">Carregando registros...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
              <i className="ri-inbox-line text-gray-400 text-2xl"></i>
            </div>
            <p className="text-gray-500 font-medium text-sm">
              {records.length === 0 ? 'Nenhuma venda registrada ainda' : 'Nenhum resultado encontrado'}
            </p>
            <p className="text-gray-400 text-xs mt-1">
              {records.length === 0 ? 'Envie sua primeira venda acima' : 'Tente outro termo de busca'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50/80">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Data</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Aluno</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase hidden md:table-cell">Consultor</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase hidden lg:table-cell">Pagamento</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Valor</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase hidden sm:table-cell">Lead</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(record => (
                  <tr key={record.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-xs text-gray-900 font-medium">{formatDateTime(record.created_at)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-900 truncate max-w-[140px]">{record.cliente}</p>
                      <p className="text-xs text-gray-400">{record.cpf}</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <p className="text-sm text-gray-700 truncate max-w-[120px]">{record.consultor}</p>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className="inline-flex px-2 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700">
                        {pagamentoLabels[record.pagamento] || record.pagamento}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-bold text-gray-900">{formatCurrency(record.preco_por_curso * record.quantidade_cursos)}</p>
                      <p className="text-xs text-gray-400">{record.quantidade_cursos} curso{record.quantidade_cursos > 1 ? 's' : ''} · {record.parcelas}x</p>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className={`inline-flex px-2 py-1 rounded-md text-xs font-medium ${
                        record.classificacao_lead === 'crm' ? 'bg-indigo-50 text-indigo-700' :
                        record.classificacao_lead === 'indicacao' ? 'bg-emerald-50 text-emerald-700' :
                        record.classificacao_lead === 'recompra' ? 'bg-amber-50 text-amber-700' :
                        'bg-cyan-50 text-cyan-700'
                      }`}>
                        {classificacaoLabels[record.classificacao_lead] || record.classificacao_lead}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => setSelectedRecord(record)}
                        className="w-8 h-8 rounded-lg bg-[#1e3a5f]/10 hover:bg-[#1e3a5f]/20 flex items-center justify-center transition-colors cursor-pointer mx-auto"
                      >
                        <i className="ri-eye-line text-[#1e3a5f] text-sm"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Detalhes */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setSelectedRecord(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="sticky top-0 bg-gradient-to-r from-[#1e3a5f] to-[#2d5a8e] text-white p-5 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold">Detalhes da Venda</h3>
                  <p className="text-white/70 text-xs mt-0.5">{formatDateTime(selectedRecord.created_at)}</p>
                </div>
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="w-8 h-8 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap"
                >
                  <i className="ri-close-line text-lg"></i>
                </button>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <DetailRow label="Consultor" value={selectedRecord.consultor} />
              <DetailRow label="Data 1º Pagamento" value={formatDate(selectedRecord.data_primeiro_pagamento)} />
              <DetailRow label="Tipo Checkout" value={checkoutLabels[selectedRecord.tipo_checkout] || selectedRecord.tipo_checkout} />
              <DetailRow label="Código Checkout" value={selectedRecord.codigo_checkout} />
              <DetailRow label="Nº Autorização" value={selectedRecord.numero_autorizacao} />
              <DetailRow label="Classificação Lead" value={classificacaoLabels[selectedRecord.classificacao_lead] || selectedRecord.classificacao_lead} />
              <div className="h-px bg-gray-100"></div>
              <DetailRow label="Aluno" value={selectedRecord.cliente} />
              <DetailRow label="CPF" value={selectedRecord.cpf} />
              <div className="h-px bg-gray-100"></div>
              <DetailRow label="Forma de Pagamento" value={pagamentoLabels[selectedRecord.pagamento] || selectedRecord.pagamento} />
              <DetailRow label="Entrada" value={selectedRecord.valor_entrada ? formatCurrency(selectedRecord.valor_entrada) : 'Sem entrada'} />
              <DetailRow label="Parcelas" value={`${selectedRecord.parcelas}x`} />
              <DetailRow label="Qtd. Cursos" value={String(selectedRecord.quantidade_cursos)} />
              <DetailRow label="Preço por Curso" value={formatCurrency(selectedRecord.preco_por_curso)} />
              <div className="bg-[#1e3a5f]/5 rounded-lg p-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#1e3a5f]">Valor Total</span>
                <span className="text-lg font-bold text-[#1e3a5f]">{formatCurrency(selectedRecord.preco_por_curso * selectedRecord.quantidade_cursos)}</span>
              </div>
              <div className="h-px bg-gray-100"></div>
              <DetailRow label="Código CRM" value={selectedRecord.codigo_crm} />
            </div>

            <div className="p-5 bg-gray-50 rounded-b-2xl border-t border-gray-100">
              <button
                onClick={() => setSelectedRecord(null)}
                className="w-full py-3 bg-gradient-to-r from-[#1e3a5f] to-[#2d5a8e] text-white font-medium rounded-lg hover:shadow-lg transition-all cursor-pointer whitespace-nowrap"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider min-w-[120px]">{label}</span>
      <span className="text-sm font-medium text-gray-900 text-right">{value || '-'}</span>
    </div>
  );
}
