import React, { useState, useRef } from 'react';
import { 
  X, 
  Calendar, 
  Clock, 
  FileText, 
  UploadCloud, 
  Trash2, 
  Plus, 
  Edit3, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  Scale, 
  Sparkles, 
  Printer, 
  RotateCcw, 
  ChevronDown, 
  ChevronUp, 
  ShieldAlert, 
  ShieldCheck, 
  ArrowRight,
  Info,
  BookOpen,
  Search,
  ExternalLink
} from 'lucide-react';
import { generateTimeline, findRelevantProvisions } from '../services/timeline';

const MANDATORY_DISCLAIMER =
  'This timeline organizes information supplied by the user or extracted from uploaded documents. ' +
  'The events and statements have not been independently verified. Potential inconsistencies are prompts ' +
  'for review, not proof of wrongdoing. This tool does not determine guilt, establish document authenticity ' +
  'or replace qualified legal advice.';

const SAMPLE_INCIDENTS = [
  {
    title: 'Warehouse Theft & CCTV Record',
    description: 
      'On 14 August 2024 around 09:30 PM, the security guard observed two unidentified individuals loitering near warehouse gate 4. ' +
      'At 10:15 PM, the perimeter motion sensor was triggered. Sometime around midnight, the suspects broke the padlock and removed 15 electronic server units. ' +
      'The following morning on 15 August 2024 at 07:00 AM, the morning shift supervisor arrived, discovered the broken lock, and informed the local police station.',
    notes: 'Warehouse CCTV cameras recorded entry from gate 4. The video file was copied to a pen drive for evidence.'
  },
  {
    title: 'Road Dispute & Altercation',
    description: 
      'On 20 September 2024 at approximately 06:45 PM, a vehicular collision occurred at MG Road signal involving a white sedan and a commercial delivery scooter. ' +
      'Following the impact, an argument ensued between the sedan driver and the scooter rider. Around 07:05 PM, bystander witnesses intervened to de-escalate the dispute. ' +
      'At 07:40 PM, the injured scooter rider was escorted to City Care Hospital for medical examination.',
    notes: 'Medical treatment slip and hospital casualty entry logged at 07:55 PM.'
  }
];

export function EvidenceTimelineModal({ isOpen, onClose, currentLang = 'en' }) {
  // Input states
  const [incidentDescription, setIncidentDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  
  // Loading & error states
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  const [errorMessage, setErrorMessage] = useState(null);

  // Results state
  const [timelineData, setTimelineData] = useState(null);
  
  // Interactive UI states
  const [activeTab, setActiveTab] = useState('timeline'); // 'timeline' | 'discrepancies' | 'questions' | 'provisions'
  const [isEditingEvent, setIsEditingEvent] = useState(null); // Event being edited
  const [isAddingEvent, setIsAddingEvent] = useState(false); // New event modal/form
  const [newEventData, setNewEventData] = useState({
    date: '',
    time: '',
    raw_date_expression: '',
    is_date_unclear: false,
    description: '',
    notes: ''
  });

  // Provisions state
  const [provisionsLoading, setProvisionsLoading] = useState(false);
  const [provisionsData, setProvisionsData] = useState(null);
  const [provisionsError, setProvisionsError] = useState(null);
  const [activeLawTab, setActiveLawTab] = useState('bns'); // 'bns' | 'bnss' | 'bsa'

  // Confirmation modal for reset
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  // ---------------------------------------------------------------------------
  // File Handling
  // ---------------------------------------------------------------------------
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const validFiles = [];
    let err = null;

    for (const f of files) {
      const ext = f.name.substring(f.name.lastIndexOf('.')).toLowerCase();
      if (!['.pdf', '.txt'].includes(ext)) {
        err = `File "${f.name}" has an unsupported format. Only text-based .pdf and .txt files are accepted.`;
        continue;
      }
      if (f.size > 5 * 1024 * 1024) {
        err = `File "${f.name}" exceeds the 5MB size limit.`;
        continue;
      }
      validFiles.push(f);
    }

    if (err) setErrorMessage(err);
    if (validFiles.length) {
      setSelectedFiles((prev) => [...prev, ...validFiles].slice(0, 5));
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  // ---------------------------------------------------------------------------
  // Generate Timeline Submission
  // ---------------------------------------------------------------------------
  const handleGenerateTimeline = async () => {
    if (!incidentDescription.trim() && selectedFiles.length === 0) {
      setErrorMessage('Please enter an incident description or upload at least one PDF/TXT document.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setProvisionsData(null);
    setLoadingStage('Validating input and reading documents...');

    try {
      await new Promise(r => setTimeout(r, 300));
      setLoadingStage('Extracting chronology and parsing explicit dates...');

      const result = await generateTimeline({
        incidentDescription: incidentDescription.trim(),
        notes: notes.trim(),
        language: currentLang,
        files: selectedFiles
      });

      setLoadingStage('Synthesizing timeline structure...');
      await new Promise(r => setTimeout(r, 200));

      setTimelineData(result);
      setActiveTab('timeline');
    } catch (err) {
      setErrorMessage(err.message || 'Failed to extract evidence timeline.');
    } finally {
      setIsLoading(false);
      setLoadingStage('');
    }
  };

  // ---------------------------------------------------------------------------
  // Legal Provisions Retrieval
  // ---------------------------------------------------------------------------
  const handleFetchProvisions = async () => {
    if (!timelineData) return;
    const allEvents = [
      ...timelineData.chronological_events,
      ...timelineData.unclear_date_events
    ];
    if (!allEvents.length) return;

    setProvisionsLoading(true);
    setProvisionsError(null);

    try {
      const data = await findRelevantProvisions({
        events: allEvents,
        context: `${incidentDescription} ${notes}`.trim(),
        language: currentLang
      });
      setProvisionsData(data);
      setActiveTab('provisions');
      setActiveLawTab('bns');
    } catch (err) {
      setProvisionsError(err.message || 'Failed to retrieve legal provisions.');
    } finally {
      setProvisionsLoading(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Event Editing & Manipulation
  // ---------------------------------------------------------------------------
  const handleToggleEventVerification = (eventId, isChronological) => {
    setTimelineData((prev) => {
      if (!prev) return prev;
      const updateList = (list) =>
        list.map((ev) => {
          if (ev.id === eventId) {
            const nextStatus = ev.verification_status === 'user_verified' ? 'unverified' : 'user_verified';
            return { ...ev, verification_status: nextStatus, is_user_edited: true };
          }
          return ev;
        });

      return {
        ...prev,
        chronological_events: updateList(prev.chronological_events),
        unclear_date_events: updateList(prev.unclear_date_events)
      };
    });
  };

  const handleDeleteEvent = (eventId) => {
    setTimelineData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        chronological_events: prev.chronological_events.filter(e => e.id !== eventId),
        unclear_date_events: prev.unclear_date_events.filter(e => e.id !== eventId)
      };
    });
  };

  const handleSaveEventEdit = () => {
    if (!isEditingEvent) return;

    setTimelineData((prev) => {
      if (!prev) return prev;
      let all = [
        ...prev.chronological_events,
        ...prev.unclear_date_events
      ].filter(e => e.id !== isEditingEvent.id);

      const updated = {
        ...isEditingEvent,
        is_user_edited: true,
        sort_key: isEditingEvent.date && !isEditingEvent.is_date_unclear
          ? `${isEditingEvent.date} ${isEditingEvent.time || '00:00'}`
          : null
      };

      all.push(updated);

      const chrono = all.filter(e => !e.is_date_unclear && e.sort_key);
      chrono.sort((a, b) => (a.sort_key || '').localeCompare(b.sort_key || ''));

      const unclear = all.filter(e => e.is_date_unclear || !e.sort_key);

      return {
        ...prev,
        chronological_events: chrono,
        unclear_date_events: unclear
      };
    });

    setIsEditingEvent(null);
  };

  const handleAddNewEvent = () => {
    if (!newEventData.description.trim()) return;

    const newId = `ev-user-${Date.now()}`;
    const sortKey = newEventData.date && !newEventData.is_date_unclear
      ? `${newEventData.date} ${newEventData.time || '00:00'}`
      : null;

    const newEv = {
      id: newId,
      date: newEventData.is_date_unclear ? null : (newEventData.date || null),
      time: newEventData.is_date_unclear ? null : (newEventData.time || null),
      raw_date_expression: newEventData.raw_date_expression || (newEventData.is_date_unclear ? 'Date Unspecified' : `${newEventData.date} ${newEventData.time}`),
      is_date_unclear: newEventData.is_date_unclear || !newEventData.date,
      description: newEventData.description.trim(),
      source_type: 'user_added',
      source_reference: 'User Added Manually',
      supporting_excerpt: null,
      verification_status: 'user_verified',
      notes: newEventData.notes.trim() || 'Manually added by user',
      is_user_edited: true,
      sort_key: sortKey
    };

    setTimelineData((prev) => {
      if (!prev) return prev;
      if (newEv.is_date_unclear || !newEv.sort_key) {
        return {
          ...prev,
          unclear_date_events: [...prev.unclear_date_events, newEv]
        };
      } else {
        const list = [...prev.chronological_events, newEv];
        list.sort((a, b) => (a.sort_key || '').localeCompare(b.sort_key || ''));
        return {
          ...prev,
          chronological_events: list
        };
      }
    });

    setNewEventData({
      date: '',
      time: '',
      raw_date_expression: '',
      is_date_unclear: false,
      description: '',
      notes: ''
    });
    setIsAddingEvent(false);
  };

  const handleResetTimeline = () => {
    setTimelineData(null);
    setProvisionsData(null);
    setIncidentDescription('');
    setNotes('');
    setSelectedFiles([]);
    setErrorMessage(null);
    setConfirmResetOpen(false);
  };

  const handlePrint = () => {
    window.print();
  };

  // Sample scenario loader
  const loadSample = (sample) => {
    setIncidentDescription(sample.description);
    setNotes(sample.notes);
    setErrorMessage(null);
  };

  const totalEventCount = timelineData 
    ? timelineData.chronological_events.length + timelineData.unclear_date_events.length 
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full vidhi-modal-shell frosted-panel my-6 border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-[#F7F4EB] min-w-0">
        
        {/* ═══════════════ MODAL HEADER ═══════════════ */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#070A0F]/90 sticky top-0 z-20">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 via-purple-900/10 to-transparent border border-indigo-500/30 flex items-center justify-center text-indigo-300 shadow-md">
              <Clock className="w-5 h-5 text-indigo-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif text-lg sm:text-xl font-bold tracking-wide text-legal-ivory">
                  EVIDENCE TIMELINE BUILDER
                </h2>
                <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 font-semibold">
                  Chronology &amp; Discrepancy Analysis
                </span>
              </div>
              <p className="text-xs text-legal-ivory/60 font-sans">
                Reconstruct chronological facts, trace document citations, and detect evidentiary inconsistencies.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {timelineData && (
              <button
                type="button"
                onClick={handlePrint}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-panel-subtle text-xs text-legal-ivory/80 hover:text-white border border-white/10 hover:border-white/20 transition-all"
                title="Print or export report"
              >
                <Printer className="w-3.5 h-3.5 text-legal-gold" />
                <span>Print Report</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-legal-ivory/60 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ═══════════════ MODAL BODY ═══════════════ */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-6 space-y-6 bg-gradient-to-b from-[#0B0F17] via-[#080C14] to-[#06090F]">

          {/* Privacy & Security Banner */}
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-black/40 border border-amber-500/20 text-xs text-legal-ivory/70">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-legal-gold">Privacy &amp; Fact Integrity: </span>
              Incident information and uploaded files are processed strictly in memory and not permanently stored. Uploaded documents are treated as untrusted data and evaluated exclusively as factual sources.
            </div>
          </div>

          {/* ══════════════════════════════════════════════════════════════ */}
          {/* STAGE 1: INPUT FORM (INCIDENT DESCRIPTION + UPLOADS)         */}
          {/* ══════════════════════════════════════════════════════════════ */}
          {!timelineData && (
            <div className="space-y-5 animate-fade-in">
              {/* Sample Scenarios Bar */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-legal-gold font-medium flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Load Sample Incident:
                </span>
                {SAMPLE_INCIDENTS.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => loadSample(sample)}
                    className="px-2.5 py-1 rounded-lg text-xs bg-white/5 hover:bg-amber-500/10 text-legal-ivory/80 hover:text-amber-200 border border-white/10 hover:border-amber-400/30 transition-all font-sans"
                  >
                    {sample.title}
                  </button>
                ))}
              </div>

              {/* Main Incident Textarea */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-legal-ivory uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-legal-gold" />
                    1. Incident Narrative / Statement
                  </label>
                  <span className="text-[11px] font-mono text-legal-ivory/40">
                    {incidentDescription.length} characters
                  </span>
                </div>
                <textarea
                  rows={6}
                  value={incidentDescription}
                  onChange={(e) => setIncidentDescription(e.target.value)}
                  placeholder="Describe the sequence of events as you recall them. Include any known dates, times, locations, witness actions, or police interactions (e.g. 'On 14 August 2024 at 9:30 PM, I noticed...')."
                  className="w-full p-4 rounded-xl glass-panel border border-white/10 focus:border-amber-400/50 bg-black/40 text-legal-ivory text-sm placeholder:text-legal-ivory/30 focus:outline-none transition-all resize-y"
                />
              </div>

              {/* Document Upload Area */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-legal-ivory uppercase tracking-wider flex items-center gap-1.5">
                  <UploadCloud className="w-3.5 h-3.5 text-indigo-400" />
                  2. Upload Supporting Legal Documents (Optional, Text-Based PDF or TXT)
                </label>
                
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-white/15 hover:border-indigo-400/40 rounded-xl p-6 text-center cursor-pointer bg-black/20 hover:bg-black/30 transition-all"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.txt"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <UploadCloud className="w-8 h-8 text-indigo-300/80 mx-auto mb-2" />
                  <p className="text-sm font-medium text-legal-ivory">
                    Click or drag &amp; drop PDF / TXT documents here
                  </p>
                  <p className="text-xs text-legal-ivory/40 mt-1">
                    FIR copies, police memos, complaint statements, or witness logs (Max 5MB each, up to 5 files).
                  </p>
                </div>

                {/* Selected Files List */}
                {selectedFiles.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {selectedFiles.map((f, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-950/30 border border-indigo-500/30 text-xs text-indigo-200"
                      >
                        <FileText className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span className="truncate max-w-[200px]">{f.name}</span>
                        <span className="text-[10px] font-mono text-legal-ivory/40">
                          {(f.size / 1024).toFixed(1)} KB
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFile(idx);
                          }}
                          className="text-indigo-300 hover:text-rose-400 transition-colors ml-1"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Optional Notes / Context */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-legal-ivory uppercase tracking-wider flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-legal-gold/70" />
                  3. Optional Context or Evidentiary Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. CCTV recordings exist; bystander recorded mobile video; complainant was travelling from Delhi"
                  className="w-full px-4 py-2.5 rounded-xl glass-panel border border-white/10 focus:border-amber-400/50 bg-black/40 text-legal-ivory text-sm placeholder:text-legal-ivory/30 focus:outline-none transition-all"
                />
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Submit CTA */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIncidentDescription('');
                    setNotes('');
                    setSelectedFiles([]);
                    setErrorMessage(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs text-legal-ivory/50 hover:text-legal-ivory transition-colors"
                >
                  Clear Form
                </button>

                <button
                  type="button"
                  disabled={isLoading || (!incidentDescription.trim() && selectedFiles.length === 0)}
                  onClick={handleGenerateTimeline}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-semibold text-sm shadow-lg shadow-amber-950/30 disabled:opacity-40 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                >
                  {isLoading ? (
                    <>
                      <RotateCcw className="w-4 h-4 animate-spin" />
                      <span>{loadingStage || 'Generating Timeline...'}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate Timeline</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════════ */}
          {/* STAGE 2: TIMELINE RESULTS & INTERACTIVE TABS                 */}
          {/* ══════════════════════════════════════════════════════════════ */}
          {timelineData && (
            <div className="space-y-6 animate-fade-in print-section">

              {/* Top Summary & Actions Toolbar */}
              <div className="p-4 rounded-2xl glass-panel border border-white/10 bg-black/40 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-serif text-base font-bold text-legal-ivory">
                      Extracted Chronology Overview
                    </span>
                    <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                      {totalEventCount} Total Events
                    </span>
                    <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      {timelineData.chronological_events.length} Dated
                    </span>
                    {timelineData.unclear_date_events.length > 0 && (
                      <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        {timelineData.unclear_date_events.length} Date Unclear
                      </span>
                    )}
                    {timelineData.discrepancies.length > 0 && (
                      <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
                        {timelineData.discrepancies.length} Discrepancies
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-legal-ivory/60 font-sans">
                    {timelineData.summary}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingEvent(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-medium transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Event</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmResetOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-rose-500/10 text-legal-ivory/70 hover:text-rose-300 border border-white/10 hover:border-rose-500/30 text-xs font-medium transition-all"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {/* Sub-Navigation Tabs */}
              <div className="flex items-center gap-2 border-b border-white/10 pb-2 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setActiveTab('timeline')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    activeTab === 'timeline'
                      ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                      : 'text-legal-ivory/70 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Chronology ({timelineData.chronological_events.length})</span>
                </button>

                {timelineData.unclear_date_events.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('unclear')}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      activeTab === 'unclear'
                        ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                        : 'text-legal-ivory/70 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5 text-amber-300" />
                    <span>Date Unclear ({timelineData.unclear_date_events.length})</span>
                  </button>
                )}

                {timelineData.discrepancies.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('discrepancies')}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      activeTab === 'discrepancies'
                        ? 'bg-rose-500/20 text-rose-200 border border-rose-500/40'
                        : 'text-legal-ivory/70 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                    <span>Inconsistencies ({timelineData.discrepancies.length})</span>
                  </button>
                )}

                {timelineData.clarification_questions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('questions')}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      activeTab === 'questions'
                        ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-500/40'
                        : 'text-legal-ivory/70 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-indigo-300" />
                    <span>Clarification Prompts ({timelineData.clarification_questions.length})</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (!provisionsData && !provisionsLoading) {
                      handleFetchProvisions();
                    } else {
                      setActiveTab('provisions');
                    }
                  }}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ml-auto ${
                    activeTab === 'provisions'
                      ? 'bg-gradient-to-r from-amber-500/20 to-indigo-500/20 text-legal-gold border border-amber-500/40'
                      : 'bg-white/5 hover:bg-white/10 text-legal-gold/90 border border-amber-500/20'
                  }`}
                >
                  <Scale className="w-3.5 h-3.5 text-legal-gold" />
                  <span>
                    {provisionsLoading ? 'Searching Provisions...' : 'Find Relevant Legal Provisions'}
                  </span>
                </button>
              </div>

              {/* ──────────────────────────────────────────────────────────── */}
              {/* TAB 1: CHRONOLOGICAL TIMELINE                                */}
              {/* ──────────────────────────────────────────────────────────── */}
              {activeTab === 'timeline' && (
                <div className="space-y-4">
                  {timelineData.chronological_events.length === 0 ? (
                    <div className="p-8 text-center glass-panel rounded-2xl border border-white/10 space-y-2">
                      <Clock className="w-8 h-8 text-amber-400/60 mx-auto" />
                      <p className="text-sm font-medium text-legal-ivory">
                        No chronologically fixed dates could be deterministically verified.
                      </p>
                      <p className="text-xs text-legal-ivory/50">
                        Check the "Date Unclear" tab to view events with relative or ambiguous timestamps.
                      </p>
                    </div>
                  ) : (
                    <div className="relative border-l-2 border-amber-500/30 ml-4 sm:ml-6 pl-6 sm:pl-8 space-y-6">
                      {timelineData.chronological_events.map((event, index) => (
                        <div key={event.id || index} className="relative group">
                          {/* Timeline node */}
                          <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-4 h-4 rounded-full bg-[#080C14] border-2 border-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.5)] flex items-center justify-center">
                            <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                          </div>

                          {/* Event Card */}
                          <div className="p-4 sm:p-5 rounded-2xl glass-panel border border-white/10 hover:border-amber-400/30 transition-all bg-black/40 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              {/* Date and Time badge */}
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-amber-500/20 text-amber-200 border border-amber-500/30 flex items-center gap-1.5">
                                  <Calendar className="w-3.5 h-3.5 text-legal-gold" />
                                  {event.date}
                                  {event.time && ` · ${event.time}`}
                                </span>

                                {/* Source tag */}
                                <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                                  event.source_type === 'user_reported'
                                    ? 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                                    : event.source_type === 'user_added'
                                    ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                                    : 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20'
                                }`}>
                                  {event.source_type === 'user_reported' ? 'User-reported' :
                                   event.source_type === 'user_added' ? 'User-added' :
                                   `Document: ${event.source_reference}`}
                                </span>

                                {event.is_user_edited && (
                                  <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30">
                                    Edited
                                  </span>
                                )}
                              </div>

                              {/* Card Actions */}
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleToggleEventVerification(event.id, true)}
                                  className={`text-xs px-2 py-1 rounded flex items-center gap-1 transition-all ${
                                    event.verification_status === 'user_verified'
                                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                      : 'text-legal-ivory/50 hover:text-legal-ivory hover:bg-white/5'
                                  }`}
                                  title="Mark as verified by user"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>{event.verification_status === 'user_verified' ? 'Verified' : 'Verify'}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setIsEditingEvent(event)}
                                  className="p-1.5 text-legal-ivory/50 hover:text-legal-gold rounded hover:bg-white/5 transition-colors"
                                  title="Edit Event"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDeleteEvent(event.id)}
                                  className="p-1.5 text-legal-ivory/50 hover:text-rose-400 rounded hover:bg-white/5 transition-colors"
                                  title="Delete Event"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Description */}
                            <p className="text-sm text-legal-ivory leading-relaxed font-sans">
                              {event.description}
                            </p>

                            {/* Supporting Excerpt */}
                            {event.supporting_excerpt && (
                              <div className="p-2.5 rounded-lg bg-black/50 border border-white/5 text-xs text-legal-ivory/70 italic font-serif flex items-start gap-2">
                                <span className="text-legal-gold font-bold">“</span>
                                <div className="space-y-1">
                                  <span>{event.supporting_excerpt}</span>
                                  <span className="block text-[10px] font-mono text-legal-ivory/40 not-italic">
                                    Source: {event.source_reference}
                                  </span>
                                </div>
                              </div>
                            )}

                            {/* Raw date expression & notes */}
                            {event.notes && (
                              <div className="text-[11px] text-legal-ivory/50 flex items-center gap-1.5 font-sans">
                                <Info className="w-3 h-3 text-legal-gold/60" />
                                <span>Note: {event.notes}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────── */}
              {/* TAB 2: EVENTS WITH DATE UNCLEAR                              */}
              {/* ──────────────────────────────────────────────────────────── */}
              {activeTab === 'unclear' && (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200 flex items-start gap-2.5">
                    <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">Vague or Relative Dates: </span>
                      These events were mentioned using relative terms like "later", "the next day", or "recently" without an explicit calendar anchor. You can assign an exact date to move them into the Chronological timeline.
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {timelineData.unclear_date_events.map((event, idx) => (
                      <div
                        key={event.id || idx}
                        className="p-4 rounded-xl glass-panel border border-amber-400/30 bg-black/40 space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
                            <Clock className="w-3 h-3" />
                            {event.raw_date_expression || 'Date Unclear'}
                          </span>
                          
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setIsEditingEvent(event)}
                              className="text-xs px-2 py-1 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-500/30 transition-all"
                            >
                              Assign Date
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteEvent(event.id)}
                              className="p-1 text-legal-ivory/50 hover:text-rose-400 rounded transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <p className="text-xs text-legal-ivory leading-relaxed font-sans">
                          {event.description}
                        </p>

                        <div className="text-[10px] font-mono text-legal-ivory/50">
                          Source: {event.source_reference} ({event.source_type})
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────── */}
              {/* TAB 3: POTENTIAL INCONSISTENCIES / DISCREPANCIES            */}
              {/* ──────────────────────────────────────────────────────────── */}
              {activeTab === 'discrepancies' && (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-xl bg-black/40 border border-rose-500/30 text-xs text-legal-ivory/70 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-rose-300">Notice on Discrepancies: </span>
                      Discrepancies highlight conflicting dates, times, or sequences between statements and documents. These are prompts for clarification and review, not evidence of wrongdoing or deception.
                    </div>
                  </div>

                  <div className="space-y-3">
                    {timelineData.discrepancies.map((disc, idx) => (
                      <div
                        key={disc.id || idx}
                        className="p-4 rounded-xl glass-panel border border-rose-500/30 bg-rose-950/10 space-y-2"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-rose-300">
                            {disc.title}
                          </span>
                        </div>
                        <p className="text-xs text-legal-ivory font-sans">
                          {disc.description}
                        </p>
                        <div className="p-2.5 rounded-lg bg-black/40 border border-white/5 text-xs text-amber-200 flex items-center gap-2">
                          <HelpCircle className="w-3.5 h-3.5 text-legal-gold shrink-0" />
                          <span>Clarification Prompt: {disc.clarification_prompt}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────── */}
              {/* TAB 4: CLARIFICATION QUESTIONS                              */}
              {/* ──────────────────────────────────────────────────────────── */}
              {activeTab === 'questions' && (
                <div className="space-y-3">
                  <div className="text-xs text-legal-ivory/70 pb-1">
                    These targeted inquiries identify missing procedural or evidentiary records that can solidify your legal chronology:
                  </div>

                  {timelineData.clarification_questions.map((q, idx) => (
                    <div
                      key={q.id || idx}
                      className="p-4 rounded-xl glass-panel border border-indigo-500/30 bg-indigo-950/10 space-y-1.5"
                    >
                      <div className="flex items-start gap-2">
                        <span className="font-mono text-xs font-bold text-indigo-300 shrink-0 mt-0.5">
                          Q{idx + 1}.
                        </span>
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-legal-ivory font-sans">
                            {q.question}
                          </p>
                          {q.context && (
                            <p className="text-[11px] text-legal-ivory/60 font-sans">
                              Legal Context: {q.context}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ──────────────────────────────────────────────────────────── */}
              {/* TAB 5: POTENTIALLY RELEVANT LEGAL PROVISIONS (BNS/BNSS/BSA)  */}
              {/* ──────────────────────────────────────────────────────────── */}
              {activeTab === 'provisions' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <div>
                      <h3 className="font-serif text-sm font-bold text-legal-ivory flex items-center gap-2">
                        <Scale className="w-4 h-4 text-legal-gold" />
                        Statutory Provisions Retrieved for Timeline Events
                      </h3>
                      <p className="text-[11px] text-legal-ivory/60">
                        Applicability depends on the complete facts and judicial determination.
                      </p>
                    </div>

                    {/* Law selector tabs */}
                    <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-white/10">
                      <button
                        type="button"
                        onClick={() => setActiveLawTab('bns')}
                        className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                          activeLawTab === 'bns'
                            ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                            : 'text-legal-ivory/60 hover:text-white'
                        }`}
                      >
                        BNS (Offences)
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveLawTab('bnss')}
                        className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                          activeLawTab === 'bnss'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'text-legal-ivory/60 hover:text-white'
                        }`}
                      >
                        BNSS (Procedure)
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveLawTab('bsa')}
                        className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                          activeLawTab === 'bsa'
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                            : 'text-legal-ivory/60 hover:text-white'
                        }`}
                      >
                        BSA (Evidence)
                      </button>
                    </div>
                  </div>

                  {provisionsError && (
                    <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-200 text-xs">
                      {provisionsError}
                    </div>
                  )}

                  {provisionsData && (
                    <div className="space-y-4">
                      {activeLawTab === 'bns' && (
                        <div className="space-y-3">
                          {provisionsData.bns_provisions.length === 0 ? (
                            <p className="text-xs text-legal-ivory/50 italic">No specific BNS offence provisions retrieved.</p>
                          ) : (
                            provisionsData.bns_provisions.map((item, idx) => (
                              <div key={idx} className="p-4 rounded-xl glass-panel border border-amber-400/30 bg-black/40 space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                    BNS Section {item.section_number}
                                  </span>
                                  <span className="text-[10px] text-legal-gold">
                                    Bharatiya Nyaya Sanhita, 2023
                                  </span>
                                </div>
                                <p className="font-serif text-sm font-semibold text-legal-ivory">
                                  {item.section_title}
                                </p>
                                <p className="text-xs text-legal-ivory/80 font-sans italic bg-black/30 p-2.5 rounded-lg border border-white/5">
                                  "{item.text_excerpt}"
                                </p>
                                <p className="text-[11px] text-legal-gold/90 font-sans">
                                  Relevance: {item.relevance_reason}
                                </p>
                              </div>
                            ))
                          )}
                        </div>
                      )}

                      {activeLawTab === 'bnss' && (
                        <div className="space-y-3">
                          {provisionsData.bnss_provisions.length === 0 ? (
                            <p className="text-xs text-legal-ivory/50 italic">No specific BNSS procedure provisions retrieved.</p>
                          ) : (
                            provisionsData.bnss_provisions.map((item, idx) => (
                              <div key={idx} className="p-4 rounded-xl glass-panel border border-emerald-400/30 bg-black/40 space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                    BNSS Section {item.section_number}
                                  </span>
                                  <span className="text-[10px] text-emerald-300">
                                    Bharatiya Nagarik Suraksha Sanhita, 2023
                                  </span>
                                </div>
                                <p className="font-serif text-sm font-semibold text-legal-ivory">
                                  {item.section_title}
                                </p>
                                <p className="text-xs text-legal-ivory/80 font-sans italic bg-black/30 p-2.5 rounded-lg border border-white/5">
                                  "{item.text_excerpt}"
                                </p>
                                <p className="text-[11px] text-emerald-300/90 font-sans">
                                  Relevance: {item.relevance_reason}
                                </p>
                              </div>
                            ))
                          )}
                        </div>
                      )}

                      {activeLawTab === 'bsa' && (
                        <div className="space-y-3">
                          {provisionsData.bsa_provisions.length === 0 ? (
                            <p className="text-xs text-legal-ivory/50 italic">No specific BSA evidence provisions retrieved.</p>
                          ) : (
                            provisionsData.bsa_provisions.map((item, idx) => (
                              <div key={idx} className="p-4 rounded-xl glass-panel border border-cyan-400/30 bg-black/40 space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                                    BSA Section {item.section_number}
                                  </span>
                                  <span className="text-[10px] text-cyan-300">
                                    Bharatiya Sakshya Adhiniyam, 2023
                                  </span>
                                </div>
                                <p className="font-serif text-sm font-semibold text-legal-ivory">
                                  {item.section_title}
                                </p>
                                <p className="text-xs text-legal-ivory/80 font-sans italic bg-black/30 p-2.5 rounded-lg border border-white/5">
                                  "{item.text_excerpt}"
                                </p>
                                <p className="text-[11px] text-cyan-300/90 font-sans">
                                  Relevance: {item.relevance_reason}
                                </p>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════════ */}
              {/* MANDATORY LEGAL DISCLAIMER                                   */}
              {/* ══════════════════════════════════════════════════════════════ */}
              <div className="p-4 rounded-xl bg-black/50 border border-white/10 text-xs text-legal-ivory/70 space-y-1">
                <span className="font-mono text-[10px] text-legal-gold uppercase tracking-wider block font-bold">
                  EVIDENTIARY DISCLAIMER
                </span>
                <p className="leading-relaxed font-sans">
                  {MANDATORY_DISCLAIMER}
                </p>
              </div>

            </div>
          )}

        </div>

        {/* ═══════════════ MODAL FOOTER ═══════════════ */}
        <div className="px-6 py-3 border-t border-white/10 bg-[#070A0F]/95 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-legal-ivory/50 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
            <span>VIDHI Timeline • In-Memory Processing • No Permanent Personal Storage</span>
          </div>
          <div className="flex items-center gap-3">
            <span>English · हिन्दी · मराठी Supported</span>
            <span>•</span>
            <span className="text-legal-gold font-medium">VIDHI Legal Tech</span>
          </div>
        </div>

      </div>

      {/* ═══════════════ EDIT EVENT MODAL ═══════════════ */}
      {isEditingEvent && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 rounded-2xl glass-panel border border-white/15 bg-[#0B0F17] text-legal-ivory space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-serif text-base font-bold text-legal-gold">
                Edit Timeline Event
              </h3>
              <button
                type="button"
                onClick={() => setIsEditingEvent(null)}
                className="text-legal-ivory/50 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-legal-ivory/70 mb-1">Event Description</label>
                <textarea
                  rows={3}
                  value={isEditingEvent.description}
                  onChange={(e) => setIsEditingEvent({ ...isEditingEvent, description: e.target.value })}
                  className="w-full p-2.5 rounded-lg bg-black/40 border border-white/15 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-legal-ivory/70 mb-1">Date (YYYY-MM-DD)</label>
                  <input
                    type="date"
                    value={isEditingEvent.date || ''}
                    onChange={(e) => setIsEditingEvent({ ...isEditingEvent, date: e.target.value, is_date_unclear: false })}
                    className="w-full p-2 rounded-lg bg-black/40 border border-white/15 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-legal-ivory/70 mb-1">Time (e.g. 21:30)</label>
                  <input
                    type="time"
                    value={isEditingEvent.time || ''}
                    onChange={(e) => setIsEditingEvent({ ...isEditingEvent, time: e.target.value })}
                    className="w-full p-2 rounded-lg bg-black/40 border border-white/15 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="unclear-checkbox"
                  checked={isEditingEvent.is_date_unclear}
                  onChange={(e) => setIsEditingEvent({ 
                    ...isEditingEvent, 
                    is_date_unclear: e.target.checked,
                    date: e.target.checked ? null : isEditingEvent.date 
                  })}
                  className="rounded bg-black/40 border-white/20"
                />
                <label htmlFor="unclear-checkbox" className="text-legal-ivory/70">
                  Mark date as unclear / relative expression
                </label>
              </div>

              <div>
                <label className="block text-legal-ivory/70 mb-1">Raw Date Expression</label>
                <input
                  type="text"
                  value={isEditingEvent.raw_date_expression || ''}
                  onChange={(e) => setIsEditingEvent({ ...isEditingEvent, raw_date_expression: e.target.value })}
                  placeholder="e.g. 'around midnight', '14 Aug 2024 at 9:30 PM'"
                  className="w-full p-2 rounded-lg bg-black/40 border border-white/15 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setIsEditingEvent(null)}
                className="px-3 py-1.5 rounded-lg text-xs text-legal-ivory/60 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEventEdit}
                className="px-4 py-1.5 rounded-lg text-xs bg-amber-500 text-black font-semibold hover:bg-amber-400"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════ ADD EVENT MODAL ═══════════════ */}
      {isAddingEvent && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 rounded-2xl glass-panel border border-white/15 bg-[#0B0F17] text-legal-ivory space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-serif text-base font-bold text-emerald-300">
                Add Manual Event to Timeline
              </h3>
              <button
                type="button"
                onClick={() => setIsAddingEvent(false)}
                className="text-legal-ivory/50 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-legal-ivory/70 mb-1">Event Narrative *</label>
                <textarea
                  rows={3}
                  value={newEventData.description}
                  onChange={(e) => setNewEventData({ ...newEventData, description: e.target.value })}
                  placeholder="Describe what occurred during this event..."
                  className="w-full p-2.5 rounded-lg bg-black/40 border border-white/15 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-legal-ivory/70 mb-1">Date (YYYY-MM-DD)</label>
                  <input
                    type="date"
                    value={newEventData.date}
                    onChange={(e) => setNewEventData({ ...newEventData, date: e.target.value, is_date_unclear: false })}
                    className="w-full p-2 rounded-lg bg-black/40 border border-white/15 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-legal-ivory/70 mb-1">Time (e.g. 14:00)</label>
                  <input
                    type="time"
                    value={newEventData.time}
                    onChange={(e) => setNewEventData({ ...newEventData, time: e.target.value })}
                    className="w-full p-2 rounded-lg bg-black/40 border border-white/15 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="new-unclear-checkbox"
                  checked={newEventData.is_date_unclear}
                  onChange={(e) => setNewEventData({ ...newEventData, is_date_unclear: e.target.checked })}
                  className="rounded bg-black/40 border-white/20"
                />
                <label htmlFor="new-unclear-checkbox" className="text-legal-ivory/70">
                  Exact date is unclear / relative expression
                </label>
              </div>

              <div>
                <label className="block text-legal-ivory/70 mb-1">Raw Date / Time Expression</label>
                <input
                  type="text"
                  value={newEventData.raw_date_expression}
                  onChange={(e) => setNewEventData({ ...newEventData, raw_date_expression: e.target.value })}
                  placeholder="e.g. 'the next morning', 'around 03:00 AM'"
                  className="w-full p-2 rounded-lg bg-black/40 border border-white/15 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setIsAddingEvent(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-legal-ivory/60 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!newEventData.description.trim()}
                onClick={handleAddNewEvent}
                className="px-4 py-1.5 rounded-lg text-xs bg-emerald-500 text-black font-semibold hover:bg-emerald-400 disabled:opacity-40"
              >
                Add to Timeline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════ RESET CONFIRMATION MODAL ═══════════════ */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm p-6 rounded-2xl glass-panel border border-rose-500/30 bg-[#0B0F17] text-legal-ivory space-y-4">
            <div className="flex items-center gap-2 text-rose-400">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="font-serif text-base font-bold">Reset Timeline?</h3>
            </div>
            <p className="text-xs text-legal-ivory/70">
              This will clear the current timeline, extracted events, and uploaded documents from memory.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-legal-ivory/60 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetTimeline}
                className="px-4 py-1.5 rounded-lg text-xs bg-rose-500 text-white font-semibold hover:bg-rose-600"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
