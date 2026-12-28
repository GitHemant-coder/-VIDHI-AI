import React from 'react';
import { X, Scale, Target, Shield, Cpu, Globe } from 'lucide-react';

export const AboutModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full vidhi-modal-shell frosted-panel rounded-2xl border border-amber-500/30 shadow-2xl shadow-black overflow-hidden flex flex-col max-h-[90vh] min-w-0">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#1D1915]/95">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
              <Scale className="w-4 h-4 text-legal-gold" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-serif font-bold text-legal-ivory">
                About VIDHI
              </h2>
              <p className="text-[11px] text-legal-ivory/60">
                AI-Powered Legal Assistant for Indian Criminal Law
              </p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-legal-ivory/70 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 bg-[#231F1A]/90 text-xs sm:text-sm text-legal-ivory/80 leading-relaxed">
          
          <div className="p-4 rounded-xl glass-panel-subtle border border-amber-400/20">
            <h3 className="font-serif text-base font-semibold text-legal-ivory mb-1">
              Mission Statement
            </h3>
            <p className="text-xs text-legal-ivory/70">
              Indian legal statutes and criminal proceedings can be dense and intimidating. VIDHI bridges the gap between complex legal enactments and citizens by providing simple, verified, and source-grounded answers.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-1">
              <div className="flex items-center gap-2 text-legal-gold font-semibold text-xs">
                <Target className="w-4 h-4" />
                <span>Zero Hallucinations</span>
              </div>
              <p className="text-[11px] text-legal-ivory/60">
                Grounded strictly on statutory sections from BNS, BNSS, BSA, and Constitutional Articles.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-1">
              <div className="flex items-center gap-2 text-legal-gold font-semibold text-xs">
                <Globe className="w-4 h-4" />
                <span>Multilingual Access</span>
              </div>
              <p className="text-[11px] text-legal-ivory/60">
                Designed to converse in English, Hindi, and Marathi with localized legal context.
              </p>
            </div>
          </div>

          <div className="pt-2 text-[11px] text-legal-ivory/50">
            <p>Built with FastAPI, ChromaDB, Sentence Transformers, and React.</p>
          </div>

        </div>

      </div>
    </div>
  );
};
