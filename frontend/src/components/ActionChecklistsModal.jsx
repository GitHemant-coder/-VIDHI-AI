import React, { useState, useEffect } from 'react';
import {
  X,
  AlertTriangle,
  Smartphone,
  ShieldAlert,
  Car,
  FileWarning,
  Scale,
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  Circle,
  PhoneCall,
  Sparkles,
  FileCheck,
  ListChecks,
  Lightbulb
} from 'lucide-react';
import { ACTION_SCENARIOS, CHECKLIST_UI_TEXT } from '../data/actionChecklistsData';

const STORAGE_KEY = 'vidhi_action_checklists_progress_v1';

const ICON_MAP = {
  Smartphone,
  ShieldAlert,
  Car,
  FileWarning,
  Scale
};

const ACCENT_STYLES = {
  rose: {
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    iconBg: 'bg-rose-500/10 border-rose-500/30 text-rose-300',
    hoverBorder: 'hover:border-rose-400/40'
  },
  amber: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    iconBg: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
    hoverBorder: 'hover:border-amber-400/40'
  },
  emerald: {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    iconBg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
    hoverBorder: 'hover:border-emerald-400/40'
  },
  cyan: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    iconBg: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
    hoverBorder: 'hover:border-amber-400/40'
  },
  purple: {
    badge: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    iconBg: 'bg-purple-500/10 border-purple-500/30 text-purple-300',
    hoverBorder: 'hover:border-purple-400/40'
  }
};

function loadProgressFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (e) {
    return {};
  }
}

function saveProgressToStorage(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (e) {
    // Ignore storage quota or privacy-mode errors
  }
}

export const ActionChecklistsModal = ({
  isOpen,
  onClose,
  currentLang = 'en',
  onSelectLang,
  onOpenEFIRAssistant,
  onOpenAskVidhi
}) => {
  const [localLang, setLocalLang] = useState(currentLang || 'en');
  const [selectedScenarioId, setSelectedScenarioId] = useState(null);
  const [checkedByScenario, setCheckedByScenario] = useState(() => loadProgressFromStorage());

  // Keep localLang synced with global currentLang when it changes
  useEffect(() => {
    if (currentLang) {
      setLocalLang(currentLang);
    }
  }, [currentLang]);

  // Close modal on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const lang = CHECKLIST_UI_TEXT[localLang] ? localLang : 'en';
  const ui = CHECKLIST_UI_TEXT[lang];

  const handleLanguageChange = (nextLang) => {
    setLocalLang(nextLang);
    if (onSelectLang) {
      onSelectLang(nextLang);
    }
  };

  const selectedScenario = ACTION_SCENARIOS.find((s) => s.id === selectedScenarioId) || null;

  const getCompletedCount = (scenario) => {
    const checkedMap = checkedByScenario[scenario.id] || {};
    return scenario.steps.reduce((acc, step) => (checkedMap[step.id] ? acc + 1 : acc), 0);
  };

  const handleToggleStep = (scenarioId, stepId) => {
    setCheckedByScenario((prev) => {
      const scenarioMap = prev[scenarioId] || {};
      const next = {
        ...prev,
        [scenarioId]: {
          ...scenarioMap,
          [stepId]: !scenarioMap[stepId]
        }
      };
      saveProgressToStorage(next);
      return next;
    });
  };

  const handleResetScenario = (scenarioId) => {
    setCheckedByScenario((prev) => {
      const next = { ...prev };
      delete next[scenarioId];
      saveProgressToStorage(next);
      return next;
    });
  };

  const handleQuickLink = (target) => {
    onClose();
    if (target === 'efir' && onOpenEFIRAssistant) {
      onOpenEFIRAssistant();
    } else if (target === 'ask' && onOpenAskVidhi) {
      onOpenAskVidhi();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-xl animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="action-checklists-title"
    >
      <div className="relative w-full vidhi-modal-shell frosted-panel rounded-2xl border border-amber-500/30 shadow-2xl shadow-black overflow-hidden flex flex-col max-h-[92vh] min-w-0">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-white/10 bg-[#1D1915]/95">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0">
              <ListChecks className="w-5 h-5 text-legal-gold" />
            </div>
            <div className="min-w-0">
              <h2
                id="action-checklists-title"
                className="text-base sm:text-lg font-serif font-bold text-legal-ivory truncate"
              >
                {ui.title}
              </h2>
              <p className="text-[11px] sm:text-xs text-legal-ivory/65 line-clamp-2">
                {ui.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
            {/* EN / HI / MR Toggle Pill */}
            <div
              className="inline-flex items-center p-0.5 rounded-full bg-white/5 border border-white/10"
              role="group"
              aria-label="Checklist Language"
            >
              {[
                { code: 'en', label: 'EN' },
                { code: 'hi', label: 'HI' },
                { code: 'mr', label: 'MR' }
              ].map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => handleLanguageChange(opt.code)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold transition-all ${
                    lang === opt.code
                      ? 'bg-amber-500/20 text-legal-gold border border-amber-400/40 shadow-sm'
                      : 'text-legal-ivory/65 hover:text-legal-ivory border border-transparent'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/10 text-legal-ivory/70 hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Disclaimer Banner */}
        <div className="px-5 sm:px-6 py-2.5 bg-amber-500/10 border-b border-amber-500/20 flex items-center gap-2.5 text-[11px] sm:text-xs text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="leading-snug">{ui.disclaimer}</span>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto bg-[#231F1A]/90 flex-1 custom-scrollbar">
          {!selectedScenario ? (
            /* Scenario Selector Grid */
            <div className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-[repeat(2,minmax(0,1fr))] lg:grid-cols-[repeat(3,minmax(0,1fr))] gap-4">
              {ACTION_SCENARIOS.map((scenario) => {
                const Icon = ICON_MAP[scenario.iconName] || ShieldAlert;
                const accent = ACCENT_STYLES[scenario.accentColor] || ACCENT_STYLES.amber;
                const total = scenario.steps.length;
                const completed = getCompletedCount(scenario);
                const isDone = completed === total && total > 0;

                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => setSelectedScenarioId(scenario.id)}
                    className={`group text-left p-4 rounded-2xl glass-panel-subtle border border-white/10 ${accent.hoverBorder} hover:bg-white/5 transition-all duration-200 flex flex-col justify-between gap-3 focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${accent.iconBg}`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>

                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full border shrink-0 ${accent.badge}`}
                        >
                          {scenario.tag[lang]}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-sm font-serif font-bold text-legal-ivory group-hover:text-legal-gold transition-colors leading-snug">
                          {scenario.title[lang]}
                        </h3>
                        <p className="text-xs text-legal-ivory/65 mt-1.5 leading-relaxed">
                          {scenario.summary[lang]}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-legal-ivory/60">
                      <span>
                        {completed}/{total} {ui.stepsSuffix}
                      </span>
                      {isDone ? (
                        <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {ui.doneBadge}
                        </span>
                      ) : (
                        <span className="text-legal-gold group-hover:translate-x-0.5 transition-transform">
                          &rarr;
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            /* Interactive Step-by-Step Checklist View */
            <div className="space-y-5 animate-fade-in">
              {/* Top Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedScenarioId(null)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-legal-ivory transition-colors focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-legal-gold" />
                  <span>{ui.backButton}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleResetScenario(selectedScenario.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-legal-ivory/80 hover:text-legal-ivory transition-colors focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                  <span>{ui.resetButton}</span>
                </button>
              </div>

              {/* Scenario Header & Progress Bar */}
              {(() => {
                const Icon = ICON_MAP[selectedScenario.iconName] || ShieldAlert;
                const accent = ACCENT_STYLES[selectedScenario.accentColor] || ACCENT_STYLES.amber;
                const total = selectedScenario.steps.length;
                const completed = getCompletedCount(selectedScenario);
                const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

                return (
                  <div className="p-4 sm:p-5 rounded-2xl glass-panel-subtle border border-white/10 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${accent.iconBg}`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-base sm:text-lg font-serif font-bold text-legal-ivory">
                            {selectedScenario.title[lang]}
                          </h3>
                          <p className="text-xs text-legal-ivory/65">
                            {selectedScenario.summary[lang]}
                          </p>
                        </div>
                      </div>

                      {selectedScenario.helpline && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-xs font-mono text-rose-300 shrink-0 self-start sm:self-center">
                          <PhoneCall className="w-3.5 h-3.5" />
                          <span>
                            {ui.helplineBadgePrefix} {selectedScenario.helpline}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-xs font-mono text-legal-ivory/75">
                        <span>
                          {completed} {ui.ofLabel} {total} {ui.progressLabel}
                        </span>
                        <span className="text-legal-gold font-semibold">{percent}%</span>
                      </div>
                      <div
                        className="w-full h-2 rounded-full bg-white/10 overflow-hidden"
                        role="progressbar"
                        aria-valuenow={percent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Steps List */}
              <div className="space-y-2.5">
                {selectedScenario.steps.map((step, index) => {
                  const isChecked = Boolean(checkedByScenario[selectedScenario.id]?.[step.id]);
                  const tipText = step.tip?.[lang];

                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => handleToggleStep(selectedScenario.id, step.id)}
                      aria-pressed={isChecked}
                      className={`w-full text-left p-3.5 sm:p-4 rounded-xl border transition-all duration-200 flex items-start gap-3.5 focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none ${
                        isChecked
                          ? 'bg-emerald-500/10 border-emerald-500/30'
                          : 'bg-white/5 hover:bg-white/10 border-white/10 hover:border-amber-400/30'
                      }`}
                    >
                      <span className="mt-0.5 shrink-0">
                        {isChecked ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <Circle className="w-5 h-5 text-legal-ivory/45" />
                        )}
                      </span>

                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-baseline gap-2">
                          <span className="text-[11px] font-mono text-legal-gold/80 shrink-0">
                            {String(index + 1).padStart(2, '0')}.
                          </span>
                          <span
                            className={`text-xs sm:text-sm leading-relaxed ${
                              isChecked
                                ? 'line-through text-legal-ivory/55'
                                : 'text-legal-ivory font-medium'
                            }`}
                          >
                            {step.text[lang]}
                          </span>
                        </div>

                        {tipText && (
                          <div className="flex items-start gap-1.5 pl-6 text-[11px] sm:text-xs text-legal-ivory/65 leading-relaxed">
                            <Lightbulb className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                            <span>
                              <strong className="text-amber-300 font-semibold">{ui.tipLabel}</strong>{' '}
                              {tipText}
                            </span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Subtle Quick-Link to Existing VIDHI Feature */}
              <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs text-legal-ivory/60">{ui.quickLinkHeading}</span>

                <div className="flex flex-wrap items-center gap-2">
                  {selectedScenario.quickLinkTarget === 'efir' && onOpenEFIRAssistant && (
                    <button
                      type="button"
                      onClick={() => handleQuickLink('efir')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-semibold transition-colors"
                    >
                      <FileCheck className="w-3.5 h-3.5" />
                      <span>{ui.openEfirLabel}</span>
                    </button>
                  )}

                  {onOpenAskVidhi && (
                    <button
                      type="button"
                      onClick={() => handleQuickLink('ask')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-legal-ivory border border-white/15 text-xs font-medium transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                      <span>{ui.openAskVidhiLabel}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
