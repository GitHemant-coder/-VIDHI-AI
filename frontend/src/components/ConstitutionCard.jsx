import React, { useState } from 'react';
import { BookOpen, Eye, Play, FileText, Scale } from 'lucide-react';

export const ConstitutionCard = ({ 
  onOpenConstitutionDoc, 
  onOpenVideoModal,
  mouseOffset = { x: 0, y: 0 }
}) => {
  const [isHovered, setIsHovered] = useState(false);

  // Subtle 3D tilt calculation based on mouse offset
  const tiltX = (mouseOffset.y * -0.3).toFixed(2);
  const tiltY = (mouseOffset.x * 0.4).toFixed(2);

  return (
    <div 
      className="perspective-container select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 3D Transform Layer */}
      <div 
        style={{
          transform: `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translate3d(0, ${isHovered ? '-6px' : '0px'}, 20px)`,
          transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s ease, box-shadow 0.4s ease'
        }}
        className="relative group/card cursor-pointer preserve-3d"
      >
        
        {/* Subtle Warm Gold Ambient Light Glow Behind Card (Layer 3 Depth) */}
        <div className="absolute -inset-2 bg-gradient-to-tr from-amber-500/20 via-amber-700/10 to-amber-400/20 rounded-3xl blur-2xl opacity-40 group-hover/card:opacity-75 transition-opacity duration-700 pointer-events-none" />

        {/* Main Glass Card (Apple / Premium Legal-Tech Aesthetic) */}
        <div 
          onClick={onOpenConstitutionDoc}
          className="relative w-64 sm:w-72 md:w-80 rounded-2xl glass-panel border border-white/15 hover:border-[#D4AF37]/50 p-3.5 shadow-2xl overflow-hidden transition-all duration-200"
        >
          
          {/* Top subtle highlight rim */}
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/25 to-transparent" />

          {/* Card Top Label & View Doc Action */}
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse-subtle" />
              <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.2em] text-legal-gold">
                Constitution of India
              </span>
            </div>
            
            {/* Clickable 'View Doc' trigger */}
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onOpenConstitutionDoc();
              }}
              className="text-[10px] font-mono text-legal-ivory/60 hover:text-legal-gold flex items-center gap-1 transition-colors px-1.5 py-0.5 rounded hover:bg-white/5"
              title="Open Constitution Document"
            >
              <Eye className="w-3 h-3 text-legal-gold/80" />
              <span>View Doc</span>
            </button>
          </div>

          {/* Card Visual / Image Preview */}
          <div className="relative h-44 sm:h-52 w-full rounded-xl overflow-hidden bg-black/40 border border-white/5">
            <img 
              src="/assets/constitution.png" 
              alt="Constitution of India"
              className="w-full h-full object-contain p-2 transition-transform duration-700 ease-out group-hover/card:scale-[1.04] filter drop-shadow-xl"
              loading="eager"
            />
            
            {/* Gentle Bottom Gradient for Readability */}
            <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/80 to-transparent" />
            
            {/* Emblem / Badge over image */}
            <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/70 backdrop-blur-md border border-white/10 shadow-md">
                <FileText className="w-3 h-3 text-legal-gold" />
                <span className="text-[10px] font-medium text-legal-ivory">Supreme Law of India</span>
              </div>
            </div>
          </div>

          {/* Card Footer / Action Links */}
          <div className="mt-3 flex items-center justify-between gap-2 pt-1">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onOpenConstitutionDoc();
              }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-amber-400/10 hover:bg-amber-400/20 text-legal-gold text-xs font-medium border border-amber-400/25 transition-all duration-200 shadow-sm"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Read Document</span>
            </button>

            <button 
              onClick={(e) => {
                e.stopPropagation();
                onOpenVideoModal();
              }}
              title="Explore Constitution Preview"
              className="flex items-center justify-center p-2 rounded-lg glass-panel hover:bg-white/10 text-legal-ivory/80 hover:text-white border border-white/10 transition-all duration-200 group/btn"
            >
              <Play className="w-3.5 h-3.5 text-legal-gold group-hover/btn:scale-110 transition-transform" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
