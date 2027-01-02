import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Download, ExternalLink, BookOpen, Search, Shield, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

export const ConstitutionViewerModal = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  if (!isOpen) return null;

  const rawChapters = t('constitution.chapters', { returnObjects: true });
  const quickChapters = Array.isArray(rawChapters) ? rawChapters : [];

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full vidhi-modal-shell frosted-panel h-[92vh] flex flex-col rounded-2xl border border-amber-500/30 shadow-2xl shadow-black overflow-hidden min-w-0">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#1D1915]/90">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-legal-gold" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-serif font-bold text-legal-ivory">
                {t('constitution.viewerTitle')}
              </h2>
              <p className="text-[11px] text-legal-ivory/60 font-sans">
                {t('constitution.viewerSubtitle')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a 
              href="/assets/Constitution.pdf" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-panel hover:bg-white/10 text-xs text-legal-ivory/80 hover:text-white border border-white/10 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('common.openInNewTab')}</span>
            </a>

            <a 
              href="/assets/Constitution.pdf" 
              download="Constitution_of_India.pdf"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400/10 hover:bg-amber-400/20 text-xs text-legal-gold border border-amber-400/30 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('common.download')}</span>
            </a>

            <button 
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/10 text-legal-ivory/70 hover:text-white transition-colors ml-2"
              aria-label={t('common.close')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Document Content Area */}
        <div className="flex-1 flex flex-col md:flex-row h-full overflow-hidden bg-black/60">
          
          {/* Quick Chapters Index Sidebar (Desktop) */}
          <div className="hidden lg:flex flex-col w-72 border-r border-white/10 p-4 bg-[#090D14]/80 overflow-y-auto">
            <span className="text-[10px] font-mono uppercase tracking-widest text-legal-gold mb-3">
              {t('constitution.keySections')}
            </span>
            <div className="space-y-2">
              {quickChapters.map((item, i) => (
                <div 
                  key={i} 
                  className="p-2.5 rounded-xl glass-panel-subtle hover:border-amber-400/30 transition-all cursor-pointer group"
                >
                  <p className="text-xs font-semibold text-legal-ivory group-hover:text-legal-gold">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-legal-ivory/50 mt-0.5 leading-snug">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-auto pt-4 border-t border-white/10 text-[10px] text-legal-ivory/40">
              <p>{t('constitution.sourceNote')}</p>
            </div>
          </div>

          {/* PDF Viewer Container */}
          <div className="flex-1 h-full bg-[#1A1F2C] relative flex flex-col">
            <iframe 
              src="/assets/Constitution.pdf#toolbar=1&navpanes=0&scrollbar=1" 
              title="Constitution of India Document"
              className="w-full h-full border-0"
            />
          </div>

        </div>

      </div>
    </div>
  );
};
