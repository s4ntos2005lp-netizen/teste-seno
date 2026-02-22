
import { Link } from 'react-router-dom';

export default function CTA() {
  return (
    <section id="precos" className="py-24 bg-[#1e3a5f]">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <h3 className="text-4xl md:text-5xl font-bold text-white mb-6">
          Pronto para automatizar suas vendas?
        </h3>
        <p className="text-xl text-white/80 mb-10">
          Comece gratuitamente hoje mesmo. Sem cartão de crédito. Cancele quando quiser.
        </p>
        
        <Link to="/cadastro" className="inline-block px-10 py-5 bg-[#f5941e] text-white text-lg font-semibold rounded-lg shadow-2xl hover:bg-[#e0850f] hover:scale-105 transition-all cursor-pointer whitespace-nowrap">
          Criar Conta Grátis
        </Link>

        <div className="mt-16 flex flex-wrap justify-center items-center gap-8">
          <div className="flex items-center gap-3 text-white">
            <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center">
              <i className="ri-qr-code-line text-2xl"></i>
            </div>
            <span className="font-medium">Pix</span>
          </div>
          <div className="flex items-center gap-3 text-white">
            <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center">
              <i className="ri-bank-card-line text-2xl"></i>
            </div>
            <span className="font-medium">Cartão</span>
          </div>
          <div className="flex items-center gap-3 text-white">
            <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center">
              <i className="ri-money-dollar-circle-line text-2xl"></i>
            </div>
            <span className="font-medium">Dinheiro</span>
          </div>
          <div className="flex items-center gap-3 text-white">
            <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center">
              <i className="ri-file-list-3-line text-2xl"></i>
            </div>
            <span className="font-medium">Boleto</span>
          </div>
        </div>
      </div>
    </section>
  );
}
