
export default function Features() {
  const features = [
    {
      icon: 'ri-links-line',
      title: 'Integração Automática',
      description: 'Conecte sua conta Google e selecione a planilha desejada. Configure o mapeamento de colunas em poucos cliques e comece a registrar vendas automaticamente.'
    },
    {
      icon: 'ri-dashboard-line',
      title: 'Dashboard em Tempo Real',
      description: 'Acompanhe suas vendas com gráficos interativos, métricas de faturamento diário e mensal, e análise detalhada das formas de pagamento mais utilizadas.'
    },
    {
      icon: 'ri-code-s-slash-line',
      title: 'API Simples',
      description: 'Endpoint único e personalizado para cada usuário. Envie vendas via POST com JSON simples. Documentação completa e exemplos de código prontos para usar.'
    },
    {
      icon: 'ri-shield-check-line',
      title: 'Segurança Garantida',
      description: 'Token secreto com rotação automática, logs detalhados com rastreamento de IP, e limite de envios por plano para proteger sua conta contra abusos.'
    },
    {
      icon: 'ri-line-chart-line',
      title: 'Relatórios Completos',
      description: 'Visualize todas as vendas registradas com filtros avançados por data, status e forma de pagamento. Exporte dados em CSV para análises externas.'
    },
    {
      icon: 'ri-customer-service-2-line',
      title: 'Suporte Dedicado',
      description: 'Equipe pronta para ajudar na configuração e uso da plataforma. Documentação detalhada, tutoriais em vídeo e chat de suporte disponível.'
    }
  ];

  return (
    <section id="recursos" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h3 className="text-4xl font-bold text-gray-900 mb-4">
            Tudo que você precisa para controlar vendas
          </h3>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Recursos poderosos para automatizar e gerenciar suas vendas de forma eficiente
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer"
            >
              <div className="w-16 h-16 bg-[#1e3a5f] rounded-xl flex items-center justify-center mb-6">
                <i className={`${feature.icon} text-3xl text-white`}></i>
              </div>
              <h4 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h4>
              <p className="text-gray-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
