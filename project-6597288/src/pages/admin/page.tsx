import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/feature/AdminSidebar';
import { useAuthContext } from '../../hooks/AuthContext';
import { supabase } from '../../utils/supabaseClient';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

interface ConsultorData {
  id: string;
  name: string;
  email: string;
  totalRevenue: number;
  totalSales: number;
  pixAmount: number;
  cartaoAmount: number;
  boletoAmount: number;
  commission: number;
}

export default function AdminPage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading, isAdmin } = useAuthContext();
  const [isLoading, setIsLoading] = useState(true);
  const [consultores, setConsultores] = useState<ConsultorData[]>([]);
  const [selectedConsultor, setSelectedConsultor] = useState<ConsultorData | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [period, setPeriod] = useState('all');

  useEffect(() => {
    if (!authLoading && (!user || !isAdmin)) {
      navigate('/login');
    }
  }, [authLoading, user, isAdmin, navigate]);

  useEffect(() => {
    if (user && isAdmin) {
      loadTeamData();
    }
  }, [user, isAdmin, period]);

  const getDateFilter = () => {
    const now = new Date();
    if (period === 'today') {
      return now.toISOString().split('T')[0];
    }
    if (period === 'week') {
      const weekAgo = new Date(now);
      weekAgo.setDate(weekAgo.getDate() - 7);
      return weekAgo.toISOString().split('T')[0];
    }
    if (period === 'month') {
      return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    }
    // all - sem filtro
    return null;
  };

  const loadTeamData = async () => {
    setIsLoading(true);
    try {
      const dateFrom = getDateFilter();

      // Buscar todas as vendas com informações do usuário através de JOIN
      let salesQuery = supabase
        .from('sales')
        .select(`
          id,
          user_id,
          valor,
          pagamento,
          data,
          profiles!fk_sales_user_id (
            id,
            name,
            email,
            role
          )
        `);

      // Só aplica filtro de data se não for "todos"
      if (dateFrom) {
        salesQuery = salesQuery.gte('data', dateFrom);
      }

      const { data: salesWithUsers, error: salesError } = await salesQuery;

      if (salesError) {
        console.error('Erro ao buscar vendas:', salesError);
        throw salesError;
      }

      // Buscar todos os usuários que fizeram vendas (não apenas consultores)
      const { data: allUsers, error: usersError } = await supabase
        .from('profiles')
        .select('id, name, email, role');

      if (usersError) {
        console.error('Erro ao buscar usuários:', usersError);
        throw usersError;
      }

      // Agrupar vendas por usuário
      const consultorMap: Record<string, ConsultorData> = {};

      // Inicializar todos os usuários
      (allUsers || []).forEach((c: { id: string; name: string; email: string; role: string }) => {
        consultorMap[c.id] = {
          id: c.id,
          name: c.name,
          email: c.email,
          totalRevenue: 0,
          totalSales: 0,
          pixAmount: 0,
          cartaoAmount: 0,
          boletoAmount: 0,
          commission: 0,
        };
      });

      // Processar vendas
      (salesWithUsers || []).forEach((s: any) => {
        const userId = s.user_id;
        if (consultorMap[userId]) {
          const c = consultorMap[userId];
          c.totalRevenue += Number(s.valor) || 0;
          c.totalSales += 1;
          const pag = (s.pagamento || '').toLowerCase();
          if (pag === 'pix') c.pixAmount += Number(s.valor) || 0;
          else if (pag.includes('cart')) c.cartaoAmount += Number(s.valor) || 0;
          else if (pag === 'boleto') c.boletoAmount += Number(s.valor) || 0;
        }
      });

      // Calcular comissão
      Object.values(consultorMap).forEach(c => {
        c.commission = (c.pixAmount * 0.07) + (c.cartaoAmount * 0.06) + (c.boletoAmount * 0.02);
      });

      const sorted = Object.values(consultorMap).sort((a, b) => b.totalRevenue - a.totalRevenue);
      setConsultores(sorted);
    } catch (err) {
      console.error('Erro ao carregar dados da equipe:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const totalTeamRevenue = consultores.reduce((sum, c) => sum + c.totalRevenue, 0);
  const totalTeamSales = consultores.reduce((sum, c) => sum + c.totalSales, 0);
  const totalTeamCommission = consultores.reduce((sum, c) => sum + c.commission, 0);
  const avgTicket = totalTeamSales > 0 ? totalTeamRevenue / totalTeamSales : 0;

  const totalPix = consultores.reduce((sum, c) => sum + c.pixAmount, 0);
  const totalCartao = consultores.reduce((sum, c) => sum + c.cartaoAmount, 0);
  const totalBoleto = consultores.reduce((sum, c) => sum + c.boletoAmount, 0);

  const chartData = consultores
    .filter(c => c.totalRevenue > 0)
    .slice(0, 10)
    .map(c => ({
      name: c.name.split(' ')[0],
      faturamento: c.totalRevenue,
      comissao: c.commission,
    }));

  const periodLabels: Record<string, string> = {
    all: 'Todos',
    today: 'Hoje',
    week: 'Últimos 7 dias',
    month: 'Mês Atual',
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminSidebar />
        <main className="lg:ml-64 p-4 md:p-6 lg:p-8 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#f5941e] mx-auto mb-4"></div>
            <p className="text-gray-500">Carregando dados da equipe...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar />

      <main className="lg:ml-64 p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header - Responsivo */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6 md:mb-8">
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-900">Faturamento da Equipe</h1>
              <p className="text-gray-500 text-xs md:text-sm mt-1">Visão geral do desempenho de todos os consultores — {periodLabels[period]}</p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                onClick={loadTeamData}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-600 text-sm font-medium hover:bg-gray-50 transition-all cursor-pointer whitespace-nowrap"
              >
                <i className="ri-refresh-line"></i>
                Atualizar
              </button>
              <div className="flex items-center gap-1 bg-white rounded-xl p-1.5 shadow-sm border border-gray-200">
                {[
                  { value: 'all', label: 'Todos' },
                  { value: 'today', label: 'Hoje' },
                  { value: 'week', label: '7 dias' },
                  { value: 'month', label: 'Mês' },
                ].map((p) => (
                  <button
                    key={p.value}
                    onClick={() => setPeriod(p.value)}
                    className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                      period === p.value
                        ? 'bg-[#0f1f33] text-white shadow-md'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Cards Totais - Responsivo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 mb-6 md:mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-5 hover:shadow-lg transition-all group">
              <div className="flex items-center justify-between mb-3 md:mb-4">
                <div className="w-10 h-10 md:w-11 md:h-11 bg-gradient-to-br from-[#0f1f33] to-[#1e3a5f] rounded-xl flex items-center justify-center shadow-lg shadow-[#1e3a5f]/20 group-hover:scale-110 transition-transform">
                  <i className="ri-money-dollar-circle-line text-white text-lg md:text-xl"></i>
                </div>
              </div>
              <p className="text-gray-500 text-xs font-medium mb-1">Faturamento Total</p>
              <p className="text-xl md:text-2xl font-bold text-gray-900">{formatCurrency(totalTeamRevenue)}</p>
              <p className="text-xs text-gray-400 mt-2">{periodLabels[period]}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-5 hover:shadow-lg transition-all group">
              <div className="flex items-center justify-between mb-3 md:mb-4">
                <div className="w-10 h-10 md:w-11 md:h-11 bg-gradient-to-br from-[#f5941e] to-[#e0850f] rounded-xl flex items-center justify-center shadow-lg shadow-[#f5941e]/20 group-hover:scale-110 transition-transform">
                  <i className="ri-shopping-bag-line text-white text-lg md:text-xl"></i>
                </div>
              </div>
              <p className="text-gray-500 text-xs font-medium mb-1">Total de Vendas</p>
              <p className="text-xl md:text-2xl font-bold text-gray-900">{totalTeamSales}</p>
              <p className="text-xs text-gray-400 mt-2">{consultores.filter(c => c.totalSales > 0).length} consultores ativos</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-5 hover:shadow-lg transition-all group">
              <div className="flex items-center justify-between mb-3 md:mb-4">
                <div className="w-10 h-10 md:w-11 md:h-11 bg-gradient-to-br from-teal-400 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20 group-hover:scale-110 transition-transform">
                  <i className="ri-price-tag-3-line text-white text-lg md:text-xl"></i>
                </div>
              </div>
              <p className="text-gray-500 text-xs font-medium mb-1">Ticket Médio</p>
              <p className="text-xl md:text-2xl font-bold text-gray-900">{formatCurrency(avgTicket)}</p>
              <p className="text-xs text-gray-400 mt-2">por venda</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-5 hover:shadow-lg transition-all group">
              <div className="flex items-center justify-between mb-3 md:mb-4">
                <div className="w-10 h-10 md:w-11 md:h-11 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-110 transition-transform">
                  <i className="ri-hand-coin-line text-white text-lg md:text-xl"></i>
                </div>
              </div>
              <p className="text-gray-500 text-xs font-medium mb-1">Comissão Total</p>
              <p className="text-xl md:text-2xl font-bold text-gray-900">{formatCurrency(totalTeamCommission)}</p>
              <p className="text-xs text-gray-400 mt-2">Pix 7% · Cartão 6% · Boleto 2%</p>
            </div>
          </div>

          {/* Gráfico + Ranking - Responsivo */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6 md:mb-8">
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-5 md:p-6">
              <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-1">Faturamento por Consultor</h3>
              <p className="text-xs md:text-sm text-gray-500 mb-5 md:mb-6">Top 10 consultores</p>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={chartData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis type="number" stroke="#94a3b8" style={{ fontSize: '11px' }} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                    <YAxis type="category" dataKey="name" stroke="#94a3b8" style={{ fontSize: '12px' }} tickLine={false} width={80} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '13px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}
                      formatter={(value: number, name: string) => [formatCurrency(value), name === 'faturamento' ? 'Faturamento' : 'Comissão']}
                    />
                    <Bar dataKey="faturamento" fill="#1e3a5f" radius={[0, 6, 6, 0]} maxBarSize={28} />
                    <Bar dataKey="comissao" fill="#10B981" radius={[0, 6, 6, 0]} maxBarSize={28} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-[320px] text-gray-400">
                  <i className="ri-bar-chart-box-line text-4xl md:text-5xl mb-3"></i>
                  <p className="font-medium text-sm md:text-base">Sem dados para exibir</p>
                  <p className="text-xs md:text-sm">Nenhuma venda registrada no período</p>
                </div>
              )}
            </div>

            {/* Ranking */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-5">
              <div className="flex items-center gap-2 mb-4 md:mb-5">
                <div className="w-7 h-7 md:w-8 md:h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                  <i className="ri-trophy-line text-amber-600 text-sm md:text-base"></i>
                </div>
                <h3 className="font-semibold text-gray-900 text-sm md:text-base">Ranking de Vendas</h3>
              </div>
              {consultores.filter(c => c.totalSales > 0).length > 0 ? (
                <div className="space-y-3">
                  {consultores.filter(c => c.totalSales > 0).slice(0, 8).map((c, idx) => (
                    <div
                      key={c.id}
                      onClick={() => { setSelectedConsultor(c); setShowModal(true); }}
                      className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer border-b border-gray-100 last:border-0"
                    >
                      <div className="flex items-center gap-2 md:gap-3 min-w-0">
                        <div className={`w-6 h-6 md:w-7 md:h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                          idx === 0 ? 'bg-amber-400 text-white' :
                          idx === 1 ? 'bg-gray-300 text-gray-700' :
                          idx === 2 ? 'bg-amber-600 text-white' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {idx + 1}º
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs md:text-sm font-medium text-gray-900 truncate">{c.name}</p>
                          <p className="text-xs text-gray-500">{c.totalSales} vendas</p>
                        </div>
                      </div>
                      <span className="text-xs md:text-sm font-bold text-emerald-600 flex-shrink-0 ml-2">{formatCurrency(c.totalRevenue)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 text-gray-400">
                  <i className="ri-trophy-line text-3xl md:text-4xl mb-3"></i>
                  <p className="font-medium text-sm md:text-base">Sem vendas no período</p>
                </div>
              )}
            </div>
          </div>

          {/* Tabela Detalhada - Responsivo */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-5 md:p-6 border-b border-gray-100">
              <h3 className="text-base md:text-lg font-semibold text-gray-900">Detalhamento por Consultor</h3>
              <p className="text-xs md:text-sm text-gray-500 mt-1">Clique em um consultor para ver mais detalhes</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr className="text-left text-xs md:text-sm text-gray-500">
                    <th className="px-4 md:px-6 py-3 md:py-4 font-medium">#</th>
                    <th className="px-4 md:px-6 py-3 md:py-4 font-medium">Consultor</th>
                    <th className="px-4 md:px-6 py-3 md:py-4 font-medium">Vendas</th>
                    <th className="px-4 md:px-6 py-3 md:py-4 font-medium">Faturamento</th>
                    <th className="px-4 md:px-6 py-3 md:py-4 font-medium">Pix</th>
                    <th className="px-4 md:px-6 py-3 md:py-4 font-medium">Cartão</th>
                    <th className="px-4 md:px-6 py-3 md:py-4 font-medium">Boleto</th>
                    <th className="px-4 md:px-6 py-3 md:py-4 font-medium">Comissão</th>
                  </tr>
                </thead>
                <tbody>
                  {consultores.length > 0 ? consultores.map((c, idx) => (
                    <tr
                      key={c.id}
                      onClick={() => { setSelectedConsultor(c); setShowModal(true); }}
                      className="border-t border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                      <td className="px-4 md:px-6 py-3 md:py-4">
                        <div className={`w-6 h-6 md:w-7 md:h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                          idx === 0 ? 'bg-amber-400 text-white' :
                          idx === 1 ? 'bg-gray-300 text-gray-700' :
                          idx === 2 ? 'bg-amber-600 text-white' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {idx + 1}
                        </div>
                      </td>
                      <td className="px-4 md:px-6 py-3 md:py-4">
                        <div className="flex items-center gap-2 md:gap-3">
                          <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-gradient-to-br from-[#1e3a5f] to-[#f5941e] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {c.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900 text-xs md:text-sm truncate">{c.name}</p>
                            <p className="text-xs text-gray-500 truncate">{c.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm font-medium text-gray-900">{c.totalSales}</td>
                      <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm font-bold text-gray-900">{formatCurrency(c.totalRevenue)}</td>
                      <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm text-emerald-600 font-medium">{formatCurrency(c.pixAmount)}</td>
                      <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm text-sky-600 font-medium">{formatCurrency(c.cartaoAmount)}</td>
                      <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm text-amber-600 font-medium">{formatCurrency(c.boletoAmount)}</td>
                      <td className="px-4 md:px-6 py-3 md:py-4">
                        <span className="text-xs md:text-sm font-bold text-emerald-600 bg-emerald-50 px-2 md:px-3 py-1 rounded-full whitespace-nowrap">{formatCurrency(c.commission)}</span>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={8} className="px-4 md:px-6 py-12 text-center text-gray-400">
                        <i className="ri-user-line text-3xl md:text-4xl mb-3"></i>
                        <p className="font-medium text-sm md:text-base">Nenhum consultor cadastrado</p>
                      </td>
                    </tr>
                  )}
                </tbody>
                {consultores.length > 0 && (
                  <tfoot className="bg-gray-50 border-t-2 border-gray-200">
                    <tr className="font-bold text-xs md:text-sm">
                      <td className="px-4 md:px-6 py-3 md:py-4" colSpan={2}>
                        <span className="text-gray-900">TOTAL DA EQUIPE</span>
                      </td>
                      <td className="px-4 md:px-6 py-3 md:py-4 text-gray-900">{totalTeamSales}</td>
                      <td className="px-4 md:px-6 py-3 md:py-4 text-gray-900">{formatCurrency(totalTeamRevenue)}</td>
                      <td className="px-4 md:px-6 py-3 md:py-4 text-emerald-600">{formatCurrency(totalPix)}</td>
                      <td className="px-4 md:px-6 py-3 md:py-4 text-sky-600">{formatCurrency(totalCartao)}</td>
                      <td className="px-4 md:px-6 py-3 md:py-4 text-amber-600">{formatCurrency(totalBoleto)}</td>
                      <td className="px-4 md:px-6 py-3 md:py-4">
                        <span className="text-emerald-600 bg-emerald-50 px-2 md:px-3 py-1 rounded-full whitespace-nowrap">{formatCurrency(totalTeamCommission)}</span>
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* Modal Detalhes do Consultor - Responsivo */}
      {showModal && selectedConsultor && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-5 md:p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="text-base md:text-lg font-semibold text-gray-900">Detalhes do Consultor</h3>
              <button
                onClick={() => setShowModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors cursor-pointer flex-shrink-0"
              >
                <i className="ri-close-line text-gray-500 text-xl"></i>
              </button>
            </div>
            <div className="p-5 md:p-6">
              <div className="flex items-center gap-3 md:gap-4 mb-5 md:mb-6">
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-gradient-to-br from-[#1e3a5f] to-[#f5941e] flex items-center justify-center text-white text-lg md:text-xl font-bold flex-shrink-0">
                  {selectedConsultor.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                </div>
                <div className="min-w-0">
                  <h4 className="text-lg md:text-xl font-semibold text-gray-900 truncate">{selectedConsultor.name}</h4>
                  <p className="text-sm md:text-base text-gray-500 truncate">{selectedConsultor.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-4 mb-5 md:mb-6">
                <div className="bg-gray-50 rounded-lg p-3 md:p-4">
                  <p className="text-xs md:text-sm text-gray-500 mb-1">Faturamento Total</p>
                  <p className="text-lg md:text-xl font-bold text-gray-900">{formatCurrency(selectedConsultor.totalRevenue)}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 md:p-4">
                  <p className="text-xs md:text-sm text-gray-500 mb-1">Total de Vendas</p>
                  <p className="text-lg md:text-xl font-bold text-gray-900">{selectedConsultor.totalSales}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 md:p-4">
                  <p className="text-xs md:text-sm text-gray-500 mb-1">Ticket Médio</p>
                  <p className="text-lg md:text-xl font-bold text-gray-900">{formatCurrency(selectedConsultor.totalSales > 0 ? selectedConsultor.totalRevenue / selectedConsultor.totalSales : 0)}</p>
                </div>
                <div className="bg-emerald-50 rounded-lg p-3 md:p-4">
                  <p className="text-xs md:text-sm text-emerald-600 mb-1">Comissão Total</p>
                  <p className="text-lg md:text-xl font-bold text-emerald-600">{formatCurrency(selectedConsultor.commission)}</p>
                </div>
              </div>

              <h5 className="font-semibold text-gray-900 mb-3 text-sm md:text-base">Detalhamento por Modalidade</h5>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                  <div className="flex items-center gap-2 md:gap-3 min-w-0">
                    <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center flex-shrink-0">
                      <i className="ri-qr-code-line text-white text-sm"></i>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs md:text-sm font-medium text-gray-900">Pix (7%)</p>
                      <p className="text-xs text-gray-500 truncate">Base: {formatCurrency(selectedConsultor.pixAmount)}</p>
                    </div>
                  </div>
                  <span className="text-xs md:text-sm font-bold text-emerald-600 flex-shrink-0 ml-2">{formatCurrency(selectedConsultor.pixAmount * 0.07)}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-sky-50 rounded-lg border border-sky-100">
                  <div className="flex items-center gap-2 md:gap-3 min-w-0">
                    <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center flex-shrink-0">
                      <i className="ri-bank-card-line text-white text-sm"></i>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs md:text-sm font-medium text-gray-900">Cartão (6%)</p>
                      <p className="text-xs text-gray-500 truncate">Base: {formatCurrency(selectedConsultor.cartaoAmount)}</p>
                    </div>
                  </div>
                  <span className="text-xs md:text-sm font-bold text-sky-600 flex-shrink-0 ml-2">{formatCurrency(selectedConsultor.cartaoAmount * 0.06)}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-100">
                  <div className="flex items-center gap-2 md:gap-3 min-w-0">
                    <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center flex-shrink-0">
                      <i className="ri-file-text-line text-white text-sm"></i>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs md:text-sm font-medium text-gray-900">Boleto (2%)</p>
                      <p className="text-xs text-gray-500 truncate">Base: {formatCurrency(selectedConsultor.boletoAmount)}</p>
                    </div>
                  </div>
                  <span className="text-xs md:text-sm font-bold text-amber-600 flex-shrink-0 ml-2">{formatCurrency(selectedConsultor.boletoAmount * 0.02)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
