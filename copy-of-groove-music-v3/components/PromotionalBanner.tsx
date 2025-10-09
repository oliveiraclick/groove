import React from 'react';
import { PlatformBanner } from '../types';

const PromotionalBanner: React.FC<{ banner: PlatformBanner }> = ({ banner }) => {
    
    if (!banner.image_url) {
        return null;
    }

    const sizeClasses: Record<PlatformBanner['size'], string> = {
        compact: 'aspect-[3/1] md:aspect-[6/1]',
        standard: 'aspect-video md:aspect-[4.8/1]',
        large: 'aspect-[4/3] md:aspect-[3/1]',
    };

    const content = (
        <img 
            src={banner.image_url}
            alt="Anúncio" 
            className="w-full h-full object-cover"
        />
    );

    const wrapperClasses = "block shadow-lg hover:shadow-pink-500/30 transition-shadow duration-300 rounded-lg overflow-hidden";
    
    const contentContainer = (
         <div className={`w-full ${sizeClasses[banner.size || 'standard']} bg-gray-700`}>
            {content}
        </div>
    );

    if (banner.link_url) {
        return (
            <a href={banner.link_url} target="_blank" rel="noopener noreferrer" className={wrapperClasses}>
                {contentContainer}
            </a>
        );
    }

    return <div className="rounded-lg overflow-hidden">{contentContainer}</div>;
};

export default PromotionalBanner;