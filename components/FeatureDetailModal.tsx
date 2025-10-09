import React from 'react';
import Modal from './Modal';

export interface Feature {
    title: string;
    icon?: string;
    description: string;
    imageUrl: string;
}

interface FeatureDetailModalProps {
  title: string;
  features: Feature[];
  onClose: () => void;
}

const FeatureDetailModal: React.FC<FeatureDetailModalProps> = ({ title, features, onClose }) => {
  return (
    <Modal onClose={onClose}>
      <div className="bg-gray-800 p-0 rounded-lg text-white w-[90vw] max-w-4xl max-h-[90vh] flex flex-col shadow-2xl border border-gray-700">
        <style>{`
          .feature-modal-content::-webkit-scrollbar { width: 6px; }
          .feature-modal-content::-webkit-scrollbar-track { background: #1f2937; }
          .feature-modal-content::-webkit-scrollbar-thumb { background: #C43E2E; border-radius: 3px; }
        `}</style>
        <div className="p-6 border-b border-gray-700 flex-shrink-0">
          <h2 className="text-3xl font-bold text-center bg-gradient-to-r from-[#C43E2E] to-[#F3A43B] bg-clip-text text-transparent">{title}</h2>
        </div>
        
        <div className="overflow-y-auto feature-modal-content px-8 pt-8 pb-4 space-y-16">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className={`flex flex-col md:flex-row items-center gap-8 relative ${index % 2 !== 0 ? 'md:flex-row-reverse' : ''}`}
            >
              <div className="absolute -left-16 top-1/2 -translate-y-1/2 hidden md:block">
                <span className="text-8xl font-black text-gray-700/50">{String(index + 1).padStart(2, '0')}</span>
              </div>
              <div className="md:w-1/2 flex-shrink-0 w-full flex items-center justify-center p-8 bg-gray-900/50 rounded-lg aspect-video">
                {feature.icon && <i className={`fas ${feature.icon} text-8xl text-[#C43E2E] opacity-50`}></i>}
              </div>
              <div className="md:w-1/2">
                <h3 className="text-2xl font-bold text-white mb-3 flex items-center gap-3">
                  {feature.icon && <i className={`fas ${feature.icon} text-[#C43E2E]`}></i>}
                  {feature.title}
                </h3>
                <p className="text-gray-300 leading-relaxed">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="text-center mt-auto p-6 border-t border-gray-700 flex-shrink-0 bg-gray-800 rounded-b-lg">
            <button onClick={onClose} className="bg-[#C43E2E] px-8 py-2 rounded-lg font-semibold hover:bg-[#a53426] transition-colors">
                Fechar
            </button>
        </div>
      </div>
    </Modal>
  );
};

export default FeatureDetailModal;