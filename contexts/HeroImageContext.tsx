import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { AdminService } from '../services/AdminService';

interface HeroImageContextType {
    heroImageUrl: string | null;
    setHeroImageUrl: (url: string | null) => void;
    isLoading: boolean;
}

const HeroImageContext = createContext<HeroImageContextType | undefined>(undefined);

export const HeroImageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [heroImageUrl, setHeroImageUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchHeroImage = async () => {
            setIsLoading(true);
            const url = await AdminService.getHeroImageUrl();
            setHeroImageUrl(url);
            setIsLoading(false);
        };
        fetchHeroImage();
    }, []);
    
    const value = { heroImageUrl, setHeroImageUrl, isLoading };

    return (
        <HeroImageContext.Provider value={value}>
            {children}
        </HeroImageContext.Provider>
    );
};

export const useHeroImage = () => {
    const context = useContext(HeroImageContext);
    if (context === undefined) {
        throw new Error('useHeroImage must be used within a HeroImageProvider');
    }
    return context;
};
