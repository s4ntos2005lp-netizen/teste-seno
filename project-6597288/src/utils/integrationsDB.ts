import { supabase } from './supabaseClient';

export interface IntegrationCredentials {
  apiKey?: string;
  apiSecret?: string;
  webhookUrl?: string;
  sheetId?: string;
  accessToken?: string;
}

export interface Integration {
  id: string;
  user_id: string;
  integration_type: string;
  credentials: IntegrationCredentials;
  status: 'connected' | 'disconnected' | 'error';
  created_at: string;
  updated_at: string;
}

// Salvar ou atualizar credenciais de integração
export async function saveIntegrationCredentials(
  userId: string,
  integrationType: string,
  credentials: IntegrationCredentials
): Promise<{ success: boolean; message: string; data?: Integration }> {
  try {
    const { data, error } = await supabase
      .from('integrations')
      .upsert({
        user_id: userId,
        integration_type: integrationType,
        credentials,
        status: 'connected',
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id,integration_type'
      })
      .select()
      .single();

    if (error) {
      return {
        success: false,
        message: `Erro ao salvar integração: ${error.message}`
      };
    }

    return {
      success: true,
      message: 'Integração salva com sucesso!',
      data
    };
  } catch (error: any) {
    return {
      success: false,
      message: `Erro ao salvar integração: ${error.message}`
    };
  }
}

// Buscar credenciais de integração
export async function getIntegrationCredentials(
  userId: string,
  integrationType: string
): Promise<{ success: boolean; data?: Integration; message?: string }> {
  try {
    const { data, error } = await supabase
      .from('integrations')
      .select('*')
      .eq('user_id', userId)
      .eq('integration_type', integrationType)
      .maybeSingle();

    if (error) {
      return {
        success: false,
        message: `Erro ao buscar integração: ${error.message}`
      };
    }

    return {
      success: true,
      data: data || undefined
    };
  } catch (error: any) {
    return {
      success: false,
      message: `Erro ao buscar integração: ${error.message}`
    };
  }
}

// Atualizar status da integração
export async function updateIntegrationStatus(
  userId: string,
  integrationType: string,
  status: 'connected' | 'disconnected' | 'error'
): Promise<{ success: boolean; message: string }> {
  try {
    const { error } = await supabase
      .from('integrations')
      .update({
        status,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', userId)
      .eq('integration_type', integrationType);

    if (error) {
      return {
        success: false,
        message: `Erro ao atualizar status: ${error.message}`
      };
    }

    return {
      success: true,
      message: 'Status atualizado com sucesso!'
    };
  } catch (error: any) {
    return {
      success: false,
      message: `Erro ao atualizar status: ${error.message}`
    };
  }
}

// Deletar integração
export async function deleteIntegration(
  userId: string,
  integrationType: string
): Promise<{ success: boolean; message: string }> {
  try {
    const { error } = await supabase
      .from('integrations')
      .delete()
      .eq('user_id', userId)
      .eq('integration_type', integrationType);

    if (error) {
      return {
        success: false,
        message: `Erro ao deletar integração: ${error.message}`
      };
    }

    return {
      success: true,
      message: 'Integração removida com sucesso!'
    };
  } catch (error: any) {
    return {
      success: false,
      message: `Erro ao deletar integração: ${error.message}`
    };
  }
}

// Buscar todas as integrações do usuário
export async function getAllUserIntegrations(
  userId: string
): Promise<{ success: boolean; data?: Integration[]; message?: string }> {
  try {
    const { data, error } = await supabase
      .from('integrations')
      .select('*')
      .eq('user_id', userId);

    if (error) {
      return {
        success: false,
        message: `Erro ao buscar integrações: ${error.message}`
      };
    }

    return {
      success: true,
      data: data || []
    };
  } catch (error: any) {
    return {
      success: false,
      message: `Erro ao buscar integrações: ${error.message}`
    };
  }
}
