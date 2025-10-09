import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import ArtistCard from './ArtistCard';
import FilterModal from './FilterModal';
import ArtistDetailPanel from './ArtistDetailPanel';
import { Artist } from '../data';
import { ArtistService } from '../services/ArtistService';
import Pagination from './Pagination';
import SlidingPanel from './SlidingPanel';
import { BannerService } from '../services/BannerService';
import { PlatformBanner } from '../types';
import PromotionalBanner from './PromotionalBanner';


type SortOrder = 'default' | 'name-asc' | 'name-desc' | 'genre-asc' | 'genre-desc';
const ITEMS_PER_PAGE = 12;

const ArtistGrid: React.FC = () => {
  const [allArtists, setAllArtists] = useState<Artist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
  const [cityTerm, setCityTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState(searchParams.get('genre') || 'Todos');
  const [selectedDate, setSelectedDate] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('default');
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeBanner, setActiveBanner] = useState<PlatformBanner | null>(null);

  const params = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);
  
  useEffect(() => {
    const fetchArtistsAndBanner = async () => {
        setIsLoading(true);
        const [fetchedArtists, bannerData] = await Promise.all([
            ArtistService.getAllArtists(),
            BannerService.getActiveBanner('public_artists')
        ]);
        setAllArtists(fetchedArtists);
        if (bannerData && bannerData.image_url) {
            setActiveBanner(bannerData);
        }
        setIsLoading(false);
    };
    fetchArtistsAndBanner();
  }, []);
  
  useEffect(() => {
    if (params.id && allArtists.length > 0) {
        const getFullDetails = async () => {
            const fullArtist = await ArtistService.getArtistById(params.id!);
            if (fullArtist) {
                setSelectedArtist(fullArtist);
            } else {
                navigate('/artists', { replace: true });
            }
        };
        getFullDetails();
    } else {
        setSelectedArtist(null);
    }
  }, [params.id, navigate, allArtists]);

  const handleSelectArtist = useCallback((artist: Artist) => {
    navigate(`/artists/${artist.id}`);
  }, [navigate]);

  const handleClosePanel = useCallback(() => {
    navigate('/artists');
  }, [navigate]);


  const genres = useMemo(() => ['Todos', ...new Set(allArtists.map(artist => artist.genre.primary))], [allArtists]);

  const filteredArtists = useMemo(() => {
    let sortedAndFilteredArtists = allArtists
      .filter(artist => {
        // Genre filter
        return selectedGenre === 'Todos' || artist.genre.primary === selectedGenre;
      })
      .filter(artist => {
        // Search term filter
        return artist.name.toLowerCase().includes(searchTerm.toLowerCase());
      })
      .filter(artist => {
        // City filter
        return artist.city.toLowerCase().includes(cityTerm.toLowerCase());
      })
      .filter(artist => {
        // Date availability filter
        if (!selectedDate) return true;
        return !artist.bookedDates?.includes(selectedDate);
      });

    switch (sortOrder) {
        case 'name-asc':
            sortedAndFilteredArtists.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'name-desc':
            sortedAndFilteredArtists.sort((a, b) => b.name.localeCompare(a.name));
            break;
        case 'genre-asc':
            sortedAndFilteredArtists.sort((a, b) => a.genre.primary.localeCompare(b.genre.primary));
            break;
        case 'genre-desc':
            sortedAndFilteredArtists.sort((a, b) => b.genre.primary.localeCompare(a.genre.primary));
            break;
        default:
            break;
    }

    return sortedAndFilteredArtists;

  }, [allArtists, searchTerm, cityTerm, selectedGenre, selectedDate, sortOrder]);
  
  const paginatedArtists = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredArtists.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredArtists, currentPage]);

  const handleFilterChange = (setter: React.Dispatch<React.SetStateAction<any>>) => (value: any) => {
      setter(value);
      setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setCityTerm('');
    setSelectedGenre('Todos');
    setSelectedDate('');
    setSortOrder('default');
    setCurrentPage(1);
  };

  const handleApplyModalFilters = (filters: {
    searchTerm: string;
    cityTerm: string;
    selectedGenre: string;
    selectedDate: string;
    sortOrder: SortOrder;
  }) => {
    setSearchTerm(filters.searchTerm);
    setCityTerm(filters.cityTerm);
    setSelectedGenre(filters.selectedGenre);
    setSelectedDate(filters.selectedDate);
    setSortOrder(filters.sortOrder);
    setIsFilterModalOpen(false);
  };
  
  if (isLoading) {
    return (
        <div className="text-center py-20">
            <i className="fas fa-spinner fa-spin text-4xl text-[#C43E2E]"></i>
            <p className="mt-4 text-gray-300">Carregando artistas...</p>
        </div>
    );
  }

  return (
    <div>
        {activeBanner && (
            <div className="mb-8">
                <PromotionalBanner banner={activeBanner} />
            </div>
        )}
      {/* Search and Filter Bar */}
      <div className="mb-8 flex flex-col md:flex-row gap-4">
        <input
          type="text"
          placeholder="Buscar por nome do artista..."
          value={searchTerm}
          onChange={handleFilterChange(setSearchTerm)}
          className="flex-grow bg-gray-800 border border-gray-700 rounded-md py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-[#C43E2E]"
        />
        <div className="flex gap-4">
            <button 
                onClick={() => setIsFilterModalOpen(true)}
                className="w-full md:w-auto bg-gray-700 text-white font-semibold py-3 px-6 rounded-md hover:bg-gray-600 transition-colors"
            >
                <i className="fas fa-filter mr-2"></i>
                Filtrar
            </button>
             <button 
                onClick={handleClearFilters}
                className="w-full md:w-auto bg-gray-700 text-white font-semibold py-3 px-6 rounded-md hover:bg-gray-600 transition-colors"
            >
                <i className="fas fa-times mr-2"></i>
                Limpar
            </button>
        </div>
      </div>
      
      {filteredArtists.length === 0 ? (
        <div className="text-center py-16 bg-gray-800/50 rounded-lg">
          <i className="fas fa-search-minus text-5xl text-gray-500 mb-4"></i>
          <h3 className="text-xl font-bold text-white">Nenhum artista encontrado</h3>
          <p className="text-gray-400 mt-2">Tente ajustar seus filtros de busca.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:gap-8">
            {paginatedArtists.map(artist => (
            <ArtistCard key={artist.id} artist={artist} onSelect={handleSelectArtist} />
            ))}
        </div>
      )}

      <Pagination
        currentPage={currentPage}
        totalItems={filteredArtists.length}
        itemsPerPage={ITEMS_PER_PAGE}
        onPageChange={setCurrentPage}
      />
      
      <FilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        onApply={handleApplyModalFilters}
        initialFilters={{ searchTerm, cityTerm, selectedGenre, selectedDate, sortOrder }}
        genres={genres}
      />

      <SlidingPanel isOpen={!!selectedArtist} onClose={handleClosePanel}>
        {selectedArtist && <ArtistDetailPanel artist={selectedArtist} onClose={handleClosePanel} />}
      </SlidingPanel>
    </div>
  );
};

// FIX: Add default export to the component.
export default ArtistGrid;
