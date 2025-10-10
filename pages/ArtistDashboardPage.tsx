
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import OnboardingModal from '../components/OnboardingModal';
import ProfileCompletenessAlert from '../components/ProfileCompletenessAlert';
import ProPitchBanner from '../components/ProPitchBanner';
import ProBenefitsModal from '../components/ProBenefitsModal';
import { BookingService, EnrichedBooking } from '../services/BookingService';
import { BannerService } from '../services/BannerService';
import { PlatformBanner } from '../types';
import PromotionalBanner from '../components/PromotionalBanner';

interface DashboardCardProps {
    to: string;
    icon: string;
    title: string;
    description: string;
    pro?: boolean;
    highlight?: boolean;
}

const DashboardCard: React.FC<DashboardCardProps> = ({ to, icon, title, description, pro = false, highlight = false }) => {
    const baseClasses = "relative group bg-gray-800 p-6 rounded-lg hover:bg-gray-700/80 transition-all duration-300 transform hover:-translate-y-1 flex flex-col";
    const highlightClasses = "bg-gradient-to-br from-[#C43E2E] to-[#F3A43B] hover:from-[#d15344] hover:to-[#f5b157]";

    return (
        <Link to={to} className={`${baseClasses} ${highlight ? highlightClasses : ''}`}>
            {pro && <span className="absolute top-3 right-3 bg-yellow-400 text-gray-900 text-xs font-bold px-2 py-0.5 rounded-full shadow-lg">PRO</span>}
            <div className={`text-3xl mb-4 ${highlight ? 'text-white' : 'text-[#663D7A]'}`}>
                <i className={`fas ${icon}`}></i>
            </div>
            <h3 className={`font-bold text-lg ${highlight ? 'text-white' : 'text-white'}`}>{title}</h3>
            <p className={`text-sm mt-1 flex-grow ${highlight ? 'text-white/80' : 'text-gray-400'}`}>{description}</p>
        </Link>
    );
};

const ArtistDashboardPage: React.FC = () => {
    const { artist } = useAuth();
    const [showOnboarding, setShowOnboarding] = useState(() => !localStorage.getItem('onboarding_completed'));
    const [isProModalOpen, setIsProModalOpen] = useState(false);
    const [gigsForToday, setGigsForToday] = useState<EnrichedBooking[]>([]);
    const [activeBanner, setActiveBanner] = useState<PlatformBanner | null>(null);


    useEffect(() => {
        if (artist) {
            BookingService.getBookingsForArtist(artist.id).then(bookings => {
                const todayStr = new Date().toISOString().split('T')[0];
                const gigs = bookings.filter(b => b.date === todayStr && !b.isManual && !b.artist_checked_in);
                setGigsForToday(gigs);
            });

             BannerService.getActiveBanner('artist').then(banner => {
                if (banner && banner.image_url) {
                    setActiveBanner(banner);
                }
            });
        }
    }, [artist]);

    const handleCloseOnboarding = () => {
        localStorage.setItem('onboarding_completed', 'true');
        setShowOnboarding(false);
    }

    if (!artist) {
        return <div className="text-center py-12"><i className="fas fa-spinner fa-spin text-4xl text-gray-400"></i></div>;
    }

    return (
        <div>
            {showOnboarding && <OnboardingModal userType="artist" onClose={handleCloseOnboarding} />}

            <div className="mb-8">
                <h1 className="text-4xl font-bold">Painel do Artista</h1>
                <p className="text-gray-400 text-lg">Bem-vindo(a) de volta, <span className="text-[#C43E2E] font-semibold">{artist.name}</span>!</p>
            </div>
            
            {!artist.is_pro && <ProPitchBanner onSeeBenefits={() => setIsProModalOpen(true)} />}
            
            <ProfileCompletenessAlert completeness={artist.profile_completeness} userType="artist" />
            
            {activeBanner && (
                <div className="mb-8">
                     <PromotionalBanner banner={activeBanner} />
                </div>
            )}
            
            {/* Show Check-in Banner */}
            {gigsForToday.length === 1 && (
                <div className="bg-gradient-to-r from-[#C43E2E] to-[#F3A43B] p-6 rounded-lg mb-8 text-white shadow-lg animate-fade-in flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <i className="fas fa-map-marker-check text-4xl"></i>
                        <div>
                            <h2 className="text-xl font-bold">VOCÊ TEM UM SHOW HOJE!</h2>
                            <p className="text-sm">Em <strong>{gigsForToday[0].venueName}</strong>. Não se esqueça de confirmar sua presença ao chegar.</p>
                        </div>
                    </div>
                    <Link 
                        to={`/gig-hub/${gigsForToday[0].id}`} 
                        className="bg-white text-gray-900 font-bold py-2 px-6 rounded-full whitespace-nowrap transition-transform transform hover:scale-105"
                    >
                        Fazer Check-in
                    </Link>
                </div>
            )}
            {gigsForToday.length > 1 && (
                 <div className="bg-gradient-to-r from-[#C43E2E] to-[#F3A43B] p-6 rounded-lg mb-8 text-white shadow-lg animate-fade-in flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <i className="fas fa-calendar-check text-4xl"></i>
                        <div>
                            <h2 className="text-xl font-bold">DIA DE SHOW! VOCÊ TEM {gigsForToday.length} APRESENTAÇÕES HOJE!</h2>
                            <p className="text-sm">Acesse sua agenda para gerenciar o check-in de cada uma.</p>
                        </div>
                    </div>
                    <Link 
                        to={`/edit-calendar`} 
                        className="bg-white text-gray-900 font-bold py-2 px-6 rounded-full whitespace-nowrap transition-transform transform hover:scale-105"
                    >
                        Ver Minha Agenda
                    </Link>
                </div>
            )}


            {/* Profile & Content Management */}
            <div className="mb-12">
                <h2 className="text-2xl font-semibold mb-4 border-b-2 border-gray-700 pb-2">Gerenciamento do Perfil</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    <DashboardCard to="/edit-profile" icon="fa-user-edit" title="Meu Perfil" description="Edite sua bio, fotos, vídeos e redes sociais." />
                    <DashboardCard to="/edit-gallery" icon="fa-images" title="Galeria de Fotos" description="Adicione e remova fotos do seu portfólio." />
                    <DashboardCard to="/edit-repertoire" icon="fa-music" title="Repertório" description="Liste as músicas que você toca." />
                    <DashboardCard to="/edit-plans" icon="fa-box-open" title="Pacotes de Show" description="Crie e gerencie os formatos que você oferece." />
                    <DashboardCard to="/edit-musicians" icon="fa-users" title="Músicos da Banda" description="Gerencie os músicos que tocam com você." />
                    <DashboardCard to="/edit-hospitality" icon="fa-utensils" title="Rider de Hospitalidade" description="Liste suas necessidades de camarim." />
                    <DashboardCard to="/edit-tech" icon="fa-cogs" title="Rider Técnico" description="Especifique suas necessidades de som e palco." />
                    <DashboardCard to="/feedback" icon="fa-comments" title="Feedbacks" description="Veja avaliações de contratantes e do público." />
                </div>
            </div>

            {/* Activity & Tools */}
            <div>
                <h2 className="text-2xl font-semibold mb-4 border-b-2 border-gray-700 pb-2">Atividade & Ferramentas</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    <DashboardCard to="/open-gigs" icon="fa-search-dollar" title="Datas Abertas" description="Encontre e se aplique para vagas publicadas por contratantes." highlight={true} />
                    <DashboardCard to="/direct-offers" icon="fa-envelope-open-text" title="Propostas Diretas" description="Veja e negocie propostas enviadas diretamente para você." />
                    <DashboardCard to="/edit-calendar" icon="fa-calendar-alt" title="Minha Agenda" description="Gerencie seus shows confirmados e adicione eventos externos." />
                    <DashboardCard to="/conversations" icon="fa-comments" title="Mensagens" description="Converse com contratantes e outros músicos." />
                    <DashboardCard to="/referrals" icon="fa-gift" title="Indique e Ganhe" description="Convide artistas e ganhe meses de assinatura PRO." />
                    <DashboardCard to="/freelancers" icon="fa-guitar" title="Encontrar Músicos" description="Busque freelancers para seu projeto ou show." />

                    {/* PRO Features */}
                    <DashboardCard to="/analytics" icon="fa-chart-line" title="Análise de Perfil" description="Entenda como os contratantes te encontram." pro />
                    <DashboardCard to="/edit-financials" icon="fa-wallet" title="Minhas Finanças" description="Controle seus cachês e despesas." pro />
                     <DashboardCard to="/generate-post" icon="fa-magic" title="Gerador de Posts" description="Crie posts de divulgação para seus shows com IA." pro />
                    <DashboardCard to="/edit-special-prices" icon="fa-tags" title="Contratante Premium" description="Defina preços especiais para parceiros." pro />
                    <DashboardCard to="/setlist-builder" icon="fa-list-ol" title="Montador de Setlist" description="Crie setlists otimizados com IA." pro />
                     <DashboardCard to="/repertoire-analytics" icon="fa-chart-pie" title="Análise de Repertório" description="Descubra quais músicas mais agradam seu público." pro />
                </div>
            </div>

             <ProBenefitsModal isOpen={isProModalOpen} onClose={() => setIsProModalOpen(false)} />
        </div>
    );
};

export default ArtistDashboardPage;