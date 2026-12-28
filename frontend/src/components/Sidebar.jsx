import React, { useEffect, useState } from 'react';
import { 
  Home, 
  Sparkles, 
  Info, 
  BookOpen, 
  Scale, 
  FileText, 
  GitCompare, 
  ShieldAlert, 
  Clock, 
  FileCheck, 
  ListChecks,
  Landmark, 
  Database, 
  ChevronLeft, 
  ChevronRight, 
  ChevronDown,
  X
} from 'lucide-react';

export function Sidebar({
  isCollapsed = false,
  onToggleCollapse,
  isMobileOpen = false,
  onCloseMobile,
  activeModule = 'home', // 'home' | 'about' | 'ask' | 'bns' | 'bnss' | 'bsa' | 'compare' | 'analyzer' | 'timeline' | 'efir' | 'caselib' | 'sources'
  onNavigateHome,
  onOpenAskVidhi,
  onOpenAbout,
  onOpenBnsExplorer,
  onOpenBnssExplorer,
  onOpenBsaExplorer,
  onOpenCompare,
  onOpenCaseAnalyzer,
  onOpenTimeline,
  onOpenEFIRAssistant,
  onOpenActionChecklists,
  onOpenCaseLibrary,
  onOpenLegalSources
}) {

  // Collapsible state for secondary sidebar groups
  const [collapsedGroups, setCollapsedGroups] = useState({
    'Statutory Codes': false,
    'Analysis & Tools': false,
  });

  const toggleGroup = (groupTitle) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupTitle]: !prev[groupTitle],
    }));
  };

  // Close mobile drawer on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isMobileOpen && onCloseMobile) {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileOpen]);

  const handleItemClick = (handler) => {
    if (handler) handler();
    if (isMobileOpen && onCloseMobile) {
      onCloseMobile();
    }
  };

  const navSections = [
    {
      groupTitle: 'Core',
      items: [
        {
          id: 'home',
          label: 'Home',
          icon: Home,
          action: onNavigateHome,
          badge: null,
          accent: 'text-amber-300'
        },
        {
          id: 'ask',
          label: 'Ask Vidhi',
          icon: Sparkles,
          action: onOpenAskVidhi,
          badge: null,
          accent: 'text-emerald-300'
        },
        {
          id: 'about',
          label: 'About',
          icon: Info,
          action: onOpenAbout,
          badge: null,
          accent: 'text-legal-ivory/80'
        }
      ]
    },
    {
      groupTitle: 'Statutory Codes',
      items: [
        {
          id: 'bns',
          label: 'BNS Explorer',
          icon: BookOpen,
          action: onOpenBnsExplorer,
          badge: '358',
          badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
          accent: 'text-amber-300'
        },
        {
          id: 'bnss',
          label: 'BNSS Explorer',
          icon: Scale,
          action: onOpenBnssExplorer,
          badge: '531',
          badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
          accent: 'text-emerald-300'
        },
        {
          id: 'bsa',
          label: 'BSA Explorer',
          icon: FileText,
          action: onOpenBsaExplorer,
          badge: '170',
          badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
          accent: 'text-cyan-300'
        },
        {
          id: 'compare',
          label: 'Compare Sections',
          icon: GitCompare,
          action: onOpenCompare,
          badge: null,
          accent: 'text-legal-ivory/80'
        }
      ]
    },
    {
      groupTitle: 'Analysis & Tools',
      items: [
        {
          id: 'checklists',
          label: 'What Should I Do Now?',
          icon: ListChecks,
          action: onOpenActionChecklists,
          badge: 'SOS',
          badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
          accent: 'text-rose-300'
        },
        {
          id: 'analyzer',
          label: 'Criminal Case Analyzer',
          icon: ShieldAlert,
          action: onOpenCaseAnalyzer,
          badge: null,
          accent: 'text-rose-300'
        },
        {
          id: 'timeline',
          label: 'Evidence Timeline Builder',
          icon: Clock,
          action: onOpenTimeline,
          badge: null,
          accent: 'text-indigo-300'
        },
        {
          id: 'efir',
          label: 'E-FIR Guide',
          icon: FileCheck,
          action: onOpenEFIRAssistant,
          badge: null,
          accent: 'text-amber-300'
        },
        {
          id: 'caselib',
          label: 'Case Library',
          icon: Landmark,
          action: onOpenCaseLibrary,
          badge: null,
          accent: 'text-purple-300'
        },
        {
          id: 'sources',
          label: 'Legal Sources',
          icon: Database,
          action: onOpenLegalSources,
          badge: null,
          accent: 'text-legal-gold/90'
        }
      ]
    }
  ];

  const renderNavContent = (isDrawer = false) => (
    <div className="flex flex-col h-full select-none">
      
      {/* Top Drawer Header (Only visible on mobile slide-out drawer) */}
      {isDrawer && (
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-[#070A0F]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500/20 to-transparent border border-amber-500/30 flex items-center justify-center text-amber-200">
              <Scale className="w-4 h-4 text-legal-gold" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-serif text-lg font-bold tracking-widest text-legal-ivory">VIDHI</span>
              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-400/10 text-legal-gold border border-amber-400/20">AI</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 text-legal-ivory/60 hover:text-white rounded-lg hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none transition-colors"
            aria-label="Close Navigation Drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Nav Items List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5 custom-scrollbar">
        {navSections.map((section, sIdx) => {
          const isCollapsible = section.groupTitle === 'Statutory Codes' || section.groupTitle === 'Analysis & Tools';
          const isGroupCollapsed = isCollapsible && collapsedGroups[section.groupTitle] && (!isCollapsed || isDrawer);

          return (
            <div key={sIdx} className="space-y-1">
              {/* Section Header (Hidden in collapsed desktop mode unless drawer) */}
              {(!isCollapsed || isDrawer) && (
                isCollapsible ? (
                  <button
                    type="button"
                    onClick={() => toggleGroup(section.groupTitle)}
                    aria-expanded={!collapsedGroups[section.groupTitle]}
                    className="w-full flex items-center justify-between px-3 py-1.5 min-h-[36px] text-xs font-mono uppercase tracking-[0.14em] text-legal-ivory/75 hover:text-legal-ivory font-semibold rounded-lg hover:bg-white/5 transition-colors"
                  >
                    <span>{section.groupTitle}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${collapsedGroups[section.groupTitle] ? '-rotate-90' : ''}`} />
                  </button>
                ) : (
                  <div className="px-3 pb-1 text-xs font-mono uppercase tracking-[0.14em] text-legal-ivory/75 font-semibold">
                    {section.groupTitle}
                  </div>
                )
              )}

              {!isGroupCollapsed && section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleItemClick(item.action)}
                    title={item.label}
                    className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 group relative ${
                      isActive
                        ? 'bg-amber-500/15 text-legal-gold border border-amber-500/35 shadow-[0_0_15px_rgba(245,158,11,0.12)] font-semibold'
                        : 'text-legal-ivory/85 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/10'
                    } ${isCollapsed && !isDrawer ? 'justify-center px-0' : ''}`}
                    aria-label={item.label}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {/* Left accent bar on active */}
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 bg-amber-400 rounded-r-full" />
                    )}

                    {/* Neutral icon unless active (single accent color) */}
                    <Icon className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                      isActive ? 'text-legal-gold' : 'text-legal-ivory/75 group-hover:text-legal-ivory'
                    }`} />

                    {/* Label & Badge (Wrap cleanly, no cut-off) */}
                    {(!isCollapsed || isDrawer) && (
                      <>
                        <span className="flex-1 text-left font-sans leading-snug break-words">
                          {item.label}
                        </span>

                        {item.badge && (
                          <span className={`text-xs font-mono px-2 py-0.5 rounded border shrink-0 ${
                            isActive
                              ? 'bg-amber-500/20 text-legal-gold border-amber-400/40'
                              : 'bg-white/10 text-legal-ivory/90 border-white/20'
                          }`}>
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}

                    {/* Accessible tooltip for collapsed desktop/tablet mode */}
                    {isCollapsed && !isDrawer && (
                      <div 
                        role="tooltip"
                        className="absolute left-full ml-3 px-3 py-1.5 rounded-lg bg-[#070A0F] border border-white/15 text-xs text-legal-ivory shadow-2xl whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity z-50 flex items-center gap-2"
                      >
                        <span className="font-sans font-medium">{item.label}</span>
                        {item.badge && (
                          <span className="text-xs font-mono px-1.5 py-0.5 rounded border shrink-0 bg-white/10 text-legal-ivory/90 border-white/20">
                            {item.badge}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Sidebar Footer: Desktop Collapse Toggle */}
      {!isDrawer && (
        <div className="p-3 border-t border-white/10 bg-[#070A0F]/60">
          <button
            type="button"
            onClick={onToggleCollapse}
            className={`w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-legal-ivory/80 hover:text-white hover:bg-white/5 transition-all duration-200 ${
              isCollapsed ? 'justify-center px-0' : ''
            }`}
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4 text-legal-gold" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4 text-legal-gold" />
                <span className="font-sans text-xs font-medium">Collapse Navigation</span>
              </>
            )}
          </button>
        </div>
      )}

    </div>
  );

  return (
    <>
      {/* ──────────────────────────────────────────────────────────── */}
      {/* 1. DESKTOP & TABLET PERSISTENT SIDEBAR (Hidden on mobile < md)*/}
      {/* ──────────────────────────────────────────────────────────── */}
      <aside 
        className={`hidden md:flex flex-col fixed top-16 bottom-0 left-0 z-30 bg-[#0B0F17]/95 border-r border-white/10 backdrop-blur-md transition-all duration-300 ease-in-out shadow-2xl ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {renderNavContent(false)}
      </aside>

      {/* ──────────────────────────────────────────────────────────── */}
      {/* 2. MOBILE SLIDE-OUT DRAWER OVERLAY (< md)                    */}
      {/* ──────────────────────────────────────────────────────────── */}
      {isMobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop overlay */}
          <div 
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300 animate-fade-in"
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <div className="relative w-72 max-w-[85vw] h-full bg-[#0B0F17] border-r border-white/15 shadow-2xl z-10 flex flex-col animate-slide-right">
            {renderNavContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
