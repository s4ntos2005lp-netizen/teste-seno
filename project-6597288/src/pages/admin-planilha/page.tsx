
import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/feature/AdminSidebar';
import { useAuthContext } from '../../hooks/AuthContext';
import { supabase } from '../../utils/supabaseClient';

interface SaleRow {
  id: string;
  created_at: string;
  cliente: string;
  cpf: string;
  telefone: string;
  email: string;
  consultor: string;
  produto: string;
  valor: number;
  pagamento: string;
  data: string;
  data_primeiro_pagamento: string;
  codigo_checkout: string;
  numero_autorizacao: string;
  classificacao_lead: string;
  valor_entrada: number;
  parcelas: number;
  quantidade_cursos: number;
  preco_por_curso: number;
  codigo_crm: string;
  observacoes: string;
}

const COLUMNS = [
  { key: 'created_at', label: 'Data/Hora', width: 140 },
  { key: 'cliente', label: 'Nome', width: 160 },
  { key: 'cpf', label: 'CPF', width: 130 },
  { key: 'telefone', label: 'Telefone', width: 130 },
  { key: 'email', label: 'E-mail', width: 180 },
  { key: 'consultor', label: 'Consultor', width: 140 },
  { key: 'produto', label: 'Produto', width: 140 },
  { key: 'valor', label: 'Valor Total', width: 110 },
  { key: 'pagamento', label: 'Forma Pgto', width: 110 },
  { key: 'data', label: 'Data Venda', width: 110 },
  { key: 'data_primeiro_pagamento', label: 'Dados 1\u00ba Pgto', width: 120 },
  { key: 'codigo_checkout', label: 'C\u00f3digo Checkout', width: 150 },
  { key: 'numero_autorizacao', label: 'N\u00ba Autoriza\u00e7\u00e3o', width: 140 },
  { key: 'classificacao_lead', label: 'Classifica\u00e7\u00e3o Lead', width: 140 },
  { key: 'valor_entrada', label: 'Valor Entrada', width: 120 },
  { key: 'parcelas', label: 'Parcelas', width: 80 },
  { key: 'quantidade_cursos', label: 'Cursos', width: 80 },
  { key: 'preco_por_curso', label: 'Pre\u00e7o/Curso', width: 110 },
  { key: 'codigo_crm', label: 'C\u00f3digo CRM', width: 120 },
  { key: 'observacoes', label: 'Observa\u00e7\u00f5es', width: 180 },
];

export default function AdminPlanilhaPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading, isAdmin } = useAuthContext();
  const [sales, setSales] = useState<SaleRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const tableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!authLoading && (!user || !isAdmin)) {
      navigate('/login');
    }
  }, [authLoading, user, isAdmin, navigate]);

  const loadSales = useCallback(async () => {
    setIsLoading(true);
    try {
      const { count } = await supabase
        .from('sales')
        .select('*', { count: 'exact', head: true });

      setTotalCount(count || 0);

      const { data, error } = await supabase
        .from('sales')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(500);

      if (error) throw error;
      setSales(data || []);
    } catch (err) {
      console.error('Erro ao carregar vendas:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user && isAdmin) {
      loadSales();
    }
  }, [user, isAdmin, loadSales]);

  const formatCellValue = (key: string, value: any): string => {
    if (value === null || value === undefined) return '';
    if (key === 'created_at') {
      const d = new Date(value);
      return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    }
    if (key === 'data' || key === 'data_primeiro_pagamento') {
      if (!value) return '';
      const d = new Date(value + 'T00:00:00');
      return d.toLocaleDateString('pt-BR');
    }
    if (key === 'valor' || key === 'valor_entrada' || key === 'preco_por_curso') {
      const num = Number(value);
      if (isNaN(num)) return '';
      return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }
    if (key === 'parcelas' || key === 'quantidade_cursos') {
      return String(value);
    }
    return String(value);
  };

  const filteredSales = sales.filter((sale) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      (sale.cliente || '').toLowerCase().includes(term) ||
      (sale.cpf || '').toLowerCase().includes(term) ||
      (sale.email || '').toLowerCase().includes(term) ||
      (sale.consultor || '').toLowerCase().includes(term) ||
      (sale.telefone || '').toLowerCase().includes(term) ||
      (sale.codigo_crm || '').toLowerCase().includes(term) ||
      (sale.produto || '').toLowerCase().includes(term)
    );
  });

  const handleExportCSV = () => {
    const header = COLUMNS.map(c => c.label).join(';');
    const rows = filteredSales.map(sale =>
      COLUMNS.map(col => {
        const val = formatCellValue(col.key, (sale as any)[col.key]);
        return `"${val.replace(/"/g, '""')}"`;
      }).join(';')
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `planilha-vendas-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminSidebar />
        <main className="lg:ml-64 p-4 md:p-6 lg:p-8 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#f5941e] mx-auto mb-4"></div>
            <p className="text-gray-500 text-sm">Carregando planilha...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar />

      <main className="lg:ml-64 flex flex-col h-screen">
        {/* Toolbar */}
        <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 bg-[#0f1f33] rounded-lg flex items-center justify-center flex-shrink-0">
              <i className="ri-file-excel-2-line text-white text-lg"></i>
            </div>
            <div className="min-w-0">
              <h1 className="text-base font-bold text-gray-900 truncate">Planilha de Vendas da Equipe</h1>
              <p className="text-xs text-gray-500">{totalCount} registros no total \u00b7 Exibindo {filteredSales.length}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-none">
              <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
              <input
                type="text"
                placeholder="Buscar na planilha..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-56 pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#1e3a5f]/20 focus:border-[#1e3a5f] transition-all bg-gray-50"
              />
            </div>
            <button
              onClick={loadSales}
              className="w-9 h-9 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer flex-shrink-0"
              title="Atualizar"
            >
              <i className="ri-refresh-line text-gray-600 text-base"></i>
            </button>
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-2 bg-[#0f1f33] text-white rounded-lg text-sm font-medium hover:bg-[#1a2f47] transition-colors cursor-pointer whitespace-nowrap flex-shrink-0"
            >
              <i className="ri-download-2-line text-sm"></i>
              <span className="hidden sm:inline">Exportar CSV</span>
            </button>
          </div>
        </div>

        {/* Column Letters Bar */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <div ref={tableRef} className="flex-1 overflow-auto">
            <table className="border-collapse min-w-max">
              {/* Header com letras das colunas */}
              <thead className="sticky top-0 z-20">
                {/* Linha de letras (A, B, C...) */}
                <tr className="bg-[#f0f0f0]">
                  <th className="w-12 min-w-[48px] h-7 border border-[#d4d4d4] bg-[#f0f0f0] text-center text-[11px] font-medium text-gray-500 sticky left-0 z-30"></th>
                  {COLUMNS.map((col, idx) => (
                    <th
                      key={col.key}
                      className="h-7 border border-[#d4d4d4] bg-[#f0f0f0] text-center text-[11px] font-medium text-gray-500 px-1"
                      style={{ minWidth: col.width, width: col.width }}
                    >
                      {String.fromCharCode(65 + idx)}
                    </th>
                  ))}
                </tr>
                {/* Linha de nomes das colunas */}
                <tr className="bg-white">
                  <th className="w-12 min-w-[48px] h-8 border border-[#d4d4d4] bg-[#f8f9fa] text-center text-[11px] font-bold text-[#1e3a5f] sticky left-0 z-30">#</th>
                  {COLUMNS.map((col) => (
                    <th
                      key={col.key}
                      className="h-8 border border-[#d4d4d4] bg-[#f8f9fa] text-left text-[11px] font-bold text-[#1e3a5f] px-2 whitespace-nowrap"
                      style={{ minWidth: col.width, width: col.width }}
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredSales.length > 0 ? (
                  filteredSales.map((sale, rowIdx) => (
                    <tr key={sale.id} className="group">
                      {/* Número da linha */}
                      <td className="w-12 min-w-[48px] h-7 border border-[#d4d4d4] bg-[#f0f0f0] text-center text-[11px] font-medium text-gray-500 sticky left-0 z-10">
                        {rowIdx + 1}
                      </td>
                      {COLUMNS.map((col, colIdx) => {
                        const isSelected = selectedCell?.row === rowIdx && selectedCell?.col === colIdx;
                        return (
                          <td
                            key={col.key}
                            onClick={() => setSelectedCell({ row: rowIdx, col: colIdx })}
                            className={`h-7 border text-[12px] text-gray-800 px-2 whitespace-nowrap overflow-hidden text-ellipsis cursor-cell transition-colors ${
                              isSelected
                                ? 'border-2 border-[#1a73e8] bg-[#e8f0fe] outline-none'
                                : 'border-[#d4d4d4] bg-white hover:bg-[#f8f9fa]'
                            } ${rowIdx % 2 === 1 && !isSelected ? '!bg-[#f8fafc]' : ''}`}
                            style={{ minWidth: col.width, width: col.width, maxWidth: col.width + 40 }}
                            title={formatCellValue(col.key, (sale as any)[col.key])}
                          >
                            {formatCellValue(col.key, (sale as any)[col.key])}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={COLUMNS.length + 1} className="h-7 border border-[#d4d4d4] bg-white"></td>
                  </tr>
                )}
                {/* Linhas vazias para parecer planilha */}
                {Array.from({ length: Math.max(0, 30 - filteredSales.length) }).map((_, idx) => (
                  <tr key={`empty-${idx}`}>
                    <td className="w-12 min-w-[48px] h-7 border border-[#d4d4d4] bg-[#f0f0f0] text-center text-[11px] font-medium text-gray-400 sticky left-0 z-10">
                      {filteredSales.length + idx + 1}
                    </td>
                    {COLUMNS.map((col) => (
                      <td
                        key={col.key}
                        className="h-7 border border-[#d4d4d4] bg-white"
                        style={{ minWidth: col.width, width: col.width }}
                      ></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Status Bar */}
          <div className="bg-[#f0f0f0] border-t border-[#d4d4d4] px-4 py-1.5 flex items-center justify-between text-[11px] text-gray-600 flex-shrink-0">
            <div className="flex items-center gap-4">
              <span>{filteredSales.length} registros</span>
              {selectedCell && (
                <span className="font-medium text-[#1e3a5f]">
                  C\u00e9lula {String.fromCharCode(65 + selectedCell.col)}{selectedCell.row + 1}
                </span>
              )}
            </div>
            <div className="flex items-center gap-4">
              {filteredSales.length > 0 && (
                <>
                  <span>Total Faturamento: <strong>{filteredSales.reduce((s, r) => s + (Number(r.valor) || 0), 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong></span>
                  <span>M\u00e9dia: <strong>{(filteredSales.reduce((s, r) => s + (Number(r.valor) || 0), 0) / filteredSales.length).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong></span>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
