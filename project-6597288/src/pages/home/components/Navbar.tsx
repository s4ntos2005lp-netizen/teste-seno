
import { Link } from 'react-router-dom';

interface NavbarProps {
  scrolled: boolean;
}

export default function Navbar({ scrolled }: NavbarProps) {
  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-md' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="https://static.readdy.ai/image/1e6bf1fe4485565ad42f31764b9316c1/3c66b09fb8b6e7b210ff9cd1e7cf7e09.png" alt="Seno Logo" className="h-10 w-10 object-contain rounded-lg" />
            <h1 className={`text-2xl font-bold ${scrolled ? 'text-[#1e3a5f]' : 'text-white'}`}>Seno</h1>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#recursos" className={`font-medium transition-colors cursor-pointer whitespace-nowrap ${scrolled ? 'text-gray-700 hover:text-[#f5941e]' : 'text-white hover:text-[#f5941e]'}`}>Recursos</a>
            <a href="#precos" className={`font-medium transition-colors cursor-pointer whitespace-nowrap ${scrolled ? 'text-gray-700 hover:text-[#f5941e]' : 'text-white hover:text-[#f5941e]'}`}>Preços</a>
            <a href="#integracoes" className={`font-medium transition-colors cursor-pointer whitespace-nowrap ${scrolled ? 'text-gray-700 hover:text-[#f5941e]' : 'text-white hover:text-[#f5941e]'}`}>Integrações</a>
            <a href="#documentacao" className={`font-medium transition-colors cursor-pointer whitespace-nowrap ${scrolled ? 'text-gray-700 hover:text-[#f5941e]' : 'text-white hover:text-[#f5941e]'}`}>Documentação</a>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/login" className={`px-5 py-2 font-medium rounded-lg border-2 transition-all cursor-pointer whitespace-nowrap ${scrolled ? 'border-[#1e3a5f] text-[#1e3a5f] hover:bg-[#1e3a5f]/5' : 'border-white text-white hover:bg-white/10'}`}>
              Entrar
            </Link>
            <Link to="/cadastro" className="px-5 py-2 font-medium rounded-lg bg-[#f5941e] text-white hover:bg-[#e0850f] hover:shadow-lg transition-all cursor-pointer whitespace-nowrap">
              Começar Grátis
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
