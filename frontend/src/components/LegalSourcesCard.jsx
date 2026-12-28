import React from 'react';
import { Database, ShieldCheck, ChevronRight } from 'lucide-react';

export const LegalSourcesCard = ({ 
  onOpenLegalSources,
  mouseOffset = { x: 0, y: 0 }
}) => {
  return (
    <div 
      onClick={onOpenLegalSources}
      className="cursor-pointer group glass-panel hover:border-[#D4AF37]/50 hover:-translate-y-0.5 p-3.5 rounded-2xl border border-white/15 transition-all duration-200 shadow-xl max-w-[320px] w-full select-none"
    >
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
        <div className="flex items-center gap-1.5">
          <Database className="w-3 h-3 text-legal-gold" />
          <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-legal-gold font-semibold">
            LEGAL SOURCES
          </span>
        </div>
        <div className="flex items-center gap-0.5 text-[9px] text-legal-ivory/50 group-hover:text-legal-gold transition-colors">
          <span>Sources</span>
          <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </div>

      {/* Badges */}
      <div className="flex flex-wrap gap-1.5 mb-2">
        <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-200 text-[11px] font-mono font-medium">
          BNS
        </span>
        <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-legal-ivory/90 text-[11px] font-mono">
          BNSS
        </span>
        <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-legal-ivory/90 text-[11px] font-mono">
          BSA
        </span>
        <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-legal-ivory/90 text-[11px] font-mono">
          Constitution
        </span>
      </div>

      {/* Subtle Caption */}
      <div className="flex items-center gap-1.5 text-[10px] text-legal-ivory/60">
        <ShieldCheck className="w-3 h-3 text-emerald-400/90 shrink-0" />
        <span className="tracking-wide">Grounded in authoritative legal sources</span>
      </div>
    </div>
  );
};
