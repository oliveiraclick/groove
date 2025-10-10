import React, { useState, useMemo } from 'react';
import { Artist, Plan, Song } from '../types';
import { useNavigate } from 'react-router-dom';
import { useVenueAuth } from '../contexts/VenueAuthContext';
import AuthPromptModal from './AuthPromptModal';
import SongDetailModal from './SongDetailModal';
import PlanCard from './PlanCard';
import Calendar from './Calendar';
import { useAuth } from '../contexts/AuthContext';
import { ChatService } from '../services/ChatService';
import { useToast } from '../contexts/ToastContext';

const TabButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-3 text-sm font-semibold transition-colors ${
            isActive ? 'text-white border-b-2 border-[#C43E2E]' : 'text-gray-400 hover:text-white'
        }`}
    >
        {label}
    </button>
);

const ArtistDetailPanel: React.FC<{ artist: Artist; onClose: () => void; }> = ({ artist, onClose }) => {
    const navigate = useNavigate();
    const { isAuthenticated: isVenueAuthenticated, currentVenue, authUser: venueAuthUser } = useVenueAuth();
    const { artist: currentArtist, authUser: artistAuthUser } = useAuth();
    const { showToast } = useToast();
    
    const [activeTab, setActiveTab] = useState('sobre');
    const [selectedDates, setSelectedDates] = useState<Date[]>([]);
    const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
    const [showAuthModal, setShowAuthModal] = useState(false);
    
    const currentUser = useMemo(() => {
        if (currentArtist && artistAuthUser) return { id: currentArtist.id, authId: artistAuthUser.id, type: 'artist' as const };
        if (currentVenue && venueAuthUser) return { id: currentVenue.id, authId: venueAuthUser.id, type: 'venue' as const };
        return null;
    }, [currentArtist, artistAuthUser, currentVenue, venueAuthUser]);

    const bookedDates = useMemo(() => artist.bookedDates?.map(d => new Date(`${d}T00:00:00`)) || [], [artist.bookedDates]);

    const handleDateSelect = (date: Date) => {
        setSelectedDates(prev =>
            prev.some(d => d.getTime() === date.getTime())
                ? prev.filter(d => d.getTime() !== date.getTime())
                : [...prev, date]
        );
    };

    const handleBooking = () => {
        if (!isVenueAuthenticated) {
            setShowAuthModal(true);
            return;
        }

        if (isVenueAuthenticated && !currentVenue?.profile_completeness?.is_complete) {
            showToast('Seu perfil de contratante está incompleto. Por favor, preencha todos os dados obrigatórios para poder agendar.', 'error');
            navigate('/edit-venue-profile');
            return;
        }

        if (selectedPlanId === null) {
            showToast('Por favor, selecione um pacote antes de agendar.', 'info');
            return;
        }
        if (selectedDates.length > 0) {
            const dateString = selectedDates.map(date => date.toISOString().split('T')[0]).join(',');
            navigate(`/booking/${artist.id}?dates=${dateString}`);
        } else {
            showToast('Selecione pelo menos uma data no calendário.', 'info');
        }
    };

    const handleContact = async () => {
        if (!currentUser) {
            setShowAuthModal(true);
            return;
        }
        if (currentUser.type === 'artist' && currentUser.id === artist.id) {
            showToast("Você não pode iniciar uma conversa com você mesmo.", "info");
            return;
        }

        let artistIdForChat = artist.id;
        let venueIdForChat = '';

        if (currentUser.type === 'artist') {
            venueIdForChat = currentUser.id;
        } else {
            venueIdForChat = currentUser.id;
        }

        const conversation = await ChatService.findOrCreateConversation(artistIdForChat, venueIdForChat);
        if(conversation) {
            navigate(`/chat/${conversation.id}`);
        } else {
            showToast("Não foi possível iniciar a conversa.", "error");
        }
    };

    const selectedPlan = artist.plans?.find(p => p.id === selectedPlanId);
    const pricePerDate = selectedPlan 
        ? currentVenue?.contractor_type === 'individual' 
            ? selectedPlan.priceIndividual 
            : selectedPlan.priceCompany
        : 0;
    const totalCost = pricePerDate * selectedDates.length;
    const displayTotalCost = isVenueAuthenticated ? `R$ ${totalCost.toFixed(2).replace('.', ',')}` : 'R$ ****';

    const isBookingButtonDisabled = isVenueAuthenticated
        ? selectedDates.length === 0 || selectedPlanId === null
        : selectedDates.length === 0;

    return (
        <div className="bg-gray-800 w-full h-full text-white flex flex-col">
            {showAuthModal && <AuthPromptModal onClose={() => setShowAuthModal(false)} artistId={artist.id} selectedDates={selectedDates} />}
            
            <header className="relative h-48 md:h-64 flex-shrink-0 bg-cover bg-center" style={{ backgroundImage: `url(${artist.imageUrl})` }}>
                <div className="absolute inset-0 bg-gradient-to-t from-gray-800 via-gray-800/60 to-transparent"></div>
                <button onClick={onClose} className="absolute top-4 right-4 text-white bg-black/40 rounded-full w-10 h-10 flex items-center justify-center text-2xl z-20 hover:bg-black/70 transition-colors">&times;</button>
                <div className="absolute bottom-0 left-0 p-6 z-10">
                    <h1 className="text-4xl font-bold">{artist.name}</h1>
                    <p className="text-[#C43E2E] font-semibold">{artist.genre.primary}</p>
                </div>
            </header>

            <div className="flex-grow flex flex-col lg:flex-row overflow-hidden">
                {/* Main Content */}
                <main className="flex-grow lg:w-2/3 flex flex-col overflow-hidden">
                    <div className="flex-shrink-0 flex border-b border-gray-700 px-6">
                        <TabButton label="Sobre" isActive={activeTab === 'sobre'} onClick={() => setActiveTab('sobre')} />
                        <TabButton label="Mídia" isActive={activeTab === 'midia'} onClick={() => setActiveTab('midia')} />
                        <TabButton label="Repertório" isActive={activeTab === 'repertorio'} onClick={() => setActiveTab('repertorio')} />
                    </div>
                    <div className="flex-grow p-6 overflow-y-auto">
                        {activeTab === 'sobre' && (
                            <div className="space-y-8 animate-fade-in">
                                <section>
                                    <h2 className="text-2xl font-bold mb-4">Sobre {artist.name}</h2>
                                    <p className="text-gray-300 leading-relaxed whitespace-pre-line">{artist.bio}</p>
                                </section>
                                {artist.youtubeVideoId && (
                                    <section>
                                        <h2 className="text-2xl font-bold mb-4">Vídeo de Performance</h2>
                                        <div className="aspect-video rounded-lg overflow-hidden shadow-lg">
                                            <iframe src={`https://www.youtube.com/embed/${artist.youtubeVideoId}`} title="YouTube video player" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="w-full h-full"></iframe>
                                        </div>
                                    </section>
                                )}
                            </div>
                        )}
                        {activeTab === 'midia' && (
                            <section className="animate-fade-in">
                                <h2 className="text-2xl font-bold mb-4">Galeria</h2>
                                {artist.gallery && artist.gallery.length > 0 ? (
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                        {artist.gallery.map((img, i) => (
                                            <img key={i} src={img} alt={`${artist.name} - Imagem ${i+1}`} className="w-full aspect-square object-cover rounded-md shadow-md" />
                                        ))}
                                    </div>
                                ) : <p className="text-gray-400">Nenhuma imagem na galeria.</p>}
                            </section>
                        )}
                        {activeTab === 'repertorio' && (
                            <section className="animate-fade-in">
                                 <h2 className="text-2xl font-bold mb-4">Repertório</h2>
                                 {artist.repertoire && artist.repertoire.length > 0 ? (
                                     <ul className="space-y-2">
                                        {artist.repertoire.map((song, i) => (
                                            <li key={i} className="flex justify-between items-center p-2 bg-gray-900/50 rounded-md">
                                                <div>
                                                    <p className="font-semibold">{song.title}</p>
                                                    <p className="text-sm text-gray-400">{song.artist}</p>
                                                </div>
                                            </li>
                                        ))}
                                     </ul>
                                 ) : <p className="text-gray-400">Nenhuma música no repertório.</p>}
                            </section>
                        )}
                    </div>
                </main>

                {/* Booking Panel */}
                <aside className="lg:w-1/3 bg-gray-900/50 p-6 overflow-y-auto flex-shrink-0 border-t lg:border-t-0 lg:border-l border-gray-700">
                    <div className="sticky top-6 space-y-6">
                        <section>
                            <h3 className="text-xl font-bold mb-4">1. Escolha o Pacote</h3>
                            <div className="space-y-3">
                                {artist.plans && artist.plans.length > 0 ? artist.plans.map(plan => (
                                    <PlanCard
                                        key={plan.id}
                                        plan={plan}
                                        isSelected={selectedPlanId === plan.id}
                                        onSelect={() => setSelectedPlanId(plan.id)}
                                        isVenueAuthenticated={isVenueAuthenticated}
                                        contractorType={currentVenue?.contractor_type}
                                    />
                                )) : <p className="text-sm text-gray-400">Este artista ainda não cadastrou pacotes.</p>}
                            </div>
                        </section>
                        
                        <section>
                            <h3 className="text-xl font-bold mb-4">2. Selecione as Datas</h3>
                            <Calendar selectedDates={selectedDates} onDateSelect={handleDateSelect} bookedDates={bookedDates} />
                        </section>

                        <section className="bg-gray-800 p-4 rounded-lg space-y-4">
                            <div>
                                <div className="flex justify-between text-gray-300">
                                    <span>{selectedPlan?.name || 'Pacote'} ({selectedDates.length}x)</span>
                                    <span>{displayTotalCost}</span>
                                </div>
                                <div className="flex justify-between text-white font-bold text-xl mt-2 border-t border-gray-700 pt-2">
                                    <span>Total</span>
                                    <span>{displayTotalCost}</span>
                                </div>
                            </div>
                            <button
                                onClick={handleBooking}
                                disabled={isBookingButtonDisabled}
                                className="w-full bg-gradient-to-r from-[#C43E2E] to-[#F3A43B] text-white font-bold py-3 px-6 rounded-lg transition-shadow hover:shadow-[0_0_20px_rgba(196,62,46,0.7)] disabled:from-gray-600 disabled:to-gray-600 disabled:shadow-none disabled:cursor-not-allowed"
                            >
                                Agendar Show
                            </button>
                             <button
                                onClick={handleContact}
                                className="w-full bg-gray-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-500 transition-colors"
                            >
                                <i className="fas fa-comments mr-2"></i> Enviar Mensagem
                            </button>
                        </section>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default ArtistDetailPanel;