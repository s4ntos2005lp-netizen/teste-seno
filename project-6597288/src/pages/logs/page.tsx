import { useState, useEffect } from 'react';
import Sidebar from '../../components/feature/Sidebar';
import { getLogsByUser, clearAllLogs, type LogEntry } from '../../utils/logsDB';
import { useAuth } from '../../hooks/useAuth';

export default function LogsPage() {
  const { getCurrentUser } = useAuth();
  const [selectedFilter, setSelectedFilter] = useState('todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    setIsLoading(true);
    try {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        console.error('Usuário não está logado');
        setLogs([]);
        setIsLoading(false);
        return;
      }
      
      // ✅ Buscar apenas logs do usuário atual
      const logsData = await getLogsByUser(currentUser.id);
      setLogs(logsData);
    } catch (error) {
      console.error('Erro ao carregar logs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearLogs = async () => {
    if (window.confirm('Tem certeza que deseja limpar todos os logs? Esta ação não pode ser desfeita.')) {
      try {
        await clearAllLogs();
        setLogs([]);
        alert('Todos os logs foram removidos com sucesso!');
      } catch (error) {
        console.error('Erro ao limpar logs:', error);
        alert('Erro ao limpar logs. Tente novamente.');
      }
    }
  };

  const filteredLogs = logs.filter(log => {
    const matchesFilter = selectedFilter === 'todos' || log.status === selectedFilter;
    const matchesSearch = 
      log.cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.produto.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sucesso':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'erro':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'pendente':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sucesso':
        return 'ri-checkbox-circle-fill';
      case 'erro':
        return 'ri-close-circle-fill';
      case 'pendente':
        return 'ri-time-fill';
      default:
        return 'ri-information-fill';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'sucesso':
        return 'Sucesso';
      case 'erro':
        return 'Erro';
      case 'pendente':
        return 'Pendente';
      default:
        return status;
    }
  };

  const stats = {
    total: logs.length,
    sucesso: logs.filter(l => l.status === 'sucesso').length,
    erro: logs.filter(l => l.status === 'erro').length,
    pendente: logs.filter(l => l.status === 'pendente').length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <Sidebar />
      
      <div className="lg:ml-64 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6 md:mb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-gradient-to-r from-blue-600 to-green-500 flex items-center justify-center">
                    <i className="ri-file-list-3-line text-white text-lg md:text-xl"></i>
                  </div>
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Logs de Vendas</h1>
                </div>
                <p className="text-sm md:text-base text-gray-600">Acompanhe o histórico completo de todas as vendas enviadas</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={loadLogs}
                  className="px-4 py-2 bg-white border border-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-all cursor-pointer whitespace-nowrap flex items-center gap-2"
                >
                  <i className="ri-refresh-line"></i>
                  <span className="hidden sm:inline">Atualizar</span>
                </button>
                {logs.length > 0 && (
                  <button
                    onClick={handleClearLogs}
                    className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-all cursor-pointer whitespace-nowrap flex items-center gap-2"
                  >
                    <i className="ri-delete-bin-line"></i>
                    <span className="hidden sm:inline">Limpar</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 mb-6 md:mb-8">
            <div className="bg-white rounded-xl p-4 md:p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 text-xs md:text-sm font-medium">Total</span>
                <div className="w-6 h-6 md:w-8 md:h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                  <i className="ri-file-list-line text-sm md:text-base text-blue-600"></i>
                </div>
              </div>
              <p className="text-2xl md:text-3xl font-bold text-gray-900">{stats.total}</p>
            </div>

            <div className="bg-white rounded-xl p-4 md:p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 text-xs md:text-sm font-medium">Sucesso</span>
                <div className="w-6 h-6 md:w-8 md:h-8 rounded-lg bg-green-100 flex items-center justify-center">
                  <i className="ri-checkbox-circle-line text-sm md:text-base text-green-600"></i>
                </div>
              </div>
              <p className="text-2xl md:text-3xl font-bold text-green-600">{stats.sucesso}</p>
            </div>

            <div className="bg-white rounded-xl p-4 md:p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 text-xs md:text-sm font-medium">Erros</span>
                <div className="w-6 h-6 md:w-8 md:h-8 rounded-lg bg-red-100 flex items-center justify-center">
                  <i className="ri-close-circle-line text-sm md:text-base text-red-600"></i>
                </div>
              </div>
              <p className="text-2xl md:text-3xl font-bold text-red-600">{stats.erro}</p>
            </div>

            <div className="bg-white rounded-xl p-4 md:p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 text-xs md:text-sm font-medium">Pendentes</span>
                <div className="w-6 h-6 md:w-8 md:h-8 rounded-lg bg-yellow-100 flex items-center justify-center">
                  <i className="ri-time-line text-sm md:text-base text-yellow-600"></i>
                </div>
              </div>
              <p className="text-2xl md:text-3xl font-bold text-yellow-600">{stats.pendente}</p>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="bg-white rounded-xl p-4 md:p-6 border border-gray-100 shadow-sm mb-6">
            <div className="flex flex-col gap-4">
              <div className="flex-1">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <i className="ri-search-line text-gray-400"></i>
                  </div>
                  <input
                    type="text"
                    placeholder="Buscar por cliente, produto ou ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedFilter('todos')}
                  className={`px-3 md:px-4 py-2 md:py-3 rounded-lg font-medium text-xs md:text-sm transition-all whitespace-nowrap cursor-pointer ${
                    selectedFilter === 'todos'
                      ? 'bg-gradient-to-r from-blue-600 to-green-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Todos
                </button>
                <button
                  onClick={() => setSelectedFilter('sucesso')}
                  className={`px-3 md:px-4 py-2 md:py-3 rounded-lg font-medium text-xs md:text-sm transition-all whitespace-nowrap cursor-pointer ${
                    selectedFilter === 'sucesso'
                      ? 'bg-green-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Sucesso
                </button>
                <button
                  onClick={() => setSelectedFilter('erro')}
                  className={`px-3 md:px-4 py-2 md:py-3 rounded-lg font-medium text-xs md:text-sm transition-all whitespace-nowrap cursor-pointer ${
                    selectedFilter === 'erro'
                      ? 'bg-red-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Erros
                </button>
                <button
                  onClick={() => setSelectedFilter('pendente')}
                  className={`px-3 md:px-4 py-2 md:py-3 rounded-lg font-medium text-xs md:text-sm transition-all whitespace-nowrap cursor-pointer ${
                    selectedFilter === 'pendente'
                      ? 'bg-yellow-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Pendentes
                </button>
              </div>
            </div>
          </div>

          {/* Logs Table */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            {isLoading ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-full border-4 border-blue-600 border-t-transparent animate-spin mx-auto mb-4"></div>
                <p className="text-gray-500 font-medium">Carregando logs...</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gradient-to-r from-blue-50 to-green-50 border-b border-gray-200">
                      <tr>
                        <th className="px-3 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          ID / Data
                        </th>
                        <th className="px-3 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Cliente
                        </th>
                        <th className="px-3 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider hidden md:table-cell">
                          Produto
                        </th>
                        <th className="px-3 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Valor
                        </th>
                        <th className="px-3 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider hidden sm:table-cell">
                          Pagamento
                        </th>
                        <th className="px-3 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-3 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Ações
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-3 md:px-6 py-3 md:py-4">
                            <div>
                              <p className="text-xs md:text-sm font-medium text-gray-900 truncate max-w-[100px] md:max-w-none">{log.id}</p>
                              <p className="text-xs text-gray-500">{log.timestamp}</p>
                            </div>
                          </td>
                          <td className="px-3 md:px-6 py-3 md:py-4">
                            <p className="text-xs md:text-sm font-medium text-gray-900 truncate max-w-[100px] md:max-w-none">{log.cliente}</p>
                          </td>
                          <td className="px-3 md:px-6 py-3 md:py-4 hidden md:table-cell">
                            <p className="text-sm text-gray-700 truncate max-w-[150px]">{log.produto}</p>
                          </td>
                          <td className="px-3 md:px-6 py-3 md:py-4">
                            <p className="text-xs md:text-sm font-semibold text-gray-900">
                              R$ {log.valor.toFixed(2).replace('.', ',')}
                            </p>
                          </td>
                          <td className="px-3 md:px-6 py-3 md:py-4 hidden sm:table-cell">
                            <span className="inline-flex items-center gap-1 px-2 md:px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                              {log.pagamento}
                            </span>
                          </td>
                          <td className="px-3 md:px-6 py-3 md:py-4">
                            <span className={`inline-flex items-center gap-1 px-2 md:px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(log.status)}`}>
                              <i className={`${getStatusIcon(log.status)} text-xs md:text-sm`}></i>
                              <span className="hidden sm:inline">{getStatusLabel(log.status)}</span>
                            </span>
                          </td>
                          <td className="px-3 md:px-6 py-3 md:py-4">
                            <button
                              onClick={() => setSelectedLog(log)}
                              className="text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap"
                            >
                              <i className="ri-eye-line text-base md:text-lg"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {filteredLogs.length === 0 && (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                      <i className="ri-file-list-line text-gray-400 text-2xl"></i>
                    </div>
                    <p className="text-gray-500 font-medium">
                      {logs.length === 0 ? 'Nenhum log registrado ainda' : 'Nenhum log encontrado'}
                    </p>
                    <p className="text-gray-400 text-sm mt-1">
                      {logs.length === 0 
                        ? 'Envie uma venda para começar a registrar logs' 
                        : 'Tente ajustar os filtros de busca'}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modal de Detalhes */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-green-500 text-white p-4 md:p-6 rounded-t-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg md:text-xl font-bold">Detalhes do Log</h3>
                  <p className="text-blue-100 text-xs md:text-sm mt-1 truncate">{selectedLog.id}</p>
                </div>
                <button
                  onClick={() => setSelectedLog(null)}
                  className="w-8 h-8 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>

            <div className="p-4 md:p-6 space-y-4 md:space-y-6">
              {/* Status */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                  Status
                </label>
                <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border ${getStatusColor(selectedLog.status)}`}>
                  <i className={`${getStatusIcon(selectedLog.status)} text-lg`}></i>
                  {getStatusLabel(selectedLog.status)}
                </span>
              </div>

              {/* Timestamp */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                  Data e Hora
                </label>
                <p className="text-gray-900 font-medium text-sm md:text-base">{selectedLog.timestamp}</p>
              </div>

              {/* Cliente */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                  Cliente
                </label>
                <p className="text-gray-900 font-medium text-sm md:text-base">{selectedLog.cliente}</p>
              </div>

              {/* ✅ Dados Completos do Formulário */}
              {selectedLog.dadosCompletos && (
                <>
                  {selectedLog.dadosCompletos.consultor && (
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                        Consultor
                      </label>
                      <p className="text-gray-900 font-medium text-sm md:text-base">{selectedLog.dadosCompletos.consultor}</p>
                    </div>
                  )}

                  {selectedLog.dadosCompletos.cpf && (
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                        CPF
                      </label>
                      <p className="text-gray-900 font-medium text-sm md:text-base">{selectedLog.dadosCompletos.cpf}</p>
                    </div>
                  )}

                  {selectedLog.dadosCompletos.checkout && (
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                        Código Checkout
                      </label>
                      <p className="text-gray-900 font-medium text-sm md:text-base">{selectedLog.dadosCompletos.checkout}</p>
                    </div>
                  )}

                  {selectedLog.dadosCompletos.autorizacao && (
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                        Número Autorização
                      </label>
                      <p className="text-gray-900 font-medium text-sm md:text-base">{selectedLog.dadosCompletos.autorizacao}</p>
                    </div>
                  )}

                  {selectedLog.dadosCompletos.lead && (
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                        Classificação Lead
                      </label>
                      <p className="text-gray-900 font-medium text-sm md:text-base capitalize">{selectedLog.dadosCompletos.lead}</p>
                    </div>
                  )}

                  {selectedLog.dadosCompletos.crm && (
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                        Código CRM
                      </label>
                      <p className="text-gray-900 font-medium text-sm md:text-base">{selectedLog.dadosCompletos.crm}</p>
                    </div>
                  )}
                </>
              )}

              {/* Produto */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                  Produto/Serviço
                </label>
                <p className="text-gray-900 font-medium text-sm md:text-base">{selectedLog.produto}</p>
              </div>

              {/* Valor e Pagamento */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                    Valor Total
                  </label>
                  <p className="text-xl md:text-2xl font-bold text-gray-900">
                    R$ {selectedLog.valor.toFixed(2).replace('.', ',')}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                    Forma de Pagamento
                  </label>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-700 capitalize">
                    {selectedLog.pagamento}
                  </span>
                </div>
              </div>

              {/* ✅ Entrada e Parcelas */}
              {selectedLog.dadosCompletos && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {selectedLog.dadosCompletos.entrada && (
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                        Valor Entrada
                      </label>
                      <p className="text-lg font-bold text-gray-900">
                        R$ {selectedLog.dadosCompletos.entrada}
                      </p>
                    </div>
                  )}
                  {selectedLog.dadosCompletos.parcelas && (
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                        Parcelas
                      </label>
                      <p className="text-lg font-bold text-gray-900">
                        {selectedLog.dadosCompletos.parcelas}x
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* IP */}
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                  Endereço IP
                </label>
                <p className="text-gray-900 font-mono text-xs md:text-sm break-all">{selectedLog.ip}</p>
              </div>

              {/* Mensagem */}
              {selectedLog.mensagem && (
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">
                    Mensagem
                  </label>
                  <div className={`p-4 rounded-lg border ${
                    selectedLog.status === 'sucesso' 
                      ? 'bg-green-50 border-green-200' 
                      : selectedLog.status === 'erro'
                      ? 'bg-red-50 border-red-200'
                      : 'bg-yellow-50 border-yellow-200'
                  }`}>
                    <p className="text-gray-700 text-sm">{selectedLog.mensagem}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 md:p-6 bg-gray-50 rounded-b-xl border-t border-gray-100">
              <button
                onClick={() => setSelectedLog(null)}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white font-medium rounded-lg hover:shadow-lg transition-all cursor-pointer whitespace-nowrap"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
