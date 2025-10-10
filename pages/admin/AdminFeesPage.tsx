import React, { useState, useEffect } from 'react';
import { AdminService } from '../../services/AdminService';
import { useToast } from '../../contexts/ToastContext';

const PlatformFeesSettings: React.FC = () => {
    const { showToast } = useToast();
    const [settings, setSettings] = useState({
        standardRate: 10,
        proRate: 5,
        transactionFee: 4.99,
        payoutFee: 3.67
    });
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setIsLoading(true);
        AdminService.getPlatformSettings().then(data => {
            setSettings({
                standardRate: data.commission.standard * 100,
                proRate: data.commission.pro * 100,
                transactionFee: data.paymentGateway.transactionPercent * 100,
                payoutFee: data.paymentGateway.payoutFixed
            });
            setIsLoading(false);
        });
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setSettings(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        const success = await AdminService.updatePlatformSettings(settings);
        setIsSaving(false);
        if (success) {
            showToast('Configurações salvas com sucesso!', 'success');
        } else {
            showToast('Erro ao salvar configurações.', 'error');
        }
    };

    if (isLoading) {
        return (
            <div className="bg-gray-800 p-6 rounded-lg">
                <div className="h-48 flex items-center justify-center">
                    <i className="fas fa-spinner fa-spin text-2xl text-gray-500"></i>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-gray-800 p-6 rounded-lg h-full">
            <div className="space-y-6 flex flex-col h-full">
                <div>
                    <h3 className="text-lg font-semibold mb-2">Comissões</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-gray-400 mb-1">Comissão Padrão (%)</label>
                            <input type="number" name="standardRate" value={settings.standardRate} onChange={handleChange} className="w-full bg-gray-900 border border-gray-700 rounded-md p-2" />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-1">Comissão PRO (%)</label>
                            <input type="number" name="proRate" value={settings.proRate} onChange={handleChange} className="w-full bg-gray-900 border border-gray-700 rounded-md p-2" />
                        </div>
                    </div>
                </div>
                <div>
                    <h3 className="text-lg font-semibold mb-2">Taxas do Gateway (Ex: Mercado Pago)</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-gray-400 mb-1">Taxa de Transação (%)</label>
                            <input type="number" name="transactionFee" value={settings.transactionFee} onChange={handleChange} className="w-full bg-gray-900 border border-gray-700 rounded-md p-2" />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-1">Taxa de Repasse (Saque) (R$)</label>
                            <input type="number" name="payoutFee" value={settings.payoutFee} onChange={handleChange} className="w-full bg-gray-900 border border-gray-700 rounded-md p-2" />
                        </div>
                    </div>
                </div>
                <div className="flex-grow"></div>
                <button onClick={handleSave} disabled={isSaving} className="w-full bg-pink-600 text-white font-bold py-2.5 rounded-lg transition-colors hover:bg-pink-700 disabled:bg-gray-600">
                    {isSaving ? 'Salvando...' : 'Salvar Configurações'}
                </button>
            </div>
        </div>
    );
};

const AdminFeesPage: React.FC = () => {
    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Comissões e Taxas da Plataforma</h1>
            <div className="max-w-2xl">
                <PlatformFeesSettings />
            </div>
        </div>
    );
};

export default AdminFeesPage;