import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    console.log('🚀 [EDGE] Função iniciada');

    // Autenticação via JWT
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Token de autenticação não fornecido');
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) {
      throw new Error('Usuário não autenticado');
    }

    console.log('✅ [EDGE] Usuário autenticado:', user.id);

    // Recebe os dados da venda
    const { vendaData } = await req.json();
    console.log('📦 [EDGE] Dados recebidos:', vendaData);

    if (!vendaData) {
      throw new Error('Dados da venda não fornecidos');
    }

    // Busca a integração do usuário
    console.log('🔍 [EDGE] Buscando integração para userId:', user.id);
    
    const { data: integration, error: integrationError } = await supabaseClient
      .from('integrations')
      .select('*')
      .eq('user_id', user.id)
      .eq('integration_type', 'google_sheets')
      .maybeSingle();

    if (integrationError) {
      console.error('❌ [EDGE] Erro ao buscar integração:', integrationError);
      throw new Error(`Erro ao buscar integração: ${integrationError.message}`);
    }

    if (!integration || integration.status !== 'connected') {
      console.log('⚠️ [EDGE] Integração não encontrada ou não conectada');
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Google Sheets não está conectado' 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('✅ [EDGE] Integração encontrada:', integration);

    const { sheetId } = integration.credentials;
    
    if (!sheetId) {
      throw new Error('ID da planilha não configurado');
    }

    console.log('📤 [EDGE] Iniciando sincronização com Google Sheets...');
    console.log('📋 [EDGE] Sheet ID:', sheetId);

    // Prepara os dados para enviar
    const rowData = [
      new Date().toLocaleString('pt-BR'),
      vendaData.nome || '',
      vendaData.cpf || '',
      vendaData.telefone || '',
      vendaData.email || '',
      vendaData.consultor || '',
      vendaData.produto || '',
      vendaData.valor || '',
      vendaData.formaPagamento || '',
      vendaData.dataVenda || '',
      vendaData.dataPrimeiroPagamento || '',
      vendaData.codigoCheckout || '',
      vendaData.numeroAutorizacao || '',
      vendaData.classificacao || '',
      vendaData.valorEntrada || '',
      vendaData.parcelas || '',
      vendaData.quantidadeCursos || '',
      vendaData.precoPorCurso || '',
      vendaData.codigoCrm || '',
      vendaData.observacoes || ''
    ];

    console.log('📦 [EDGE] Dados preparados para envio:', rowData);

    // Usa a API do Google Sheets via Apps Script Web App
    const googleApiKey = Deno.env.get('GOOGLE_API_KEY');
    
    if (!googleApiKey) {
      console.log('⚠️ [EDGE] Google API Key não configurada - salvando apenas no banco');
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Venda salva no banco. Configure a API do Google para sincronizar com Sheets.' 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Adiciona linha na planilha usando Google Sheets API
    const sheetsUrl = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/A:A:append?valueInputOption=USER_ENTERED&key=${googleApiKey}`;
    
    console.log('🌐 [EDGE] URL da API:', sheetsUrl);

    const sheetsResponse = await fetch(sheetsUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: [rowData]
      })
    });

    console.log('📡 [EDGE] Status da resposta:', sheetsResponse.status);

    if (!sheetsResponse.ok) {
      const errorText = await sheetsResponse.text();
      console.error('❌ [EDGE] Erro na resposta:', errorText);
      throw new Error(`Erro ao enviar para Google Sheets: ${errorText}`);
    }

    const result = await sheetsResponse.json();
    console.log('✅ [EDGE] Resposta do Google Sheets:', result);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Dados sincronizados com sucesso!',
        details: result
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('❌ [EDGE] Erro:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        message: error.message || 'Erro desconhecido',
        error: error.toString()
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});