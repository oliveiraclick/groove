import React, { memo } from 'react';
import { Artist } from '../data';
import StarRatingDisplay from './StarRatingDisplay';

interface ArtistCardProps {
  artist: Artist;
  onSelect: (artist: Artist) => void;
}

const ArtistCard: React.FC<ArtistCardProps> = ({ artist, onSelect }) => {
  return (
    <div 
      onClick={() => onSelect(artist)} 
      className="bg-gray-800 rounded-lg overflow-hidden group cursor-pointer transform transition-transform duration-300 hover:scale-105 hover:shadow-2xl shadow-black/20"
    >
      <div className="relative pb-[125%]"> {/* 4:5 aspect ratio */}
        <img src={artist.imageUrl} alt={artist.name} className="absolute h-full w-full object-cover transition-transform duration-300 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent"></div>
        <div className="absolute bottom-0 left-0 p-3 w-full">
          <h3 className="font-bold text-white truncate text-base">{artist.name}</h3>
          
          <p className="text-xs text-gray-400 truncate mt-1 flex items-center gap-1.5">
            <i className="fas fa-map-marker-alt fa-fw text-gray-500"></i>
            {artist.city}
          </p>

          <div className="flex items-center justify-between text-xs text-gray-300 mt-1">
              <span className="bg-black/40 text-pink-300 px-2 py-0.5 rounded-full font-semibold">{artist.genre.primary}</span>
              
              {artist.averageRating && artist.ratingCount && (
                <div className="flex items-center gap-1">
                    <StarRatingDisplay rating={artist.averageRating} />
                    <span className="text-gray-400">({artist.ratingCount})</span>
                </div>
              )}
          </div>
        </div>
        {artist.is_featured && (
            <div className="absolute top-2 right-2 bg-yellow-400 text-gray-900 text-xs font-bold px-2 py-0.5 rounded-full shadow-lg flex items-center gap-1">
                <i className="fas fa-star text-xs"></i>
                Destaque
            </div>
        )}
      </div>
    </div>
  );
};

export default memo(ArtistCard);
