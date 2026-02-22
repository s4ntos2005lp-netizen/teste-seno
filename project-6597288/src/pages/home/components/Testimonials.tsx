
export default function Testimonials() {
  return (
    <section className="py-24 bg-gradient-to-br from-green-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="bg-gray-900 rounded-3xl p-10 relative overflow-hidden">
              <div className="absolute top-8 left-8">
                <i className="ri-double-quotes-l text-6xl text-amber-200 opacity-30"></i>
              </div>
              
              <div className="relative z-10">
                <p className="text-white text-2xl font-medium leading-relaxed mb-8">
                  O SheetSales transformou completamente a forma como gerencio minhas vendas. Antes eu perdia horas atualizando planilhas manualmente. Agora tudo é automático e posso focar no que realmente importa: vender mais!
                </p>
                
                <div className="flex items-center gap-4">
                  <img 
                    src="https://readdy.ai/api/search-image?query=professional%20business%20woman%20portrait%20smiling%20confidently%20in%20modern%20office%20environment%2C%20wearing%20casual%20business%20attire%2C%20natural%20lighting%2C%20warm%20and%20friendly%20expression%2C%20professional%20headshot%20style%20photograph%20with%20blurred%20background&width=200&height=200&seq=testimonial-001&orientation=squarish" 
                    alt="Cliente" 
                    className="w-16 h-16 rounded-full object-cover border-4 border-white/20"
                  />
                  <div>
                    <div className="text-white font-semibold text-lg">Mariana Costa</div>
                    <div className="text-gray-400">Proprietária - Loja Virtual</div>
                  </div>
                </div>
              </div>
              
              <button className="mt-8 px-6 py-3 bg-rose-400 text-white font-medium rounded-lg hover:bg-rose-500 transition-colors cursor-pointer whitespace-nowrap">
                Ver Mais Casos
              </button>
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <div className="flex items-start gap-4 mb-4">
                <img 
                  src="https://readdy.ai/api/search-image?query=professional%20businessman%20portrait%20in%20modern%20office%20setting%2C%20confident%20smile%2C%20wearing%20business%20casual%20shirt%2C%20natural%20daylight%2C%20professional%20headshot%20photography%20with%20clean%20background&width=200&height=200&seq=testimonial-002&orientation=squarish" 
                  alt="Cliente" 
                  className="w-14 h-14 rounded-full object-cover"
                />
                <div>
                  <div className="font-semibold text-gray-900">Carlos Silva</div>
                  <div className="text-sm text-gray-500">Consultor Financeiro</div>
                </div>
              </div>
              <p className="text-gray-700 leading-relaxed">
                A integração com Google Sheets é perfeita. Consigo acompanhar todas as vendas em tempo real e os relatórios são muito completos.
              </p>
              <div className="flex gap-1 mt-4">
                {[...Array(5)].map((_, i) => (
                  <i key={i} className="ri-star-fill text-yellow-400"></i>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <div className="flex items-start gap-4 mb-4">
                <img 
                  src="https://readdy.ai/api/search-image?query=young%20professional%20woman%20entrepreneur%20smiling%20warmly%20in%20bright%20modern%20workspace%2C%20wearing%20stylish%20casual%20business%20outfit%2C%20natural%20lighting%2C%20authentic%20professional%20portrait%20with%20soft%20focus%20background&width=200&height=200&seq=testimonial-003&orientation=squarish" 
                  alt="Cliente" 
                  className="w-14 h-14 rounded-full object-cover"
                />
                <div>
                  <div className="font-semibold text-gray-900">Ana Paula</div>
                  <div className="text-sm text-gray-500">E-commerce</div>
                </div>
              </div>
              <p className="text-gray-700 leading-relaxed">
                Simples, rápido e eficiente. Exatamente o que eu precisava para organizar as vendas do meu negócio. Recomendo muito!
              </p>
              <div className="flex gap-1 mt-4">
                {[...Array(5)].map((_, i) => (
                  <i key={i} className="ri-star-fill text-yellow-400"></i>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
