
import { useState } from 'react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      setStatus('Por favor, insira seu e-mail');
      return;
    }

    try {
      const formData = new URLSearchParams();
      formData.append('email', email);

      const response = await fetch('https://readdy.ai/api/form/d61t8gp50i17hner1rdg', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
      });

      if (response.ok) {
        setStatus('Obrigado por se inscrever!');
        setEmail('');
      } else {
        setStatus('Erro ao enviar. Tente novamente.');
      }
    } catch (error) {
      setStatus('Erro ao enviar. Tente novamente.');
    }
  };

  return (
    <footer id="integracoes" className="bg-[#1e3a5f] text-white py-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <img src="https://static.readdy.ai/image/1e6bf1fe4485565ad42f31764b9316c1/3c66b09fb8b6e7b210ff9cd1e7cf7e09.png" alt="Seno Logo" className="h-10 w-10 object-contain rounded-lg" />
              <h4 className="text-2xl font-bold">Seno</h4>
            </div>
            <p className="text-white/70 leading-relaxed">
              Automatize suas vendas no Google Sheets de forma simples e eficiente.
            </p>
          </div>

          <div>
            <strong className="text-lg font-semibold mb-4 block">Produto</strong>
            <ul className="space-y-3">
              <li><a href="#recursos" className="text-white/70 hover:text-[#f5941e] transition-colors cursor-pointer">Recursos</a></li>
              <li><a href="#precos" className="text-white/70 hover:text-[#f5941e] transition-colors cursor-pointer">Preços</a></li>
              <li><a href="#integracoes" className="text-white/70 hover:text-[#f5941e] transition-colors cursor-pointer">Integrações</a></li>
              <li><a href="#documentacao" className="text-white/70 hover:text-[#f5941e] transition-colors cursor-pointer">API</a></li>
            </ul>
          </div>

          <div>
            <strong className="text-lg font-semibold mb-4 block">Empresa</strong>
            <ul className="space-y-3">
              <li><a href="#sobre" className="text-white/70 hover:text-[#f5941e] transition-colors cursor-pointer">Sobre</a></li>
              <li><a href="#blog" className="text-white/70 hover:text-[#f5941e] transition-colors cursor-pointer">Blog</a></li>
              <li><a href="#carreiras" className="text-white/70 hover:text-[#f5941e] transition-colors cursor-pointer">Carreiras</a></li>
              <li><a href="#contato" className="text-white/70 hover:text-[#f5941e] transition-colors cursor-pointer">Contato</a></li>
            </ul>
          </div>

          <div>
            <strong className="text-lg font-semibold mb-4 block">Newsletter</strong>
            <p className="text-white/70 mb-4">Receba novidades e dicas</p>
            <form onSubmit={handleSubmit} data-readdy-form id="newsletter-form">
              <input
                type="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Seu e-mail"
                className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-[#f5941e]/50 mb-3"
              />
              <button 
                type="submit"
                className="w-full px-4 py-3 bg-[#f5941e] text-white font-semibold rounded-lg hover:bg-[#e0850f] transition-colors cursor-pointer whitespace-nowrap"
              >
                Inscrever
              </button>
              {status && (
                <p className="mt-2 text-sm text-white">{status}</p>
              )}
            </form>
          </div>
        </div>

        <div className="border-t border-white/20 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-white/60 text-sm">
            © 2025 Seno. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-6">
            <a href="#privacidade" className="text-white/60 hover:text-white text-sm transition-colors cursor-pointer">Privacidade</a>
            <a href="#termos" className="text-white/60 hover:text-white text-sm transition-colors cursor-pointer">Termos</a>
            <a href="https://readdy.ai/?ref=logo" target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-white text-sm transition-colors cursor-pointer">Website Builder</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
