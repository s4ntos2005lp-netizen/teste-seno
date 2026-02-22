import { useState } from 'react';

const SALT = 'seno-app-2024-secure-salt';

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + SALT);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export default function TestHash() {
  const [password, setPassword] = useState('admin123');
  const [hash, setHash] = useState('');

  const generateHash = async () => {
    const result = await hashPassword(password);
    setHash(result);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-2xl w-full">
        <h1 className="text-2xl font-bold mb-6">Gerador de Hash de Senha</h1>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Senha:
            </label>
            <input
              type="text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          <button
            onClick={generateHash}
            className="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors"
          >
            Gerar Hash
          </button>

          {hash && (
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Hash Gerado:
              </label>
              <div className="bg-gray-100 p-4 rounded-lg break-all font-mono text-sm">
                {hash}
              </div>
              <button
                onClick={() => navigator.clipboard.writeText(hash)}
                className="mt-2 text-orange-500 hover:text-orange-600 text-sm font-medium"
              >
                📋 Copiar Hash
              </button>
            </div>
          )}

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">📝 Instruções:</h3>
            <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
              <li>Digite a senha "admin123" (ou qualquer outra)</li>
              <li>Clique em "Gerar Hash"</li>
              <li>Copie o hash gerado</li>
              <li>Atualize no Supabase: Table Editor → user_accounts → encontre o email 2005lp@gmail.com</li>
              <li>Cole o hash no campo "password_hash"</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
