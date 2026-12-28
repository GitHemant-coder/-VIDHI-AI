import React from 'react';
import { Database, ShieldCheck, ChevronRight } from 'lucide-react';

export const LegalSourcesCard = ({ 
  onOpenLegalSources,
  mouseOffset = { x: 0, y: 0 }
}) => {
  return (
    <div 
      onClick={onOpenLegalSources}
      className="doc-float cursor-pointer group printed-card p-3.5 transition-transform duration-200 md:hover:rotate-[0.5deg] max-w-[320px] w-full select-none"
    >
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--rule)]">
        <div className="flex items-center gap-1.5">
          <Database className="w-3.5 h-3.5 text-[var(--vermilion)]" />
          <span className="text-[13px] font-mono uppercase tracking-[0.06em] text-[var(--ink)] font-semibold">
            Legal Sources
          </span>
        </div>
        <span className="text-[11px] font-mono font-bold uppercase px-2 py-0.5 border border-[var(--peacock)] text-[var(--peacock)] rounded">
          Verified source
        </span>
      </div>

      {/* Badges */}
      <div className="flex flex-wrap gap-1.5 mb-2">
        <span className="px-2 py-0.5 rounded bg-[var(--paper-2)] border border-[var(--ink)]/30 text-[var(--ink)] text-[13px] font-mono font-semibold">
          BNS
        </span>
        <span className="px-2 py-0.5 rounded bg-[var(--paper-2)] border border-[var(--ink)]/30 text-[var(--ink)] text-[13px] font-mono">
          BNSS
        </span>
        <span className="px-2 py-0.5 rounded bg-[var(--paper-2)] border border-[var(--ink)]/30 text-[var(--ink)] text-[13px] font-mono">
          BSA
        </span>
        <span className="px-2 py-0.5 rounded bg-[var(--paper-2)] border border-[var(--ink)]/30 text-[var(--ink)] text-[13px] font-mono">
          Constitution
        </span>
      </div>

      {/* Subtle Caption */}
      <div className="flex items-center gap-1.5 text-[13px] text-[var(--ink-2)]">
        <ShieldCheck className="w-3.5 h-3.5 text-[var(--peacock)] shrink-0" />
        <span>Grounded in authoritative legal sources</span>
      </div>
    </div>
  );
};
