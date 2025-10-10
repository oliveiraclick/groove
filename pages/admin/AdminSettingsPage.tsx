import React, { useState, useEffect } from 'react';
import { AdminService } from '../../services/AdminService';
import { useToast } from '../../contexts/ToastContext';
import { BannerService } from '../../services/BannerService';
import { PlatformBanner, PlatformPopup } from '../../types';
import { PopupService } from '../../services/PopupService';
import { useBranding } from '../../contexts/BrandingContext';
import { useHeroImage } from '../../contexts/HeroImageContext';

type BannerType = 'artist' | 'venue' | 'freelancer' | 'public_artists';

const LogoSettings: React.FC = () => {
    const { showToast } = useToast();
    const { logoUrl: initialLogoUrl, setLogoUrl } = useBranding();
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(initialLogoUrl);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setImagePreview(initialLogoUrl);
    }, [initialLogoUrl]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleRemove = async () => {
        if (!window.confirm("Tem certeza que deseja remover o logo e voltar ao padrão?")) return;
        setIsSaving(true);
        const newUrl = await AdminService.updatePlatformLogo(null);
        setLogoUrl(newUrl); // Update context
        setImageFile(null);
        setImagePreview(null);
        setIsSaving(false);
        showToast('Logo removido com sucesso!', 'success');
    };

    const handleSave = async () => {
        setIsSaving(true);
        const newUrl = await AdminService.updatePlatformLogo(imageFile);
        setIsSaving(false);
        if (newUrl !== undefined) {
            setLogoUrl(newUrl); // Update context
            showToast('Logo salvo com sucesso!', 'success');
        } else {
            showToast('Erro ao salvar o logo.', 'error');
        }
    };

    return (
        <div className="bg-gray-800 p-6 rounded-lg">
            <h2 className="text-xl font-bold mb-4">Branding da Plataforma</h2>
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-semibold mb-2">Logo do Site</label>
                    <div className="flex items-center gap-4">
                        <label className="cursor-pointer bg-pink-600 text-white font-semibold py-1 px-3 rounded-md text-sm hover:bg-pink-700">
                           Alterar Logo
                           <input type="file" accept="image/png, image/jpeg, image/svg+xml" onChange={handleFileChange} className="hidden"/>
                        </label>
                        {imagePreview && (
                            <button type="button" onClick={handleRemove} className="text-red-500 hover:text-red-400 text-sm font-semibold">
                                Remover
                            </button>
                        )}
                    </div>
                     {imagePreview ? (
                        <div className="mt-4 p-4 bg-gray-900/50 rounded-md inline-block">
                            <img src={imagePreview} alt="Preview" className="h-12 w-auto" />
                        </div>
                    ) : (
                        <div className="mt-4 text-gray-400">Nenhum logo definido. Será usado o padrão.</div>
                    )}
                </div>
                 {(imageFile || (initialLogoUrl && !imagePreview)) && (
                     <button onClick={handleSave} disabled={isSaving} className="w-full bg-pink-600 text-white font-bold py-2.5 rounded-lg mt-4 transition-colors hover:bg-pink-700 disabled:bg-gray-600">
                        {isSaving ? 'Salvando...' : 'Salvar Logo'}
                    </button>
                 )}
            </div>
        </div>
    );
};

const HeroImageSettings: React.FC = () => {
    const { showToast } = useToast();
    const { heroImageUrl: initialHeroUrl, setHeroImageUrl } = useHeroImage();
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(initialHeroUrl);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setImagePreview(initialHeroUrl);
    }, [initialHeroUrl]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleRemove = async () => {
        if (!window.confirm("Tem certeza que deseja remover a imagem e voltar ao padrão?")) return;
        setIsSaving(true);
        await AdminService.updateHeroImage(null);
        setHeroImageUrl(null);
        setImageFile(null);
        setImagePreview(null);
        setIsSaving(false);
        showToast('Imagem removida com sucesso!', 'success');
    };

    const handleSave = async () => {
        setIsSaving(true);
        const newUrl = await AdminService.updateHeroImage(imageFile);
        setIsSaving(false);
        if (newUrl !== undefined) {
            setHeroImageUrl(newUrl);
            showToast('Imagem salva com sucesso!', 'success');
        } else {
            showToast('Erro ao salvar a imagem.', 'error');
        }
    };

    return (
        <div className="bg-gray-800 p-6 rounded-lg">
            <h2 className="text-xl font-bold mb-4">Imagem da Página Inicial (Hero)</h2>
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-semibold mb-2">Imagem de Fundo</label>
                    <div className="flex items-center gap-4">
                        <label className="cursor-pointer bg-pink-600 text-white font-semibold py-1 px-3 rounded-md text-sm hover:bg-pink-700">
                           Alterar Imagem
                           <input type="file" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} className="hidden"/>
                        </label>
                        {imagePreview && (
                            <button type="button" onClick={handleRemove} className="text-red-500 hover:text-red-400 text-sm font-semibold">
                                Remover
                            </button>
                        )}
                    </div>
                    <p className="text-xs text-gray-400 mt-2">Tamanho ideal: 1920x1080px (proporção 16:9). Mantenha o assunto principal da foto centralizado para uma boa visualização em celulares.</p>
                     {imagePreview ? (
                        <div className="mt-4 p-2 bg-gray-900/50 rounded-md">
                            <img src={imagePreview} alt="Preview" className="w-full h-auto max-h-48 object-cover rounded" />
                        </div>
                    ) : (
                        <div className="mt-4 text-gray-400">Nenhuma imagem definida. Será usada a padrão.</div>
                    )}
                </div>
                 {(imageFile || (initialHeroUrl && !imagePreview)) && (
                     <button onClick={handleSave} disabled={isSaving} className="w-full bg-pink-600 text-white font-bold py-2.5 rounded-lg mt-4 transition-colors hover:bg-pink-700 disabled:bg-gray-600">
                        {isSaving ? 'Salvando...' : 'Salvar Imagem'}
                    </button>
                 )}
            </div>
        </div>
    );
};


const BannerEditor: React.FC<{
    title: string;
    bannerType: BannerType;
    initialData: Partial<PlatformBanner>;
}> = ({ title, bannerType, initialData }) => {
    const { showToast } = useToast();
    const [settings, setSettings] = useState<Partial<PlatformBanner>>({ size: 'standard', is_active: false, frequency_per_day: 1, ...initialData });
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(initialData.image_url || null);
    const [isSaving, setIsSaving] = useState(false);

    const sizeRecommendations: Record<string, string> = {
        compact: 'Compacto (Ideal: 1200x200px)',
        standard: 'Padrão (Ideal: 1200x300px)',
        large: 'Grande (Ideal: 1200x400px)',
    };
    
    useEffect(() => {
        setSettings({ size: 'standard', is_active: false, frequency_per_day: 1, ...initialData });
        setImagePreview(initialData.image_url || null);
    }, [initialData]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const previewUrl = URL.createObjectURL(file);
            setImageFile(file);
            setImagePreview(previewUrl);
        }
    };

    const handleRemoveImage = () => {
        setImageFile(null);
        setImagePreview(null);
        setSettings(prev => ({ ...prev, image_url: null }));
        showToast('Imagem removida. Clique em "Salvar Banner" para confirmar.', 'info');
    };

    const handleSave = async () => {
        setIsSaving(true);
        const result = await BannerService.updateBanner(bannerType, settings, imageFile);
        setIsSaving(false);
        if (result) {
            showToast(`${title} salvo com sucesso!`, 'success');
        } else {
            showToast('Erro ao salvar o banner.', 'error');
        }
    };

    return (
        <div className="bg-gray-800 p-6 rounded-lg">
            <h2 className="text-xl font-bold mb-4">{title}</h2>
            <div className="space-y-6">
                 <div>
                    <label className="block text-sm font-semibold mb-2">Imagem do Banner</label>
                    <div className="flex items-center gap-4">
                        <label className="cursor-pointer bg-pink-600 text-white font-semibold py-1 px-3 rounded-md text-sm hover:bg-pink-700">
                           Escolher arquivo
                           <input type="file" accept="image/*" onChange={handleFileChange} className="hidden"/>
                        </label>
                        {imagePreview && (
                            <button type="button" onClick={handleRemoveImage} className="text-red-500 hover:text-red-400 text-sm font-semibold">
                                Remover Imagem
                            </button>
                        )}
                    </div>
                     {imagePreview ? (
                        <img src={imagePreview} alt="Preview" className="mt-4 rounded-md w-full aspect-[4.8/1] object-cover bg-gray-700" />
                    ) : (
                        <div className="mt-4 rounded-md w-full aspect-[4.8/1] bg-gray-900/50 border-2 border-dashed border-gray-600 flex items-center justify-center">
                            <p className="text-gray-500 text-sm">Nenhuma imagem selecionada</p>
                        </div>
                    )}
                </div>
                 <div>
                    <label className="block text-sm font-semibold mb-2">Link de Destino</label>
                     <input
                        type="url"
                        placeholder="#/artists"
                        value={settings.link_url || ''}
                        onChange={e => setSettings(prev => ({...prev, link_url: e.target.value}))}
                        className="w-full bg-gray-900 border border-gray-700 rounded-md p-2"
                    />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-semibold mb-2">Tamanho</label>
                        <select
                            value={settings.size || 'standard'}
                            onChange={e => setSettings(prev => ({...prev, size: e.target.value as any}))}
                            className="w-full bg-gray-900 border border-gray-700 rounded-md p-2"
                        >
                            <option value="compact">Compacto (Mais baixo)</option>
                            <option value="standard">Padrão (Recomendado)</option>
                            <option value="large">Grande (Mais alto)</option>
                        </select>
                        <p className="text-xs text-gray-400 mt-1">{sizeRecommendations[settings.size || 'standard']}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2">Visualizações por dia</label>
                        <input type="number" min="1" value={settings.frequency_per_day || 1} onChange={e => setSettings(p => ({...p, frequency_per_day: parseInt(e.target.value, 10) || 1}))} className="w-full bg-gray-900 border border-gray-700 rounded-md p-2"/>
                    </div>
                </div>
                 <div>
                    <label className="flex items-center gap-3">
                         <input
                            type="checkbox"
                            checked={settings.is_active || false}
                            onChange={e => setSettings(prev => ({...prev, is_active: e.target.checked}))}
                            className="w-5 h-5 accent-pink-600"
                        />
                        <span className="font-semibold">Ativar este banner</span>
                    </label>
                </div>
                 <button onClick={handleSave} disabled={isSaving} className="w-full bg-pink-600 text-white font-bold py-3 rounded-lg mt-4 transition-colors hover:bg-pink-700 disabled:bg-gray-600">
                    {isSaving ? 'Salvando...' : 'Salvar Banner'}
                </button>
            </div>
        </div>
    );
};


const PopupSettings: React.FC = () => {
    const { showToast } = useToast();
    const [settings, setSettings] = useState<Partial<PlatformPopup>>({
        is_active: false,
        size: 'medium',
        frequency_per_day: 1
    });
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const sizeRecommendations: Record<string, string> = {
        small: 'Pequeno (Banner) (Ideal: 800x200px)',
        medium: 'Médio (Retrato) (Ideal: 400x500px)',
        large: 'Grande (Quadrado) (Ideal: 800x800px)',
    };

    useEffect(() => {
        PopupService.getPopupSettings().then(data => {
            if (data) {
                setSettings(data);
                setImagePreview(data.image_url);
            }
            setIsLoading(false);
        });
    }, []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleRemoveImage = () => {
        setImageFile(null);
        setImagePreview(null);
        setSettings(prev => ({...prev, image_url: null}));
        showToast('Imagem removida. Clique em "Salvar Pop-up" para confirmar.', 'info');
    };

    const handleSave = async () => {
        setIsSaving(true);
        const result = await PopupService.updatePopup(settings, imageFile);
        setIsSaving(false);
        if (result) {
            showToast('Pop-up salvo com sucesso!', 'success');
        } else {
            showToast('Erro ao salvar o pop-up.', 'error');
        }
    };

    if (isLoading) return <div className="bg-gray-800 p-6 rounded-lg"><p>Carregando configurações do pop-up...</p></div>;

    return (
        <div className="bg-gray-800 p-6 rounded-lg">
            <h2 className="text-xl font-bold mb-4">Gerenciador de Pop-up Global</h2>
            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-semibold mb-2">Imagem do Pop-up</label>
                    <div className="flex items-center gap-4">
                        <label className="cursor-pointer bg-pink-600 text-white font-semibold py-1 px-3 rounded-md text-sm hover:bg-pink-700">
                           Escolher arquivo
                           <input type="file" accept="image/*" onChange={handleFileChange} className="hidden"/>
                        </label>
                         {imagePreview && (
                            <button type="button" onClick={handleRemoveImage} className="text-red-500 hover:text-red-400 text-sm font-semibold">
                                Remover Imagem
                            </button>
                        )}
                    </div>
                    {imagePreview ? (
                        <img src={imagePreview} alt="Preview Pop-up" className="mt-4 rounded-md max-w-sm w-full bg-gray-700" />
                    ) : (
                         <div className="mt-4 rounded-md w-full h-48 max-w-sm bg-gray-900/50 border-2 border-dashed border-gray-600 flex items-center justify-center">
                            <p className="text-gray-500 text-sm">Nenhuma imagem selecionada</p>
                        </div>
                    )}
                </div>
                <div>
                    <label className="block text-sm font-semibold mb-2">Link de Destino</label>
                    <input type="url" placeholder="#/artists" value={settings.link_url || ''} onChange={e => setSettings(p => ({...p, link_url: e.target.value}))} className="w-full bg-gray-900 border border-gray-700 rounded-md p-2"/>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-semibold mb-2">Tamanho</label>
                        <select value={settings.size} onChange={e => setSettings(p => ({...p, size: e.target.value as any}))} className="w-full bg-gray-900 border border-gray-700 rounded-md p-2">
                            <option value="small">Pequeno (Banner)</option>
                            <option value="medium">Médio (Retrato)</option>
                            <option value="large">Grande (Quadrado)</option>
                        </select>
                        <p className="text-xs text-gray-400 mt-1">{sizeRecommendations[settings.size || 'medium']}</p>
                    </div>
                     <div>
                        <label className="block text-sm font-semibold mb-2">Visualizações por dia</label>
                        <input type="number" min="1" value={settings.frequency_per_day} onChange={e => setSettings(p => ({...p, frequency_per_day: parseInt(e.target.value, 10) || 1}))} className="w-full bg-gray-900 border border-gray-700 rounded-md p-2"/>
                    </div>
                </div>
                 <div>
                    <label className="flex items-center gap-3">
                         <input type="checkbox" checked={settings.is_active || false} onChange={e => setSettings(p => ({...p, is_active: e.target.checked}))} className="w-5 h-5 accent-pink-600"/>
                        <span className="font-semibold">Ativar Pop-up</span>
                    </label>
                </div>
                 <button onClick={handleSave} disabled={isSaving} className="w-full bg-gradient-to-r from-pink-500 to-orange-500 text-white font-bold py-3 rounded-lg mt-4 transition-shadow hover:shadow-[0_0_15px_rgba(236,72,153,0.7)] disabled:from-gray-600 disabled:to-gray-600 disabled:shadow-none">
                    {isSaving ? 'Salvando...' : 'Salvar Pop-up'}
                </button>
            </div>
        </div>
    );
};


const AdminSettingsPage: React.FC = () => {
    const [allBanners, setAllBanners] = useState<Record<BannerType, Partial<PlatformBanner>>>({
        artist: { is_active: false, size: 'standard' },
        venue: { is_active: false, size: 'standard' },
        freelancer: { is_active: false, size: 'standard' },
        public_artists: { is_active: false, size: 'standard' },
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        BannerService.getAllBannerSettings().then(data => {
            setAllBanners(prev => ({ ...prev, ...data }));
            setIsLoading(false);
        });
    }, []);

    if (isLoading) return <div className="flex items-center justify-center h-full"><i className="fas fa-spinner fa-spin text-4xl text-pink-500"></i></div>;

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Configurações de Conteúdo</h1>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <div className="space-y-8">
                    <LogoSettings />
                    <HeroImageSettings />
                    <PopupSettings />
                    <BannerEditor title="Gerenciador de Banner: Músicos (Freelancers)" bannerType="freelancer" initialData={allBanners.freelancer} />
                </div>
                <div className="space-y-8">
                     <BannerEditor title="Gerenciador de Banner: Painel do Artista" bannerType="artist" initialData={allBanners.artist} />
                    <BannerEditor title="Gerenciador de Banner: Página de Artistas (Pública)" bannerType="public_artists" initialData={allBanners.public_artists} />
                    <BannerEditor title="Gerenciador de Banner: Contratantes" bannerType="venue" initialData={allBanners.venue} />
                </div>
            </div>
        </div>
    );
};

export default AdminSettingsPage;