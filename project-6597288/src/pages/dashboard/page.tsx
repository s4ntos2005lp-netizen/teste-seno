import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/feature/Sidebar';
import { useAuthContext } from '../../hooks/AuthContext';
import { supabase } from '../../utils/supabaseClient';
import { getSalesData, type SalesData } from '../../utils/salesData';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuthContext();
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [showEditModal, setShowEditModal] = useState(false);
  const [tempGoal, setTempGoal] = useState('');
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [animatedProgress, setAnimatedProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [salesData, setSalesData] = useState<SalesData | null>(null);
  const [savingGoal, setSavingGoal] = useState(false);
  const [goalSaved, setGoalSaved] = useState(false);

  const [goals, setGoals] = useState({
    today: 4000,
    week: 20000,
    month: 80000,
  });

  // Redirecionar se não autenticado
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [authLoading, user, navigate]);

  // Carregar metas do banco
  const loadGoals = useCallback(async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('user_goals')
        .select('period, goal_value')
        .eq('user_id', user.id);

      if (error) {
        console.error('Erro ao buscar metas:', error);
        return;
      }
      
      if (data && data.length > 0) {
        const newGoals = { ...goals };
        data.forEach((g: { period: string; goal_value: number }) => {
          if (g.period === 'today' || g.period === 'week' || g.period === 'month') {
            newGoals[g.period] = g.goal_value;
          }
        });
        setGoals(newGoals);
      }
    } catch (err) {
      console.error('Erro ao carregar metas:', err);
    }
  }, [user]);

  // Carregar dados reais
  const loadData = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const data = await getSalesData(user.id);
      setSalesData(data);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadGoals();
      loadData();
    }
  }, [user, loadGoals, loadData]);

  const revenueByPeriod = () => {
    if (!salesData) return 0;
    if (selectedPeriod === 'today') return salesData.todayRevenue;
    if (selectedPeriod === 'week') return salesData.weekRevenue;
    return salesData.monthRevenue;
  };

  const salesByPeriod = () => {
    if (!salesData) return 0;
    if (selectedPeriod === 'today') return salesData.todaySales;
    if (selectedPeriod === 'week') return salesData.weekSales;
    return salesData.monthSales;
  };

  const revenue = revenueByPeriod();
  const totalSalesPeriod = salesByPeriod();
  const activeGoal = goals[selectedPeriod as keyof typeof goals];
  const averageTicket = totalSalesPeriod > 0 ? revenue / totalSalesPeriod : 0;

  const now = new Date();
  const periodConfig: Record<string, { label: string; goalLabel: string; icon: string; elapsed: number; total: number; timeUnit: string }> = {
    today: {
      label: 'Hoje',
      goalLabel: 'Meta do Dia',
      icon: 'ri-sun-line',
      elapsed: now.getHours(),
      total: 24,
      timeUnit: 'horas',
    },
    week: {
      label: 'Últimos 7 dias',
      goalLabel: 'Meta da Semana',
      icon: 'ri-calendar-2-line',
      elapsed: now.getDay() || 7,
      total: 7,
      timeUnit: 'dias',
    },
    month: {
      label: 'Mês Atual',
      goalLabel: 'Meta do Mês',
      icon: 'ri-calendar-check-line',
      elapsed: now.getDate(),
      total: new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(),
      timeUnit: 'dias',
    },
  };

  const activePeriodConfig = periodConfig[selectedPeriod];
  const remaining = activePeriodConfig.total - activePeriodConfig.elapsed;
  const progressPercentage = activeGoal > 0 ? Math.round((revenue / activeGoal) * 100) : 0;
  const remainingToGoal = Math.max(activeGoal - revenue, 0);
  const dailyAverage = revenue / Math.max(activePeriodConfig.elapsed, 1);
  const projectedRevenue = Math.round(dailyAverage * activePeriodConfig.total);
  const expectedByNow = (activeGoal / activePeriodConfig.total) * activePeriodConfig.elapsed;
  const isOnTrack = revenue >= expectedByNow;

  const getGoalStatus = () => {
    if (progressPercentage >= 120) return { label: 'Acima da Meta', color: 'text-emerald-600', bg: 'bg-emerald-50', icon: 'ri-rocket-2-line' };
    if (progressPercentage >= 100) return { label: 'Meta Atingida', color: 'text-emerald-600', bg: 'bg-emerald-50', icon: 'ri-trophy-line' };
    if (progressPercentage >= 80) return { label: 'Quase Lá', color: 'text-sky-600', bg: 'bg-sky-50', icon: 'ri-fire-line' };
    if (revenue === 0) return { label: 'Sem Vendas', color: 'text-slate-500', bg: 'bg-slate-50', icon: 'ri-time-line' };
    if (isOnTrack) return { label: 'Em Dia', color: 'text-teal-600', bg: 'bg-teal-50', icon: 'ri-thumb-up-line' };
    return { label: 'Atrasado', color: 'text-amber-600', bg: 'bg-amber-50', icon: 'ri-alarm-warning-line' };
  };

  const goalStatus = getGoalStatus();

  // Cálculo de vendas necessárias para bater a meta do mês
  const monthGoal = goals.month;
  const monthRevenue = salesData?.monthRevenue || 0;
  const monthSales = salesData?.monthSales || 0;
  const monthTicket = monthSales > 0 ? monthRevenue / monthSales : 0;
  const remainingToMonthGoal = Math.max(monthGoal - monthRevenue, 0);
  const salesNeededForGoal = monthTicket > 0 ? Math.ceil(remainingToMonthGoal / monthTicket) : 0;
  const daysLeftInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate();
  const salesPerDayNeeded = daysLeftInMonth > 0 ? (salesNeededForGoal / daysLeftInMonth) : salesNeededForGoal;

  useEffect(() => {
    setAnimatedProgress(0);
    const timer = setTimeout(() => {
      setAnimatedProgress(progressPercentage);
    }, 100);
    return () => clearTimeout(timer);
  }, [progressPercentage, selectedPeriod]);

  useEffect(() => {
    setAlertDismissed(false);
  }, [selectedPeriod]);

  // Comissão
  const pixAmount = salesData?.pixAmount || 0;
  const cartaoAmount = salesData?.cartaoAmount || 0;
  const boletoAmount = salesData?.boletoAmount || 0;

  const commissionPix = pixAmount * 0.07;
  const commissionCartao = cartaoAmount * 0.06;
  const commissionBoleto = boletoAmount * 0.02;
  const totalCommission = commissionPix + commissionCartao + commissionBoleto;

  // Formas de pagamento
  const totalAllPayments = pixAmount + cartaoAmount + boletoAmount + (salesData?.dinheiroAmount || 0);
  const paymentMethods = [
    { name: 'Pix', value: totalAllPayments > 0 ? Math.round((pixAmount / totalAllPayments) * 100) : 0, amount: pixAmount, color: '#10B981' },
    { name: 'Cartão', value: totalAllPayments > 0 ? Math.round((cartaoAmount / totalAllPayments) * 100) : 0, amount: cartaoAmount, color: '#0EA5E9' },
    { name: 'Boleto', value: totalAllPayments > 0 ? Math.round((boletoAmount / totalAllPayments) * 100) : 0, amount: boletoAmount, color: '#F59E0B' },
    { name: 'Dinheiro', value: totalAllPayments > 0 ? Math.round(((salesData?.dinheiroAmount || 0) / totalAllPayments) * 100) : 0, amount: salesData?.dinheiroAmount || 0, color: '#8B5CF6' },
  ].filter(p => p.amount > 0 || totalAllPayments === 0);

  const commissionBreakdown = [
    { label: 'Pix (7%)', amount: commissionPix, color: '#10B981' },
    { label: 'Cartão (6%)', amount: commissionCartao, color: '#0EA5E9' },
    { label: 'Boleto (2%)', amount: commissionBoleto, color: '#F59E0B' },
  ];

  const periods = [
    { value: 'today', label: 'Hoje' },
    { value: 'week', label: '7 dias' },
    { value: 'month', label: 'Mês' },
  ];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const handleSaveGoal = async () => {
    const newGoal = parseFloat(tempGoal.replace(/\D/g, ''));
    if (newGoal > 0 && user) {
      setSavingGoal(true);
      try {
        // Verificar se já existe
        const { data: existing } = await supabase
          .from('user_goals')
          .select('id')
          .eq('user_id', user.id)
          .eq('period', selectedPeriod)
          .maybeSingle();

        if (existing) {
          await supabase
            .from('user_goals')
            .update({ goal_value: newGoal, updated_at: new Date().toISOString() })
            .eq('user_id', user.id)
            .eq('period', selectedPeriod);
        } else {
          await supabase
            .from('user_goals')
            .insert({ user_id: user.id, period: selectedPeriod, goal_value: newGoal });
        }

        setGoals(prev => ({ ...prev, [selectedPeriod]: newGoal }));
        setShowEditModal(false);
        setGoalSaved(true);
        setTimeout(() => setGoalSaved(false), 3000);
      } catch (err) {
        console.error('Erro ao salvar meta:', err);
      } finally {
        setSavingGoal(false);
      }
    }
  };

  const getProgressBarColor = () => {
    if (progressPercentage >= 120) return 'from-emerald-400 to-teal-500';
    if (progressPercentage >= 100) return 'from-emerald-400 to-emerald-500';
    if (progressPercentage >= 80) return 'from-sky-400 to-teal-500';
    if (revenue === 0) return 'from-slate-300 to-slate-400';
    return 'from-amber-400 to-orange-500';
  };

  const getAlertConfig = () => {
    if (revenue === 0) return { show: false, message: '', bg: '', border: '', text: '' };
    if (progressPercentage >= 120) {
      return { show: true, message: `🚀 Incrível! Você ultrapassou 120% da ${activePeriodConfig.goalLabel.toLowerCase()}!`, bg: 'bg-gradient-to-r from-emerald-50 to-teal-50', border: 'border-emerald-200', text: 'text-emerald-800' };
    }
    if (progressPercentage >= 100) {
      return { show: true, message: `🏆 Parabéns! ${activePeriodConfig.goalLabel} atingida com sucesso!`, bg: 'bg-gradient-to-r from-emerald-50 to-teal-50', border: 'border-emerald-200', text: 'text-emerald-800' };
    }
    if (progressPercentage >= 80) {
      return { show: true, message: `🔥 Você está a apenas ${100 - progressPercentage}% de atingir a ${activePeriodConfig.goalLabel.toLowerCase()}!`, bg: 'bg-gradient-to-r from-sky-50 to-teal-50', border: 'border-sky-200', text: 'text-sky-800' };
    }
    if (!isOnTrack) {
      return { show: true, message: '⚠️ Atenção: Faturamento abaixo do esperado para este período', bg: 'bg-gradient-to-r from-amber-50 to-orange-50', border: 'border-amber-200', text: 'text-amber-800' };
    }
    return { show: false, message: '', bg: '', border: '', text: '' };
  };

  const alertConfig = getAlertConfig();

  // Dados do gráfico
  const chartData = (salesData?.dailyData || []).map(d => ({
    day: d.day,
    realizado: d.value,
  }));

  // Últimos 7 dias para gráfico de barras
  const last7Days = chartData.slice(-7);

  if (authLoading || (!user && !authLoading)) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1e3a5f] mx-auto mb-4"></div>
          <p className="text-slate-500">Carregando...</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Sidebar />
        <main className="lg:ml-64 p-4 md:p-6 lg:p-8 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1e3a5f] mx-auto mb-4"></div>
            <p className="text-slate-500">Carregando dados...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <main className="lg:ml-64 p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header - Responsivo */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6 md:mb-8">
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-slate-900 mb-1">Olá, {profile?.name?.split(' ')[0] || 'Consultor'} 👋</h1>
              <p className="text-slate-500 text-xs md:text-sm">Dados reais baseados nas vendas enviadas</p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                onClick={loadData}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 text-sm font-medium hover:bg-slate-50 transition-all cursor-pointer whitespace-nowrap"
              >
                <i className="ri-refresh-line"></i>
                Atualizar
              </button>
              <div className="flex items-center gap-1 bg-white rounded-xl p-1.5 shadow-sm border border-slate-200">
                {periods.map((period) => (
                  <button
                    key={period.value}
                    onClick={() => setSelectedPeriod(period.value)}
                    className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                      selectedPeriod === period.value
                        ? 'bg-[#1e3a5f] text-white shadow-md'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {period.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Alerta */}
          {alertConfig.show && !alertDismissed && (
            <div className={`${alertConfig.bg} ${alertConfig.border} border rounded-xl p-3 md:p-4 mb-4 md:mb-6 flex items-center justify-between animate-fade-in`}>
              <span className={`${alertConfig.text} font-medium text-xs md:text-sm`}>{alertConfig.message}</span>
              <button onClick={() => setAlertDismissed(true)} className={`${alertConfig.text} hover:opacity-70 transition-opacity cursor-pointer flex-shrink-0 ml-2`}>
                <i className="ri-close-line text-lg md:text-xl"></i>
              </button>
            </div>
          )}

          {/* Aviso sem vendas */}
          {salesData && salesData.totalSales === 0 && (
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4 md:p-6 mb-4 md:mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <i className="ri-information-line text-amber-600 text-xl md:text-2xl"></i>
              </div>
              <div>
                <h3 className="font-semibold text-amber-900 mb-1 text-sm md:text-base">Nenhuma venda registrada ainda</h3>
                <p className="text-xs md:text-sm text-amber-700">Vá até <strong>&quot;Enviar Venda&quot;</strong> no menu lateral para registrar sua primeira venda. Os dados do dashboard serão atualizados automaticamente.</p>
              </div>
            </div>
          )}

          {/* Bloco de Meta - Responsivo */}
          <div className="bg-gradient-to-br from-[#1e3a5f] via-[#243f63] to-[#1e3a5f] rounded-2xl p-5 md:p-8 mb-6 md:mb-8 relative overflow-hidden">
            <div className="absolute inset-0 opacity-5">
              <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#f5941e] rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2"></div>
            </div>

            <div className="relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-5 md:mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-5 h-5 md:w-6 md:h-6 flex items-center justify-center">
                      <i className={`${activePeriodConfig.icon} text-slate-400 text-sm md:text-base`}></i>
                    </div>
                    <p className="text-slate-400 text-xs md:text-sm font-medium">{activePeriodConfig.goalLabel}</p>
                  </div>
                  <div className="flex flex-wrap items-baseline gap-2 md:gap-3">
                    <h2 className="text-2xl md:text-4xl font-bold text-white tracking-tight">{formatCurrency(activeGoal)}</h2>
                    <span className={`${goalStatus.bg} ${goalStatus.color} px-2 md:px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1`}>
                      <i className={goalStatus.icon}></i>
                      {goalStatus.label}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => { setTempGoal(activeGoal.toString()); setShowEditModal(true); }}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-white text-xs md:text-sm font-medium transition-all cursor-pointer whitespace-nowrap"
                >
                  <i className="ri-edit-line"></i>
                  Editar Meta
                </button>
              </div>

              <div className="mb-5 md:mb-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-slate-400 text-xs md:text-sm">Realizado:</span>
                    <span className="text-xl md:text-2xl font-bold text-[#f5941e]">{formatCurrency(revenue)}</span>
                  </div>
                  <span className="text-white font-bold text-base md:text-lg">{animatedProgress}%</span>
                </div>

                <div className="h-3 md:h-4 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${getProgressBarColor()} rounded-full transition-all duration-1000 ease-out relative`}
                    style={{ width: `${Math.min(animatedProgress, 100)}%` }}
                  >
                    {revenue > 0 && <div className="absolute inset-0 bg-white/20 animate-pulse"></div>}
                  </div>
                </div>

                <div className="relative h-6 mt-1">
                  <div className="absolute left-[80%] transform -translate-x-1/2 flex flex-col items-center">
                    <div className="w-0.5 h-2 bg-white/30"></div>
                    <span className="text-xs text-slate-500">80%</span>
                  </div>
                  <div className="absolute left-[100%] transform -translate-x-full flex flex-col items-center">
                    <div className="w-0.5 h-2 bg-white/30"></div>
                    <span className="text-xs text-slate-500">100%</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-6">
                <div className="bg-white/5 rounded-xl p-3 md:p-4 border border-white/10">
                  <div className="flex items-center gap-2 mb-1">
                    <i className="ri-funds-line text-[#f5941e] text-sm md:text-base"></i>
                    <span className="text-slate-400 text-xs">Faltam</span>
                  </div>
                  <p className="text-white font-bold text-base md:text-lg">{formatCurrency(remainingToGoal)}</p>
                </div>
                <div className="bg-white/5 rounded-xl p-3 md:p-4 border border-white/10">
                  <div className="flex items-center gap-2 mb-1">
                    <i className="ri-calendar-line text-sky-400 text-sm md:text-base"></i>
                    <span className="text-slate-400 text-xs">{activePeriodConfig.timeUnit === 'horas' ? 'Horas Restantes' : 'Dias Restantes'}</span>
                  </div>
                  <p className="text-white font-bold text-base md:text-lg">{remaining} {activePeriodConfig.timeUnit}</p>
                </div>
                <div className="bg-white/5 rounded-xl p-3 md:p-4 border border-white/10">
                  <div className="flex items-center gap-2 mb-1">
                    <i className="ri-line-chart-line text-emerald-400 text-sm md:text-base"></i>
                    <span className="text-slate-400 text-xs">Projeção</span>
                  </div>
                  <p className="text-white font-bold text-base md:text-lg">{formatCurrency(projectedRevenue)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Cards Principais - Responsivo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 mb-6 md:mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 md:p-5 hover:shadow-lg transition-all duration-300 group">
              <div className="flex items-center justify-between mb-3 md:mb-4">
                <div className="w-10 h-10 md:w-11 md:h-11 bg-gradient-to-br from-[#1e3a5f] to-[#2a4d7a] rounded-xl flex items-center justify-center shadow-lg shadow-[#1e3a5f]/20 group-hover:scale-110 transition-transform">
                  <i className="ri-money-dollar-circle-line text-white text-lg md:text-xl"></i>
                </div>
              </div>
              <p className="text-slate-500 text-xs font-medium mb-1">Faturamento</p>
              <p className="text-xl md:text-2xl font-bold text-slate-900">{formatCurrency(revenue)}</p>
              <p className="text-xs text-slate-400 mt-2">{activePeriodConfig.label}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 md:p-5 hover:shadow-lg transition-all duration-300 group">
              <div className="flex items-center justify-between mb-3 md:mb-4">
                <div className="w-10 h-10 md:w-11 md:h-11 bg-gradient-to-br from-[#f5941e] to-[#e0850f] rounded-xl flex items-center justify-center shadow-lg shadow-[#f5941e]/20 group-hover:scale-110 transition-transform">
                  <i className="ri-calendar-check-line text-white text-lg md:text-xl"></i>
                </div>
              </div>
              <p className="text-slate-500 text-xs font-medium mb-1">Faturamento Hoje</p>
              <p className="text-xl md:text-2xl font-bold text-slate-900">{formatCurrency(salesData?.todayRevenue || 0)}</p>
              <p className="text-xs text-slate-400 mt-2">{salesData?.todaySales || 0} vendas hoje</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 md:p-5 hover:shadow-lg transition-all duration-300 group">
              <div className="flex items-center justify-between mb-3 md:mb-4">
                <div className="w-10 h-10 md:w-11 md:h-11 bg-gradient-to-br from-teal-400 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20 group-hover:scale-110 transition-transform">
                  <i className="ri-shopping-bag-line text-white text-lg md:text-xl"></i>
                </div>
              </div>
              <p className="text-slate-500 text-xs font-medium mb-1">Total de Vendas</p>
              <p className="text-xl md:text-2xl font-bold text-slate-900">{totalSalesPeriod}</p>
              <p className="text-xs text-slate-400 mt-2">{activePeriodConfig.label}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 md:p-5 hover:shadow-lg transition-all duration-300 group">
              <div className="flex items-center justify-between mb-3 md:mb-4">
                <div className="w-10 h-10 md:w-11 md:h-11 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/20 group-hover:scale-110 transition-transform">
                  <i className="ri-ticket-line text-white text-lg md:text-xl"></i>
                </div>
              </div>
              <p className="text-slate-500 text-xs font-medium mb-1">Ticket Médio</p>
              <p className="text-xl md:text-2xl font-bold text-slate-900">{formatCurrency(averageTicket)}</p>
              {monthTicket > 0 && remainingToMonthGoal > 0 ? (
                <div className="mt-2 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <i className="ri-target-line text-amber-500 text-xs"></i>
                    <p className="text-xs text-slate-500">
                      Faltam <strong className="text-slate-700">{salesNeededForGoal} vendas</strong> p/ meta do mês
                    </p>
                  </div>
                  {daysLeftInMonth > 0 && (
                    <p className="text-xs text-slate-400 pl-4">
                      ≈ {salesPerDayNeeded.toFixed(1)} vendas/dia em {daysLeftInMonth} dias
                    </p>
                  )}
                </div>
              ) : remainingToMonthGoal <= 0 && monthSales > 0 ? (
                <div className="mt-2 flex items-center gap-1.5">
                  <i className="ri-trophy-line text-emerald-500 text-xs"></i>
                  <p className="text-xs text-emerald-600 font-medium">Meta do mês atingida!</p>
                </div>
              ) : (
                <p className="text-xs text-slate-400 mt-2">por venda</p>
              )}
            </div>
          </div>

          {/* Seção de Comissão - Responsivo */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 md:p-8 mb-6 md:mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 md:mb-8">
              <div className="flex items-center gap-3 md:gap-4">
                <div className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
                  <i className="ri-hand-coin-line text-white text-xl md:text-2xl"></i>
                </div>
                <div>
                  <h3 className="text-lg md:text-xl font-bold text-slate-900">Comissão do Vendedor</h3>
                  <p className="text-xs md:text-sm text-slate-500">Calculada com base nas vendas reais enviadas</p>
                </div>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs md:text-sm text-slate-500 mb-1">Total da Comissão</p>
                <p className="text-2xl md:text-3xl font-bold text-emerald-600">{formatCurrency(totalCommission)}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
              {/* Pix */}
              <div className="relative bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-5 md:p-6 border border-emerald-100 overflow-hidden group hover:shadow-lg transition-all duration-300">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-200/20 rounded-full blur-2xl transform translate-x-10 -translate-y-10"></div>
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-4 md:mb-5">
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-emerald-500 rounded-xl flex items-center justify-center shadow-md shadow-emerald-500/30 group-hover:scale-110 transition-transform">
                      <i className="ri-qr-code-line text-white text-lg md:text-xl"></i>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-base md:text-lg">Pix</h4>
                      <span className="text-xs font-semibold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">Porcentagem: 7%</span>
                    </div>
                  </div>
                  <div className="space-y-2 md:space-y-3 mb-4 md:mb-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs md:text-sm text-slate-500">Faturamento base</span>
                      <span className="text-xs md:text-sm font-semibold text-slate-800">{formatCurrency(pixAmount)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs md:text-sm text-slate-500">Porcentagem</span>
                      <span className="text-xs md:text-sm font-semibold text-slate-800">7%</span>
                    </div>
                    <div className="h-px bg-emerald-200"></div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs md:text-sm font-semibold text-slate-700">Comissão</span>
                      <span className="text-lg md:text-xl font-bold text-emerald-600">{formatCurrency(commissionPix)}</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs text-slate-400">Proporção do total</span>
                      <span className="text-xs font-semibold text-emerald-600">{totalCommission > 0 ? Math.round((commissionPix / totalCommission) * 100) : 0}%</span>
                    </div>
                    <div className="h-2.5 bg-emerald-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full transition-all duration-700" style={{ width: `${totalCommission > 0 ? (commissionPix / totalCommission) * 100 : 0}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Cartão */}
              <div className="relative bg-gradient-to-br from-sky-50 to-cyan-50 rounded-xl p-5 md:p-6 border border-sky-100 overflow-hidden group hover:shadow-lg transition-all duration-300">
                <div className="absolute top-0 right-0 w-32 h-32 bg-sky-200/20 rounded-full blur-2xl transform translate-x-10 -translate-y-10"></div>
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-4 md:mb-5">
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-sky-500 rounded-xl flex items-center justify-center shadow-md shadow-sky-500/30 group-hover:scale-110 transition-transform">
                      <i className="ri-bank-card-line text-white text-lg md:text-xl"></i>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-base md:text-lg">Cartão</h4>
                      <span className="text-xs font-semibold text-sky-600 bg-sky-100 px-2 py-0.5 rounded-full">Porcentagem: 6%</span>
                    </div>
                  </div>
                  <div className="space-y-2 md:space-y-3 mb-4 md:mb-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs md:text-sm text-slate-500">Faturamento base</span>
                      <span className="text-xs md:text-sm font-semibold text-slate-800">{formatCurrency(cartaoAmount)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs md:text-sm text-slate-500">Porcentagem</span>
                      <span className="text-xs md:text-sm font-semibold text-slate-800">6%</span>
                    </div>
                    <div className="h-px bg-sky-200"></div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs md:text-sm font-semibold text-slate-700">Comissão</span>
                      <span className="text-lg md:text-xl font-bold text-sky-600">{formatCurrency(commissionCartao)}</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs text-slate-400">Proporção do total</span>
                      <span className="text-xs font-semibold text-sky-600">{totalCommission > 0 ? Math.round((commissionCartao / totalCommission) * 100) : 0}%</span>
                    </div>
                    <div className="h-2.5 bg-sky-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-sky-400 to-sky-500 rounded-full transition-all duration-700" style={{ width: `${totalCommission > 0 ? (commissionCartao / totalCommission) * 100 : 0}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Boleto */}
              <div className="relative bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-5 md:p-6 border border-amber-100 overflow-hidden group hover:shadow-lg transition-all duration-300">
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-200/20 rounded-full blur-2xl transform translate-x-10 -translate-y-10"></div>
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-4 md:mb-5">
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-amber-500 rounded-xl flex items-center justify-center shadow-md shadow-amber-500/30 group-hover:scale-110 transition-transform">
                      <i className="ri-file-text-line text-white text-lg md:text-xl"></i>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-base md:text-lg">Boleto</h4>
                      <span className="text-xs font-semibold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">Porcentagem: 2%</span>
                    </div>
                  </div>
                  <div className="space-y-2 md:space-y-3 mb-4 md:mb-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs md:text-sm text-slate-500">Faturamento base</span>
                      <span className="text-xs md:text-sm font-semibold text-slate-800">{formatCurrency(boletoAmount)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs md:text-sm text-slate-500">Porcentagem</span>
                      <span className="text-xs md:text-sm font-semibold text-slate-800">2%</span>
                    </div>
                    <div className="h-px bg-amber-200"></div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs md:text-sm font-semibold text-slate-700">Comissão</span>
                      <span className="text-lg md:text-xl font-bold text-amber-600">{formatCurrency(commissionBoleto)}</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs text-slate-400">Proporção do total</span>
                      <span className="text-xs font-semibold text-amber-600">{totalCommission > 0 ? Math.round((commissionBoleto / totalCommission) * 100) : 0}%</span>
                    </div>
                    <div className="h-2.5 bg-amber-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full transition-all duration-700" style={{ width: `${totalCommission > 0 ? (commissionBoleto / totalCommission) * 100 : 0}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Resumo inferior - Responsivo */}
            <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl p-4 md:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 md:gap-8 w-full sm:w-auto">
                {commissionBreakdown.map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }}></div>
                    <div>
                      <span className="text-xs text-slate-500">{item.label}</span>
                      <p className="text-sm font-bold text-slate-800">{formatCurrency(item.amount)}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-3 bg-emerald-500 text-white px-5 md:px-6 py-3 rounded-xl w-full sm:w-auto justify-center">
                <i className="ri-hand-coin-line text-base md:text-lg"></i>
                <div>
                  <span className="text-xs text-emerald-100">Total</span>
                  <p className="text-base md:text-lg font-bold">{formatCurrency(totalCommission)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Gráfico + Rankings - Responsivo */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6 md:mb-8">
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-5 md:p-6">
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <div>
                  <h3 className="text-base md:text-lg font-semibold text-slate-900">Faturamento Diário</h3>
                  <p className="text-xs md:text-sm text-slate-500">Últimos 30 dias</p>
                </div>
              </div>

              {salesData && salesData.totalSales > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorRealizado" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="day" stroke="#94a3b8" style={{ fontSize: '10px' }} tickLine={false} />
                    <YAxis stroke="#94a3b8" style={{ fontSize: '10px' }} tickLine={false} tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '12px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}
                      formatter={(value: number) => [formatCurrency(value), 'Faturamento']}
                    />
                    <Area type="monotone" dataKey="realizado" stroke="#10B981" strokeWidth={2} fill="url(#colorRealizado)" dot={{ fill: '#10B981', r: 2, strokeWidth: 2, stroke: '#fff' }} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-[280px] text-slate-400">
                  <i className="ri-bar-chart-box-line text-4xl md:text-5xl mb-3"></i>
                  <p className="font-medium text-sm md:text-base">Sem dados para exibir</p>
                  <p className="text-xs md:text-sm">Envie vendas para ver o gráfico</p>
                </div>
              )}
            </div>

            <div className="space-y-6">
              {/* Top 5 Dias */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 md:p-5">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-7 h-7 md:w-8 md:h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                    <i className="ri-trophy-line text-amber-600 text-sm md:text-base"></i>
                  </div>
                  <h3 className="font-semibold text-slate-900 text-sm md:text-base">Top 5 Dias</h3>
                </div>
                {salesData && salesData.topDays.length > 0 ? (
                  <div className="space-y-3">
                    {salesData.topDays.map((day) => (
                      <div key={day.position} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                        <div className="flex items-center gap-2 md:gap-3">
                          <div className={`w-6 h-6 md:w-7 md:h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                            day.position === 1 ? 'bg-amber-400 text-white' :
                            day.position === 2 ? 'bg-slate-300 text-slate-700' :
                            day.position === 3 ? 'bg-amber-600 text-white' :
                            'bg-slate-100 text-slate-600'
                          }`}>
                            {day.position}º
                          </div>
                          <span className="text-xs md:text-sm text-slate-700 font-medium">{day.date}</span>
                        </div>
                        <span className="text-xs md:text-sm font-bold text-emerald-600">{formatCurrency(day.value)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-slate-400">
                    <i className="ri-trophy-line text-2xl md:text-3xl mb-2"></i>
                    <p className="text-xs md:text-sm">Sem dados ainda</p>
                  </div>
                )}
              </div>

              {/* Formas de Pagamento */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 md:p-5">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-7 h-7 md:w-8 md:h-8 bg-sky-100 rounded-lg flex items-center justify-center">
                    <i className="ri-bank-card-line text-sky-600 text-sm md:text-base"></i>
                  </div>
                  <h3 className="font-semibold text-slate-900 text-sm md:text-base">Formas de Pagamento</h3>
                </div>
                {totalAllPayments > 0 ? (
                  <div className="space-y-4">
                    {paymentMethods.filter(m => m.amount > 0).map((method) => (
                      <div key={method.name}>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs md:text-sm text-slate-700">{method.name}</span>
                          <span className="text-xs md:text-sm font-semibold text-slate-900">{method.value}%</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${method.value}%`, backgroundColor: method.color }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-slate-400">
                    <i className="ri-bank-card-line text-2xl md:text-3xl mb-2"></i>
                    <p className="text-xs md:text-sm">Sem dados ainda</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Gráfico de Barras - Últimos 7 dias */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 md:p-6">
            <div className="flex items-center justify-between mb-4 md:mb-6">
              <div>
                <h3 className="text-base md:text-lg font-semibold text-slate-900">Faturamento Diário</h3>
                <p className="text-xs md:text-sm text-slate-500">Últimos 7 dias</p>
              </div>
            </div>

            {salesData && salesData.totalSales > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={last7Days}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="day" stroke="#94a3b8" style={{ fontSize: '11px' }} tickLine={false} />
                  <YAxis stroke="#94a3b8" style={{ fontSize: '11px' }} tickLine={false} tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '12px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}
                    formatter={(value: number) => [formatCurrency(value), 'Faturamento']}
                  />
                  <Bar dataKey="realizado" fill="url(#barGradient)" radius={[8, 8, 0, 0]} maxBarSize={40} />
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" />
                      <stop offset="100%" stopColor="#0EA5E9" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-[220px] text-slate-400">
                <i className="ri-bar-chart-line text-4xl md:text-5xl mb-3"></i>
                <p className="font-medium text-sm md:text-base">Sem dados para exibir</p>
                <p className="text-xs md:text-sm">Envie vendas para ver o gráfico</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modal de Edição de Meta - Responsivo */}
      {showEditModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 md:p-8 animate-scale-in">
            <div className="flex items-center justify-between mb-5 md:mb-6">
              <h3 className="text-lg md:text-xl font-bold text-slate-900">Editar {activePeriodConfig.goalLabel}</h3>
              <button onClick={() => setShowEditModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors cursor-pointer">
                <i className="ri-close-line text-xl text-slate-500"></i>
              </button>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1 mb-5 md:mb-6">
              {[
                { key: 'today', label: 'Dia' },
                { key: 'week', label: 'Semana' },
                { key: 'month', label: 'Mês' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => { setSelectedPeriod(tab.key); setTempGoal(goals[tab.key as keyof typeof goals].toString()); }}
                  className={`flex-1 px-2 md:px-3 py-2 rounded-md text-xs md:text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                    selectedPeriod === tab.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="mb-5 md:mb-6">
              <label className="block text-xs md:text-sm font-medium text-slate-700 mb-2">Valor da {activePeriodConfig.goalLabel}</label>
              <div className="relative">
                <span className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-slate-500 font-medium text-sm md:text-base">R$</span>
                <input
                  type="text"
                  value={tempGoal}
                  onChange={(e) => setTempGoal(e.target.value.replace(/\D/g, ''))}
                  className="w-full pl-10 md:pl-12 pr-3 md:pr-4 py-3 md:py-4 text-lg md:text-xl font-bold text-slate-900 border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#1e3a5f] focus:border-[#1e3a5f] outline-none transition-all"
                  placeholder="0"
                />
              </div>
              <p className="text-xs md:text-sm text-slate-500 mt-2">Meta atual: {formatCurrency(activeGoal)}</p>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setShowEditModal(false)} className="flex-1 px-4 py-2.5 md:py-3 bg-slate-100 text-slate-700 rounded-xl text-sm md:text-base font-medium hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap">
                Cancelar
              </button>
              <button
                onClick={handleSaveGoal}
                disabled={savingGoal}
                className="flex-1 px-4 py-2.5 md:py-3 bg-[#1e3a5f] text-white rounded-xl text-sm md:text-base font-medium hover:bg-[#162d4a] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {savingGoal ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Salvando...
                  </>
                ) : (
                  'Salvar Meta'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast de meta salva */}
      {goalSaved && (
        <div className="fixed bottom-6 right-6 z-50 animate-fade-in">
          <div className="bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-3">
            <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
              <i className="ri-check-line text-white text-sm"></i>
            </div>
            <span className="text-sm font-medium">Meta salva com sucesso!</span>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scale-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in { animation: fade-in 0.3s ease-out; }
        .animate-scale-in { animation: scale-in 0.2s ease-out; }
      `}</style>
    </div>
  );
}
