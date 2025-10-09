import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import BottomNavBar from './BottomNavBar';
import FloatingActionButton from './FloatingActionButton';
import IndicateVenueModal from './IndicateVenueModal';
import { useAuth } from '../contexts/AuthContext';
import { useVenueAuth } from '../contexts/VenueAuthContext';

const HomeLayout: React.FC = () => {
  const [isIndicationModalOpen, setIsIndicationModalOpen] = useState(false);
  const { isAuthenticated: isArtistAuthenticated } = useAuth();
  const { isAuthenticated: isVenueAuthenticated } = useVenueAuth();
  const isAuthenticated = isArtistAuthenticated || isVenueAuthenticated;

  return (
    <div className="bg-[#1A1A1A] text-white min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow w-full max-w-7xl mx-auto px-4 py-8 pb-24">
        <Outlet /> {/* Child routes will render here */}
      </main>
      <Footer />
      <BottomNavBar />

      {isAuthenticated && (
        <>
          <FloatingActionButton 
            onClick={() => setIsIndicationModalOpen(true)}
            icon="fa-store"
            tooltip="Indicar um Local"
          />
          <IndicateVenueModal 
            isOpen={isIndicationModalOpen}
            onClose={() => setIsIndicationModalOpen(false)}
          />
        </>
      )}
    </div>
  );
};

export default HomeLayout;