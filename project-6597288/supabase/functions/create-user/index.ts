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
    console.log('🚀 [CREATE-USER] Função iniciada');

    // Autenticação via JWT
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Token de autenticação não fornecido');
    }

    // Cliente com permissões de serviço (bypassa RLS)
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    // Cliente normal para validar o usuário
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) {
      throw new Error('Usuário não autenticado');
    }

    console.log('✅ [CREATE-USER] Usuário autenticado:', user.id);

    // Recebe os dados do usuário
    const { userId } = await req.json();
    console.log('📦 [CREATE-USER] User ID recebido:', userId);

    if (!userId) {
      throw new Error('User ID não fornecido');
    }

    // Verifica se já existe na tabela users
    const { data: existingUser, error: checkError } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('id', userId)
      .maybeSingle();

    if (checkError) {
      console.error('❌ [CREATE-USER] Erro ao verificar usuário:', checkError);
      throw new Error(`Erro ao verificar usuário: ${checkError.message}`);
    }

    if (existingUser) {
      console.log('✅ [CREATE-USER] Usuário já existe');
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Usuário já existe',
          exists: true
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('📝 [CREATE-USER] Buscando dados da conta...');

    // Busca dados da conta
    const { data: accountData, error: accountError } = await supabaseAdmin
      .from('user_accounts')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (accountError) {
      console.error('❌ [CREATE-USER] Erro ao buscar conta:', accountError);
      throw new Error(`Erro ao buscar conta: ${accountError.message}`);
    }

    if (!accountData) {
      console.error('❌ [CREATE-USER] Conta não encontrada');
      throw new Error('Conta não encontrada');
    }

    console.log('✅ [CREATE-USER] Conta encontrada:', accountData.email);
    console.log('📝 [CREATE-USER] Criando usuário na tabela users...');

    // Cria o usuário usando o cliente admin (bypassa RLS)
    const { error: insertError } = await supabaseAdmin
      .from('users')
      .insert([
        {
          id: accountData.id,
          email: accountData.email,
          name: accountData.name,
          role: accountData.role,
          password_hash: accountData.password_hash,
          created_at: accountData.created_at || new Date().toISOString(),
        },
      ]);

    if (insertError) {
      console.error('❌ [CREATE-USER] Erro ao criar usuário:', insertError);
      throw new Error(`Erro ao criar usuário: ${insertError.message}`);
    }

    console.log('✅ [CREATE-USER] Usuário criado com sucesso!');

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Usuário criado com sucesso!',
        exists: false
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('❌ [CREATE-USER] Erro:', error);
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