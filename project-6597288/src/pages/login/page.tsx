import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../hooks/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { signIn } = useAuthContext();
  const [accessType, setAccessType] = useState<'consultor' | 'admin'>('consultor');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    remember: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.email.trim()) {
      setError('Por favor, informe seu e-mail.');
      return;
    }
    if (!formData.password) {
      setError('Por favor, informe sua senha.');
      return;
    }
    if (formData.password.length < 8) {
      setError('A senha deve ter no mínimo 8 caracteres.');
      return;
    }

    setIsLoading(true);
    try {
      const authData = await signIn(formData.email, formData.password);
      const userProfile = (authData as { profile?: { role?: string } })?.profile;

      if (userProfile) {
        const userRole = userProfile.role || 'consultor';

        if (accessType === 'admin' && userRole !== 'admin') {
          setError('Esta conta não tem permissão de administrador.');
          setIsLoading(false);
          return;
        }

        if (accessType === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err: unknown) {
      console.error('Erro no login:', err);
      const message = err instanceof Error ? err.message : 'Erro ao fazer login';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1e3a5f]/5 to-[#f5941e]/5">
        <div className="text-center p-8">
          <div className="w-20 h-20 bg-[#f5941e] rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
            <i className="ri-check-line text-4xl text-white"></i>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Login realizado com sucesso!</h2>
          <p className="text-gray-600 mb-6">
            Redirecionando para o painel {accessType === 'admin' ? 'do administrador' : 'do consultor'}...
          </p>
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-[#f5941e] rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-2 h-2 bg-[#f5941e] rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-2 h-2 bg-[#f5941e] rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      {/* Left side illustration (hidden on small screens) */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#1e3a5f] relative overflow-hidden">
        <div className="absolute inset-0 flex flex-col items-center justify-center p-12 z-10">
          <Link to="/" className="flex items-center gap-3 mb-12 cursor-pointer">
            <img
              src="https://static.readdy.ai/image/1e6bf1fe4485565ad42f31764b9316c1/3c66b09fb8b6e7b210ff9cd1e7cf7e09.png"
              alt="Seno Logo"
              className="h-12 w-12 object-contain rounded-lg"
            />
            <h1 className="text-3xl font-bold text-white">Seno</h1>
          </Link>
          <div className="max-w-md text-center">
            <h2 className="text-3xl font-bold text-white mb-4">Bem-vindo de volta!</h2>
            <p className="text-xl text-white/90">
              Acesse sua conta e continue gerenciando suas vendas de forma eficiente
            </p>
          </div>
        </div>
      </div>

      {/* Right side form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <img
              src="https://static.readdy.ai/image/1e6bf1fe4485565ad42f31764b9316c1/3c66b09fb8b6e7cf7e09.png"
              alt="Seno Logo"
              className="h-10 w-10 object-contain rounded-lg"
            />
            <h1 className="text-2xl font-bold text-[#1e3a5f]">Seno</h1>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Entrar na sua conta</h2>
            <p className="text-gray-600">Selecione o tipo de acesso e faça login</p>
          </div>

          {/* Access type selector */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">Acessar como</label>
            <div className="grid grid-cols-2 gap-3">
              {/* Consultor */}
              <button
                type="button"
                onClick={() => {
                  setAccessType('consultor');
                  setError('');
                }}
                className={`relative flex flex-col items-center gap-2.5 p-5 rounded-xl border-2 transition-all cursor-pointer ${
                  accessType === 'consultor'
                    ? 'border-[#1e3a5f] bg-[#1e3a5f]/5 shadow-md'
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                {accessType === 'consultor' && (
                  <div className="absolute top-2.5 right-2.5 w-5 h-5 bg-[#1e3a5f] rounded-full flex items-center justify-center">
                    <i className="ri-check-line text-white text-xs"></i>
                  </div>
                )}
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                    accessType === 'consultor' ? 'bg-[#1e3a5f] shadow-lg shadow-[#1e3a5f]/25' : 'bg-gray-100'
                  }`}
                >
                  <i className={`ri-user-line text-xl ${accessType === 'consultor' ? 'text-white' : 'text-gray-500'}`}></i>
                </div>
                <div className="text-center">
                  <p className={`font-semibold text-sm ${accessType === 'consultor' ? 'text-[#1e3a5f]' : 'text-gray-700'}`}>
                    Consultor
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Painel de vendas</p>
                </div>
              </button>

              {/* Administrador */}
              <button
                type="button"
                onClick={() => {
                  setAccessType('admin');
                  setError('');
                }}
                className={`relative flex flex-col items-center gap-2.5 p-5 rounded-xl border-2 transition-all cursor-pointer ${
                  accessType === 'admin'
                    ? 'border-[#f5941e] bg-[#f5941e]/5 shadow-md'
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                {accessType === 'admin' && (
                  <div className="absolute top-2.5 right-2.5 w-5 h-5 bg-[#f5941e] rounded-full flex items-center justify-center">
                    <i className="ri-check-line text-white text-xs"></i>
                  </div>
                )}
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                    accessType === 'admin' ? 'bg-[#f5941e] shadow-lg shadow-[#f5941e]/25' : 'bg-gray-100'
                  }`}
                >
                  <i className={`ri-shield-user-line text-xl ${accessType === 'admin' ? 'text-white' : 'text-gray-500'}`}></i>
                </div>
                <div className="text-center">
                  <p className={`font-semibold text-sm ${accessType === 'admin' ? 'text-[#f5941e]' : 'text-gray-700'}`}>
                    Administrador
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Gestão da equipe</p>
                </div>
              </button>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
              <i className="ri-error-warning-line text-red-500 text-xl flex-shrink-0"></i>
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">E-mail</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <i className="ri-mail-line text-gray-400"></i>
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent transition-all text-sm"
                  placeholder="seu@email.com"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Senha</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <i className="ri-lock-line text-gray-400"></i>
                </div>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent transition-all text-sm"
                  placeholder="Sua senha"
                  required
                />
              </div>
            </div>

            {/* Remember me */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="remember"
                  checked={formData.remember}
                  onChange={handleChange}
                  className="w-4 h-4 text-[#1e3a5f] border-gray-300 rounded focus:ring-[#1e3a5f] cursor-pointer"
                />
                <label className="ml-2 text-sm text-gray-600">Lembrar de mim</label>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 font-semibold rounded-lg hover:shadow-lg transition-all cursor-pointer whitespace-nowrap disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
                accessType === 'admin' ? 'bg-[#f5941e] text-white hover:bg-[#e0850f]' : 'bg-[#1e3a5f] text-white hover:bg-[#162d4a]'
              }`}
            >
              {isLoading ? (
                <>
                  <i className="ri-loader-4-line animate-spin"></i>
                  Entrando...
                </>
              ) : (
                <>
                  <i className={accessType === 'admin' ? 'ri-shield-user-line' : 'ri-login-box-line'}></i>
                  {accessType === 'admin' ? 'Entrar como Administrador' : 'Entrar como Consultor'}
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-gray-600">
            Não tem conta?{' '}
            <Link to="/cadastro" className="text-[#f5941e] font-medium hover:underline cursor-pointer">
              Criar conta grátis
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
