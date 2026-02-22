import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { supabase } from '../utils/supabaseClient';

interface IntegrationContextType {
  isGoogleSheetsConnected: boolean;
  checkIntegration: () => Promise<void>;
  loading: boolean;
}

const IntegrationContext = createContext<IntegrationContextType | null>(null);

export function IntegrationProvider({ children }: { children: ReactNode }) {
  const [isGoogleSheetsConnected, setIsGoogleSheetsConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const checkIntegration = async () => {
    try {
      const userStr = localStorage.getItem('user');
      
      if (!userStr) {
        console.log('❌ [CONTEXTO] Nenhum usuário logado');
        setIsGoogleSheetsConnected(false);
        setLoading(false);
        setCurrentUserId(null);
        return;
      }

      const user = JSON.parse(userStr);
      if (!user || !user.id) {
        console.log('❌ [CONTEXTO] Usuário inválido');
        setIsGoogleSheetsConnected(false);
        setLoading(false);
        setCurrentUserId(null);
        return;
      }

      if (currentUserId && currentUserId !== user.id) {
        console.log('🔄 [CONTEXTO] Usuário mudou, resetando estado');
        setIsGoogleSheetsConnected(false);
      }
      
      setCurrentUserId(user.id);

      console.log('🔍 [CONTEXTO] Verificando integração para usuário:', user.id);

      try {
        const { data, error } = await supabase
          .from('integrations')
          .select('*')
          .eq('user_id', user.id)
          .eq('integration_type', 'google_sheets')
          .maybeSingle();

        if (error && error.code !== 'PGRST116') {
          console.error('❌ [CONTEXTO] Erro ao verificar integração:', error);
          
          // Se for erro de rede, mantém o estado atual
          if (error.message?.includes('fetch') || error.message?.includes('network') || error.message?.includes('abort')) {
            console.log('⚠️ [CONTEXTO] Erro de rede/timeout detectado, mantendo estado atual');
            setLoading(false);
            return;
          }
          
          setIsGoogleSheetsConnected(false);
          setLoading(false);
          return;
        }

        const isConnected = !!(data && data.status === 'connected');
        console.log('📊 [CONTEXTO] Status da integração:', isConnected ? '✅ CONECTADO' : '❌ DESCONECTADO');
        
        setIsGoogleSheetsConnected(isConnected);
        setLoading(false);
      } catch (fetchError: any) {
        // Tratamento específico para erros de rede
        if (fetchError.name === 'AbortError' || fetchError.message?.includes('abort')) {
          console.log('⏱️ [CONTEXTO] Timeout/Abort detectado, mantendo estado atual');
        } else if (fetchError.message?.includes('fetch')) {
          console.log('🌐 [CONTEXTO] Erro de rede detectado, mantendo estado atual');
        } else {
          console.error('❌ [CONTEXTO] Erro desconhecido:', fetchError);
        }
        
        // Mantém o estado atual em caso de erro de rede
        setLoading(false);
      }
    } catch (err) {
      console.error('❌ [CONTEXTO] Erro ao verificar integração:', err);
      setIsGoogleSheetsConnected(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('🚀 [CONTEXTO] IntegrationContext montado');
    checkIntegration();
    
    // Verificação periódica a cada 10 segundos (reduzido para evitar sobrecarga)
    const interval = setInterval(() => {
      console.log('⏰ [CONTEXTO] Verificação periódica');
      checkIntegration();
    }, 10000);

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'user') {
        console.log('👤 [CONTEXTO] Usuário mudou no localStorage');
        checkIntegration();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);

    const handleCustomEvent = () => {
      console.log('🔔 [CONTEXTO] Evento customizado recebido');
      checkIntegration();
    };
    
    window.addEventListener('integrationUpdated', handleCustomEvent);

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('integrationUpdated', handleCustomEvent);
    };
  }, []);

  const contextValue: IntegrationContextType = {
    isGoogleSheetsConnected,
    checkIntegration,
    loading,
  };

  return (
    <IntegrationContext.Provider value={contextValue}>
      {children}
    </IntegrationContext.Provider>
  );
}

export function useIntegration() {
  const context = useContext(IntegrationContext);
  if (!context) {
    throw new Error('useIntegration deve ser usado dentro de IntegrationProvider');
  }
  return context;
}
