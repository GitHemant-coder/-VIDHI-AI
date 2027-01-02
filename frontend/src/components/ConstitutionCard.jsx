import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BookOpen, Eye, Play, FileText, Scale } from 'lucide-react';

export const ConstitutionCard = ({ 
  onOpenConstitutionDoc, 
  onOpenVideoModal,
  mouseOffset = { x: 0, y: 0 }
}) => {
  const { t } = useTranslation();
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
        
        {/* Frosted Slate Hero Card (20px radius, Soft Stone border) */}
        <div 
          onClick={onOpenConstitutionDoc}
          className="doc-float relative w-full max-w-[320px] sm:w-72 md:w-80 frosted-glass p-3.5 transition-transform duration-200 md:hover:rotate-[0.5deg] overflow-hidden"
        >
          {/* Card Top Label & Verified Stamp */}
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[var(--soft-stone)]">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--sage)]" aria-hidden="true" />
              <span className="text-[13px] font-mono font-semibold uppercase tracking-[0.06em] text-[var(--ivory)]">
                {t('cards.constitutionTitle')}
              </span>
            </div>
            
            <span className="text-[11px] font-mono font-bold uppercase px-2 py-0.5 border border-[var(--sage)] text-[var(--sage-text)] rounded">
              {t('common.verifiedSource')}
            </span>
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
                <span className="text-[10px] font-medium text-legal-ivory">{t('cards.supremeLaw')}</span>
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
              className="flex-1 min-h-[40px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-full bg-[var(--brass)]/15 hover:bg-[var(--brass)]/25 text-[var(--ivory)] text-xs font-semibold border border-[var(--brass)] transition-all duration-200"
            >
              <BookOpen className="w-3.5 h-3.5 text-[var(--brass)]" />
              <span>{t('cards.readDocument')}</span>
            </button>

            <button 
              onClick={(e) => {
                e.stopPropagation();
                onOpenVideoModal();
              }}
              title={t('cards.explorePreview')}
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
