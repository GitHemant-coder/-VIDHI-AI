import React from 'react';
import { X, Play, BookOpen, Volume2, Sparkles, Scale } from 'lucide-react';

export const ConstitutionVideoModal = ({ isOpen, onClose, onOpenDoc }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-2xl animate-fade-in">
      <div className="relative w-full vidhi-modal-shell frosted-panel rounded-2xl border border-amber-500/40 shadow-2xl shadow-black overflow-hidden flex flex-col min-w-0">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#1D1915]/90">
          <div className="flex items-center gap-2.5">
            <Scale className="w-5 h-5 text-legal-gold" />
            <span className="text-sm font-serif font-bold text-legal-ivory tracking-wide">
              The Living Constitution — Audiovisual Showcase
            </span>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-legal-ivory/70 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video / Visual Stage */}
        <div className="relative aspect-video w-full bg-[#05070B] flex flex-col items-center justify-center p-8 overflow-hidden group">
          
          {/* Ambient Background Aura */}
          <div className="absolute inset-0 bg-gradient-to-tr from-amber-900/20 via-black to-amber-950/20 opacity-60" />
          
          {/* Watermark Emblem */}
          <img 
            src="/assets/constitution.png" 
            alt="Constitution Visual"
            className="absolute inset-0 w-full h-full object-contain opacity-20 filter blur-xs p-6"
          />

          {/* Centered Cinematic Message */}
          <div className="relative z-10 max-w-lg text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-legal-gold mb-5 shadow-xl shadow-amber-500/10">
              <Play className="w-7 h-7 text-amber-200 fill-amber-200/50 translate-x-0.5" />
            </div>

            <h3 className="text-xl sm:text-2xl font-serif text-legal-ivory font-bold mb-2">
              "We, the People of India..."
            </h3>
            
            <p className="text-xs sm:text-sm text-legal-ivory/70 font-light leading-relaxed mb-6">
              The foundational pillar of Indian jurisprudence, safeguarding democracy, fundamental rights, and the rule of law.
            </p>

            <div className="flex items-center gap-3">
              <button 
                onClick={() => {
                  onClose();
                  onOpenDoc();
                }}
                className="flex items-center gap-2 px-5 py-2 rounded-full bg-legal-ivory hover:bg-white text-legal-obsidian text-xs font-semibold shadow-lg transition-all"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Read Full Constitution PDF</span>
              </button>
            </div>
          </div>

          <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between text-[11px] text-legal-ivory/40 border-t border-white/5 pt-3">
            <span>Constitution of India · 395 Articles · 12 Schedules</span>
            <span>Vidhi Knowledge Base</span>
          </div>

        </div>

      </div>
    </div>
  );
};
