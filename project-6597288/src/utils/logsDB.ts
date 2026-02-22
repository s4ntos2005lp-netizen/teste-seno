// Sistema de gerenciamento de logs usando IndexedDB

export interface LogEntry {
  id: string;
  timestamp: string;
  cliente: string;
  produto: string;
  valor: number;
  pagamento: string;
  status: 'sucesso' | 'erro' | 'pendente';
  ip: string;
  mensagem?: string;
  dadosCompletos?: Record<string, string>;
  user_id?: string; // ✅ Adicionar user_id para filtrar por usuário
}

const DB_NAME = 'SenoLogsDB';
const STORE_NAME = 'logs';
const DB_VERSION = 1;

// Inicializar o banco de dados
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const objectStore = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        objectStore.createIndex('timestamp', 'timestamp', { unique: false });
        objectStore.createIndex('status', 'status', { unique: false });
      }
    };
  });
}

// Adicionar um novo log
export async function addLog(log: Omit<LogEntry, 'id' | 'timestamp' | 'ip'>): Promise<void> {
  const db = await openDB();
  
  const logEntry: LogEntry = {
    ...log,
    id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toLocaleString('pt-BR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }),
    ip: 'Local'
  };

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.add(logEntry);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// ✅ Buscar logs filtrados por usuário
export async function getLogsByUser(userId: string): Promise<LogEntry[]> {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      const logs = request.result as LogEntry[];
      // Filtrar apenas logs do usuário atual
      const userLogs = logs.filter(log => log.user_id === userId);
      // Ordenar por timestamp (mais recente primeiro)
      userLogs.sort((a, b) => {
        const dateA = new Date(a.timestamp.split(' ').join('T'));
        const dateB = new Date(b.timestamp.split(' ').join('T'));
        return dateB.getTime() - dateA.getTime();
      });
      resolve(userLogs);
    };
    request.onerror = () => reject(request.error);
  });
}

// Buscar todos os logs
export async function getAllLogs(): Promise<LogEntry[]> {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      const logs = request.result as LogEntry[];
      // Ordenar por timestamp (mais recente primeiro)
      logs.sort((a, b) => {
        const dateA = new Date(a.timestamp.split(' ').join('T'));
        const dateB = new Date(b.timestamp.split(' ').join('T'));
        return dateB.getTime() - dateA.getTime();
      });
      resolve(logs);
    };
    request.onerror = () => reject(request.error);
  });
}

// Limpar todos os logs
export async function clearAllLogs(): Promise<void> {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.clear();

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// Deletar um log específico
export async function deleteLog(id: string): Promise<void> {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
