import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  X, 
  Scale, 
  ShieldAlert, 
  FileText, 
  Search, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  Sparkles,
  BookOpen,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { analyzeCriminalCase } from '../services/criminalCaseAnalyzer';

export function CriminalCaseAnalyzerModal({ isOpen, onClose }) {
  const { t, i18n } = useTranslation();
  const [scenario, setScenario] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [activeLawTab, setActiveLawTab] = useState('bns'); // 'bns' | 'bnss' | 'bsa'
  const [expandedSections, setExpandedSections] = useState({});

  if (!isOpen) return null;

  const handleAnalyze = async () => {
    if (!scenario.trim() || scenario.trim().length < 5) {
      setError('Please provide a descriptive incident scenario (at least 5 characters).');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await analyzeCriminalCase(scenario.trim(), i18n.language || 'en');
      setResult(data);
      setActiveLawTab('bns');
    } catch (err) {
      setError(err.message || 'Failed to analyze case scenario.');
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (id) => {
    setExpandedSections((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const currentLaw = result
    ? activeLawTab === 'bns'
      ? result.bns_analysis
      : activeLawTab === 'bnss'
      ? result.bnss_analysis
      : result.bsa_analysis
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full vidhi-modal-shell frosted-panel my-8 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-slate-100 min-w-0">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-amber-500/20 to-indigo-500/20 border border-amber-500/30 text-amber-400">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                CRIMINAL CASE ANALYZER
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-medium">
                  3-Law Synthesis (BNS • BNSS • BSA)
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Analyze a criminal scenario across substantive offences, procedure, and evidence law.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 custom-scrollbar">
          
          {/* Disclaimer Banner */}
          <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/30 flex items-start gap-3 text-amber-200/90 text-xs">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p>
              <strong>Disclaimer:</strong> VIDHI provides informational legal analysis based strictly on the facts provided. It does not determine guilt, replace a lawyer, or guarantee that a particular legal provision applies.
            </p>
          </div>

          {/* Scenario Input Section */}
          <div className="space-y-3 bg-slate-800/40 p-5 rounded-xl border border-slate-700/50">
            <label className="block text-sm font-semibold text-slate-200">
              Describe what happened:
            </label>
            <textarea
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              placeholder="Describe the incident in your own words (e.g., actions, injuries, stolen property, witnesses, CCTV footage, or arrest)..."
              rows={4}
              className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 text-sm transition-all resize-y"
            />
            
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-xs text-slate-400">
                {scenario.length} characters
              </span>
              
              <div className="flex items-center gap-2">
                {scenario && (
                  <button
                    type="button"
                    onClick={() => { setScenario(''); setResult(null); setError(null); }}
                    className="px-3 py-2 text-xs text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={loading || !scenario.trim()}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-semibold text-sm shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Analyzing Case Across 3 Laws...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Analyze Case
                    </>
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-950/40 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Analysis Results View */}
          {result && (
            <div className="space-y-6">
              
              {/* Fact Breakdown Section */}
              <div className="bg-slate-800/60 rounded-xl border border-slate-700/60 p-5 space-y-4">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-400" />
                  Fact Extraction & Categorization
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {/* User Provided Facts */}
                  <div className="p-3.5 rounded-lg bg-slate-900/60 border border-emerald-500/20 space-y-2">
                    <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      User-Provided Facts
                    </span>
                    <ul className="space-y-1 text-slate-300 list-disc list-inside">
                      {result.fact_breakdown.user_provided_facts.map((f, i) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Alleged Facts */}
                  <div className="p-3.5 rounded-lg bg-slate-900/60 border border-amber-500/20 space-y-2">
                    <span className="font-semibold text-amber-400 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Alleged / Reported
                    </span>
                    {result.fact_breakdown.alleged_facts.length > 0 ? (
                      <ul className="space-y-1 text-slate-300 list-disc list-inside">
                        {result.fact_breakdown.alleged_facts.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-slate-500 italic">None explicitly separated as reported allegation.</p>
                    )}
                  </div>

                  {/* Unknown / Missing Dimensions */}
                  <div className="p-3.5 rounded-lg bg-slate-900/60 border border-indigo-500/20 space-y-2">
                    <span className="font-semibold text-indigo-400 flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5" />
                      Unknown / Unmentioned
                    </span>
                    <ul className="space-y-1 text-slate-400 list-disc list-inside">
                      {result.fact_breakdown.unknown_or_missing_facts.map((f, i) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Three Law Analysis Navigation Tabs */}
              <div className="space-y-4">
                <div className="flex border-b border-slate-800 gap-2">
                  <button
                    onClick={() => setActiveLawTab('bns')}
                    className={`flex items-center gap-2 px-5 py-3 font-semibold text-sm border-b-2 transition-all cursor-pointer ${
                      activeLawTab === 'bns'
                        ? 'border-amber-400 text-amber-400 bg-amber-500/10 rounded-t-lg'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Scale className="w-4 h-4" />
                    <span>⚖️ BNS 2023</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                      Offence & Punishment
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveLawTab('bnss')}
                    className={`flex items-center gap-2 px-5 py-3 font-semibold text-sm border-b-2 transition-all cursor-pointer ${
                      activeLawTab === 'bnss'
                        ? 'border-indigo-400 text-indigo-400 bg-indigo-500/10 rounded-t-lg'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>🏛️ BNSS 2023</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                      Criminal Procedure
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveLawTab('bsa')}
                    className={`flex items-center gap-2 px-5 py-3 font-semibold text-sm border-b-2 transition-all cursor-pointer ${
                      activeLawTab === 'bsa'
                        ? 'border-emerald-400 text-emerald-400 bg-emerald-500/10 rounded-t-lg'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Search className="w-4 h-4" />
                    <span>🔎 BSA 2023</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                      Evidence & Admissibility
                    </span>
                  </button>
                </div>

                {/* Tab Content Display */}
                {currentLaw && (
                  <div className="space-y-4 bg-slate-800/40 p-5 rounded-xl border border-slate-700/60">
                    
                    {/* Law Header & Summary */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="text-base font-bold text-white flex items-center gap-2">
                          {currentLaw.act}: {currentLaw.act_name}
                        </h4>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          currentLaw.has_relevant_provisions
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-slate-700 text-slate-400'
                        }`}>
                          {currentLaw.status_message}
                        </span>
                      </div>

                      {/* Explanation Section */}
                      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-700/70 text-sm text-slate-200 whitespace-pre-line leading-relaxed">
                        {currentLaw.summary_explanation}
                      </div>
                    </div>

                    {/* Retrieved Provisions Cards */}
                    {currentLaw.retrieved_provisions.length > 0 && (
                      <div className="space-y-3 pt-2">
                        <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          Retrieved Statutory Provisions ({currentLaw.retrieved_provisions.length})
                        </h5>

                        <div className="space-y-3">
                          {currentLaw.retrieved_provisions.map((prov) => {
                            const isExpanded = !!expandedSections[prov.section_number];
                            return (
                              <div
                                key={prov.section_number}
                                className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:border-slate-600 transition-all space-y-3"
                              >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="px-2.5 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/30 text-amber-300 font-bold text-xs">
                                        {prov.act} Sec {prov.section_number}
                                      </span>
                                      <h6 className="font-semibold text-white text-sm">
                                        {prov.section_title}
                                      </h6>
                                    </div>
                                    <p className="text-xs text-slate-400 mt-1">
                                      {prov.chapter_number ? `${prov.chapter_number} • ` : ''}{prov.chapter_title}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                                      {prov.source_badge}
                                    </span>
                                    {prov.source_pages && prov.source_pages.length > 0 && (
                                      <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                                        Page {prov.source_pages.join(', ')}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* Statutory Text Excerpt */}
                                <div className="text-xs text-slate-300 bg-slate-950/60 p-3 rounded-lg border border-slate-800/80 font-mono whitespace-pre-wrap leading-relaxed">
                                  {isExpanded ? prov.text : `${prov.text.slice(0, 280)}...`}
                                </div>

                                {prov.text.length > 280 && (
                                  <button
                                    onClick={() => toggleSection(prov.section_number)}
                                    className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 font-medium transition-colors cursor-pointer"
                                  >
                                    {isExpanded ? (
                                      <>Show less <ChevronUp className="w-3.5 h-3.5" /></>
                                    ) : (
                                      <>Read full provision <ChevronDown className="w-3.5 h-3.5" /></>
                                    )}
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Timing Metadata Footer */}
              <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 p-3 rounded-lg bg-slate-950/40 border border-slate-800/60">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  Total Pipeline: <strong>{result.timing.total_time_ms} ms</strong>
                </span>
                <div className="flex items-center gap-3">
                  <span>Fact Extraction: {result.timing.fact_extraction_time_ms}ms</span>
                  <span>BNS: {result.timing.bns_retrieval_time_ms}ms</span>
                  <span>BNSS: {result.timing.bnss_retrieval_time_ms}ms</span>
                  <span>BSA: {result.timing.bsa_retrieval_time_ms}ms</span>
                  <span>Gemini: {result.timing.gemini_explanation_time_ms}ms</span>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
