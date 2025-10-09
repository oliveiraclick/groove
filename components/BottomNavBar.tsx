import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useVenueAuth } from '../contexts/VenueAuthContext';

const BottomNavBar: React.FC = () => {
    const { isAuthenticated: isArtistAuthenticated } = useAuth();
    const { isAuthenticated: isVenueAuthenticated } = useVenueAuth();

    if (!isArtistAuthenticated && !isVenueAuthenticated) {
        return null;
    }

    const baseClasses = "flex flex-col items-center justify-center text-xs gap-1 transition-colors duration-200 w-full py-1";
    const activeClasses = "text-pink-400";
    const inactiveClasses = "text-gray-400 hover:text-white";

    const getLinkClass = ({ isActive }: { isActive: boolean }) => 
        `${baseClasses} ${isActive ? activeClasses : inactiveClasses}`;

    const artistLinks = [
        { to: "/dashboard", icon: "fa-home", label: "Painel" },
        { to: "/open-gigs", icon: "fa-search-dollar", label: "Vagas" },
        { to: "/conversations", icon: "fa-comments", label: "Mensagens" },
        { to: "/edit-profile", icon: "fa-user-circle", label: "Perfil" },
    ];

    const venueLinks = [
        { to: "/venue-dashboard", icon: "fa-home", label: "Painel" },
        { to: "/artists", icon: "fa-search", label: "Artistas" },
        { to: "/conversations", icon: "fa-comments", label: "Mensagens" },
        { to: "/edit-venue-profile", icon: "fa-store", label: "Perfil" },
    ];
    
    const navLinks = isArtistAuthenticated ? artistLinks : venueLinks;

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700/50 flex justify-around md:hidden z-30">
            {navLinks.map(link => (
                <NavLink key={link.to} to={link.to} className={getLinkClass} end={link.to === "/" || link.to.includes("dashboard")}>
                    <i className={`fas ${link.icon} text-xl w-6 h-6 flex items-center justify-center`}></i>
                    <span className="font-semibold">{link.label}</span>
                </NavLink>
            ))}
        </nav>
    );
};

export default BottomNavBar;
