import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../hooks/AuthContext';

export default function SignupPage() {
  const navigate = useNavigate();
  const { signUp } = useAuthContext();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      setError('Por favor, informe seu nome.');
      return;
    }
    if (formData.password.length < 8) {
      setError('A senha deve ter no mínimo 8 caracteres.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }
    if (!formData.acceptTerms) {
      setError('Você precisa aceitar os termos de uso.');
      return;
    }

    setIsLoading(true);
    try {
      await signUp(formData.email, formData.password, formData.name);
      setShowSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err: unknown) {
      console.error('Erro no cadastro:', err);
      const message = err instanceof Error ? err.message : 'Erro ao criar conta';
      if (message.includes('already registered') || message.includes('já está cadastrado')) {
        setError('Este e-mail já está cadastrado. Tente fazer login.');
      } else {
        setError(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div className="min-h-screen flex">
      {showSuccess && (
        <div className="fixed inset-0 bg-white z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-xl p-10 max-w-md w-full mx-4 text-center">
            <div className="w-20 h-20 bg-[#f5941e] rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="ri-check-line text-4xl text-white"></i>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Conta criada com sucesso!</h2>
            <p className="text-gray-600 mb-6">Agora você pode fazer login com suas credenciais.</p>
            <div className="flex items-center justify-center gap-2">
              <div className="w-2 h-2 bg-[#1e3a5f] rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 bg-[#1e3a5f] rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 bg-[#1e3a5f] rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
          </div>
        </div>
      )}

      <div className="hidden lg:flex lg:w-1/2 bg-[#1e3a5f] relative overflow-hidden">
        <div className="absolute inset-0 flex flex-col items-center justify-center p-12 z-10">
          <Link to="/" className="flex items-center gap-3 mb-12 cursor-pointer">
            <img src="https://static.readdy.ai/image/1e6bf1fe4485565ad42f31764b9316c1/3c66b09fb8b6e7b210ff9cd1e7cf7e09.png" alt="Seno Logo" className="h-12 w-12 object-contain rounded-lg" />
            <h1 className="text-3xl font-bold text-white">Seno</h1>
          </Link>
          <div className="max-w-md text-center">
            <h2 className="text-3xl font-bold text-white mb-4">Comece a automatizar suas vendas hoje</h2>
            <p className="text-xl text-white/90">Junte-se a milhares de empreendedores que já simplificaram a gestão de vendas</p>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <img src="https://static.readdy.ai/image/1e6bf1fe4485565ad42f31764b9316c1/3c66b09fb8b6e7b210ff9cd1e7cf7e09.png" alt="Seno Logo" className="h-10 w-10 object-contain rounded-lg" />
            <h1 className="text-2xl font-bold text-[#1e3a5f]">Seno</h1>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Criar sua conta</h2>
            <p className="text-gray-600">Preencha os dados abaixo para começar</p>
          </div>

          {error && (
            <div className="mb-5 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
              <div className="w-8 h-8 flex items-center justify-center">
                <i className="ri-error-warning-line text-red-500 text-xl"></i>
              </div>
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nome completo</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <i className="ri-user-line text-gray-400"></i>
                </div>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent transition-all text-sm"
                  placeholder="Seu nome"
                  required
                />
              </div>
            </div>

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
                  placeholder="Mínimo 8 caracteres"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Confirmar senha</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <i className="ri-lock-line text-gray-400"></i>
                </div>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f] focus:border-transparent transition-all text-sm"
                  placeholder="Repita sua senha"
                  required
                />
              </div>
            </div>

            <div className="flex items-start">
              <input
                type="checkbox"
                name="acceptTerms"
                checked={formData.acceptTerms}
                onChange={handleChange}
                className="mt-1 w-4 h-4 text-[#1e3a5f] border-gray-300 rounded focus:ring-[#1e3a5f] cursor-pointer"
                required
              />
              <label className="ml-3 text-sm text-gray-600">
                Aceito os <a href="#termos" className="text-[#1e3a5f] hover:underline cursor-pointer">termos de uso</a> e a <a href="#privacidade" className="text-[#1e3a5f] hover:underline cursor-pointer">política de privacidade</a>
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-[#1e3a5f] text-white font-semibold rounded-lg hover:bg-[#162d4a] hover:shadow-lg transition-all cursor-pointer whitespace-nowrap disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <i className="ri-loader-4-line animate-spin text-lg"></i>
                  Criando conta...
                </>
              ) : (
                'Criar Conta'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-gray-600">
            Já tem conta? <Link to="/login" className="text-[#f5941e] font-medium hover:underline cursor-pointer">Entrar</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
