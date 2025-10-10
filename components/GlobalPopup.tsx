import React, { useState, useEffect } from 'react';
import { PopupService } from '../services/PopupService';
import { PlatformPopup } from '../types';

const GlobalPopup: React.FC = () => {
    const [popup, setPopup] = useState<PlatformPopup | null>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const checkAndShowPopup = async () => {
            const popupConfig = await PopupService.getActivePopup();
            if (!popupConfig) {
                return;
            }
            setPopup(popupConfig);

            const today = new Date().toISOString().split('T')[0];
            let viewData = { date: today, count: 0 };
            try {
                const storedData = localStorage.getItem('popup_view_data');
                if (storedData) {
                    const parsedData = JSON.parse(storedData);
                    if (parsedData.date === today) {
                        viewData = parsedData;
                    }
                }
            } catch (e) {
                console.error("Failed to parse popup data from localStorage", e);
            }

            if (viewData.count < popupConfig.frequency_per_day) {
                setIsVisible(true);
                const newViewData = { ...viewData, count: viewData.count + 1 };
                localStorage.setItem('popup_view_data', JSON.stringify(newViewData));
            }
        };

        // Delay popup check slightly to not interfere with initial page load
        const timer = setTimeout(checkAndShowPopup, 2000);
        return () => clearTimeout(timer);
    }, []);

    const handleClose = () => {
        setIsVisible(false);
    };

    if (!isVisible || !popup) {
        return null;
    }

    const sizeClasses = {
        small: 'w-full max-w-xl aspect-[4/1]', // Banner
        medium: 'w-11/12 max-w-sm aspect-[4/5]', // Portrait
        large: 'w-11/12 max-w-2xl aspect-square', // Square
    };

    return (
        <div 
            className="fixed inset-0 bg-gray-900/80 backdrop-blur-sm z-[999] flex items-center justify-center p-4 animate-fade-in"
            onClick={handleClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className={`relative shadow-2xl ${sizeClasses[popup.size]}`}
                onClick={(e) => e.stopPropagation()}
            >
                <button 
                    onClick={handleClose}
                    className="absolute -top-3 -right-3 w-8 h-8 bg-white text-gray-800 rounded-full flex items-center justify-center text-xl z-10 hover:bg-gray-200"
                    aria-label="Fechar"
                >
                    &times;
                </button>
                <a 
                    href={popup.link_url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="block w-full h-full rounded-lg overflow-hidden"
                    onClick={handleClose}
                >
                    <img src={popup.image_url} alt="Anúncio" className="w-full h-full object-cover" />
                </a>
            </div>
        </div>
    );
};

export default GlobalPopup;
