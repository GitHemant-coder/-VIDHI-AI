import React from 'react';
import { useTranslation } from 'react-i18next';
import { X, BookOpen, Database, CheckCircle2, Shield, Layers, FileText, ArrowUpRight } from 'lucide-react';

export const LegalSourcesModal = ({ isOpen, onClose, onOpenConstitutionDoc, onOpenBnsExplorer, onOpenBnssExplorer, onOpenBsaExplorer, onOpenCaseLibrary }) => {
  const { t } = useTranslation();
  if (!isOpen) return null;

  const sources = [
    {
      title: t('sources.bnsTitle'),
      status: t('sources.validatedIndexed'),
      sections: t('sources.bnsSections'),
      description: t('sources.bnsDesc'),
      badgeColor: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
      hasBnsAction: true,
    },
    {
      title: t('sources.bnssTitle'),
      status: t('sources.validatedIndexed'),
      sections: t('sources.bnssSections'),
      description: t('sources.bnssDesc'),
      badgeColor: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
      hasBnssAction: true,
    },
    {
      title: t('sources.bsaTitle'),
      status: t('sources.validatedIndexed'),
      sections: t('sources.bsaSections'),
      description: t('sources.bsaDesc'),
      badgeColor: "bg-amber-500/10 text-amber-300 border-amber-500/30",
      hasBsaAction: true,
    },
    {
      title: t('sources.constTitle'),
      status: t('sources.primarySource'),
      sections: t('sources.constSections'),
      description: t('sources.constDesc'),
      badgeColor: "bg-amber-500/10 text-amber-300 border-amber-500/30",
      hasAction: true,
    },
    {
      title: t('sources.caseTitle'),
      status: t('sources.localDbVerified'),
      sections: t('sources.caseSections'),
      description: t('sources.caseDesc'),
      badgeColor: "bg-purple-500/10 text-purple-300 border-purple-500/30",
      hasCaseAction: true,
    }
  ];

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full vidhi-modal-shell frosted-panel rounded-2xl border border-amber-500/30 shadow-2xl shadow-black overflow-hidden flex flex-col max-h-[90vh] min-w-0">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#1D1915]/95">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
              <Database className="w-4 h-4 text-legal-gold" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-serif font-bold text-legal-ivory">
                {t('sources.title')}
              </h2>
              <p className="text-[11px] text-legal-ivory/60">
                {t('sources.subtitle')}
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
        <div className="p-6 overflow-y-auto space-y-4 bg-[#231F1A]/90">
          
          <div className="grid grid-cols-1 gap-3.5">
            {sources.map((item, idx) => (
              <div 
                key={idx}
                className="p-4 rounded-xl glass-panel-subtle border border-white/10 hover:border-amber-400/30 transition-all flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <h3 className="text-sm font-semibold text-legal-ivory flex items-center gap-2">
                      {item.title}
                    </h3>
                    <p className="text-xs text-legal-ivory/70 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <span className={`text-[10px] font-mono px-2.5 py-1 rounded-md border shrink-0 ${item.badgeColor}`}>
                    {item.status}
                  </span>
                </div>

                <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                  <span className="text-legal-gold font-mono text-[11px]">
                    {item.sections}
                  </span>

                  {item.hasBnsAction && (
                    <button
                      onClick={() => {
                        onClose();
                        if (onOpenBnsExplorer) onOpenBnsExplorer();
                      }}
                      className="flex items-center gap-1 text-legal-gold hover:text-amber-200 text-xs font-medium transition-colors"
                    >
                      <span>{t('sources.exploreBns')}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {item.hasBnssAction && (
                    <button
                      onClick={() => {
                        onClose();
                        if (onOpenBnssExplorer) onOpenBnssExplorer();
                      }}
                      className="flex items-center gap-1 text-emerald-300 hover:text-emerald-200 text-xs font-medium transition-colors"
                    >
                      <span>{t('sources.exploreBnss')}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {item.hasBsaAction && (
                    <button
                      onClick={() => {
                        onClose();
                        if (onOpenBsaExplorer) onOpenBsaExplorer();
                      }}
                      className="flex items-center gap-1 text-amber-300 hover:text-amber-200 text-xs font-medium transition-colors"
                    >
                      <span>{t('sources.exploreBsa')}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {item.hasAction && (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenConstitutionDoc();
                      }}
                      className="flex items-center gap-1 text-legal-gold hover:text-amber-200 text-xs font-medium transition-colors"
                    >
                      <span>{t('sources.readConstitution')}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {item.hasCaseAction && (
                    <button
                      onClick={() => {
                        onClose();
                        if (onOpenCaseLibrary) onOpenCaseLibrary();
                      }}
                      className="flex items-center gap-1 text-purple-300 hover:text-purple-200 text-xs font-medium transition-colors"
                    >
                      <span>{t('sources.openCaseLibrary')}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* RAG Architecture summary box */}
          <div className="p-4 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between text-xs text-legal-ivory/60">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-legal-gold" />
              <span>{t('sources.embeddingModel')} <strong className="text-legal-ivory">intfloat/multilingual-e5-small</strong></span>
            </div>
            <span className="font-mono text-[11px] text-amber-300/80">{t('sources.dimensions')}</span>
          </div>

        </div>

      </div>
    </div>
  );
};
