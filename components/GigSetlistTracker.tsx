import React, { useState, useEffect, useMemo } from 'react';
import { EnrichedBooking } from '../services/BookingService';
import { Song } from '../types';
import { useToast } from '../contexts/ToastContext';
import { BookingService } from '../services/BookingService';

interface GigSetlistTrackerProps {
    booking: EnrichedBooking;
    artistRepertoire: Song[];
}

const GigSetlistTracker: React.FC<GigSetlistTrackerProps> = ({ booking, artistRepertoire }) => {
    const { showToast } = useToast();
    const [selectedSongs, setSelectedSongs] = useState<Song[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [newSong, setNewSong] = useState({ title: '', artist: '' });
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setSelectedSongs(booking.setlist || []);
    }, [booking.setlist]);

    const handleToggleSong = (song: Song) => {
        setSelectedSongs(prev =>
            prev.some(s => s.title === song.title && s.artist === song.artist)
                ? prev.filter(s => !(s.title === song.title && s.artist === song.artist))
                : [...prev, song]
        );
    };
    
    const handleAddCustomSong = (e: React.FormEvent) => {
        e.preventDefault();
        if (newSong.title && newSong.artist) {
            setSelectedSongs(prev => [...prev, newSong]);
            setNewSong({ title: '', artist: '' });
        }
    };

    const handleSave = async () => {
        if (typeof booking.id !== 'number') {
            showToast("Não é possível salvar setlist para shows manuais.", 'info');
            return;
        }
        setIsSaving(true);
        const success = await BookingService.updateBookingSetlist(booking.id, selectedSongs);
        setIsSaving(false);
        if (success) {
            showToast('Setlist do show salvo com sucesso!', 'success');
        } else {
            showToast('Erro ao salvar o setlist.', 'error');
        }
    };

    const filteredRepertoire = useMemo(() => 
        artistRepertoire.filter(song => 
            song.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
            song.artist.toLowerCase().includes(searchTerm.toLowerCase())
        ), [artistRepertoire, searchTerm]);

    return (
        <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-xl font-bold text-white mb-4">Setlist do Show</h3>
            <p className="text-sm text-gray-400 mb-4">
                Registre as músicas que você tocou neste show. Estes dados serão usados para gerar análises sobre a performance do seu repertório (Recurso PRO).
            </p>
            
            <div className="space-y-4">
                <input
                    type="text"
                    placeholder="Buscar no seu repertório..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 rounded-md py-2 px-3"
                />

                <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
                    {filteredRepertoire.map(song => (
                        <label key={`${song.title}-${song.artist}`} className="flex items-center gap-3 p-2 rounded-md hover:bg-gray-700/50 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={selectedSongs.some(s => s.title === song.title && s.artist === song.artist)}
                                onChange={() => handleToggleSong(song)}
                                className="w-5 h-5 accent-pink-500 bg-gray-900 border-gray-600 rounded"
                            />
                            <div>
                                <p className="font-semibold">{song.title}</p>
                                <p className="text-xs text-gray-400">{song.artist}</p>
                            </div>
                        </label>
                    ))}
                </div>

                <div>
                    <h4 className="text-md font-semibold mt-4 mb-2">Músicas tocadas fora do repertório</h4>
                    <form onSubmit={handleAddCustomSong} className="flex flex-col sm:flex-row gap-2">
                        <input type="text" value={newSong.title} onChange={e => setNewSong(s => ({...s, title: e.target.value}))} placeholder="Título da música" className="flex-grow bg-gray-900 p-2 rounded border border-gray-700" />
                        <input type="text" value={newSong.artist} onChange={e => setNewSong(s => ({...s, artist: e.target.value}))} placeholder="Artista original" className="flex-grow bg-gray-900 p-2 rounded border border-gray-700" />
                        <button type="submit" className="bg-gray-600 px-3 py-2 rounded text-sm hover:bg-gray-500">Adicionar</button>
                    </form>
                </div>
                
                {selectedSongs.length > 0 && (
                    <div className="pt-4 border-t border-gray-700">
                        <h4 className="font-semibold">{selectedSongs.length} músicas selecionadas</h4>
                        <ul className="text-xs text-gray-400 columns-2">
                            {selectedSongs.map(s => <li key={`${s.title}-${s.artist}`} className="truncate"> - {s.title}</li>)}
                        </ul>
                    </div>
                )}
            </div>

            <div className="mt-6 flex justify-end">
                <button onClick={handleSave} disabled={isSaving} className="bg-pink-600 font-bold py-2 px-6 rounded-lg disabled:bg-gray-500">
                    {isSaving ? 'Salvando...' : 'Salvar Setlist'}
                </button>
            </div>
        </div>
    );
};

export default GigSetlistTracker;