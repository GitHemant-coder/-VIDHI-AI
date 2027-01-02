import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  X, 
  Search, 
  BookOpen, 
  ArrowLeft, 
  Copy, 
  Check, 
  FileText, 
  ShieldCheck, 
  ExternalLink,
  Scale,
  Calendar,
  Tag,
  Filter,
  Bookmark
} from 'lucide-react';
import { caseLibraryService } from '../services/caseLibrary';

export const CaseLibraryModal = ({ 
  isOpen, 
  onClose, 
  initialCaseId = null,
  onOpenBnsSection = null,
  onOpenBnssSection = null
}) => {
  const { t } = useTranslation();
  const [cases, setCases] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCase, setSelectedCase] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [copied, setCopied] = useState(false);

  const searchInputRef = useRef(null);

  // Fetch categories on mount
  useEffect(() => {
    if (!isOpen) return;
    caseLibraryService.getCategories()
      .then(cats => setCategories(['All', ...cats]))
      .catch(() => setCategories(['All']));
  }, [isOpen]);

  // Load cases list on open, search query change, or category filter change
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    const fetchCases = async () => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const data = await caseLibraryService.getCases({
          query: searchQuery,
          category: selectedCategory === 'All' ? null : selectedCategory
        });
        if (isMounted) {
          setCases(data);
        }
      } catch (err) {
        if (isMounted) {
          setErrorMessage(err.message || 'Failed to load Criminal Case Library');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    const timer = setTimeout(fetchCases, 200);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [isOpen, searchQuery, selectedCategory]);

  // Handle initialCaseId if modal opened with specific case
  useEffect(() => {
    if (isOpen && initialCaseId) {
      handleOpenCase(initialCaseId);
    } else if (isOpen && !initialCaseId) {
      setSelectedCase(null);
    }
  }, [isOpen, initialCaseId]);

  // Focus search input on open
  useEffect(() => {
    if (isOpen && !selectedCase && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 150);
    }
  }, [isOpen, selectedCase]);

  const handleOpenCase = async (caseId) => {
    setIsDetailLoading(true);
    setErrorMessage(null);
    try {
      const detail = await caseLibraryService.getCaseDetail(caseId);
      setSelectedCase(detail);
    } catch (err) {
      setErrorMessage(err.message || `Unable to load case details`);
    } finally {
      setIsDetailLoading(false);
    }
  };

  const handleBackToList = () => {
    setSelectedCase(null);
    setCopied(false);
  };

  const handleCopySummary = () => {
    if (!selectedCase) return;
    const textToCopy = `${selectedCase.case_name} (${selectedCase.year})\nCitation: ${selectedCase.citation || 'N/A'}\nCourt: ${selectedCase.court}\nCategory: ${selectedCase.category}\n\nLEGAL ISSUE:\n${selectedCase.legal_issue}\n\nHOLDING / DECISION:\n${selectedCase.decision_summary}\n\nWHY IT MATTERS:\n${selectedCase.significance}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="relative w-full vidhi-modal-shell frosted-panel h-[90vh] border border-purple-500/30 rounded-2xl shadow-2xl flex flex-col overflow-hidden min-w-0">
        
        {/* Header */}
        <div className="px-6 py-4 bg-stone-950/80 border-b border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {selectedCase ? (
              <button
                onClick={handleBackToList}
                className="p-2 text-stone-400 hover:text-white hover:bg-stone-800 rounded-lg transition-colors flex items-center gap-1.5 text-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                {t('caselib.backToCases')}
              </button>
            ) : (
              <div className="p-2.5 bg-gradient-to-br from-purple-600/30 to-amber-600/30 border border-purple-500/30 rounded-xl">
                <Scale className="w-6 h-6 text-purple-400" />
              </div>
            )}
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                {t('caselib.title')}
                <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 font-medium">
                  {t('caselib.badge')}
                </span>
              </h2>
              <p className="text-xs text-stone-400">
                {t('caselib.subtitle')}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-2 text-stone-400 hover:text-white hover:bg-stone-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        {selectedCase ? (
          /* ============================================================== */
          /* CASE DETAIL VIEW                                               */
          /* ============================================================== */
          <div className="flex-1 overflow-y-auto p-6 space-y-6 text-stone-200">
            {isDetailLoading ? (
              <div className="flex flex-col items-center justify-center h-64 text-stone-400">
                <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                <p className="text-sm">Loading Case Details...</p>
              </div>
            ) : (
              <>
                {/* Case Title Card */}
                <div className="p-6 bg-gradient-to-r from-stone-800/80 to-purple-950/40 border border-purple-500/20 rounded-2xl">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-md bg-purple-500/20 text-purple-300 text-xs font-medium border border-purple-500/30 flex items-center gap-1">
                        <Tag className="w-3.5 h-3.5" />
                        {selectedCase.category}
                      </span>
                      {selectedCase.subcategory && (
                        <span className="px-2.5 py-0.5 rounded-md bg-stone-800 text-stone-300 text-xs border border-stone-700">
                          {selectedCase.subcategory}
                        </span>
                      )}
                      {selectedCase.verified === 1 && (
                        <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 text-xs border border-emerald-500/20 flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                          {t('caselib.officialVerified')}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={handleCopySummary}
                      className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-lg text-xs flex items-center gap-1.5 border border-stone-700 transition-colors"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? t('caselib.copiedBrief') : t('caselib.copyBrief')}
                    </button>
                  </div>

                  <h1 className="text-2xl font-extrabold text-white mt-1 mb-2 leading-tight">
                    {selectedCase.case_name}
                  </h1>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-stone-400 mt-3 pt-3 border-t border-stone-700/50">
                    <div className="flex items-center gap-1.5">
                      <Scale className="w-4 h-4 text-purple-400" />
                      <span className="text-stone-300 font-medium">{selectedCase.court}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-purple-400" />
                      <span className="text-stone-300 font-medium">{t('caselib.year')}: {selectedCase.year}</span>
                    </div>
                    {selectedCase.citation && (
                      <div className="flex items-center gap-1.5 bg-stone-900/60 px-2.5 py-1 rounded-md border border-stone-700">
                        <FileText className="w-3.5 h-3.5 text-amber-400" />
                        <span className="text-amber-300 font-mono">{selectedCase.citation}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Grid for Background & Legal Issue */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Facts Summary */}
                  <div className="p-5 bg-stone-800/40 border border-stone-700/60 rounded-xl space-y-2">
                    <h3 className="text-sm font-semibold text-stone-300 uppercase tracking-wider flex items-center gap-2">
                      <FileText className="w-4 h-4 text-purple-400" />
                      {t('caselib.factualBackground')}
                    </h3>
                    <p className="text-sm text-stone-300 leading-relaxed">
                      {selectedCase.facts_summary}
                    </p>
                  </div>

                  {/* Legal Issue */}
                  <div className="p-5 bg-stone-800/40 border border-stone-700/60 rounded-xl space-y-2">
                    <h3 className="text-sm font-semibold text-stone-300 uppercase tracking-wider flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-amber-400" />
                      {t('caselib.legalQuestion')}
                    </h3>
                    <p className="text-sm text-stone-300 leading-relaxed italic">
                      "{selectedCase.legal_issue}"
                    </p>
                  </div>
                </div>

                {/* Court Decision / Holding */}
                <div className="p-5 bg-purple-950/20 border border-purple-500/30 rounded-xl space-y-2">
                  <h3 className="text-sm font-semibold text-purple-300 uppercase tracking-wider flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-purple-400" />
                    {t('caselib.holding')}
                  </h3>
                  <p className="text-sm text-stone-200 leading-relaxed font-normal">
                    {selectedCase.decision_summary}
                  </p>
                </div>

                {/* Significance / Why it matters */}
                <div className="p-5 bg-amber-950/20 border border-amber-500/30 rounded-xl space-y-2">
                  <h3 className="text-sm font-semibold text-amber-300 uppercase tracking-wider flex items-center gap-2">
                    <Bookmark className="w-4 h-4 text-amber-400" />
                    {t('caselib.significance')}
                  </h3>
                  <p className="text-sm text-stone-300 leading-relaxed">
                    {selectedCase.significance}
                  </p>
                </div>

                {/* Related Legal Provisions & Explorers Link */}
                <div className="p-5 bg-stone-800/60 border border-stone-700/80 rounded-xl space-y-4">
                  <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center gap-2">
                    <Scale className="w-4 h-4 text-emerald-400" />
                    {t('caselib.relatedProvisions')}
                  </h3>

                  {/* BNS Provisions */}
                  {selectedCase.relevant_bns_sections && selectedCase.relevant_bns_sections.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-purple-400 uppercase tracking-wide">
                        {t('caselib.relatedBns')}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {selectedCase.relevant_bns_sections.map(secNum => (
                          <div key={secNum} className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-500/10 border border-purple-500/30 rounded-lg text-xs text-purple-200">
                            <span>Section {secNum}</span>
                            {onOpenBnsSection && (
                              <button
                                onClick={() => {
                                  onClose();
                                  onOpenBnsSection(secNum);
                                }}
                                className="px-1.5 py-0.5 bg-purple-600/40 hover:bg-purple-600 text-white rounded text-[10px] font-semibold transition-colors flex items-center gap-0.5"
                              >
                                Explore
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* BNSS Provisions */}
                  {selectedCase.relevant_bnss_sections && selectedCase.relevant_bnss_sections.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-amber-400 uppercase tracking-wide">
                        Related BNSS Provisions
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {selectedCase.relevant_bnss_sections.map(secNum => (
                          <div key={secNum} className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-lg text-xs text-amber-200">
                            <span>Section {secNum}</span>
                            {onOpenBnssSection && (
                              <button
                                onClick={() => {
                                  onClose();
                                  onOpenBnssSection(secNum);
                                }}
                                className="px-1.5 py-0.5 bg-amber-600/40 hover:bg-amber-600 text-white rounded text-[10px] font-semibold transition-colors flex items-center gap-0.5"
                              >
                                Explore
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Constitution Articles */}
                  {selectedCase.relevant_constitution_articles && selectedCase.relevant_constitution_articles.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">
                        Related Constitution Articles
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {selectedCase.relevant_constitution_articles.map(artNum => (
                          <span key={artNum} className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-xs text-emerald-300 font-mono">
                            Article {artNum}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Source Verification & Official Judgment Actions */}
                <div className="p-4 bg-stone-950/60 border border-stone-800 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-stone-400">
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Source: <strong className="text-stone-200">{selectedCase.source_name || 'Indian Kanoon / Supreme Court of India'}</strong></span>
                    </div>
                    {selectedCase.judgment_date && (
                      <span className="text-stone-400 font-mono text-[11px]">
                        · Decided: {selectedCase.judgment_date}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    {/* Action 1: Read Judgment Online on Indian Kanoon */}
                    {selectedCase.judgment_url && selectedCase.judgment_url.startsWith('http') ? (
                      <a
                        href={selectedCase.judgment_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 sm:flex-initial px-3.5 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-white border border-stone-700 rounded-lg font-medium transition-colors flex items-center justify-center gap-1.5"
                        title="Open verified judgment online in a new tab"
                      >
                        <span>Read Judgment Online</span>
                        <ExternalLink className="w-3.5 h-3.5 text-purple-400" />
                      </a>
                    ) : (
                      <div 
                        className="flex-1 sm:flex-initial px-3 py-1.5 bg-stone-900/80 text-stone-400 border border-stone-800 rounded-lg text-xs font-normal flex items-center justify-center gap-1.5"
                        title="Online judgment link is not currently available for this record"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-stone-500" />
                        <span>Online Link Unavailable</span>
                      </div>
                    )}

                    {/* Action 2: View / Download Judgment PDF (Only when PDF is available) */}
                    {selectedCase.has_pdf && (
                      <a
                        href={caseLibraryService.getCasePdfUrl(selectedCase.id)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 sm:flex-initial px-3.5 py-1.5 bg-gradient-to-r from-purple-600 to-amber-600 hover:from-purple-500 hover:to-amber-500 text-white rounded-lg font-medium transition-all shadow-md flex items-center justify-center gap-1.5"
                        title="View or download verified local judgment PDF"
                      >
                        <FileText className="w-3.5 h-3.5 text-white" />
                        <span>View / Download Judgment PDF</span>
                      </a>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          /* ============================================================== */
          /* CASE LIST / SEARCH GRID VIEW                                   */
          /* ============================================================== */
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Search & Category Filter Header */}
            <div className="p-4 bg-stone-900/90 border-b border-stone-800 space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Search Bar */}
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search criminal cases by title, court, issue, section (e.g. D.K. Basu, bail, 103)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-stone-800/80 border border-stone-700 rounded-xl text-white placeholder-stone-400 text-sm focus:outline-none focus:border-purple-500 transition-colors"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Category Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
                <span className="text-stone-400 flex items-center gap-1 font-medium mr-1">
                  <Filter className="w-3.5 h-3.5 text-purple-400" />
                  Category:
                </span>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all font-medium ${
                      selectedCategory === cat
                        ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20'
                        : 'bg-stone-800 text-stone-400 hover:bg-stone-700 hover:text-stone-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Error Message Alert */}
            {errorMessage && (
              <div className="mx-4 mt-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs">
                {errorMessage}
              </div>
            )}

            {/* Cases Cards Grid */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center h-64 text-stone-400">
                  <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                  <p className="text-sm">Retrieving Criminal Cases from Local Database...</p>
                </div>
              ) : cases.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {cases.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => handleOpenCase(c.id)}
                      className="group relative p-5 bg-stone-800/50 hover:bg-stone-800/90 border border-stone-700/80 hover:border-purple-500/50 rounded-2xl transition-all duration-200 cursor-pointer flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2.5 py-0.5 rounded bg-purple-500/10 text-purple-300 text-[11px] font-medium border border-purple-500/20">
                              {c.category}
                            </span>
                            {c.has_pdf && (
                              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-mono border border-amber-500/30 flex items-center gap-1">
                                <FileText className="w-3 h-3 text-amber-400" />
                                PDF
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-medium text-stone-400 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-stone-500" />
                            {c.year}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-base font-bold text-white group-hover:text-purple-300 transition-colors leading-snug">
                            {c.case_name}
                          </h3>
                          <p className="text-xs text-stone-400 mt-1 font-mono">
                            {c.court} {c.citation ? `• ${c.citation}` : ''}
                          </p>
                        </div>

                        <p className="text-xs text-stone-300 line-clamp-3 leading-relaxed">
                          {c.legal_issue || c.facts_summary}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-stone-700/50 flex items-center justify-between">
                        <div className="flex items-center gap-1 text-[11px] text-stone-400">
                          {c.relevant_bnss_sections && c.relevant_bnss_sections.length > 0 && (
                            <span className="bg-amber-950/60 text-amber-300 px-2 py-0.5 rounded border border-amber-800/40">
                              BNSS {c.relevant_bnss_sections.join(', ')}
                            </span>
                          )}
                          {c.relevant_bns_sections && c.relevant_bns_sections.length > 0 && (
                            <span className="bg-purple-950/60 text-purple-300 px-2 py-0.5 rounded border border-purple-800/40">
                              BNS {c.relevant_bns_sections.join(', ')}
                            </span>
                          )}
                        </div>
                        
                        <span className="text-xs font-semibold text-purple-400 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                          Explore Case &rarr;
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : !errorMessage ? (
                <div className="flex flex-col items-center justify-center h-64 text-stone-400">
                  <Scale className="w-12 h-12 text-stone-600 mb-2" />
                  <p className="text-base font-semibold text-stone-300">No matching cases found</p>
                  <p className="text-xs text-stone-500">Try adjusting your search query or category filter.</p>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
