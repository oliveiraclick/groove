import React, { useState, useMemo } from 'react';
import Modal from './Modal';
import { useAuth } from '../contexts/AuthContext';
import { useVenueAuth } from '../contexts/VenueAuthContext';
import { useToast } from '../contexts/ToastContext';
import { IndicationService } from '../services/IndicationService';

interface IndicateVenueModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const IndicateVenueModal: React.FC<IndicateVenueModalProps> = ({ isOpen, onClose }) => {
    const [venueName, setVenueName] = useState('');
    const [location, setLocation] = useState('');
    const [contactName, setContactName] = useState('');
    const [contactInfo, setContactInfo] = useState('');
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { authUser: artistAuthUser } = useAuth();
    const { authUser: venueAuthUser } = useVenueAuth();
    const { showToast } = useToast();

    const currentUserAuthId = useMemo(() => artistAuthUser?.id || venueAuthUser?.id, [artistAuthUser, venueAuthUser]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentUserAuthId) {
            showToast('Você precisa estar logado para fazer uma indicação.', 'error');
            return;
        }
        setIsSubmitting(true);
        
        const success = await IndicationService.submitIndication({
            venue_name: venueName,
            venue_location: location,
            contact_name: contactName,
            contact_info: contactInfo,
            notes: notes,
            indicated_by_user_id: currentUserAuthId,
        });
        
        setIsSubmitting(false);
        if (success) {
            showToast('Indicação enviada com sucesso! Nossa equipe irá analisar. Obrigado!', 'success');
            setVenueName('');
            setLocation('');
            setContactName('');
            setContactInfo('');
            setNotes('');
            onClose();
        } else {
            showToast('Ocorreu um erro ao enviar a indicação. Tente novamente.', 'error');
        }
    };

    if (!isOpen) return null;

    return (
        <Modal onClose={onClose}>
            <div className="bg-gray-800 p-8 rounded-lg text-white max-w-lg w-[90vw]">
                <h2 className="text-2xl font-bold mb-6">Indicar um Novo Local</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Nome do Local</label>
                        <input type="text" value={venueName} onChange={e => setVenueName(e.target.value)} required className="w-full bg-gray-900 border border-gray-700 p-2 rounded" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Endereço ou Cidade</label>
                        <input type="text" value={location} onChange={e => setLocation(e.target.value)} required className="w-full bg-gray-900 border border-gray-700 p-2 rounded" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Nome do Contato (Opcional)</label>
                        <input type="text" value={contactName} onChange={e => setContactName(e.target.value)} className="w-full bg-gray-900 border border-gray-700 p-2 rounded" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Telefone / Instagram (Opcional)</label>
                        <input type="text" value={contactInfo} onChange={e => setContactInfo(e.target.value)} className="w-full bg-gray-900 border border-gray-700 p-2 rounded" />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Observações (Opcional)</label>
                        <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="w-full bg-gray-900 border border-gray-700 p-2 rounded" placeholder="Ex: 'Ótimo palco para shows acústicos', 'Procurar pelo gerente João'"></textarea>
                    </div>
                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="bg-gray-600 px-4 py-2 rounded font-semibold">Cancelar</button>
                        <button type="submit" disabled={isSubmitting} className="bg-[#C43E2E] px-4 py-2 rounded font-semibold disabled:opacity-50">
                            {isSubmitting ? 'Enviando...' : 'Enviar Indicação'}
                        </button>
                    </div>
                </form>
            </div>
        </Modal>
    );
};

export default IndicateVenueModal;