import React, { useState } from 'react';

interface FloatingActionButtonProps {
  onClick: () => void;
  icon: string;
  tooltip: string;
}

const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({ onClick, icon, tooltip }) => {
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);

  return (
    <div 
      className="fixed bottom-24 right-6 z-40"
      onMouseEnter={() => setIsTooltipVisible(true)}
      onMouseLeave={() => setIsTooltipVisible(false)}
    >
      <button
        onClick={onClick}
        className="w-16 h-16 bg-gradient-to-br from-[#F3A43B] to-[#C43E2E] rounded-full flex items-center justify-center text-white shadow-lg transform transition-transform hover:scale-110 btn-glow"
        aria-label={tooltip}
      >
        <i className={`fas ${icon} text-2xl`}></i>
      </button>
      {isTooltipVisible && (
        <div className="absolute bottom-1/2 transform translate-y-1/2 right-full mr-4 px-3 py-1.5 bg-gray-900 text-white text-sm font-semibold rounded-md shadow-lg whitespace-nowrap animate-fade-in">
          {tooltip}
          <div className="absolute top-1/2 -translate-y-1/2 left-full w-0 h-0 border-y-4 border-y-transparent border-l-4 border-l-gray-900"></div>
        </div>
      )}
    </div>
  );
};

export default FloatingActionButton;