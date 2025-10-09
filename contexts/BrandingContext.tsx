import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { AdminService } from '../services/AdminService';

interface BrandingContextType {
    logoUrl: string | null;
    setLogoUrl: (url: string | null) => void;
    isLoading: boolean;
}

const BrandingContext = createContext<BrandingContextType | undefined>(undefined);

export const BrandingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [logoUrl, setLogoUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchLogo = async () => {
            setIsLoading(true);
            const url = await AdminService.getPlatformLogo();
            setLogoUrl(url);
            setIsLoading(false);
        };
        fetchLogo();
    }, []);
    
    const value = { logoUrl, setLogoUrl, isLoading };

    return (
        <BrandingContext.Provider value={value}>
            {children}
        </BrandingContext.Provider>
    );
};

export const useBranding = () => {
    const context = useContext(BrandingContext);
    if (context === undefined) {
        throw new Error('useBranding must be used within a BrandingProvider');
    }
    return context;
};
