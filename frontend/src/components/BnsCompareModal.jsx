import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  X, 
  Search, 
  ArrowLeftRight, 
  Scale, 
  BookOpen, 
  ArrowLeft, 
  Copy, 
  Check, 
  RotateCcw, 
  FileText, 
  ShieldCheck, 
  AlertCircle,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { bnsExplorerService } from '../services/bnsExplorer';

export const BnsCompareModal = ({ isOpen, onClose, initialSectionA = '', initialSectionB = '' }) => {
  const { t } = useTranslation();
  // Input fields
  const [inputA, setInputA] = useState(initialSectionA);
  const [inputB, setInputB] = useState(initialSectionB);

  // Suggestions for autocomplete pickers
  const [suggestionsA, setSuggestionsA] = useState([]);
  const [suggestionsB, setSuggestionsB] = useState([]);
  const [showSuggestionsA, setShowSuggestionsA] = useState(false);
  const [showSuggestionsB, setShowSuggestionsB] = useState(false);

  // Comparison State
  const [comparisonResult, setComparisonResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Copy feedback states
  const [copiedA, setCopiedA] = useState(false);
  const [copiedB, setCopiedB] = useState(false);

  const containerRef = useRef(null);

  // Reset or initialize when modal opens
  useEffect(() => {
    if (isOpen) {
      if (initialSectionA) setInputA(String(initialSectionA));
      if (initialSectionB) setInputB(String(initialSectionB));
      if (initialSectionA && initialSectionB) {
        handleCompare(initialSectionA, initialSectionB);
      }
    } else {
      setErrorMessage(null);
      setShowSuggestionsA(false);
      setShowSuggestionsB(false);
    }
  }, [isOpen, initialSectionA, initialSectionB]);

  // Autocomplete fetch for Input A
  useEffect(() => {
    if (!inputA || inputA.trim().length === 0) {
      setSuggestionsA([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const results = await bnsExplorerService.getSections(inputA);
        setSuggestionsA(results.slice(0, 5));
      } catch {
        setSuggestionsA([]);
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [inputA]);

  // Autocomplete fetch for Input B
  useEffect(() => {
    if (!inputB || inputB.trim().length === 0) {
      setSuggestionsB([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const results = await bnsExplorerService.getSections(inputB);
        setSuggestionsB(results.slice(0, 5));
      } catch {
        setSuggestionsB([]);
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [inputB]);

  const handleCompare = async (secA = inputA, secB = inputB) => {
    const cleanA = String(secA || '').trim();
    const cleanB = String(secB || '').trim();

    if (!cleanA && !cleanB) {
      setErrorMessage("Please enter both Section A and Section B to compare.");
      return;
    }
    if (!cleanA) {
      setErrorMessage("Please enter or select Section A.");
      return;
    }
    if (!cleanB) {
      setErrorMessage("Please enter or select Section B.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setShowSuggestionsA(false);
    setShowSuggestionsB(false);

    try {
      const data = await bnsExplorerService.compareSections(cleanA, cleanB);
      setComparisonResult(data);
    } catch (err) {
      setErrorMessage(err.message || "Failed to compare requested BNS sections.");
      setComparisonResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwap = () => {
    const tempInput = inputA;
    setInputA(inputB);
    setInputB(tempInput);

    if (comparisonResult) {
      setComparisonResult({
        section1: comparisonResult.section2,
        section2: comparisonResult.section1
      });
    }
  };

  const handleReset = () => {
    setInputA('');
    setInputB('');
    setComparisonResult(null);
    setErrorMessage(null);
    setShowSuggestionsA(false);
    setShowSuggestionsB(false);
  };

  const handleCopy = (section, isA) => {
    if (!section) return;
    const textToCopy = `Bharatiya Nyaya Sanhita, 2023\nSection ${section.section_number}: ${section.section_title}\n${section.chapter_number ? section.chapter_number + ' - ' + section.chapter_title + '\n' : ''}\n${section.text}`;
    navigator.clipboard.writeText(textToCopy);
    if (isA) {
      setCopiedA(true);
      setTimeout(() => setCopiedA(false), 2000);
    } else {
      setCopiedB(true);
      setTimeout(() => setCopiedB(false), 2000);
    }
  };

  const presets = [
    { label: "103 vs 105", desc: t('compare.preset1'), a: "103", b: "105" },
    { label: "303 vs 304", desc: t('compare.preset2'), a: "303", b: "304" },
    { label: "63 vs 70", desc: t('compare.preset3'), a: "63", b: "70" },
    { label: "316 vs 318", desc: t('compare.preset4'), a: "316", b: "318" },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-2.5 sm:p-6 bg-black/85 backdrop-blur-xl animate-fade-in font-sans">
      <div 
        ref={containerRef}
        className="relative w-full vidhi-modal-shell frosted-panel h-[94vh] sm:h-[90vh] flex flex-col rounded-2xl border border-amber-500/30 shadow-2xl shadow-black overflow-hidden min-w-0"
      >
        
        {/* ================================================================ */}
        {/* MODAL HEADER */}
        {/* ================================================================ */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-white/10 bg-[#1D1915]/95 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-legal-gold">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-serif font-bold text-legal-ivory flex items-center gap-2">
                <span>{t('compare.title')}</span>
                <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-amber-400/10 text-legal-gold border border-amber-400/20">
                  {t('compare.badge')}
                </span>
              </h2>
              <p className="text-[11px] text-legal-ivory/60">
                {t('compare.subtitle')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/10 text-legal-ivory/70 hover:text-white transition-colors"
              aria-label="Close comparison modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ================================================================ */}
        {/* SECTION SELECTORS TOOLBAR */}
        {/* ================================================================ */}
        <div className="p-4 sm:p-6 pb-4 border-b border-white/10 bg-[#211C18]/90 space-y-4 shrink-0">
          
          {/* Dual Inputs Grid with Swap & Action Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            
            {/* Section A Searchable Input */}
            <div className="md:col-span-5 relative">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-amber-300/80 mb-1">
                {t('compare.sectionA')}
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-legal-ivory/40 pointer-events-none" />
                <input
                  type="text"
                  value={inputA}
                  onChange={(e) => {
                    setInputA(e.target.value);
                    setShowSuggestionsA(true);
                  }}
                  onFocus={() => setShowSuggestionsA(true)}
                  placeholder={t('compare.placeholder')}
                  className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-black/50 border border-white/15 focus:border-amber-400/60 focus:ring-1 focus:ring-amber-400/40 text-sm text-legal-ivory placeholder-legal-ivory/40 outline-none transition-all"
                />
                {inputA && (
                  <button
                    onClick={() => {
                      setInputA('');
                      setShowSuggestionsA(false);
                    }}
                    className="absolute right-2.5 top-2.5 p-1 rounded hover:bg-white/10 text-legal-ivory/40 hover:text-legal-ivory"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Suggestions Dropdown for A */}
              {showSuggestionsA && suggestionsA.length > 0 && (
                <div 
                  className="absolute left-0 right-0 top-full mt-1 py-1.5 rounded-xl glass-panel border border-amber-400/30 shadow-2xl z-30 max-h-52 overflow-y-auto bg-[#1D1915]"
                  onMouseLeave={() => setShowSuggestionsA(false)}
                >
                  {suggestionsA.map((s) => (
                    <button
                      key={s.section_number}
                      onClick={() => {
                        setInputA(s.section_number);
                        setShowSuggestionsA(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs hover:bg-amber-500/15 transition-colors flex items-center justify-between gap-2 text-legal-ivory"
                    >
                      <span className="font-mono text-legal-gold font-bold">Sec {s.section_number}</span>
                      <span className="truncate flex-1 text-legal-ivory/80">{s.section_title}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Swap Button (Middle) */}
            <div className="md:col-span-2 flex justify-center items-end pt-5">
              <button
                type="button"
                onClick={handleSwap}
                title={t('compare.swap')}
                className="p-2.5 rounded-xl glass-panel hover:bg-white/10 text-legal-gold border border-white/10 hover:border-amber-400/40 transition-all flex items-center justify-center gap-1.5 text-xs font-medium w-full sm:w-auto"
              >
                <ArrowLeftRight className="w-4 h-4" />
                <span className="md:hidden">{t('compare.swapMobile')}</span>
              </button>
            </div>

            {/* Section B Searchable Input */}
            <div className="md:col-span-5 relative">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-amber-300/80 mb-1">
                {t('compare.sectionB')}
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-legal-ivory/40 pointer-events-none" />
                <input
                  type="text"
                  value={inputB}
                  onChange={(e) => {
                    setInputB(e.target.value);
                    setShowSuggestionsB(true);
                  }}
                  onFocus={() => setShowSuggestionsB(true)}
                  placeholder={t('compare.placeholder')}
                  className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-black/50 border border-white/15 focus:border-amber-400/60 focus:ring-1 focus:ring-amber-400/40 text-sm text-legal-ivory placeholder-legal-ivory/40 outline-none transition-all"
                />
                {inputB && (
                  <button
                    onClick={() => {
                      setInputB('');
                      setShowSuggestionsB(false);
                    }}
                    className="absolute right-2.5 top-2.5 p-1 rounded hover:bg-white/10 text-legal-ivory/40 hover:text-legal-ivory"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Suggestions Dropdown for B */}
              {showSuggestionsB && suggestionsB.length > 0 && (
                <div 
                  className="absolute left-0 right-0 top-full mt-1 py-1.5 rounded-xl glass-panel border border-amber-400/30 shadow-2xl z-30 max-h-52 overflow-y-auto bg-[#1D1915]"
                  onMouseLeave={() => setShowSuggestionsB(false)}
                >
                  {suggestionsB.map((s) => (
                    <button
                      key={s.section_number}
                      onClick={() => {
                        setInputB(s.section_number);
                        setShowSuggestionsB(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs hover:bg-amber-500/15 transition-colors flex items-center justify-between gap-2 text-legal-ivory"
                    >
                      <span className="font-mono text-legal-gold font-bold">Sec {s.section_number}</span>
                      <span className="truncate flex-1 text-legal-ivory/80">{s.section_title}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Action Row & Preset Chips */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            
            {/* Preset Comparison Pairs */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-legal-ivory/40 text-[11px] mr-1">{t('compare.quickPresets')}</span>
              {presets.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setInputA(p.a);
                    setInputB(p.b);
                    handleCompare(p.a, p.b);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-amber-500/15 text-legal-ivory/70 hover:text-legal-gold border border-white/5 hover:border-amber-400/30 transition-all text-[11px] font-mono"
                  title={p.desc}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Main Action Buttons */}
            <div className="flex items-center gap-2">
              {(inputA || inputB || comparisonResult) && (
                <button
                  onClick={handleReset}
                  className="px-3 py-2 rounded-xl glass-panel hover:bg-white/10 text-xs text-legal-ivory/70 hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('compare.reset')}</span>
                </button>
              )}

              <button
                onClick={() => handleCompare()}
                disabled={isLoading}
                className="px-6 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-legal-obsidian font-semibold text-xs tracking-wide shadow-lg shadow-amber-900/30 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                {isLoading ? (
                  <span>{t('compare.comparing')}</span>
                ) : (
                  <>
                    <Scale className="w-3.5 h-3.5 text-legal-obsidian" />
                    <span>{t('compare.compareBtn')}</span>
                  </>
                )}
              </button>
            </div>

          </div>

        </div>

        {/* ================================================================ */}
        {/* COMPARISON CONTENT DISPLAY */}
        {/* ================================================================ */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#231F1A]">
          
          {/* Error Banner */}
          {errorMessage && (
            <div className="p-4 mb-4 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Empty / Initial State Prompt */}
          {!comparisonResult && !isLoading && !errorMessage && (
            <div className="flex flex-col items-center justify-center h-80 text-center p-6 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-legal-gold">
                <Scale className="w-7 h-7" />
              </div>
              <div className="space-y-1 max-w-md">
                <h3 className="text-base font-serif font-bold text-legal-ivory">
                  Select Two BNS Sections to Compare
                </h3>
                <p className="text-xs text-legal-ivory/60 leading-relaxed">
                  Enter section numbers or offence names in Section A and Section B above, or click any popular comparison preset to inspect differences side-by-side.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-lg w-full pt-2">
                {presets.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setInputA(p.a);
                      setInputB(p.b);
                      handleCompare(p.a, p.b);
                    }}
                    className="p-3 rounded-xl glass-panel-subtle border border-white/10 hover:border-amber-400/40 text-left transition-all group"
                  >
                    <div className="font-mono text-xs font-bold text-legal-gold group-hover:text-amber-200">
                      Section {p.a} vs Section {p.b}
                    </div>
                    <div className="text-[11px] text-legal-ivory/50 mt-0.5">
                      {p.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Side-by-Side Comparison Columns */}
          {comparisonResult && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 items-stretch">
              
              {/* SECTION 1 PANEL (LEFT) */}
              <div className="flex flex-col rounded-2xl glass-panel-subtle border border-amber-500/25 overflow-hidden bg-[#0A0E17]">
                
                {/* Section 1 Header */}
                <div className="p-4 sm:p-5 border-b border-white/10 bg-black/40 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-amber-400/10 text-legal-gold border border-amber-400/30">
                        Section {comparisonResult.section1.section_number}
                      </span>
                      {comparisonResult.section1.chapter_number && (
                        <span className="text-[10px] font-mono text-legal-ivory/50">
                          {comparisonResult.section1.chapter_number}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => handleCopy(comparisonResult.section1, true)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg glass-panel hover:bg-white/10 text-[11px] text-legal-ivory/80 hover:text-white border border-white/10 transition-colors"
                    >
                      {copiedA ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-300">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-legal-gold" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <h3 className="text-base sm:text-lg font-serif font-bold text-legal-ivory leading-snug">
                    {comparisonResult.section1.section_title}
                  </h3>

                  {comparisonResult.section1.chapter_title && (
                    <p className="text-[11px] font-mono text-legal-gold/70">
                      {comparisonResult.section1.chapter_title}
                    </p>
                  )}
                </div>

                {/* Section 1 Legal Text Body */}
                <div className="p-4 sm:p-6 flex-1 text-sm text-legal-ivory/90 font-sans leading-relaxed whitespace-pre-wrap selection:bg-amber-900/40">
                  {comparisonResult.section1.text}
                </div>

                {/* Section 1 Footer Citation */}
                <div className="px-4 py-2.5 border-t border-white/5 bg-black/30 flex items-center justify-between text-[11px] text-legal-ivory/50">
                  <span>
                    {comparisonResult.section1.source_pages?.length > 0 
                      ? `Official Gazette Page ${comparisonResult.section1.source_pages.join(', ')}` 
                      : 'BNS 2023 Gazette'}
                  </span>
                  <span className="flex items-center gap-1 text-emerald-400/80 font-mono text-[10px]">
                    <ShieldCheck className="w-3 h-3" />
                    Verified
                  </span>
                </div>

              </div>

              {/* SECTION 2 PANEL (RIGHT) */}
              <div className="flex flex-col rounded-2xl glass-panel-subtle border border-amber-500/25 overflow-hidden bg-[#0A0E17]">
                
                {/* Section 2 Header */}
                <div className="p-4 sm:p-5 border-b border-white/10 bg-black/40 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-amber-400/10 text-legal-gold border border-amber-400/30">
                        Section {comparisonResult.section2.section_number}
                      </span>
                      {comparisonResult.section2.chapter_number && (
                        <span className="text-[10px] font-mono text-legal-ivory/50">
                          {comparisonResult.section2.chapter_number}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => handleCopy(comparisonResult.section2, false)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg glass-panel hover:bg-white/10 text-[11px] text-legal-ivory/80 hover:text-white border border-white/10 transition-colors"
                    >
                      {copiedB ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-300">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-legal-gold" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <h3 className="text-base sm:text-lg font-serif font-bold text-legal-ivory leading-snug">
                    {comparisonResult.section2.section_title}
                  </h3>

                  {comparisonResult.section2.chapter_title && (
                    <p className="text-[11px] font-mono text-legal-gold/70">
                      {comparisonResult.section2.chapter_title}
                    </p>
                  )}
                </div>

                {/* Section 2 Legal Text Body */}
                <div className="p-4 sm:p-6 flex-1 text-sm text-legal-ivory/90 font-sans leading-relaxed whitespace-pre-wrap selection:bg-amber-900/40">
                  {comparisonResult.section2.text}
                </div>

                {/* Section 2 Footer Citation */}
                <div className="px-4 py-2.5 border-t border-white/5 bg-black/30 flex items-center justify-between text-[11px] text-legal-ivory/50">
                  <span>
                    {comparisonResult.section2.source_pages?.length > 0 
                      ? `Official Gazette Page ${comparisonResult.section2.source_pages.join(', ')}` 
                      : 'BNS 2023 Gazette'}
                  </span>
                  <span className="flex items-center gap-1 text-emerald-400/80 font-mono text-[10px]">
                    <ShieldCheck className="w-3 h-3" />
                    Verified
                  </span>
                </div>

              </div>

            </div>
          )}

        </div>

        {/* ================================================================ */}
        {/* MODAL FOOTER */}
        {/* ================================================================ */}
        <div className="px-6 py-2.5 border-t border-white/10 bg-[#0A0E17] flex items-center justify-between text-[11px] text-legal-ivory/50 shrink-0">
          <span>Official Statutory Provisions · Bharatiya Nyaya Sanhita, 2023</span>
          <span className="font-mono text-legal-gold/80">
            Direct Dataset Comparison · No AI / LLM Generation
          </span>
        </div>

      </div>
    </div>
  );
};
