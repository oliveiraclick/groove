import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { BookingService, EnrichedBooking } from '../services/BookingService';
import { PublicRatingService } from '../services/PublicRatingService';
import { ArtistPerformance } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import EmptyState from '../components/EmptyState';
import StarRatingDisplay from '../components/StarRatingDisplay';
import { GoogleGenAI } from '@google/genai';
import { isSupabaseConfigured } from '../supabaseClient';
import ConfigurationWarning from '../components/ConfigurationWarning';
import { useToast } from '../contexts/ToastContext';

interface VenueInfo {
    id: string | null | undefined;
    name: string | null | undefined;
}

const RepertoireAnalyticsPage: React.FC = () => {
    const { artist } = useAuth();
    const { showToast } = useToast();
    const [analytics, setAnalytics] = useState<ArtistPerformance[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [aiInsights, setAiInsights] = useState<string>('');
    const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
    const [selectedVenueId, setSelectedVenueId] = useState<string>('all');
    const [availableVenues, setAvailableVenues] = useState<VenueInfo[]>([]);

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    useEffect(() => {
        const calculateAnalytics = async () => {
            if (!artist) return;

            setIsLoading(true);
            setAiInsights(''); // Reset insights on filter change
            const artistBookings = await BookingService.getBookingsForArtist(artist.id);
            const artistRatings = await PublicRatingService.getRatingsForArtist(artist.id);

            const bookingsWithSetlists = artistBookings.filter(b => b.setlist && b.setlist.length > 0 && !b.isManual);

            // Populate venue filter based on all available data before filtering
            const uniqueVenues = Array.from(new Map(bookingsWithSetlists.map(b => [b.venueId, { id: b.venueId, name: b.venueName }])).values())
                .filter(v => v.id && v.name)
                .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
            setAvailableVenues(uniqueVenues as VenueInfo[]);
            
            const filteredBookings = selectedVenueId === 'all' 
                ? bookingsWithSetlists
                : bookingsWithSetlists.filter(b => b.venueId === selectedVenueId);


            if (filteredBookings.length === 0) {
                setAnalytics([]);
                setIsLoading(false);
                return;
            }

            const performanceData = new Map<string, { ratings: number[], songCount: number }>();

            for (const booking of filteredBookings) {
                const showRatings = artistRatings.filter(r =>
                    r.venueId === booking.venueId &&
                    new Date(r.createdAt).toDateString() === new Date(`${booking.date}T00:00:00`).toDateString()
                );

                if (showRatings.length === 0) continue;

                const showAvgRating = showRatings.reduce((sum, r) => sum + r.rating, 0) / showRatings.length;

                const artistsInThisShow = new Set<string>();
                for (const song of booking.setlist!) {
                    const originalArtist = song.artist;
                    artistsInThisShow.add(originalArtist);
                    
                    const artistData = performanceData.get(originalArtist) || { ratings: [], songCount: 0 };
                    performanceData.set(originalArtist, { ...artistData, songCount: artistData.songCount + 1 });
                }

                for (const originalArtist of artistsInThisShow) {
                    const artistData = performanceData.get(originalArtist)!;
                    artistData.ratings.push(showAvgRating);
                    performanceData.set(originalArtist, artistData);
                }
            }

            const finalAnalytics = Array.from(performanceData.entries())
                .map(([artistName, data]) => ({
                    artistName,
                    avgRating: data.ratings.reduce((sum, r) => sum + r, 0) / data.ratings.length,
                    songCount: data.songCount,
                    showCount: data.ratings.length,
                }))
                .filter(d => d.showCount > 0); 
            
            setAnalytics(finalAnalytics);
            setIsLoading(false);
        };

        calculateAnalytics();
    }, [artist, selectedVenueId]);
    
    const generateInsights = async () => {
        if (!apiKey) {
            showToast('Chave de API da IA não configurada.', 'error');
            return;
        }
        if (analytics.length < 2) {
            showToast('Dados insuficientes para gerar insights. Registre mais setlists e obtenha avaliações!', 'info');
            return;
        }

        setIsGeneratingInsights(true);
        const ai = new GoogleGenAI({ apiKey });

        const topArtists = [...analytics].sort((a, b) => b.avgRating - a.avgRating).slice(0, 3);
        const bottomArtists = [...analytics].sort((a, b) => a.avgRating - b.avgRating).slice(0, 3);
        
        const venueName = selectedVenueId === 'all'
            ? 'geral (todos os locais)'
            : `no local "${availableVenues.find(v => v.id === selectedVenueId)?.name || 'específico'}"`;

        const prompt = `
            Você é um consultor de carreira musical e A&R. Analise os dados de performance de repertório de um artista e forneça 3 insights acionáveis. Seja conciso, direto e use uma linguagem encorajadora.
            A análise atual é para a performance ${venueName}.

            Dados de Performance:
            - Artistas com maior aprovação do público (melhor avaliação média):
              ${topArtists.map((a, i) => `${i + 1}. ${a.artistName} (${a.avgRating.toFixed(1)} estrelas em ${a.showCount} show(s))`).join('\n              ')}
            - Artistas com menor aprovação do público (pior avaliação média):
              ${bottomArtists.map((a, i) => `${i + 1}. ${a.artistName} (${a.avgRating.toFixed(1)} estrelas em ${a.showCount} show(s))`).join('\n              ')}

            Com base nesses dados, gere 3 sugestões para o músico otimizar seu setlist para agradar mais o público, considerando o contexto de ${venueName}. Formate como uma lista de pontos, usando emojis. Não inclua um título.
        `;

        try {
            const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
            setAiInsights(response.text);
        } catch(e) {
            console.error(e);
            showToast('Erro ao gerar insights.', 'error');
        } finally {
            setIsGeneratingInsights(false);
        }
    };

    const top5Performers = useMemo(() => 
        [...analytics].sort((a, b) => b.avgRating - a.avgRating).slice(0, 5),
    [analytics]);

    const mostPlayedPerformers = useMemo(() => 
        [...analytics].sort((a, b) => b.songCount - a.songCount).slice(0, 10),
    [analytics]);
    
    const selectedVenueName = useMemo(() => {
        if (selectedVenueId === 'all') return '';
        const venue = availableVenues.find(v => v.id === selectedVenueId);
        return venue ? ` no ${venue.name}` : '';
    }, [selectedVenueId, availableVenues]);

    // FIX: Display warning if either Supabase or Gemini API key is missing, as both are needed.
    if (!apiKey || !isSupabaseConfigured) return <ConfigurationWarning />;

    if (isLoading) {
        return <div className="text-center py-12"><i className="fas fa-spinner fa-spin text-4xl text-pink-500"></i></div>;
    }

    if (availableVenues.length === 0) {
        return (
             <div>
                <Link to="/dashboard" className="text-gray-400 hover:text-white transition-colors mb-8 inline-block" aria-label="Voltar ao painel">
                    <i className="fas fa-arrow-left text-2xl"></i>
                </Link>
                <EmptyState
                    icon="fa-chart-pie"
                    title="Análise de Performance do Repertório"
                    message="Para usar esta ferramenta, comece a registrar os setlists dos seus shows realizados através da plataforma no 'Gig Hub' de cada evento. Quanto mais dados, melhores serão seus insights!"
                />
            </div>
        );
    }

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
                <div className="flex items-center gap-4">
                    <Link to="/dashboard" className="text-gray-400 hover:text-white transition-colors" aria-label="Voltar ao painel">
                        <i className="fas fa-arrow-left text-2xl"></i>
                    </Link>
                    <h1 className="text-3xl font-bold">Performance do Repertório (PRO)</h1>
                </div>
                <div className="w-full md:w-auto">
                    <select 
                        value={selectedVenueId}
                        onChange={e => setSelectedVenueId(e.target.value)}
                        className="w-full bg-gray-800 border border-gray-700 rounded-md py-2 px-3 text-white"
                    >
                        <option value="all">Filtrar por Local: Todos</option>
                        {availableVenues.map(venue => (
                            <option key={venue.id} value={venue.id!}>
                                {venue.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {analytics.length === 0 && !isLoading && (
                 <EmptyState
                    icon="fa-database"
                    title={`Nenhum dado encontrado para ${selectedVenueName || 'este filtro'}`}
                    message="Não há registros de setlists e avaliações combinados para este local. Tente outro filtro ou registre mais shows!"
                />
            )}

            {analytics.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
                    <div className="lg:col-span-1 space-y-8">
                        <div className="bg-gray-800 p-6 rounded-lg">
                            <h2 className="text-xl font-bold mb-4">Top 5 Artistas Aclamados{selectedVenueName}</h2>
                            <ul className="space-y-3">
                                {top5Performers.map(perf => (
                                    <li key={perf.artistName} className="flex justify-between items-center">
                                        <span className="font-semibold">{perf.artistName}</span>
                                        <div className="flex items-center gap-2">
                                            <StarRatingDisplay rating={perf.avgRating} />
                                            <span className="text-xs text-gray-400">({perf.avgRating.toFixed(1)})</span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="bg-gradient-to-br from-purple-600 to-pink-600 p-6 rounded-lg">
                            <h2 className="text-xl font-bold mb-4">Insights da IA</h2>
                            {aiInsights ? (
                                <div className="text-sm space-y-2 whitespace-pre-line animate-fade-in">{aiInsights}</div>
                            ) : (
                                <>
                                    <p className="text-sm text-purple-100 mb-4">Receba dicas personalizadas para otimizar seu repertório neste local.</p>
                                    <button onClick={generateInsights} disabled={isGeneratingInsights} className="w-full bg-white text-gray-900 font-bold py-2 rounded-lg disabled:opacity-50">
                                        {isGeneratingInsights ? 'Analisando...' : 'Gerar Dicas'}
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="lg:col-span-2 bg-gray-800 p-6 rounded-lg">
                        <h2 className="text-xl font-bold mb-4">Artistas Mais Tocados vs. Avaliação Média{selectedVenueName}</h2>
                        <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={mostPlayedPerformers} layout="vertical" margin={{ left: 20, right: 20 }}>
                                <XAxis type="number" domain={[1, 5]} hide />
                                <YAxis type="category" dataKey="artistName" stroke="#D1D5DB" width={100} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                                <Tooltip
                                    cursor={{ fill: 'rgba(236, 72, 153, 0.1)' }}
                                    contentStyle={{ backgroundColor: '#1F2937', border: 'none' }}
                                    formatter={(value, name) => [name === 'avgRating' ? `${(value as number).toFixed(1)} estrelas` : value, name === 'avgRating' ? 'Avaliação Média' : 'Músicas no Setlist']}
                                />
                                <Bar dataKey="avgRating" name="avgRating" barSize={15}>
                                    {mostPlayedPerformers.map((entry) => (
                                        <Cell key={`cell-${entry.artistName}`} fill={entry.avgRating >= 4 ? '#34D399' : entry.avgRating >= 3 ? '#FBBF24' : '#F87171'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RepertoireAnalyticsPage;