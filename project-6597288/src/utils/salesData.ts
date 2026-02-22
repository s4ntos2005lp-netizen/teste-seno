// Utilitário para calcular dados reais de vendas a partir do Supabase (por usuário)
import { supabase } from './supabaseClient';

export interface SalesData {
  totalRevenue: number;
  totalSales: number;
  averageTicket: number;
  pixAmount: number;
  cartaoAmount: number;
  boletoAmount: number;
  dinheiroAmount: number;
  pixCount: number;
  cartaoCount: number;
  boletoCount: number;
  dinheiroCount: number;
  todayRevenue: number;
  todaySales: number;
  weekRevenue: number;
  weekSales: number;
  monthRevenue: number;
  monthSales: number;
  dailyData: { day: string; value: number }[];
  topDays: { date: string; value: number; position: number }[];
}

interface SaleRow {
  id: string;
  user_id: string;
  valor: number;
  pagamento: string;
  created_at: string;
  data: string;
}

/**
 * Busca as vendas de um usuário e calcula os indicadores de performance.
 *
 * @param userId - ID do usuário cujas vendas devem ser analisadas
 * @returns Um objeto contendo todos os cálculos necessários
 *
 * @throws Erro caso a chamada ao Supabase falhe
 */
export async function getSalesData(userId: string): Promise<SalesData> {
  // 1️⃣ Busca as vendas do usuário no Supabase
  const { data: sales, error } = await supabase
    .from('sales')
    .select('id, user_id, valor, pagamento, created_at, data')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    // Propagamos o erro para que o chamador possa tratar adequadamente
    console.error('Erro ao buscar vendas:', error);
    throw new Error('Falha ao buscar vendas do Supabase');
  }

  // Garante que `rows` seja sempre um array, mesmo que a query retorne null/undefined
  const rows: SaleRow[] = sales ?? [];

  // 2️⃣ Definição dos limites de tempo
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekStart = new Date(todayStart);
  weekStart.setDate(weekStart.getDate() - 7); // últimos 7 dias (incluindo hoje)
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1); // início do mês corrente

  // 3️⃣ Variáveis acumuladoras
  let totalRevenue = 0;
  let pixAmount = 0;
  let cartaoAmount = 0;
  let boletoAmount = 0;
  let dinheiroAmount = 0;

  let pixCount = 0;
  let cartaoCount = 0;
  let boletoCount = 0;
  let dinheiroCount = 0;

  let todayRevenue = 0;
  let todaySales = 0;
  let weekRevenue = 0;
  let weekSales = 0;
  let monthRevenue = 0;
  let monthSales = 0;

  const dailyMap: Record<string, number> = {};

  // 4️⃣ Processamento de cada linha
  for (const row of rows) {
    const valor = Number(row.valor) || 0;
    totalRevenue += valor;

    const pagamento = (row.pagamento ?? '').toLowerCase();

    if (pagamento === 'pix') {
      pixAmount += valor;
      pixCount++;
    } else if (
      pagamento === 'cartao' ||
      pagamento === 'cartão' ||
      pagamento.includes('cart')
    ) {
      cartaoAmount += valor;
      cartaoCount++;
    } else if (pagamento === 'boleto' || pagamento === 'boleto_a_vista') {
      boletoAmount += valor;
      boletoCount++;
    } else if (pagamento === 'dinheiro') {
      dinheiroAmount += valor;
      dinheiroCount++;
    }

    // Usa `created_at` (timestamp da venda) para calcular períodos
    const createdAt = new Date(row.created_at);

    if (createdAt >= todayStart) {
      todayRevenue += valor;
      todaySales++;
    }
    if (createdAt >= weekStart) {
      weekRevenue += valor;
      weekSales++;
    }
    if (createdAt >= monthStart) {
      monthRevenue += valor;
      monthSales++;
    }

    // Agrupa por dia (formato DD/MM) para o gráfico diário
    const dayKey = `${createdAt
      .getDate()
      .toString()
      .padStart(2, '0')}/${(createdAt.getMonth() + 1)
      .toString()
      .padStart(2, '0')}`;
    dailyMap[dayKey] = (dailyMap[dayKey] ?? 0) + valor;
  }

  // 5️⃣ Monta o array de dados diários dos últimos 30 dias
  const dailyData: { day: string; value: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = `${d
      .getDate()
      .toString()
      .padStart(2, '0')}/${(d.getMonth() + 1)
      .toString()
      .padStart(2, '0')}`;
    dailyData.push({ day: key, value: dailyMap[key] ?? 0 });
  }

  // 6️⃣ Top 5 dias com maior faturamento
  const topDays = Object.entries(dailyMap)
    .map(([date, value]) => ({ date, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)
    .map((item, index) => ({ ...item, position: index + 1 }));

  // 7️⃣ Métricas finais
  const totalSales = rows.length;
  const averageTicket = totalSales > 0 ? totalRevenue / totalSales : 0;

  // 8️⃣ Retorno consolidado
  return {
    totalRevenue,
    totalSales,
    averageTicket,
    pixAmount,
    cartaoAmount,
    boletoAmount,
    dinheiroAmount,
    pixCount,
    cartaoCount,
    boletoCount,
    dinheiroCount,
    todayRevenue,
    todaySales,
    weekRevenue,
    weekSales,
    monthRevenue,
    monthSales,
    dailyData,
    topDays,
  };
}
