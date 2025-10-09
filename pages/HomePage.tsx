import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthSelectionModal from '../components/AuthSelectionModal';
import { useHeroImage } from '../contexts/HeroImageContext';

const FeatureCard: React.FC<{ icon: string; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
    <div className="bg-gray-800 p-8 rounded-lg text-center transform transition-transform duration-300 hover:-translate-y-2 shadow-lg hover:shadow-[#C43E2E]/20">
        <div className="inline-block p-5 bg-gradient-to-br from-[#C43E2E] to-[#F3A43B] rounded-full mb-6 shadow-md">
            <i className={`fas ${icon} text-3xl text-white`}></i>
        </div>
        <h3 className="text-xl font-bold mb-3 text-white">{title}</h3>
        <p className="text-gray-400 text-sm leading-relaxed">{children}</p>
    </div>
);


const HomePage: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();
    const [authModal, setAuthModal] = useState<{ isOpen: boolean; type: 'artist' | 'venue' | null }>({
        isOpen: false,
        type: null,
    });
    const { heroImageUrl } = useHeroImage();

    const openAuthModal = (type: 'artist' | 'venue') => {
        setAuthModal({ isOpen: true, type });
    };

    const closeAuthModal = () => {
        setAuthModal({ isOpen: false, type: null });
    };
    
    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            navigate(`/artists?q=${encodeURIComponent(searchTerm.trim())}`);
        } else {
            navigate('/artists');
        }
    };

    const defaultHeroImage = 'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2';

    return (
        <div className="-mt-8">
            {/* Hero Section */}
            <section className="text-center py-24 -mx-4" style={{backgroundImage: `linear-gradient(to top, rgba(26, 26, 26, 1) 30%, rgba(26, 26, 26, 0.7)), url(${heroImageUrl || defaultHeroImage})`, backgroundSize: 'cover', backgroundPosition: 'center'}}>
                <div className="max-w-4xl mx-auto px-4">
                    <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight tracking-tight mb-6">
                        <span className="bg-gradient-to-r from-[#C43E2E] to-[#F3A43B] bg-clip-text text-transparent">Onde o artista</span><br/> encontra o palco.
                    </h1>
                    <p className="text-lg md:text-xl text-gray-300 mt-4 max-w-2xl mx-auto">
                        A plataforma definitiva para conectar músicos a bares, restaurantes e eventos. Descubra talentos ou encontre seu próximo show.
                    </p>
                    
                     <div className="mt-10 max-w-xl mx-auto">
                        <form onSubmit={handleSearchSubmit} className="relative">
                            <input
                                type="text"
                                placeholder="Encontre o som perfeito..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-gray-800/50 border-2 border-gray-700 rounded-full py-4 px-6 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#C43E2E]"
                            />
                            <button type="submit" className="absolute inset-y-0 right-0 flex items-center pr-4" aria-label="Buscar">
                                <i className="fas fa-search text-gray-400 text-xl hover:text-[#C43E2E]"></i>
                            </button>
                        </form>
                    </div>

                    <div className="mt-8 flex justify-center gap-4 flex-wrap">
                        <button onClick={() => openAuthModal('artist')} className="px-8 py-3 bg-gradient-to-r from-[#C43E2E] to-[#F3A43B] text-white font-bold rounded-full text-lg hover:shadow-[0_0_20px_rgba(196,62,46,0.7)] transition-shadow duration-300">
                            Sou Artista
                        </button>
                        <button onClick={() => openAuthModal('venue')} className="px-8 py-3 bg-gray-700 text-white font-bold rounded-full text-lg hover:bg-gray-600 transition-colors">
                            Sou Contratante
                        </button>
                    </div>
                </div>
            </section>
            
            {/* Features Section */}
            <section className="max-w-6xl mx-auto px-4 py-20">
                <div className="grid md:grid-cols-3 gap-8">
                    <FeatureCard icon="fa-magnifying-glass-location" title="Conexão Direta">
                        Nossa plataforma elimina intermediários, conectando você diretamente a oportunidades e talentos na sua cidade.
                    </FeatureCard>
                    <FeatureCard icon="fa-screwdriver-wrench" title="Ferramentas Completas">
                        Gerencie seu perfil, agenda, pacotes, e finanças. Tudo que você precisa para profissionalizar sua carreira ou suas contratações.
                    </FeatureCard>
                    <FeatureCard icon="fa-users" title="Comunidade Vibrante">
                        Faça parte de um ecossistema de músicos, produtores e donos de estabelecimentos apaixonados por música ao vivo.
                    </FeatureCard>
                </div>
            </section>

            {/* CTA Banner Section */}
            <section className="max-w-6xl mx-auto px-4 mt-8">
                <div className="bg-gradient-to-r from-[#C43E2E] to-[#F3A43B] rounded-xl p-12 text-center shadow-2xl">
                    <h2 className="text-4xl font-bold mb-4 text-white">Sua Carreira Decola Aqui.</h2>
                    <p className="max-w-2xl mx-auto mb-8 text-white/90">
                        Crie seu perfil gratuito e comece a transformar sua paixão em profissão hoje mesmo.
                    </p>
                    <button 
                        onClick={() => openAuthModal('artist')}
                        className="inline-block bg-white text-gray-900 font-bold py-3 px-8 rounded-full text-lg transition-transform transform hover:scale-105 shadow-lg"
                    >
                        Criar Perfil de Artista
                    </button>
                </div>
            </section>

            {authModal.isOpen && authModal.type && (
                <AuthSelectionModal userType={authModal.type} onClose={closeAuthModal} />
            )}
        </div>
    );
};

export default HomePage;