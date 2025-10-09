import React, { useState, useEffect } from 'react';
import { Artist } from '../../data';
import { AdminService } from '../../services/AdminService';

interface FeedbackModalProps {
    artist: Artist;
    onClose: () => void;
    onSend: (artist: Artist, message: string) => void;
}

const templates = [
    { id: 'incomplete', label: 'Perfil incompleto', text: 'Seu perfil parece estar incompleto. Por favor, preencha todos os campos, como bio, fotos e vídeo, para que os contratantes possam te conhecer melhor.'},
    { id: 'quality', label: 'Qualidade do conteúdo', text: 'A qualidade das fotos ou do vídeo enviados não atende aos nossos padrões. Recomendamos usar mídias mais profissionais para aumentar suas chances.'},
    { id: 'unprofessional', label: 'Conteúdo inadequado', text: 'Identificamos conteúdo em seu perfil que não está de acordo com nossas diretrizes. Por favor, revise e ajuste as informações.'},
];

const FeedbackModal: React.FC<FeedbackModalProps> = ({ artist, onClose, onSend }) => {
    const [selectedTemplate, setSelectedTemplate] = useState<string>('');
    const [customMessage, setCustomMessage] = useState<string>('');
    const [isGenerating, setIsGenerating] = useState<boolean>(false);

    // FIX: This line was incomplete. Completed the conditional check.
    useEffect(() => {
        if(artist.quality_issues && artist.quality_issues.length > 0) {
            // Pre-generate AI feedback if there are quality issues
            generateAIFeedback();
        } else {
            setCustomMessage(''); // Clear message if no issues
        }
    }, [artist]);
    
    const generateAIFeedback = async () => {
        setIsGenerating(true);
        const feedback = await AdminService.generateRejectionFeedback(artist.name, artist.quality_issues || []);
        setCustomMessage(feedback);
        setIsGenerating(false);
    };


    const handleTemplateChange = (templateId: string) => {
        setSelectedTemplate(templateId);
        const template = templates.find(t => t.id === templateId);
        setCustomMessage(template ? template.text : '');
    };
    
    const finalMessage = customMessage || templates.find(t => t.id === selectedTemplate)?.text || '';

    return (
        <div className="fixed inset-0 bg-gray-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-gray-800 p-6 rounded-lg w-full max-w-2xl shadow-2xl" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold mb-4">Enviar Feedback de Recusa para {artist.name}</h2>
                <div className="space-y-4">
                     <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Use um modelo ou escreva uma mensagem</label>
                        <div className="flex flex-wrap gap-2">
                            {templates.map(template => (
                                <button key={template.id} onClick={() => handleTemplateChange(template.id)} className={`px-3 py-1 text-sm rounded-full ${selectedTemplate === template.id ? 'bg-pink-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}>{template.label}</button>
                            ))}
                             <button onClick={generateAIFeedback} disabled={isGenerating} className="px-3 py-1 text-sm rounded-full bg-purple-600 hover:bg-purple-500 flex items-center gap-2">
                                <i className={`fas ${isGenerating ? 'fa-spinner fa-spin' : 'fa-magic'}`}></i>
                                Gerar com IA
                            </button>
                        </div>
                    </div>
                    <div>
                        <textarea
                            value={customMessage}
                            onChange={e => {
                                setCustomMessage(e.target.value);
                                setSelectedTemplate(''); // Deselect template if user types
                            }}
                            rows={8}
                            className="w-full bg-gray-900 border border-gray-700 rounded-md p-3"
                            placeholder="Escreva sua mensagem construtiva aqui..."
                        />
                    </div>
                </div>
                <div className="flex justify-end gap-4 mt-6">
                    <button onClick={onClose} className="bg-gray-600 px-4 py-2 rounded font-semibold">Cancelar</button>
                    <button onClick={() => onSend(artist, finalMessage)} disabled={!finalMessage} className="bg-yellow-600 px-4 py-2 rounded font-semibold disabled:opacity-50">Enviar Feedback e Recusar</button>
                </div>
            </div>
        </div>
    );
};

// FIX: Added the missing default export.
export default FeedbackModal;