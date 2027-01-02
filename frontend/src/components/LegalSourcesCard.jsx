import React from 'react';
import { useTranslation } from 'react-i18next';
import { Database, ShieldCheck, ChevronRight } from 'lucide-react';

export const LegalSourcesCard = ({ 
  onOpenLegalSources,
  mouseOffset = { x: 0, y: 0 }
}) => {
  const { t } = useTranslation();
  return (
    <div 
      onClick={onOpenLegalSources}
      className="doc-float cursor-pointer group frosted-glass p-3.5 transition-transform duration-200 md:hover:rotate-[0.5deg] max-w-[320px] w-full select-none"
    >
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--soft-stone)]">
        <div className="flex items-center gap-1.5">
          <Database className="w-3.5 h-3.5 text-[var(--brass)]" />
          <span className="text-[13px] font-mono uppercase tracking-[0.06em] text-[var(--ivory)] font-semibold">
            {t('cards.legalSourcesTitle')}
          </span>
        </div>
        <span className="text-[11px] font-mono font-bold uppercase px-2 py-0.5 border border-[var(--sage)] text-[var(--sage-text)] rounded">
          {t('common.verifiedSource')}
        </span>
      </div>

      {/* Badges (Library Sage) */}
      <div className="flex flex-wrap gap-1.5 mb-2">
        <span className="px-2 py-0.5 rounded bg-[var(--sage)]/20 border border-[var(--sage)] text-[var(--sage-text)] text-[13px] font-mono font-semibold">
          BNS
        </span>
        <span className="px-2 py-0.5 rounded bg-[var(--sage)]/20 border border-[var(--sage)] text-[var(--sage-text)] text-[13px] font-mono">
          BNSS
        </span>
        <span className="px-2 py-0.5 rounded bg-[var(--sage)]/20 border border-[var(--sage)] text-[var(--sage-text)] text-[13px] font-mono">
          BSA
        </span>
        <span className="px-2 py-0.5 rounded bg-[var(--sage)]/20 border border-[var(--sage)] text-[var(--sage-text)] text-[13px] font-mono">
          {t('cards.constitutionShort')}
        </span>
      </div>

      {/* Subtle Caption */}
      <div className="flex items-center gap-1.5 text-[13px] text-[var(--muted-stone)]">
        <ShieldCheck className="w-3.5 h-3.5 text-[var(--sage-text)] shrink-0" />
        <span>{t('cards.groundedCaption')}</span>
      </div>
    </div>
  );
};
