import React, { useState } from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';

const AdminLayout: React.FC = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const location = useLocation();

    // A simple way to get a title from the path
    const getPageTitle = () => {
        const path = location.pathname.split('/').pop();
        if (!path || path === 'dashboard') return 'Painel de Controle';
        return path.charAt(0).toUpperCase() + path.slice(1);
    };

    return (
        <div className="relative min-h-screen bg-[#1A1A1A] text-white">
            {/* Overlay for mobile when sidebar is open */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                    aria-hidden="true"
                ></div>
            )}

            <AdminSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

            <div className="transition-all duration-300 ease-in-out lg:ml-64">
                {/* Mobile Header */}
                <header className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-700 bg-gray-800 p-4 lg:hidden">
                    <h1 className="text-lg font-bold">{getPageTitle()}</h1>
                    <button 
                        onClick={() => setIsSidebarOpen(true)}
                        className="p-2"
                        aria-label="Abrir menu"
                    >
                        <i className="fas fa-bars text-xl"></i>
                    </button>
                </header>

                <main className="p-4 sm:p-6 md:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;