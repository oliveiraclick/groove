import React from 'react';
import { Link } from 'react-router-dom';
import Modal from './Modal';

interface AuthSelectionModalProps {
  userType: 'artist' | 'venue';
  onClose: () => void;
}

const AuthSelectionModal: React.FC<AuthSelectionModalProps> = ({ userType, onClose }) => {
  const isArtist = userType === 'artist';
  
  const title = isArtist ? "Área do Artista" : "Área do Contratante";
  const loginLink = isArtist ? "/login" : "/venue-login";
  const signupLink = isArtist ? "/signup" : "/venue-signup";

  return (
    <Modal onClose={onClose}>
      <div className="bg-gray-800 p-8 rounded-lg text-white max-w-md w-[90vw] text-center shadow-2xl border border-gray-700">
        <div className="mb-6">
            <i className={`fas ${isArtist ? 'fa-microphone-alt' : 'fa-store'} text-4xl text-[#C43E2E]`}></i>
        </div>
        <h2 className="text-3xl font-bold mb-2">{title}</h2>
        <p className="text-gray-400 mb-8">
          {isArtist 
            ? "Já tem uma conta ou quer criar seu perfil?" 
            : "Acesse sua conta ou cadastre seu local/produtora."}
        </p>
        <div className="flex flex-col gap-4">
          <Link 
            to={loginLink}
            onClick={onClose}
            className="w-full bg-gradient-to-r from-[#C43E2E] to-[#F3A43B] text-white font-bold py-3 px-4 rounded-lg transition-transform transform hover:scale-105"
          >
            Fazer Login
          </Link>
          <Link 
            to={signupLink}
            onClick={onClose}
            className="w-full bg-gray-600 text-white font-bold py-3 px-4 rounded-lg transition-colors hover:bg-gray-500"
          >
            Criar Conta
          </Link>
        </div>
      </div>
    </Modal>
  );
};

export default AuthSelectionModal;