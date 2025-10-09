import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import BottomNavBar from './BottomNavBar';

const HomeLayout: React.FC = () => {
  return (
    <div className="bg-[#1A1A1A] text-white min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow w-full max-w-7xl mx-auto px-4 py-8 pb-24">
        <Outlet /> {/* Child routes will render here */}
      </main>
      <Footer />
      <BottomNavBar />
    </div>
  );
};

export default HomeLayout;