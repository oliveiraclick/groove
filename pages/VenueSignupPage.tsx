import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useVenueAuth } from '../contexts/VenueAuthContext';
import { validateCPF, validateCNPJ } from '../utils/validators';

const phoneMask = (value: string) => {
  if (!value) return "";
  value = value.replace(/\D/g, '');
  value = value.replace(/(\d{2})(\d)/, "($1) $2");
  value = value.replace(/(\d)(\d{4})$/, "$1-$2");
  return value;
}

const VenueSignupPage: React.FC = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [city, setCity] = useState('');
    const [phone, setPhone] = useState('');
    const [document, setDocument] = useState('');
    const [contractorType, setContractorType] = useState<'company' | 'individual'>('company');
    const [error, setError] = useState('');
    const [birthDate, setBirthDate] = useState('');
    const [responsibleName, setResponsibleName] = useState('');
    const [responsibleBirthDate, setResponsibleBirthDate] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { signup } = useVenueAuth();
    const navigate = useNavigate();
    const [documentError, setDocumentError] = useState('');

    useEffect(() => {
        if (document.trim() === '') {
            setDocumentError('');
            return;
        }

        let isValid = false;
        if (contractorType === 'individual') {
            isValid = validateCPF(document);
            setDocumentError(isValid ? '' : 'CPF inválido.');
        } else { // company
            isValid = validateCNPJ(document);
            setDocumentError(isValid ? '' : 'CNPJ inválido.');
        }
    }, [document, contractorType]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (documentError) {
            return;
        }
        setIsLoading(true);
        
        const sanitizedPhone = phone.replace(/\D/g, '');
        const payload = {
            name, email, password, contractor_type: contractorType, city, phone: sanitizedPhone,
            cpf: contractorType === 'individual' ? document : undefined,
            cnpj: contractorType === 'company' ? document : undefined,
            birth_date: contractorType === 'individual' ? birthDate : undefined,
            responsible_name: contractorType === 'company' ? responsibleName : undefined,
            responsible_birth_date: contractorType === 'company' ? responsibleBirthDate : undefined,
        };

        const result = await signup(payload);
        setIsLoading(false);
        if (result.success) {
            navigate('/venue-dashboard');
        } else {
            setError(result.error || 'Falha no cadastro.');
        }
    };
    
    return (
        <div className="min-h-screen bg-[#1A1A1A] text-white flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold">Cadastro de Contratante</h2>
                </div>
                <div className="bg-gray-800 p-8 rounded-lg">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Nome do Local/Produtora" required className="w-full bg-gray-900 rounded-md py-2.5 px-4" />
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email de Contato" required className="w-full bg-gray-900 rounded-md py-2.5 px-4" />
                        <input type="tel" value={phone} onChange={e => setPhone(phoneMask(e.target.value))} placeholder="Telefone / WhatsApp" required className="w-full bg-gray-900 rounded-md py-2.5 px-4" maxLength={15} />
                        <input type="text" value={city} onChange={e => setCity(e.target.value)} placeholder="Cidade do Local (Ex: Rio de Janeiro, RJ)" required className="w-full bg-gray-900 rounded-md py-2.5 px-4" />
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">Tipo de Contratante</label>
                            <div className="flex gap-4 rounded-lg bg-gray-900 p-2">
                                <button
                                    type="button"
                                    onClick={() => { setContractorType('company'); setDocument(''); }}
                                    className={`w-1/2 py-2.5 text-sm font-semibold rounded-md transition-colors ${contractorType === 'company' ? 'bg-[#C43E2E] text-white' : 'text-gray-400 hover:bg-gray-700'}`}
                                >
                                    Pessoa Jurídica (Empresa)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { setContractorType('individual'); setDocument(''); }}
                                    className={`w-1/2 py-2.5 text-sm font-semibold rounded-md transition-colors ${contractorType === 'individual' ? 'bg-[#C43E2E] text-white' : 'text-gray-400 hover:bg-gray-700'}`}
                                >
                                    Pessoa Física (Particular)
                                </button>
                            </div>
                        </div>

                        <div>
                            <input
                                type="text"
                                value={document}
                                onChange={e => setDocument(e.target.value)}
                                placeholder={contractorType === 'company' ? "CNPJ" : "CPF"}
                                required
                                className={`w-full bg-gray-900 border rounded-md py-2.5 px-4 text-white focus:outline-none focus:ring-2 ${documentError ? 'border-red-500 focus:ring-red-500' : 'border-gray-700 focus:ring-[#C43E2E]'}`}
                            />
                            {documentError && <p className="text-red-400 text-xs mt-1">{documentError}</p>}
                        </div>

                        {contractorType === 'individual' && (
                            <div>
                                <label htmlFor="birthDate" className="block text-sm font-medium text-gray-300 mb-2">Data de Nascimento</label>
                                <input
                                    id="birthDate"
                                    type="date"
                                    value={birthDate}
                                    onChange={e => setBirthDate(e.target.value)}
                                    required
                                    className="w-full bg-gray-900 border rounded-md py-2.5 px-4 text-white focus:outline-none focus:ring-2 border-gray-700 focus:ring-[#C43E2E]"
                                />
                            </div>
                        )}

                        {contractorType === 'company' && (
                            <>
                                <div>
                                    <label htmlFor="responsibleName" className="block text-sm font-medium text-gray-300 mb-2">Nome do Responsável</label>
                                    <input
                                        id="responsibleName"
                                        type="text"
                                        value={responsibleName}
                                        onChange={e => setResponsibleName(e.target.value)}
                                        placeholder="Nome do responsável pela empresa"
                                        required
                                        className="w-full bg-gray-900 rounded-md py-2.5 px-4"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="responsibleBirthDate" className="block text-sm font-medium text-gray-300 mb-2">Data de Nascimento do Responsável</label>
                                    <input
                                        id="responsibleBirthDate"
                                        type="date"
                                        value={responsibleBirthDate}
                                        onChange={e => setResponsibleBirthDate(e.target.value)}
                                        required
                                        className="w-full bg-gray-900 border rounded-md py-2.5 px-4 text-white focus:outline-none focus:ring-2 border-gray-700 focus:ring-[#C43E2E]"
                                    />
                                </div>
                            </>
                        )}

                        <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Senha" required className="w-full bg-gray-900 rounded-md py-2.5 px-4" />
                        
                        {error && <p className="text-red-400 text-sm">{error}</p>}
                        
                        <p className="text-xs text-gray-500 text-center">
                            Ao se cadastrar, você concorda com nossa <Link to="/privacy-policy" className="underline hover:text-gray-300">Política de Privacidade</Link> e com a coleta de dados conforme a LGPD.
                        </p>

                        <button type="submit" disabled={isLoading || !!documentError} className="w-full bg-gradient-to-r from-[#C43E2E] to-[#F3A43B] text-white font-bold py-3 rounded-lg transition-shadow hover:shadow-[0_0_20px_rgba(196,62,46,0.7)] disabled:from-gray-600 disabled:to-gray-600 disabled:shadow-none disabled:cursor-not-allowed">
                           {isLoading ? 'Cadastrando...' : 'Cadastrar'}
                        </button>
                    </form>
                    <p className="text-center mt-4 text-sm">
                        Já tem conta? <Link to="/venue-login" className="text-[#C43E2E]">Faça login</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default VenueSignupPage;