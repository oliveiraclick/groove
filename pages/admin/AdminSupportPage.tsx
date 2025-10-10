import React, { useState, useEffect } from 'react';
import { SupportService } from '../../services/SupportService';
import { SupportTicket } from '../../types';

const TicketCard: React.FC<{ ticket: SupportTicket; onStatusChange: (id: number, status: any) => void; isResolved?: boolean }> = ({ ticket, onStatusChange, isResolved = false }) => (
    <div className={`p-4 rounded-lg shadow-md ${isResolved ? 'bg-gray-800/60' : 'bg-gray-800'}`}>
        <div className="flex justify-between items-start gap-4">
            <div className="flex-grow">
                <p className={`font-bold ${isResolved ? 'text-gray-400' : 'text-white'}`}>
                    Ticket #{ticket.id} - {ticket.reporter?.name} 
                    <span className="font-normal text-gray-500"> ({ticket.reporter_type})</span>
                </p>
                <p className={`text-sm mt-1 ${isResolved ? 'text-gray-500' : 'text-gray-300'}`}>
                    {ticket.description}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                    Criado em: {new Date(ticket.created_at).toLocaleString('pt-BR')}
                </p>
            </div>
            <select
                value={ticket.status}
                onChange={e => onStatusChange(ticket.id, e.target.value as any)}
                className="bg-gray-900 border border-gray-600 rounded p-1 text-sm flex-shrink-0"
            >
                <option value="open">Aberto</option>
                <option value="in_progress">Em Progresso</option>
                <option value="resolved">Resolvido</option>
            </select>
        </div>
    </div>
);


const AdminSupportPage: React.FC = () => {
    const [tickets, setTickets] = useState<SupportTicket[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        SupportService.getAllTickets().then(data => {
            setTickets(data);
            setIsLoading(false);
        });
    }, []);

    const handleStatusChange = (ticketId: number, status: 'open' | 'in_progress' | 'resolved') => {
        SupportService.updateTicketStatus(ticketId, status).then(success => {
            if (success) {
                setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status } : t));
            }
        });
    };

    if (isLoading) return <div className="flex items-center justify-center h-full"><i className="fas fa-spinner fa-spin text-4xl text-pink-500"></i></div>;

    const openOrInProgressTickets = tickets.filter(t => t.status === 'open' || t.status === 'in_progress');
    const resolvedTickets = tickets.filter(t => t.status === 'resolved');

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Tickets de Suporte</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                
                <div className="space-y-4">
                    <h2 className="text-xl font-bold border-b-2 border-yellow-500 pb-2 mb-4 text-white">
                        Fila de Atendimento ({openOrInProgressTickets.length})
                    </h2>
                    {openOrInProgressTickets.length > 0 ? (
                        openOrInProgressTickets.map(ticket => (
                            <TicketCard key={ticket.id} ticket={ticket} onStatusChange={handleStatusChange} />
                        ))
                    ) : (
                        <div className="text-center py-10 bg-gray-800 rounded-lg">
                            <i className="fas fa-check-circle text-4xl text-green-500 mb-3"></i>
                            <p className="text-gray-400">Nenhum ticket ativo no momento.</p>
                        </div>
                    )}
                </div>

                <div className="space-y-4">
                     <h2 className="text-xl font-bold border-b-2 border-green-500 pb-2 mb-4 text-white">
                        Histórico de Resolvidos ({resolvedTickets.length})
                     </h2>
                     <div className="max-h-[60vh] overflow-y-auto space-y-4 pr-2">
                        {resolvedTickets.length > 0 ? (
                            resolvedTickets.map(ticket => (
                                <TicketCard key={ticket.id} ticket={ticket} onStatusChange={handleStatusChange} isResolved={true} />
                            ))
                        ) : (
                             <div className="text-center py-10 bg-gray-800/50 rounded-lg">
                                <p className="text-gray-500">Nenhum ticket resolvido ainda.</p>
                            </div>
                        )}
                     </div>
                </div>
            </div>
        </div>
    );
};

export default AdminSupportPage;