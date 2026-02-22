
import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#1e3a5f] via-[#2a4d7a] to-[#1e3a5f]">
        <img 
          src="https://readdy.ai/api/search-image?query=modern%20abstract%20digital%20technology%20background%20with%20flowing%20data%20streams%20and%20geometric%20grid%20patterns%20in%20deep%20navy%20blue%20and%20dark%20teal%20tones%2C%20minimalist%20shapes%20representing%20data%20organization%20and%20business%20analytics%2C%20soft%20gradients%20creating%20depth%20with%20subtle%20orange%20accent%20light%20effects%2C%20clean%20professional%20aesthetic%20suitable%20for%20SaaS%20platform&width=1920&height=1080&seq=hero-bg-seno-001&orientation=landscape" 
          alt="Background" 
          className="w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/30"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 w-full">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="text-white">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
              <i className="ri-rocket-line text-[#f5941e]"></i>
              <span className="text-sm font-medium">Integração com Google Sheets em 2 minutos</span>
            </div>

            <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Automatize suas<br />
              vendas direto no<br />
              <span className="inline-flex items-center gap-3">
                Google Sheets
                <i className="ri-file-excel-2-line text-[#f5941e]"></i>
              </span>
            </h2>

            <p className="text-xl text-white/90 mb-8 leading-relaxed">
              Registre vendas automaticamente em planilhas do Google Sheets com dados completos de clientes, valores e formas de pagamento. Simples, rápido e ideal para pequenos negócios.
            </p>

            <div className="flex flex-wrap gap-4 mb-6">
              <Link to="/cadastro" className="px-8 py-4 bg-[#f5941e] text-white font-semibold rounded-lg shadow-lg hover:bg-[#e0850f] hover:shadow-xl transition-all cursor-pointer whitespace-nowrap">
                Começar Grátis
              </Link>
              <button className="px-8 py-4 bg-white text-[#1e3a5f] font-semibold rounded-lg border-2 border-white hover:bg-white/90 transition-all cursor-pointer whitespace-nowrap">
                Ver Demo
              </button>
            </div>

            <div className="flex items-center gap-4 text-sm text-white/80">
              <i className="ri-checkbox-circle-fill text-[#f5941e]"></i>
              <span>Sem cartão de crédito • 100 vendas grátis</span>
            </div>
          </div>

          <div className="relative">
            <div className="relative bg-white rounded-2xl shadow-2xl p-6 transform hover:scale-105 transition-transform duration-300">
              <img 
                src="https://readdy.ai/api/search-image?query=modern%20SaaS%20dashboard%20interface%20mockup%20showing%20sales%20analytics%20with%20colorful%20charts%20and%20graphs%2C%20clean%20white%20background%20with%20navy%20blue%20and%20orange%20accent%20colors%2C%20displaying%20revenue%20metrics%20cards%20at%20top%2C%20line%20chart%20showing%20sales%20trends%20over%20time%2C%20donut%20chart%20for%20payment%20methods%20breakdown%2C%20professional%20financial%20software%20design%20with%20organized%20data%20visualization&width=800&height=600&seq=dashboard-mockup-seno-001&orientation=landscape" 
                alt="Dashboard Preview" 
                className="w-full h-auto rounded-lg"
              />
              
              <div className="absolute -top-4 -right-4 w-16 h-16 bg-[#1e3a5f] rounded-full flex items-center justify-center shadow-lg animate-bounce">
                <i className="ri-bank-card-line text-2xl text-white"></i>
              </div>
              
              <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-[#f5941e] rounded-full flex items-center justify-center shadow-lg animate-bounce" style={{ animationDelay: '0.5s' }}>
                <i className="ri-money-dollar-circle-line text-2xl text-white"></i>
              </div>
              
              <div className="absolute top-1/2 -right-6 w-14 h-14 bg-[#f5941e] rounded-full flex items-center justify-center shadow-lg animate-bounce" style={{ animationDelay: '1s' }}>
                <i className="ri-qr-code-line text-xl text-white"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
