import { supabase } from '../utils/supabaseClient';

export interface UserData {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'consultor';
  created_at: string;
}

// Adicionar alias para compatibilidade
export type UserProfile = UserData;

const STORAGE_KEY = 'auth_user';

// Salt fixo para adicionar segurança extra
const SALT = 'seno-app-2024-secure-salt';

// Função auxiliar para criar hash da senha
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  // Adiciona o salt à senha antes de fazer o hash
  const data = encoder.encode(password + SALT);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

const auth = {
  signIn: async (email: string, password: string) => {
    try {
      console.log('🔐 [LOGIN] Iniciando login para:', email);

      // Hash da senha usando a função nativa
      const passwordHash = await hashPassword(password);
      console.log('🔑 [LOGIN] Hash da senha gerado');

      // Buscar usuário na tabela user_accounts
      console.log('🔍 [LOGIN] Buscando usuário na tabela user_accounts...');
      const { data: accounts, error: accountError } = await supabase
        .from('user_accounts')
        .select('*')
        .eq('email', email)
        .maybeSingle();

      if (accountError) {
        console.error('❌ [LOGIN] Erro ao buscar usuário:', accountError);
        throw new Error('Erro ao buscar usuário. Tente novamente.');
      }

      if (!accounts) {
        console.error('❌ [LOGIN] Usuário não encontrado');
        throw new Error('Email ou senha incorretos.');
      }

      console.log('✅ [LOGIN] Usuário encontrado:', accounts.email);

      // Verificar se a senha está correta (comparando os hashes)
      if (accounts.password_hash !== passwordHash) {
        console.error('❌ [LOGIN] Senha incorreta');
        throw new Error('Senha incorreta. Verifique e tente novamente.');
      }

      console.log('✅ [LOGIN] Senha verificada com sucesso!');

      const userData: UserData = {
        id: accounts.id,
        email: accounts.email,
        name: accounts.name,
        role: accounts.role,
        created_at: accounts.created_at,
      };

      // Salvar no localStorage
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
      console.log('✅ [LOGIN] Login realizado com sucesso!');

      return {
        user: userData,
        profile: { role: accounts.role },
      };
    } catch (error) {
      console.error('❌ [LOGIN] Erro no login:', error);
      throw error;
    }
  },

  signUp: async (email: string, password: string, name: string) => {
    console.log('🔐 [AUTH] Iniciando cadastro...');

    // Gerar hash da senha
    const passwordHash = await hashPassword(password);

    // ✅ PASSO 1: Criar conta em user_accounts
    const { data: accountData, error: accountError } = await supabase
      .from('user_accounts')
      .insert([
        {
          email,
          name,
          password_hash: passwordHash,
          role: 'user',
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (accountError) {
      console.error('❌ [AUTH] Erro ao criar conta:', accountError);
      if (accountError.code === '23505') {
        throw new Error('Este e-mail já está cadastrado');
      }
      throw new Error('Erro ao criar conta. Tente novamente.');
    }

    console.log('✅ [AUTH] Conta criada em user_accounts:', accountData.id);

    // ✅ PASSO 2: Criar registro em users
    const { error: userError } = await supabase.from('users').insert([
      {
        id: accountData.id,
        email: accountData.email,
        name: accountData.name,
        role: accountData.role,
        password_hash: accountData.password_hash,
        created_at: accountData.created_at,
      },
    ]);

    if (userError) {
      console.error('❌ [AUTH] Erro ao criar usuário em users:', userError);
      // Se falhar, remove a conta criada
      await supabase.from('user_accounts').delete().eq('id', accountData.id);
      throw new Error('Erro ao finalizar cadastro. Tente novamente.');
    }

    console.log('✅ [AUTH] Usuário criado em users com sucesso!');
    console.log('✅ [AUTH] Cadastro completo! Você já pode fazer login.');
  },

  signOut: async (): Promise<void> => {
    localStorage.removeItem(STORAGE_KEY);
    console.log('👋 [LOGOUT] Logout realizado');
  },

  getCurrentUser: (): UserData | null => {
    const userStr = localStorage.getItem(STORAGE_KEY);
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },
};

// Exportar como hook para compatibilidade
export function useAuth() {
  return auth;
}

export default auth;
