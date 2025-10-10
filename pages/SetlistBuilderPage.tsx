import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { GoogleGenAI, Type } from '@google/genai';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { isSupabaseConfigured } from '../supabaseClient';
import ConfigurationWarning from '../components/ConfigurationWarning';
import { GeneratedSetlist, SetlistSet, Song } from '../types';

const SetlistBuilderPage: React.FC = () => {
    const { artist } = useAuth();
    const { showToast } = useToast();
    
    const [context, setContext] = useState('Show acústico em um barzinho');
    const [duration, setDuration] = useState('2 horas');
    const [structure, setStructure] = useState('2 sets de 45 minutos com 1 intervalo');
    const [energyCurve, setEnergyCurve] = useState('Começar calmo, animar no meio e terminar com hits');
    
    const [isLoading, setIsLoading] = useState(false);
    const [generatedSetlist, setGeneratedSetlist] = useState<GeneratedSetlist | null>(null);
    
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    // FIX: Display warning if either Supabase or Gemini API key is missing, as both are needed.
    if (!apiKey || !isSupabaseConfigured) {
        return <ConfigurationWarning />;
    }
  
    const ai = new GoogleGenAI({ apiKey });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!apiKey) {
            showToast('A chave de API para o serviço de IA não está configurada.', 'error');
            return;
        }
        if (!artist || !artist.repertoire || artist.repertoire.length === 0) {
            showToast('Você precisa ter músicas em seu repertório para usar esta ferramenta.', 'error');
            return;
        }
        
        setIsLoading(true);
        setGeneratedSetlist(null);

        const repertoireList = artist.repertoire.map(s => `${s.title} - ${s.artist}`);
        const prompt = `
            Você é um diretor musical experiente, especialista em criar setlists para shows ao vivo que cativem o público. Sua tarefa é organizar as músicas de um artista em um setlist coeso e apropriado para o evento descrito.

            Contexto do Artista:
            - Nome: ${artist.name}
            - Gênero: ${artist.genre.primary}
            - Repertório Disponível: [${repertoireList.join(', ')}]

            Requisitos do Show:
            - Contexto: ${context}
            - Duração: ${duration}
            - Estrutura: ${structure}
            - Curva de Energia Desejada: ${energyCurve || 'Padrão: começar mediano, aumentar a energia e terminar com hits.'}

            Sua resposta DEVE ser um objeto JSON válido que segue o schema fornecido. Organize as músicas do repertório nos sets conforme a estrutura solicitada, respeitando o contexto e a curva de energia. Não inclua músicas que não estão no repertório fornecido. Selecione apenas músicas da lista "Repertório Disponível".
        `;

        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                set_number: { type: Type.NUMBER, description: "O número do set (ex: 1 para o primeiro set)." },
                                songs: { type: Type.ARRAY, items: { type: Type.STRING, description: "O nome de uma música do repertório." } }
                            },
                            required: ["set_number", "songs"]
                        }
                    }
                }
            });
            
            const result = JSON.parse(response.text);
            setGeneratedSetlist(result);
            showToast('Setlist gerado com sucesso!', 'success');

        } catch (error) {
            console.error("Error generating setlist:", error);
            showToast('Falha ao gerar o setlist. Tente ser mais descritivo ou verifique o console.', 'error');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleRemoveSong = (setIndex: number, songIndex: number) => {
        if (!generatedSetlist) return;
        const newSetlist = [...generatedSetlist];
        newSetlist[setIndex].songs.splice(songIndex, 1);
        setGeneratedSetlist(newSetlist);
    };

    const handleAddSong = (setIndex: number, song: string) => {
        if (!generatedSetlist) return;
        const newSetlist = [...generatedSetlist];
        newSetlist[setIndex].songs.push(song);
        setGeneratedSetlist(newSetlist);
    };

    const songsInSetlist = useMemo(() => {
        return new Set(generatedSetlist?.flatMap(s => s.songs) || []);
    }, [generatedSetlist]);

    return (
        <div>
            <div className="flex items-center gap-4 mb-6">
                <Link to="/dashboard" className="text-gray-400 hover:text-white transition-colors" aria-label="Voltar ao painel">
                    <i className="fas fa-arrow-left text-2xl"></i>
                </Link>
                <h1 className="text-3xl font-bold">Montador de Setlist com IA (PRO)</h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* Form Column */}
                <form onSubmit={handleSubmit} className="lg:col-span-1 bg-gray-800 p-6 rounded-lg space-y-4 sticky top-8">
                    <h2 className="text-xl font-bold mb-4">Parâmetros do Show</h2>
                    <div>
                        <label className="text-sm font-medium text-gray-300">Contexto do Show</label>
                        <input type="text" value={context} onChange={e => setContext(e.target.value)} required className="w-full bg-gray-900 p-2 rounded mt-1" />
                    </div>
                    <div>
                        <label className="text-sm font-medium text-gray-300">Duração Total</label>
                        <input type="text" value={duration} onChange={e => setDuration(e.target.value)} required className="w-full bg-gray-900 p-2 rounded mt-1" />
                    </div>
                    <div>
                        <label className="text-sm font-medium text-gray-300">Estrutura (sets e pausas)</label>
                        <input type="text" value={structure} onChange={e => setStructure(e.target.value)} required className="w-full bg-gray-900 p-2 rounded mt-1" />
                    </div>
                    <div>
                        <label className="text-sm font-medium text-gray-300">Curva de Energia (Opcional)</label>
                        <textarea value={energyCurve} onChange={e => setEnergyCurve(e.target.value)} rows={3} className="w-full bg-gray-900 p-2 rounded mt-1" />
                    </div>
                    <button type="submit" disabled={isLoading} className="w-full bg-gradient-to-r from-pink-500 to-orange-500 text-white font-bold py-3 rounded-lg disabled:opacity-50 flex items-center justify-center gap-2">
                        {isLoading ? <><i className="fas fa-spinner fa-spin"></i>Gerando...</> : <><i className="fas fa-magic"></i>Gerar com IA</>}
                    </button>
                </form>

                {/* Results Column */}
                <div className="lg:col-span-2 bg-gray-800 p-6 rounded-lg">
                    {isLoading && (
                        <div className="text-center py-20">
                            <i className="fas fa-brain fa-beat text-4xl text-pink-400 mb-4"></i>
                            <p className="text-lg font-semibold">A IA está montando o show perfeito...</p>
                            <p className="text-sm text-gray-400">Analisando repertório e contexto.</p>
                        </div>
                    )}
                    {!isLoading && !generatedSetlist && (
                        <div className="text-center py-20">
                            <i className="fas fa-list-ol text-5xl text-gray-600 mb-4"></i>
                            <p className="text-lg font-semibold">Seu setlist aparecerá aqui</p>
                            <p className="text-sm text-gray-400">Preencha os detalhes do show ao lado e deixe a mágica acontecer.</p>
                        </div>
                    )}
                    {generatedSetlist && (
                        <div className="space-y-6 animate-fade-in">
                            {generatedSetlist.map((set, setIndex) => (
                                <div key={set.set_number}>
                                    <h3 className="text-xl font-bold text-pink-400 border-b-2 border-gray-700 pb-2 mb-3">{set.set_number}º Set</h3>
                                    <ul className="space-y-2">
                                        {set.songs.map((song, songIndex) => (
                                            <li key={`${song}-${songIndex}`} className="flex justify-between items-center bg-gray-900/50 p-2 rounded-md group">
                                                <span>{song}</span>
                                                <button onClick={() => handleRemoveSong(setIndex, songIndex)} className="text-gray-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <i className="fas fa-times"></i>
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="mt-3">
                                        <select onChange={(e) => handleAddSong(setIndex, e.target.value)} value="" className="text-xs bg-gray-700 p-1 rounded">
                                            <option value="" disabled>+ Adicionar música</option>
                                            {artist?.repertoire?.filter(s => !songsInSetlist.has(`${s.title} - ${s.artist}`)).map(s => (
                                                <option key={s.title} value={`${s.title} - ${s.artist}`}>{s.title}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            ))}
                             <div className="flex justify-end gap-4 mt-8 pt-4 border-t border-gray-700">
                                <button className="bg-gray-600 px-4 py-2 rounded font-semibold text-sm">Salvar Setlist</button>
                                <button className="bg-blue-600 px-4 py-2 rounded font-semibold text-sm">Exportar como PDF</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SetlistBuilderPage;