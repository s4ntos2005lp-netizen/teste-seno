import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useIntegration } from '../../hooks/IntegrationContext';
import Sidebar from '../../components/feature/Sidebar';
import { supabase } from '../../utils/supabaseClient';

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: string;
  isConnected: boolean;
  lastSync?: string;
}

export default function IntegracoesPage() {
  const { user } = useAuth();
  const userId = user?.id || '';
  const { isGoogleSheetsConnected, checkIntegration } = useIntegration();

  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      id: 'google_sheets',
      name: 'Google Sheets',
      description: 'Sincronize suas vendas automaticamente com o Google Sheets',
      icon: 'ri-file-excel-2-line',
      isConnected: false,
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [spreadsheetId, setSpreadsheetId] = useState('');
  const [lastSync, setLastSync] = useState<string | undefined>(undefined);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [successToastMessage, setSuccessToastMessage] = useState('');

  useEffect(() => {
    console.log('🔄 [PÁGINA] Sincronizando com contexto:', isGoogleSheetsConnected);
    
    setIntegrations(prev => prev.map(int => 
      int.id === 'google_sheets' 
        ? { ...int, isConnected: isGoogleSheetsConnected, lastSync: isGoogleSheetsConnected ? lastSync : undefined }
        : int
    ));

    if (isGoogleSheetsConnected && userId) {
      loadIntegrationStatus();
    }
  }, [isGoogleSheetsConnected, userId]);

  useEffect(() => {
    if (userId) {
      console.log('📄 [PÁGINA] Montada - carregando dados');
      loadIntegrationStatus();
    }
  }, [userId]);

  const loadIntegrationStatus = async () => {
    if (!userId) return;

    try {
      console.log('📊 [PÁGINA] Carregando status para usuário:', userId);
      
      const { data, error } = await supabase
        .from('integrations')
        .select('*')
        .eq('user_id', userId)
        .eq('integration_type', 'google_sheets')
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        console.error('❌ [PÁGINA] Erro ao carregar:', error);
        return;
      }

      console.log('📥 [PÁGINA] Dados recebidos:', data);

      if (data && data.status === 'connected') {
        const syncTime = data.updated_at ? new Date(data.updated_at).toLocaleString('pt-BR') : 'Agora mesmo';
        setLastSync(syncTime);
        
        setIntegrations(prev => prev.map(int => 
          int.id === 'google_sheets' 
            ? { ...int, isConnected: true, lastSync: syncTime }
            : int
        ));
        
        console.log('✅ [PÁGINA] Integração conectada, última sync:', syncTime);
      } else {
        setLastSync(undefined);
        
        setIntegrations(prev => prev.map(int => 
          int.id === 'google_sheets' 
            ? { ...int, isConnected: false, lastSync: undefined }
            : int
        ));
        
        console.log('❌ [PÁGINA] Integração não conectada');
      }
    } catch (error) {
      console.error('❌ [PÁGINA] Erro:', error);
    }
  };

  const handleConnect = (integrationId: string) => {
    if (integrationId === 'google_sheets') {
      setIsModalOpen(true);
    }
  };

  const handleDisconnect = async (integrationId: string) => {
    if (integrationId === 'google_sheets') {
      try {
        console.log('🗑️ [PÁGINA] Desconectando integração');
        
        const { error } = await supabase
          .from('integrations')
          .delete()
          .eq('user_id', userId)
          .eq('integration_type', 'google_sheets');

        if (error) throw error;

        console.log('✅ [PÁGINA] Integração desconectada');

        setLastSync(undefined);
        setSpreadsheetId('');

        window.dispatchEvent(new Event('integrationUpdated'));
        
        await checkIntegration();

        setSuccessToastMessage('✅ Google Sheets desconectado!');
        setShowSuccessToast(true);
        setTimeout(() => setShowSuccessToast(false), 3000);
      } catch (error) {
        console.error('❌ [PÁGINA] Erro ao desconectar:', error);
        alert('Erro ao desconectar integração');
      }
    }
  };

  const saveIntegrationCredentials = async (
    userId: string,
    integrationType: string,
    credentials: any
  ) => {
    try {
      console.log('💾 [PÁGINA] Salvando credenciais:', { userId, integrationType });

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
        .maybeSingle();

      if (error) {
        console.error('❌ [PÁGINA] Erro ao salvar:', error);
        throw error;
      }

      console.log('✅ [PÁGINA] Credenciais salvas com sucesso!', data);
      return { success: true, data };
    } catch (error: any) {
      console.error('❌ [PÁGINA] Erro ao salvar:', error);
      return { success: false, message: error.message };
    }
  };

  const handleSaveIntegration = async () => {
    if (!spreadsheetId) {
      setTestResult({ success: false, message: 'Preencha o ID da planilha!' });
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    try {
      console.log('💾 [PÁGINA] Salvando integração');

      const result = await saveIntegrationCredentials(userId, 'google_sheets', {
        sheetId: spreadsheetId
      });

      if (result.success) {
        console.log('✅ [PÁGINA] Integração salva!');
        
        const syncTime = 'Agora mesmo';
        setLastSync(syncTime);
        
        setIntegrations(prev => prev.map(int => 
          int.id === 'google_sheets' 
            ? { ...int, isConnected: true, lastSync: syncTime }
            : int
        ));
        
        setIsModalOpen(false);

        window.dispatchEvent(new Event('integrationUpdated'));
        
        await checkIntegration();

        setSuccessToastMessage('✅ Google Sheets conectado com sucesso!');
        setShowSuccessToast(true);
        setTimeout(() => setShowSuccessToast(false), 5000);
      } else {
        console.error('❌ [PÁGINA] Erro ao salvar:', result.message);
        setTestResult({ success: false, message: result.message || 'Erro ao salvar integração' });
      }
    } catch (error: any) {
      console.error('❌ [PÁGINA] Erro:', error);
      setTestResult({ 
        success: false, 
        message: `Erro ao conectar: ${error.message}`
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 ml-64">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Integrações</h1>
            <p className="text-gray-600">Conecte suas ferramentas favoritas e automatize seu fluxo de trabalho</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {integrations.map((integration) => (
              <div
                key={integration.id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-teal-600 rounded-lg flex items-center justify-center">
                    <i className={`${integration.icon} text-2xl text-white`}></i>
                  </div>
                  {integration.isConnected && (
                    <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                      Conectado
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-semibold text-gray-900 mb-2">{integration.name}</h3>
                <p className="text-sm text-gray-600 mb-4">{integration.description}</p>

                {integration.lastSync && (
                  <p className="text-xs text-gray-500 mb-4">
                    Última sincronização: {integration.lastSync}
                  </p>
                )}

                <div className="flex gap-2">
                  {!integration.isConnected ? (
                    <button
                      onClick={() => handleConnect(integration.id)}
                      className="flex-1 px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors font-medium text-sm whitespace-nowrap cursor-pointer"
                    >
                      Conectar
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => handleConnect(integration.id)}
                        className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium text-sm whitespace-nowrap cursor-pointer"
                      >
                        Configurar
                      </button>
                      <button
                        onClick={() => handleDisconnect(integration.id)}
                        className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium text-sm whitespace-nowrap cursor-pointer"
                      >
                        Desconectar
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Configurar Google Sheets</h2>
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    setTestResult(null);
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                >
                  <i className="ri-close-line text-2xl"></i>
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                  <i className="ri-information-line"></i>
                  Como configurar (método simplificado):
                </h3>
                <ol className="text-sm text-blue-800 space-y-2 ml-5 list-decimal">
                  <li>Abra sua planilha do Google Sheets</li>
                  <li>Copie o <strong>ID da planilha</strong> da URL</li>
                  <li>Cole o ID abaixo</li>
                  <li>Clique em "Conectar"</li>
                  <li>Pronto! As vendas serão salvas automaticamente</li>
                </ol>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ID da Planilha:
                  </label>
                  <input
                    type="text"
                    value={spreadsheetId}
                    onChange={(e) => setSpreadsheetId(e.target.value)}
                    placeholder="Ex: 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Encontre o ID na URL da planilha: docs.google.com/spreadsheets/d/<strong>ID_AQUI</strong>/edit
                  </p>
                </div>
              </div>

              {testResult && (
                <div className={`mt-4 p-4 rounded-lg ${testResult.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                  <p className={`text-sm whitespace-pre-line ${testResult.success ? 'text-green-800' : 'text-red-800'}`}>
                    {testResult.message}
                  </p>
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleSaveIntegration}
                  disabled={isTesting}
                  className="flex-1 px-6 py-3 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
                >
                  {isTesting ? (
                    <span className="flex items-center justify-center gap-2">
                      <i className="ri-loader-4-line animate-spin"></i>
                      Conectando...
                    </span>
                  ) : (
                    'Conectar'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showSuccessToast && (
        <div className="fixed bottom-8 right-8 bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 animate-slide-up z-50">
          <i className="ri-checkbox-circle-line text-2xl"></i>
          <span className="font-medium">{successToastMessage}</span>
        </div>
      )}
    </div>
  );
}
