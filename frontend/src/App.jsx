import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { HeroContent } from './components/HeroContent';
import { ConstitutionCard } from './components/ConstitutionCard';
import { LegalSourcesCard } from './components/LegalSourcesCard';
import { ConstitutionViewerModal } from './components/ConstitutionViewerModal';
import { ConstitutionVideoModal } from './components/ConstitutionVideoModal';
import { AskVidhiModal } from './components/AskVidhiModal';
import { LegalSourcesModal } from './components/LegalSourcesModal';
import { AboutModal } from './components/AboutModal';
import { AuthModal } from './components/AuthModal';
import { UserProfileModal } from './components/UserProfileModal';
import { BnsExplorerModal } from './components/BnsExplorerModal';
import { BnssExplorerModal } from './components/BnssExplorerModal';
import { BsaExplorerModal } from './components/BsaExplorerModal';
import { BnsCompareModal } from './components/BnsCompareModal';
import { CaseLibraryModal } from './components/CaseLibraryModal';
import { EFIRAssistantModal } from './components/EFIRAssistantModal';
import { CriminalCaseAnalyzerModal } from './components/CriminalCaseAnalyzerModal';
import { EvidenceTimelineModal } from './components/EvidenceTimelineModal';
import { ActionChecklistsModal } from './components/ActionChecklistsModal';
import { Sidebar } from './components/Sidebar';
import { authService } from './services/auth';
import { onColdStartNotice } from './services/apiClient';
import { Landmark } from 'lucide-react';

export default function App() {
  const [currentLang, setCurrentLang] = useState('en');
  const [user, setUser] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [authModalMessage, setAuthModalMessage] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);
  const [askVidhiTab, setAskVidhiTab] = useState('ask');
  const [coldStartMessage, setColdStartMessage] = useState(null);

  // Theme state (light mode by default)
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('vidhi_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (e) {}
    return 'light';
  });

  useEffect(() => {
    try {
      localStorage.setItem('vidhi_theme', theme);
    } catch (e) {}
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('light', theme === 'light');
      document.documentElement.setAttribute('data-theme', theme);
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Sidebar navigation & responsive collapse state
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    try {
      const saved = localStorage.getItem('vidhi_sidebar_collapsed');
      if (saved !== null) return JSON.parse(saved);
    } catch (e) {}
    // Default collapsed on tablet (768 - 1023), expanded on desktop (>= 1024)
    return typeof window !== 'undefined' && window.innerWidth < 1024;
  });
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [isConstitutionDocOpen, setIsConstitutionDocOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isAskVidhiOpen, setIsAskVidhiOpen] = useState(false);
  const [isLegalSourcesOpen, setIsLegalSourcesOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isBnsExplorerOpen, setIsBnsExplorerOpen] = useState(false);
  const [isBnssExplorerOpen, setIsBnssExplorerOpen] = useState(false);
  const [isBsaExplorerOpen, setIsBsaExplorerOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isCaseLibraryOpen, setIsCaseLibraryOpen] = useState(false);
  const [isEFIRAssistantOpen, setIsEFIRAssistantOpen] = useState(false);
  const [isCaseAnalyzerOpen, setIsCaseAnalyzerOpen] = useState(false);
  const [isTimelineOpen, setIsTimelineOpen] = useState(false);
  const [isActionChecklistsOpen, setIsActionChecklistsOpen] = useState(false);
  const [initialBnsSection, setInitialBnsSection] = useState(null);
  const [initialBnssSection, setInitialBnssSection] = useState(null);
  const [initialBsaSection, setInitialBsaSection] = useState(null);

  // Sync sidebar collapse state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('vidhi_sidebar_collapsed', JSON.stringify(isSidebarCollapsed));
    } catch (e) {}
  }, [isSidebarCollapsed]);

  // Keyboard shortcut: Ctrl+B or Cmd+B to toggle sidebar collapse
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setIsSidebarCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Compute active navigation module based on open modals
  const activeModule = (() => {
    if (isAskVidhiOpen) return 'ask';
    if (isAboutOpen) return 'about';
    if (isLegalSourcesOpen) return 'sources';
    if (isBnsExplorerOpen) return 'bns';
    if (isBnssExplorerOpen) return 'bnss';
    if (isBsaExplorerOpen) return 'bsa';
    if (isCompareOpen) return 'compare';
    if (isCaseAnalyzerOpen) return 'analyzer';
    if (isTimelineOpen) return 'timeline';
    if (isEFIRAssistantOpen) return 'efir';
    if (isActionChecklistsOpen) return 'checklists';
    if (isCaseLibraryOpen) return 'caselib';
    return 'home';
  })();

  // Central modal closer helper
  const closeAllModals = () => {
    setIsAskVidhiOpen(false);
    setIsAboutOpen(false);
    setIsLegalSourcesOpen(false);
    setIsBnsExplorerOpen(false);
    setIsBnssExplorerOpen(false);
    setIsBsaExplorerOpen(false);
    setIsCompareOpen(false);
    setIsCaseAnalyzerOpen(false);
    setIsTimelineOpen(false);
    setIsEFIRAssistantOpen(false);
    setIsActionChecklistsOpen(false);
    setIsCaseLibraryOpen(false);
    setIsConstitutionDocOpen(false);
    setIsVideoModalOpen(false);
  };

  const handleNavigateHome = () => {
    closeAllModals();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAskVidhi = () => {
    closeAllModals();
    handleProtectedAskVidhi('ask');
  };

  const handleOpenAbout = () => {
    closeAllModals();
    setIsAboutOpen(true);
  };

  const handleOpenBnsExplorer = (section = null) => {
    closeAllModals();
    setInitialBnsSection(section);
    setIsBnsExplorerOpen(true);
  };

  const handleOpenBnssExplorer = (section = null) => {
    closeAllModals();
    setInitialBnssSection(section);
    setIsBnssExplorerOpen(true);
  };

  const handleOpenBsaExplorer = (section = null) => {
    closeAllModals();
    setInitialBsaSection(section);
    setIsBsaExplorerOpen(true);
  };

  const handleOpenCompare = () => {
    closeAllModals();
    setIsCompareOpen(true);
  };

  const handleOpenCaseAnalyzer = () => {
    closeAllModals();
    setIsCaseAnalyzerOpen(true);
  };

  const handleOpenTimeline = () => {
    closeAllModals();
    setIsTimelineOpen(true);
  };

  const handleOpenEFIRAssistant = () => {
    closeAllModals();
    setIsEFIRAssistantOpen(true);
  };

  const handleOpenActionChecklists = () => {
    closeAllModals();
    setIsActionChecklistsOpen(true);
  };

  const handleOpenCaseLibrary = () => {
    closeAllModals();
    setIsCaseLibraryOpen(true);
  };

  const handleOpenLegalSources = () => {
    closeAllModals();
    setIsLegalSourcesOpen(true);
  };

  // Mouse Parallax Coordinates for 3D Layering
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [isLoaded, setIsLoaded] = useState(false);

  // 1. Initial Load & Session Verification
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);

    // Subscribe to session expiration events (e.g. 401s on protected endpoints)
    const unsubscribe = authService.onSessionExpired((reason) => {
      setUser(null);
      setIsAskVidhiOpen(false);
      setAuthModalMessage(reason || "Your session has expired. Please sign in again.");
      setIsAuthModalOpen(true);
    });

    // Check existing session
    authService.getCurrentUser().then((currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      }
    });

    // Handle Google OAuth Callback in URL (e.g. ?code=...&state=... or ?error=...)
    const urlParams = new URLSearchParams(window.location.search);
    const oauthCode = urlParams.get('code');
    const oauthState = urlParams.get('state');
    const oauthError = urlParams.get('error');
    const oauthErrorDesc = urlParams.get('error_description');

    if (oauthError) {
      window.history.replaceState({}, document.title, window.location.pathname);
      const msg = oauthError === 'access_denied' 
        ? "Google sign-in was cancelled." 
        : `Google sign-in error: ${oauthErrorDesc || oauthError}`;
      setAuthModalMessage(msg);
      setIsAuthModalOpen(true);
    } else if (oauthCode) {
      authService.exchangeGoogleCode(oauthCode, oauthState)
        .then((authenticatedUser) => {
          setUser(authenticatedUser);
          window.history.replaceState({}, document.title, window.location.pathname);
          // Return to VIDHI main landing page - do not automatically open chatbot
          setIsAskVidhiOpen(false);
          setPendingAction(null);
        })
        .catch((err) => {
          console.error("OAuth callback error:", err);
          window.history.replaceState({}, document.title, window.location.pathname);
          setAuthModalMessage(err.message || "Google sign-in failed. Please try again.");
          setIsAuthModalOpen(true);
        });
    }

    const unsubscribeColdStart = onColdStartNotice((msg) => {
      setColdStartMessage(msg);
    });

    return () => {
      clearTimeout(timer);
      unsubscribe();
      unsubscribeColdStart();
    };
  }, []);

  // Sync html lang attribute for Devanagari line-height and accessibility
  useEffect(() => {
    document.documentElement.lang = currentLang || 'en';
  }, [currentLang]);

  const handleMouseMove = useCallback((e) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    if (window.matchMedia('(pointer: fine)').matches) {
      const { innerWidth, innerHeight } = window;
      const x = ((e.clientX - innerWidth / 2) / (innerWidth / 2)) * 18;
      const y = ((e.clientY - innerHeight / 2) / (innerHeight / 2)) * 18;
      setMouseOffset({ x, y });
    }
  }, []);

  // Protected Action Handler: Requires authentication for Ask Vidhi
  const handleProtectedAskVidhi = (targetTab = 'ask') => {
    setAskVidhiTab(targetTab);
    if (user) {
      setIsAskVidhiOpen(true);
    } else {
      setPendingAction('open_ask_vidhi');
      setIsAuthModalOpen(true);
    }
  };

  const handleAuthSuccess = (authenticatedUser) => {
    setUser(authenticatedUser);
    if (pendingAction === 'open_ask_vidhi') {
      setPendingAction(null);
      setIsAskVidhiOpen(true);
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    setUser(null);
    setIsAskVidhiOpen(false);
    setIsProfileOpen(false);
    setPendingAction(null);
    setAuthModalMessage(null);
  };

  // Layer 1 Background Parallax (Subtle opposite shift 3-5px)
  const bgShiftX = (mouseOffset.x * -0.25).toFixed(2);
  const bgShiftY = (mouseOffset.y * -0.25).toFixed(2);

  // Layer 3 Card Parallax (Pronounced shift 8-12px)
  const cardShiftX = (mouseOffset.x * 0.6).toFixed(2);
  const cardShiftY = (mouseOffset.y * 0.6).toFixed(2);

  // Layer 3 Legal Sources Card Parallax (4-7px)
  const sourceShiftX = (mouseOffset.x * 0.35).toFixed(2);
  const sourceShiftY = (mouseOffset.y * 0.35).toFixed(2);

  return (
    <div 
      onMouseMove={handleMouseMove}
      style={{ backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
      className="relative min-h-screen w-full overflow-x-hidden font-sans selection:bg-amber-500/25"
    >
      {/* Subtle Mid-Tone Ambient Glows (Warm Gold & Cool Slate) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="absolute top-1/3 -right-24 w-[28rem] h-[28rem] rounded-full bg-slate-400/10 blur-3xl" />
      </div>
      
      {/* 
        ==================================================
        1. TOP NAVIGATION WITH USER AUTH & BRAND LOGO
        ==================================================
      */}
      <Navbar 
        currentLang={currentLang}
        onSelectLang={setCurrentLang}
        onOpenAskVidhi={handleOpenAskVidhi}
        user={user}
        onOpenAuth={() => {
          setAuthModalMessage(null);
          setIsAuthModalOpen(true);
        }}
        onOpenProfile={() => setIsProfileOpen(true)}
        onLogout={handleLogout}
        isSidebarCollapsed={isSidebarCollapsed}
        onToggleSidebarCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        onToggleMobileSidebar={() => setIsMobileSidebarOpen((prev) => !prev)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* 
        ==================================================
        2. LEFT SIDEBAR (PERSISTENT ON DESKTOP & TABLET, DRAWER ON MOBILE)
        ==================================================
      */}
      <Sidebar 
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        activeModule={activeModule}
        onNavigateHome={handleNavigateHome}
        onOpenAskVidhi={handleOpenAskVidhi}
        onOpenAbout={handleOpenAbout}
        onOpenBnsExplorer={() => handleOpenBnsExplorer(null)}
        onOpenBnssExplorer={() => handleOpenBnssExplorer(null)}
        onOpenBsaExplorer={() => handleOpenBsaExplorer(null)}
        onOpenCompare={handleOpenCompare}
        onOpenCaseAnalyzer={handleOpenCaseAnalyzer}
        onOpenTimeline={handleOpenTimeline}
        onOpenEFIRAssistant={handleOpenEFIRAssistant}
        onOpenActionChecklists={handleOpenActionChecklists}
        onOpenCaseLibrary={handleOpenCaseLibrary}
        onOpenLegalSources={handleOpenLegalSources}
      />

      {/* 
        ==================================================
        3. MAIN VIEWPORT & CONTENT AREA (OFFSET ON MD+)
        ==================================================
      */}
      <main 
        className={`relative min-h-screen w-full transition-all duration-200 ease-in-out ${
          isSidebarCollapsed ? 'md:pl-[6.25rem]' : 'md:pl-[17.25rem]'
        } pl-0 flex flex-col justify-between`}
      >
        <section className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between pt-20">
          
          {/* LAYER 1: SUPREME COURT BACKGROUND (Clearly Visible & Architectural) */}
          <div className="absolute inset-[-6px] z-0 overflow-hidden pointer-events-none">
            <img 
              src="/assets/supremecourt.png" 
              alt="Supreme Court of India"
              style={{
                transform: `translate3d(${bgShiftX}px, ${bgShiftY}px, 0) scale(${isLoaded ? 1.0 : 1.02})`,
                transition: isLoaded 
                  ? 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)' 
                  : 'transform 1.8s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="w-full h-full object-cover object-[center_32%] sm:object-[center_35%] lg:object-[center_38%] filter brightness-[0.88] contrast-[1.05]"
              loading="eager"
            />

            {/* Natural Cinematic Lighting & Layered Overlays */}
            <div className="absolute inset-0 bg-radial-at-c from-amber-500/10 via-transparent to-transparent opacity-70 pointer-events-none" />
            <div className="absolute inset-0 cinematic-vignette-subtle pointer-events-none" />
            <div className="absolute inset-0 cinematic-text-readability pointer-events-none" />
            <div className="absolute inset-x-0 top-0 h-24 cinematic-top-subtle pointer-events-none" />
            <div className="absolute inset-x-0 bottom-0 h-32 cinematic-bottom-subtle pointer-events-none" />
          </div>

          {/* Supreme Court Architectural Landmark Label */}
          <div className="absolute top-22 right-4 sm:right-8 z-10 hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-pill text-legal-ivory/85 animate-fade-in pointer-events-none">
            <Landmark className="w-3.5 h-3.5 text-legal-gold" />
            <span className="text-[10px] font-mono uppercase tracking-[0.25em]">
              SUPREME COURT OF INDIA
            </span>
          </div>

          {/* MAIN HERO COMPOSITION (LAYER 2 & LAYER 3) */}
          <div className="relative z-20 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-8 pb-6 sm:pb-8 flex-1 flex flex-col justify-end">
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end w-full">
              
              {/* LAYER 2: Lower-Left Editorial Headline & Hero Content */}
              <div className="lg:col-span-7 xl:col-span-8 flex flex-col justify-end">
                <HeroContent 
                  currentLang={currentLang}
                  onOpenAskVidhi={handleOpenAskVidhi}
                  onOpenLegalSources={handleOpenLegalSources}
                  mouseOffset={mouseOffset}
                />
              </div>

              {/* LAYER 3: Floating Constitution Card & Legal Sources Card (3D Floating Above Court) */}
              <div className="lg:col-span-5 xl:col-span-4 flex flex-col sm:flex-row lg:flex-col items-center lg:items-end gap-4 justify-end z-30">
                
                {/* Floating Constitution of India Visual Card */}
                <div 
                  style={{
                    transform: `translate3d(${cardShiftX}px, ${cardShiftY}px, 0)`,
                    transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
                  }}
                  className="animate-float-subtle"
                >
                  <ConstitutionCard 
                    onOpenConstitutionDoc={() => setIsConstitutionDocOpen(true)}
                    onOpenVideoModal={() => setIsVideoModalOpen(true)}
                    mouseOffset={mouseOffset}
                  />
                </div>

                {/* Floating Legal Sources Card */}
                <div 
                  style={{
                    transform: `translate3d(${sourceShiftX}px, ${sourceShiftY}px, 0)`,
                    transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
                  }}
                  className="w-full sm:w-auto lg:w-full flex justify-end"
                >
                  <LegalSourcesCard 
                    onOpenLegalSources={handleOpenLegalSources}
                    mouseOffset={mouseOffset}
                  />
                </div>

              </div>

            </div>

            {/* Floating Bottom Status Bar */}
            <div className="mt-6 mb-1 px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] rounded-2xl glass-floating-bar flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-legal-ivory/85 font-sans">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                <span>BNS (358), BNSS (531) &amp; BSA (170) Sections Indexed &amp; Grounded</span>
              </div>

              <div className="flex items-center gap-4">
                <span>BNS · BNSS · BSA · Constitution</span>
                <span>•</span>
                <span className="text-legal-gold/90 font-medium">Vidhi AI Legal Assistant</span>
              </div>
            </div>

          </div>

        </section>
      </main>

      {/* 
        ==================================================
        4. AUTHENTICATION & INTERACTIVE MODALS
        ==================================================
      */}
      
      {/* Authentication Modal (Google Sign In & Email) */}
      <AuthModal 
        isOpen={isAuthModalOpen}
        initialMessage={authModalMessage}
        onClose={() => {
          setIsAuthModalOpen(false);
          setPendingAction(null);
          setAuthModalMessage(null);
        }}
        onSuccess={handleAuthSuccess}
      />

      {/* Ask Vidhi Interactive Assistant Modal (Protected) */}
      <AskVidhiModal 
        isOpen={isAskVidhiOpen}
        onClose={() => setIsAskVidhiOpen(false)}
        currentLang={currentLang}
        onSelectLang={setCurrentLang}
        user={user}
        initialTab={askVidhiTab}
        onRequireLogin={() => {
          setPendingAction('open_ask_vidhi');
          setIsAskVidhiOpen(false);
          setIsAuthModalOpen(true);
        }}
        onOpenConstitutionDoc={() => setIsConstitutionDocOpen(true)}
        onOpenExplorerSection={(actCode, secNum) => {
          const norm = String(actCode || '').toUpperCase();
          if (norm.includes('BNSS')) {
            handleOpenBnssExplorer(secNum);
          } else if (norm.includes('BSA')) {
            handleOpenBsaExplorer(secNum);
          } else {
            handleOpenBnsExplorer(secNum);
          }
        }}
      />

      {/* User Profile & Account/Session Modal (Phase 2) */}
      <UserProfileModal 
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        user={user}
        onLogout={handleLogout}
        onOpenAskVidhi={() => {
          setIsProfileOpen(false);
          setAskVidhiTab('ask');
          setIsAskVidhiOpen(true);
        }}
        onOpenBookmarks={() => {
          setIsProfileOpen(false);
          setAskVidhiTab('bookmarks');
          setIsAskVidhiOpen(true);
        }}
        onOpenHistory={() => {
          setIsProfileOpen(false);
          setAskVidhiTab('history');
          setIsAskVidhiOpen(true);
        }}
      />

      {/* Constitution Document Viewer Modal */}
      <ConstitutionViewerModal 
        isOpen={isConstitutionDocOpen}
        onClose={() => setIsConstitutionDocOpen(false)}
      />

      {/* Constitution Audiovisual Showcase Modal */}
      <ConstitutionVideoModal 
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        onOpenDoc={() => {
          setIsVideoModalOpen(false);
          setIsConstitutionDocOpen(true);
        }}
      />

      {/* Legal Sources Corpus Modal */}
      <LegalSourcesModal 
        isOpen={isLegalSourcesOpen}
        onClose={() => setIsLegalSourcesOpen(false)}
        onOpenConstitutionDoc={() => {
          setIsLegalSourcesOpen(false);
          setIsConstitutionDocOpen(true);
        }}
        onOpenBnsExplorer={() => {
          setIsLegalSourcesOpen(false);
          setInitialBnsSection(null);
          setIsBnsExplorerOpen(true);
        }}
        onOpenBnssExplorer={() => {
          setIsLegalSourcesOpen(false);
          setInitialBnssSection(null);
          setIsBnssExplorerOpen(true);
        }}
        onOpenBsaExplorer={() => {
          setIsLegalSourcesOpen(false);
          setInitialBsaSection(null);
          setIsBsaExplorerOpen(true);
        }}
        onOpenCaseLibrary={() => {
          setIsLegalSourcesOpen(false);
          setIsCaseLibraryOpen(true);
        }}
      />

      {/* Criminal Case Library Modal (Local Persistent Database) */}
      <CaseLibraryModal 
        isOpen={isCaseLibraryOpen}
        onClose={() => setIsCaseLibraryOpen(false)}
        onOpenBnsSection={(secNum) => {
          setInitialBnsSection(secNum);
          setIsBnsExplorerOpen(true);
        }}
        onOpenBnssSection={(secNum) => {
          setInitialBnssSection(secNum);
          setIsBnssExplorerOpen(true);
        }}
      />

      {/* BNS Section Explorer Modal (Direct Structured Access) */}
      <BnsExplorerModal 
        isOpen={isBnsExplorerOpen}
        onClose={() => {
          setIsBnsExplorerOpen(false);
          setInitialBnsSection(null);
        }}
        initialSectionNumber={initialBnsSection}
      />

      {/* BNSS Section Explorer Modal (Direct Structured Access) */}
      <BnssExplorerModal 
        isOpen={isBnssExplorerOpen}
        onClose={() => {
          setIsBnssExplorerOpen(false);
          setInitialBnssSection(null);
        }}
        initialSectionNumber={initialBnssSection}
      />

      {/* BSA Section Explorer Modal (Direct Structured Access) */}
      <BsaExplorerModal 
        isOpen={isBsaExplorerOpen}
        onClose={() => {
          setIsBsaExplorerOpen(false);
          setInitialBsaSection(null);
        }}
        initialSectionNumber={initialBsaSection}
      />

      {/* BNS Section Comparison Modal (Side-by-Side Structured Comparison) */}
      <BnsCompareModal 
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
      />

      {/* About Modal */}
      <AboutModal 
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />

      {/* Guided E-FIR Assistant Modal */}
      <EFIRAssistantModal 
        isOpen={isEFIRAssistantOpen}
        onClose={() => setIsEFIRAssistantOpen(false)}
      />

      {/* Criminal Case Analyzer Modal (Three-Law Semantic Synthesis: BNS + BNSS + BSA) */}
      <CriminalCaseAnalyzerModal 
        isOpen={isCaseAnalyzerOpen}
        onClose={() => setIsCaseAnalyzerOpen(false)}
      />

      {/* Evidence Timeline Builder Modal (Chronology, Extraction & Discrepancies) */}
      <EvidenceTimelineModal 
        isOpen={isTimelineOpen}
        onClose={() => setIsTimelineOpen(false)}
        currentLang={currentLang}
      />

      {/* What Should I Do Right Now? (Interactive Emergency & Legal Action Checklists) */}
      <ActionChecklistsModal
        isOpen={isActionChecklistsOpen}
        onClose={() => setIsActionChecklistsOpen(false)}
        currentLang={currentLang}
        onSelectLang={setCurrentLang}
        onOpenEFIRAssistant={handleOpenEFIRAssistant}
        onOpenAskVidhi={handleOpenAskVidhi}
      />

      {/* Cold-Start Waking Up Banner */}
      {coldStartMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-[9999] max-w-sm rounded-xl border border-amber-500/30 bg-slate-900/95 px-4 py-3 text-sm text-amber-100 shadow-lg backdrop-blur"
        >
          {coldStartMessage}
        </div>
      )}

    </div>
  );
}
