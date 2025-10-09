import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface AdminSidebarProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ isOpen, setIsOpen }) => {
    const { adminLogout } = useAuth();
    
    const navLinkClass = "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors";
    const activeClass = "bg-[#C43E2E] text-white";
    const inactiveClass = "text-gray-400 hover:bg-gray-700 hover:text-white";

    const getNavLinkClass = ({ isActive }: { isActive: boolean }) => 
        `${navLinkClass} ${isActive ? activeClass : inactiveClass}`;
        
    const handleNavClick = () => {
        setIsOpen(false);
    };

    const handleLogout = () => {
        handleNavClick();
        adminLogout();
    }

    return (
        <aside 
            className={`fixed inset-y-0 left-0 z-40 w-64 bg-gray-800 p-4 flex flex-col transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
                isOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
        >
            <div className="flex items-center justify-between mb-8 lg:justify-center">
                <h1 className="text-2xl font-bold">Admin</h1>
                <button onClick={() => setIsOpen(false)} className="lg:hidden text-gray-400 hover:text-white text-2xl" aria-label="Fechar menu">
                    &times;
                </button>
            </div>

            <nav className="flex-grow space-y-2">
                <NavLink to="/admin/dashboard" className={getNavLinkClass} onClick={handleNavClick}>
                    <i className="fas fa-tachometer-alt w-5 text-center"></i> Dashboard
                </NavLink>
                <NavLink to="/admin/analytics" className={getNavLinkClass} onClick={handleNavClick}>
                    <i className="fas fa-chart-bar w-5 text-center"></i> Analytics
                </NavLink>
                <NavLink to="/admin/artists" className={getNavLinkClass} onClick={handleNavClick}>
                    <i className="fas fa-users w-5 text-center"></i> Artistas
                </NavLink>
                <NavLink to="/admin/venues" className={getNavLinkClass} onClick={handleNavClick}>
                    <i className="fas fa-store w-5 text-center"></i> Locais
                </NavLink>
                <NavLink to="/admin/transactions" className={getNavLinkClass} onClick={handleNavClick}>
                    <i className="fas fa-exchange-alt w-5 text-center"></i> Transações
                </NavLink>
                 <NavLink to="/admin/finances" className={getNavLinkClass} onClick={handleNavClick}>
                    <i className="fas fa-wallet w-5 text-center"></i> Finanças
                </NavLink>
                <NavLink to="/admin/fees" className={getNavLinkClass} onClick={handleNavClick}>
                    <i className="fas fa-percent w-5 text-center"></i> Comissões e Taxas
                </NavLink>
                <NavLink to="/admin/activity" className={getNavLinkClass} onClick={handleNavClick}>
                    <i className="fas fa-stream w-5 text-center"></i> Atividade
                </NavLink>
                <NavLink to="/admin/support" className={getNavLinkClass} onClick={handleNavClick}>
                    <i className="fas fa-life-ring w-5 text-center"></i> Suporte
                </NavLink>
                 <NavLink to="/admin/moderation" className={getNavLinkClass} onClick={handleNavClick}>
                    <i className="fas fa-shield-alt w-5 text-center"></i> Moderação
                </NavLink>
                <NavLink to="/admin/settings" className={getNavLinkClass} onClick={handleNavClick}>
                    <i className="fas fa-cog w-5 text-center"></i> Configurações
                </NavLink>
            </nav>
            <div>
                <button onClick={handleLogout} className={`${navLinkClass} ${inactiveClass} w-full`}>
                    <i className="fas fa-sign-out-alt w-5 text-center"></i> Sair
                </button>
            </div>
        </aside>
    );
};

export default AdminSidebar;