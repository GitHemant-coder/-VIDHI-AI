import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Search, 
  BookOpen, 
  ArrowLeft, 
  Copy, 
  Check, 
  FileText, 
  ShieldCheck, 
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  FileCheck
} from 'lucide-react';
import { bsaExplorerService } from '../services/bsaExplorer';

export const BsaExplorerModal = ({ isOpen, onClose, initialSectionNumber = null }) => {
  const [sections, setSections] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSection, setSelectedSection] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [copied, setCopied] = useState(false);

  const searchInputRef = useRef(null);

  // Load section summaries on open or search query change
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    const fetchSections = async () => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const data = await bsaExplorerService.getSections(searchQuery);
        if (isMounted) {
          setSections(data);
        }
      } catch (err) {
        if (isMounted) {
          setErrorMessage(err.message || 'Failed to load BSA sections');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    const timer = setTimeout(fetchSections, 200);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [isOpen, searchQuery]);

  // Handle initialSectionNumber if opened directly to a specific section
  useEffect(() => {
    if (isOpen && initialSectionNumber) {
      handleOpenSection(initialSectionNumber);
    } else if (isOpen && !initialSectionNumber) {
      setSelectedSection(null);
    }
  }, [isOpen, initialSectionNumber]);

  // Focus search on open
  useEffect(() => {
    if (isOpen && !selectedSection && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 150);
    }
  }, [isOpen, selectedSection]);

  const handleOpenSection = async (sectionNumber) => {
    setIsDetailLoading(true);
    setErrorMessage(null);
    try {
      const detail = await bsaExplorerService.getSectionDetail(sectionNumber);
      setSelectedSection(detail);
    } catch (err) {
      setErrorMessage(err.message || `Unable to load Section ${sectionNumber}`);
    } finally {
      setIsDetailLoading(false);
    }
  };

  const handleBackToList = () => {
    setSelectedSection(null);
    setCopied(false);
  };

  const handleCopyText = () => {
    if (!selectedSection) return;
    const textToCopy = `Bharatiya Sakshya Adhiniyam, 2023\nSection ${selectedSection.section_number}: ${selectedSection.section_title}\n${selectedSection.chapter_number ? selectedSection.chapter_number + ' - ' + selectedSection.chapter_title + '\n' : ''}\n${selectedSection.text}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const currentNum = selectedSection ? parseInt(selectedSection.section_number, 10) : null;
  const hasPrev = currentNum !== null && !isNaN(currentNum) && currentNum > 1;
  const hasNext = currentNum !== null && !isNaN(currentNum) && currentNum < 170;

  const handlePrevSection = () => {
    if (hasPrev) {
      handleOpenSection(String(currentNum - 1));
    }
  };

  const handleNextSection = () => {
    if (hasNext) {
      handleOpenSection(String(currentNum + 1));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-2.5 sm:p-6 bg-black/85 backdrop-blur-xl animate-fade-in font-sans">
      <div className="relative w-full vidhi-modal-shell frosted-panel h-[92vh] sm:h-[88vh] flex flex-col rounded-2xl border border-amber-500/30 shadow-2xl shadow-black overflow-hidden min-w-0">
        
        {/* ================================================================ */}
        {/* MODAL HEADER */}
        {/* ================================================================ */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-white/10 bg-[#1D1915]/95 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <FileCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-serif font-bold text-legal-ivory flex items-center gap-2">
                <span>BSA Section Explorer</span>
                <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  BSA 2023 Directory
                </span>
              </h2>
              <p className="text-[11px] text-legal-ivory/60">
                Official statutory directory of the Bharatiya Sakshya Adhiniyam, 2023 · 170 Sections · Law of Evidence
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/10 text-legal-ivory/70 hover:text-white transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ================================================================ */}
        {/* VIEW 1: SEARCH & SECTION DIRECTORY LIST / GRID */}
        {/* ================================================================ */}
        {!selectedSection ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            
            {/* Search Controls Toolbar */}
            <div className="p-4 sm:p-6 pb-3 border-b border-white/5 bg-[#211C18]/80 space-y-3 shrink-0">
              <div className="relative flex items-center">
                <Search className="absolute left-3.5 w-4 h-4 text-legal-ivory/40 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by section number (23, 26, 63), title or keyword (electronic, confession, dying declaration, burden of proof)..."
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-black/40 border border-white/15 focus:border-amber-400/60 focus:ring-1 focus:ring-amber-400/40 text-sm text-legal-ivory placeholder-legal-ivory/40 transition-all outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 p-1 rounded hover:bg-white/10 text-legal-ivory/40 hover:text-legal-ivory"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Status & Quick Filter Chips */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-legal-ivory/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  <span>
                    {isLoading 
                      ? 'Searching BSA directory...' 
                      : `${sections.length} ${sections.length === 1 ? 'section' : 'sections'} available`}
                  </span>
                </div>

                {/* Convenient quick jump buttons */}
                <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-legal-ivory/60">
                  <span className="text-legal-ivory/40">Quick Jump:</span>
                  <button 
                    onClick={() => setSearchQuery('23')} 
                    className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 hover:text-amber-300 transition-colors font-mono"
                  >
                    Sec 23 (Confession)
                  </button>
                  <button 
                    onClick={() => setSearchQuery('26')} 
                    className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 hover:text-amber-300 transition-colors font-mono"
                  >
                    Sec 26 (Dying Decl)
                  </button>
                  <button 
                    onClick={() => setSearchQuery('39')} 
                    className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 hover:text-amber-300 transition-colors font-mono"
                  >
                    Sec 39 (Expert Opinion)
                  </button>
                  <button 
                    onClick={() => setSearchQuery('63')} 
                    className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 hover:text-amber-300 transition-colors font-mono"
                  >
                    Sec 63 (Electronic Records)
                  </button>
                  <button 
                    onClick={() => setSearchQuery('104')} 
                    className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 hover:text-amber-300 transition-colors font-mono"
                  >
                    Sec 104 (Burden of Proof)
                  </button>
                  <button 
                    onClick={() => setSearchQuery('124')} 
                    className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 hover:text-amber-300 transition-colors font-mono"
                  >
                    Sec 124 (Witness)
                  </button>
                </div>
              </div>
            </div>

            {/* Section Cards Grid Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#231F1A]">
              {errorMessage && (
                <div className="p-4 mb-4 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                  {errorMessage}
                </div>
              )}

              {isLoading && sections.length === 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="p-4 rounded-xl glass-panel-subtle border border-white/5 animate-pulse space-y-3">
                      <div className="h-4 w-20 bg-white/10 rounded" />
                      <div className="h-5 w-3/4 bg-white/10 rounded" />
                      <div className="h-12 w-full bg-white/5 rounded" />
                    </div>
                  ))}
                </div>
              ) : sections.length === 0 ? (
                <div className="h-64 flex flex-col items-center justify-center text-center p-6 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-legal-ivory/40">
                    <Search className="w-6 h-6" />
                  </div>
                  <p className="text-sm text-legal-ivory font-medium">No BSA sections found</p>
                  <p className="text-xs text-legal-ivory/50 max-w-sm">
                    No results matched &ldquo;{searchQuery}&rdquo;. Try searching for section numbers (e.g. 23, 26, 63, 104) or evidence topics like admissibility, confession, expert, electronic.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {sections.map((sec) => (
                    <div
                      key={sec.section_number}
                      onClick={() => handleOpenSection(sec.section_number)}
                      className="group p-4 rounded-xl glass-panel-subtle border border-white/10 hover:border-amber-400/40 hover:bg-white/[0.04] transition-all cursor-pointer flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 group-hover:border-amber-400/40 transition-colors">
                            Sec {sec.section_number}
                          </span>
                          {sec.source_pages && sec.source_pages.length > 0 && (
                            <span className="text-[10px] font-mono text-legal-ivory/40">
                              p. {sec.source_pages.join(', ')}
                            </span>
                          )}
                        </div>

                        <h3 className="text-sm font-semibold text-legal-ivory group-hover:text-amber-200 transition-colors line-clamp-2 leading-snug">
                          {sec.section_title}
                        </h3>

                        {sec.chapter_title && (
                          <p className="text-[10px] font-mono uppercase tracking-wider text-legal-gold/70 line-clamp-1">
                            {sec.chapter_number ? `${sec.chapter_number} · ` : ''}{sec.chapter_title}
                          </p>
                        )}
                      </div>

                      {sec.preview && (
                        <p className="text-xs text-legal-ivory/60 line-clamp-3 leading-relaxed font-sans">
                          {sec.preview}
                        </p>
                      )}

                      <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-amber-400/70 group-hover:text-amber-300 font-medium">
                        <span>Read Statutory Provision</span>
                        <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ================================================================ */
          /* VIEW 2: FULL SECTION STATUTORY DETAIL VIEW */
          /* ================================================================ */
          <div className="flex-1 flex flex-col overflow-hidden bg-[#231F1A]">
            
            {/* Action Bar */}
            <div className="px-5 sm:px-6 py-3 border-b border-white/10 bg-[#211C18] flex items-center justify-between gap-3 shrink-0">
              <button
                onClick={handleBackToList}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-panel hover:bg-white/10 text-xs font-medium text-legal-ivory hover:text-white border border-white/10 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Section Directory</span>
              </button>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 border border-white/10 rounded-lg p-0.5 bg-black/40">
                  <button
                    onClick={handlePrevSection}
                    disabled={!hasPrev || isDetailLoading}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg glass-panel hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent text-xs font-medium text-legal-ivory/90 hover:text-white border border-white/10 transition-colors disabled:cursor-not-allowed"
                    title={hasPrev ? `Section ${currentNum - 1}` : 'First section'}
                    aria-label="Previous Section"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 text-amber-400" />
                    <span className="hidden sm:inline">Prev</span>
                  </button>
                  <button
                    onClick={handleNextSection}
                    disabled={!hasNext || isDetailLoading}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg glass-panel hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent text-xs font-medium text-legal-ivory/90 hover:text-white border border-white/10 transition-colors disabled:cursor-not-allowed"
                    title={hasNext ? `Section ${currentNum + 1}` : 'Last section'}
                    aria-label="Next Section"
                  >
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight className="w-3.5 h-3.5 text-amber-400" />
                  </button>
                </div>

                <button
                  onClick={handleCopyText}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-panel hover:bg-white/10 text-xs text-legal-ivory/90 hover:text-white border border-white/10 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-300">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-legal-gold" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Section Full Text Content Area */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6">
              {isDetailLoading ? (
                <div className="flex items-center justify-center h-48">
                  <RefreshCw className="w-6 h-6 text-legal-gold animate-spin" />
                </div>
              ) : (
                <div className="max-w-3xl mx-auto space-y-6">
                  
                  {/* Statute Context Banner */}
                  <div className="p-5 sm:p-6 rounded-2xl glass-panel-subtle border border-amber-500/30 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          BSA Section {selectedSection.section_number}
                        </span>
                        <span className="text-xs text-legal-ivory/60">
                          {selectedSection.act_name || 'Bharatiya Sakshya Adhiniyam, 2023'}
                        </span>
                      </div>

                      {selectedSection.source_pages && selectedSection.source_pages.length > 0 && (
                        <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-white/5 text-legal-ivory/70 border border-white/10">
                          Gazette Page {selectedSection.source_pages.join(', ')}
                        </span>
                      )}
                    </div>

                    {selectedSection.chapter_number && (
                      <div className="text-xs font-mono text-legal-gold/90">
                        {selectedSection.chapter_number}
                        {selectedSection.chapter_title ? ` · ${selectedSection.chapter_title}` : ''}
                      </div>
                    )}

                    <h1 className="text-xl sm:text-2xl font-serif font-bold text-legal-ivory leading-snug">
                      {selectedSection.section_title}
                    </h1>
                  </div>

                  {/* Official Legal Text Box */}
                  <div className="p-6 sm:p-8 rounded-2xl bg-black/40 border border-white/10 space-y-4 shadow-xl">
                    <div className="flex items-center justify-between border-b border-white/5 pb-3">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-legal-ivory/50 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-legal-gold" />
                        Complete Statutory Text
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" />
                        Verified Source
                      </span>
                    </div>

                    <div className="text-sm sm:text-base text-legal-ivory/90 font-sans leading-relaxed whitespace-pre-wrap font-normal selection:bg-amber-900/40">
                      {selectedSection.text}
                    </div>
                  </div>

                  {/* Metadata & Source Note */}
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 text-xs text-legal-ivory/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div>
                      <span>Source: Official Gazette of India (Bharatiya Sakshya Adhiniyam, 2023)</span>
                    </div>
                    <button
                      onClick={handleBackToList}
                      className="text-amber-400 hover:underline flex items-center gap-1 text-[11px]"
                    >
                      <ArrowLeft className="w-3 h-3" />
                      <span>Return to Directory</span>
                    </button>
                  </div>

                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
