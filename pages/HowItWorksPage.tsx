import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import FeatureDetailModal, { Feature } from '../components/FeatureDetailModal';


const FeatureStep: React.FC<{ icon: string; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
    <div className="flex items-start gap-6">
        <div className="flex-shrink-0 flex items-center justify-center w-16 h-16 bg-gray-800 rounded-full border-2 border-[#C43E2E]/50">
            <i className={`fas ${icon} text-[#C43E2E] text-3xl`}></i>
        </div>
        <div>
            <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
            <p className="text-gray-400 leading-relaxed">{children}</p>
        </div>
    </div>
);

const BenefitPoint: React.FC<{ icon: string; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
    <div className="bg-gray-900/50 p-4 rounded-lg flex items-start gap-4 transition-colors hover:bg-gray-900">
        <div className="flex-shrink-0 w-10 h-10 mt-1 flex items-center justify-center bg-gray-700 rounded-full text-[#2EB67D]">
             <i className={`fas ${icon}`}></i>
        </div>
        <div>
            <h4 className="font-semibold text-white">{title}</h4>
            <p className="text-sm text-gray-400">{children}</p>
        </div>
    </div>
);

const artistFeatures: Feature[] = [
    {
        title: "Painel Centralizado",
        icon: "fa-tachometer-alt",
        description: "Seu centro de comando. Veja rapidamente seus próximos shows, propostas pendentes e o quão completo está seu perfil. É a primeira página que você vê ao logar, projetada para te dar as informações mais importantes de imediato.",
        imageUrl: "https://images.pexels.com/photos/3184431/pexels-photo-3184431.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    },
    {
        title: "Agenda Inteligente e Unificada",
        icon: "fa-calendar-alt",
        description: "Gerencie todas as suas datas em um só lugar. Shows confirmados pela plataforma bloqueiam sua agenda automaticamente. Adicione também seus shows externos para nunca mais correr o risco de agendar duas apresentações no mesmo dia.",
        imageUrl: "https://images.pexels.com/photos/669615/pexels-photo-669615.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    },
    {
        title: "Oportunidades e Propostas",
        icon: "fa-search-dollar",
        description: "Navegue por vagas abertas publicadas por contratantes ou receba propostas diretas. Negocie valores, datas e detalhes técnicos diretamente pela plataforma, mantendo tudo organizado e documentado.",
        imageUrl: "https://images.pexels.com/photos/7648332/pexels-photo-7648332.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    },
    {
        title: "Conecte-se e Colabore",
        icon: "fa-users",
        description: "Precisa de um baixista para um show? Ou de um guitarrista para uma gravação? Encontre outros músicos freelancers na plataforma, veja seus perfis e entre em contato para criar novas parcerias.",
        imageUrl: "https://images.pexels.com/photos/3771110/pexels-photo-3771110.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    },
    {
        title: "Suas Finanças, Seu Controle (PRO)",
        icon: "fa-wallet",
        description: "Profissionalize sua carreira musical. Registre cachês, despesas com transporte, equipamento e alimentação. Tenha uma visão clara da saúde financeira do seu projeto e tome decisões mais inteligentes.",
        imageUrl: "https://images.pexels.com/photos/6694543/pexels-photo-6694543.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    },
    {
        title: "Análise de Perfil (PRO)",
        icon: "fa-chart-line",
        description: "Descubra quem está buscando por você. Veja quais gêneros estão em alta, quantas vezes seu perfil apareceu em buscas e qual sua taxa de cliques. Use dados para entender seu público e otimizar seu perfil para ser encontrado mais facilmente.",
        imageUrl: "https://images.pexels.com/photos/590022/pexels-photo-590022.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    },
     {
        title: "Montador de Setlist com IA (PRO)",
        icon: "fa-magic",
        description: "Não sabe como organizar as músicas para o próximo show? Diga para nossa IA o contexto do evento, a duração e a energia desejada, e ela montará um setlist otimizado usando as músicas do seu repertório cadastrado. Edite, salve e exporte para PDF.",
        imageUrl: "https://images.pexels.com/photos/408951/pexels-photo-408951.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    }
];

const venueFeatures: Feature[] = [
    {
        title: "Busca Avançada de Artistas",
        icon: "fa-search",
        description: "Encontre exatamente o que você procura. Filtre artistas por gênero, cidade, disponibilidade de data e mais. Assista vídeos de performance e analise perfis completos para fazer a escolha certa para o seu público.",
        imageUrl: "https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    },
    {
        title: "Comunicação Direta e Transparente",
        icon: "fa-comments",
        description: "Converse diretamente com os artistas através do nosso chat integrado. Negocie cachês, acerte detalhes técnicos e alinhe expectativas, tudo em um só lugar e com histórico de conversas.",
        imageUrl: "https://images.pexels.com/photos/4348401/pexels-photo-4348401.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    },
    {
        title: "Publicação de Datas Abertas",
        icon: "fa-bullhorn",
        description: "Tem uma data livre e quer descobrir novos talentos? Publique uma 'Data Aberta' detalhando o que você precisa. Artistas com o perfil compatível serão notificados e poderão se candidatar, trazendo novas opções para sua programação.",
        imageUrl: "https://images.pexels.com/photos/7848733/pexels-photo-7848733.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    },
    {
        title: "Crie sua Lista de Favoritos",
        icon: "fa-star",
        description: "Gostou de um artista, mas não tem uma data agora? Salve-o na sua lista de favoritos para encontrá-lo facilmente no futuro e enviar propostas diretas quando a oportunidade surgir.",
        imageUrl: "https://images.pexels.com/photos/5076516/pexels-photo-5076516.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    },
    {
        title: "Feedback do Público com QR Code",
        icon: "fa-qrcode",
        description: "Receba avaliações diretas do seu público. Cada local tem um QR Code permanente. Imprima e coloque nas mesas. Durante um show, os clientes podem escanear para avaliar a performance do artista. Esses dados te ajudam a entender o que seu público mais gosta.",
        imageUrl: "https://images.pexels.com/photos/5982143/pexels-photo-5982143.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
    }
];


const HowItWorksPage: React.FC = () => {
  const [modalData, setModalData] = useState<{ title: string; features: Feature[] } | null>(null);

  const openModal = (type: 'artist' | 'venue') => {
      if (type === 'artist') {
          setModalData({ title: "Painel do Artista por Dentro", features: artistFeatures });
      } else {
          setModalData({ title: "Painel do Contratante por Dentro", features: venueFeatures });
      }
  };

  const closeModal = () => {
      setModalData(null);
  };

  return (
    <>
        {modalData && (
            <FeatureDetailModal 
                title={modalData.title}
                features={modalData.features}
                onClose={closeModal}
            />
        )}
        <div className="max-w-4xl mx-auto space-y-20">
        <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-[#C43E2E] to-[#F3A43B] bg-clip-text text-transparent mb-4">A Ferramenta Essencial para a Cena Musical</h1>
            <p className="text-lg text-gray-400">Veja como transformamos paixão em profissão e eventos em experiências inesquecíveis.</p>
        </div>

        {/* For Artists */}
        <section className="bg-gray-800/50 p-8 rounded-lg shadow-lg">
            <h2 className="text-3xl font-bold text-[#C43E2E] mb-8 border-b-2 border-[#C43E2E]/30 pb-4 flex items-center gap-4">
                <i className="fas fa-microphone-alt"></i>
                Para Artistas: Sua Carreira Decola Aqui
            </h2>
            <div className="space-y-10 mb-12">
            <FeatureStep icon="fa-user-plus" title="1. Crie sua Vitrine Profissional">
                Seu perfil é seu cartão de visitas digital. Adicione fotos, vídeos, repertório e pacotes de show. Um perfil completo não é apenas um cadastro, é uma ferramenta de venda que trabalha por você 24h por dia.
            </FeatureStep>
            <FeatureStep icon="fa-search-dollar" title="2. Conecte-se a Oportunidades Reais">
                Pare de depender apenas de indicações. Encontre datas abertas que se encaixam no seu som e receba propostas diretas de contratantes verificados que buscam exatamente o que você oferece.
            </FeatureStep>
            <FeatureStep icon="fa-rocket" title="3. Profissionalize sua Gestão">
                Use nossas ferramentas para gerenciar sua agenda, negociar propostas, controlar suas finanças e até analisar a performance do seu repertório com IA. Menos tempo com planilhas, mais tempo no palco.
            </FeatureStep>
            </div>

            <h3 className="text-2xl font-bold text-white mb-6">Benefícios Exclusivos para sua Carreira:</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <BenefitPoint icon="fa-eye" title="Visibilidade Ampliada">
                    Seja encontrado por centenas de contratantes, de pequenos bares a grandes produtores de eventos.
                </BenefitPoint>
                <BenefitPoint icon="fa-handshake" title="Negociação Direta e Justa">
                    Converse diretamente com o contratante, sem intermediários. Garanta cachês justos e condições claras.
                </BenefitPoint>
                <BenefitPoint icon="fa-chart-line" title="Inteligência de Carreira (PRO)">
                    Use dados para tomar decisões. Descubra quais músicas mais agradam seu público e otimize seu setlist.
                </BenefitPoint>
                <BenefitPoint icon="fa-shield-alt" title="Segurança e Profissionalismo">
                    Centralize suas negociações, pagamentos e agenda em um só lugar, transmitindo confiança e organização.
                </BenefitPoint>
            </div>
            
            <div className="text-center mb-12">
                <button onClick={() => openModal('artist')} className="px-6 py-3 bg-gray-700 text-white font-bold rounded-lg hover:bg-gray-600 transition-colors">
                    <i className="fas fa-search-plus mr-2"></i>
                    Conheça o Painel por Dentro
                </button>
            </div>

            <div className="text-center">
                <Link 
                    to="/signup" 
                    className="px-8 py-4 bg-gradient-to-r from-[#C43E2E] to-[#F3A43B] text-white font-bold rounded-lg text-lg transition-transform transform hover:scale-105 btn-glow"
                >
                    Transforme sua Música em Carreira Agora
                </Link>
            </div>
        </section>

        {/* For Venues */}
        <section className="bg-gray-800/50 p-8 rounded-lg shadow-lg">
            <h2 className="text-3xl font-bold text-[#F3A43B] mb-8 border-b-2 border-[#F3A43B]/30 pb-4 flex items-center gap-4">
                <i className="fas fa-store"></i>
                Para Contratantes: O Show Perfeito a um Clique
            </h2>
            <div className="space-y-10 mb-12">
            <FeatureStep icon="fa-search" title="1. Descubra Talentos Verificados">
                Chega de procurar em redes sociais ou depender de indicações. Tenha acesso a um catálogo curado de artistas com perfis completos, vídeos de performance e avaliações de outros contratantes.
            </FeatureStep>
            <FeatureStep icon="fa-file-signature" title="2. Contrate com Agilidade e Segurança">
                Encontrou o artista ideal? Envie uma proposta direta com todos os detalhes. Precisa de opções? Publique uma data aberta e receba candidaturas de músicos interessados e disponíveis na data.
            </FeatureStep>
            <FeatureStep icon="fa-calendar-check" title="3. Centralize e Otimize sua Produção">
                Gerencie todas as suas contratações, conversas, pagamentos e agenda de eventos em um único painel. Economize tempo e evite dores de cabeça na produção do seu evento.
            </FeatureStep>
            </div>
            
            <h3 className="text-2xl font-bold text-white mb-6">Vantagens Exclusivas para seu Evento:</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <BenefitPoint icon="fa-check-circle" title="Curadoria Simplificada">
                    Artistas com perfis completos e verificados, economizando seu tempo de pesquisa e validação.
                </BenefitPoint>
                <BenefitPoint icon="fa-comments-dollar" title="Negociação Transparente">
                    Converse e acerte todos os detalhes, do cachê ao rider técnico, diretamente com o artista na plataforma.
                </BenefitPoint>
                <BenefitPoint icon="fa-star" title="Qualidade Garantida">
                    Acesse o histórico de shows e avaliações de outros contratantes para contratar com total confiança.
                </BenefitPoint>
                <BenefitPoint icon="fa-qrcode" title="Engajamento do Público">
                    Use nosso QR Code para que seus clientes avaliem os shows, gerando dados valiosos para suas futuras contratações.
                </BenefitPoint>
            </div>

            <div className="text-center mb-12">
                <button onClick={() => openModal('venue')} className="px-6 py-3 bg-gray-700 text-white font-bold rounded-lg hover:bg-gray-600 transition-colors">
                    <i className="fas fa-search-plus mr-2"></i>
                    Conheça o Painel por Dentro
                </button>
            </div>

            <div className="text-center">
                <Link to="/venue-signup" className="px-8 py-4 bg-gradient-to-r from-[#F3A43B] to-[#C43E2E] text-white font-bold rounded-lg text-lg transition-transform transform hover:scale-105 btn-glow">
                    Encontre o Artista Ideal para seu Evento
                </Link>
            </div>
        </section>
        </div>
    </>
  );
};

export default HowItWorksPage;