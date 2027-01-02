import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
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
import { LandingSections } from './components/LandingSections';
import { authService } from './services/auth';
import { onColdStartNotice } from './services/apiClient';
import { Landmark, ChevronDown } from 'lucide-react';

export default function App() {
  const { t, i18n } = useTranslation();
  const [currentLang, setCurrentLang] = useState(() => {
    try {
      const saved = localStorage.getItem('vidhi_lang');
      if (saved && ['en', 'hi', 'mr'].includes(saved)) return saved;
    } catch {}
    return i18n.language || 'en';
  });
  const [user, setUser] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [authModalMessage, setAuthModalMessage] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);
  const [askVidhiTab, setAskVidhiTab] = useState('ask');
  const [coldStartMessage, setColdStartMessage] = useState(null);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 40) setHasScrolled(true);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Theme state (Warm Alabaster & Antique Gold light mode by default)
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

  // Sync html lang attribute, i18next language, and localStorage
  useEffect(() => {
    const lang = currentLang || 'en';
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('vidhi_lang', lang);
    } catch {}
    if (i18n.language !== lang) {
      i18n.changeLanguage(lang);
    }
  }, [currentLang, i18n]);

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

  // Layer 1 Background Parallax (max 0.15 speed, desktop only, disabled under reduced motion)
  const isDesktopPointer = typeof window !== 'undefined' && window.innerWidth >= 768;
  const bgShiftX = isDesktopPointer ? (mouseOffset.x * -0.14).toFixed(2) : '0';
  const bgShiftY = isDesktopPointer ? (mouseOffset.y * -0.14).toFixed(2) : '0';

  // Layer 3 Card Parallax
  const cardShiftX = isDesktopPointer ? (mouseOffset.x * 0.28).toFixed(2) : '0';
  const cardShiftY = isDesktopPointer ? (mouseOffset.y * 0.28).toFixed(2) : '0';

  // Layer 3 Legal Sources Card Parallax
  const sourceShiftX = isDesktopPointer ? (mouseOffset.x * 0.18).toFixed(2) : '0';
  const sourceShiftY = isDesktopPointer ? (mouseOffset.y * 0.18).toFixed(2) : '0';

  return (
    <div 
      onMouseMove={handleMouseMove}
      style={{ backgroundColor: 'var(--canvas)', color: 'var(--text)' }}
      className="relative min-h-screen w-full overflow-x-clip paper-grain-bg font-sans selection:bg-[#E8A860]/30"
    >
      {/* Top Terracotta Reading-Progress Bar */}
      <div
        aria-hidden="true"
        style={{ width: `${scrollProgress}%`, zIndex: 'var(--z-toast)' }}
        className="fixed top-0 left-0 h-[3px] bg-[var(--accent-clay)] pointer-events-none transition-[width] duration-75"
      />
      {/* 
        ==================================================
        1. FLOATING HORIZONTAL TOP NAVIGATION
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
        theme={theme}
        onToggleTheme={handleToggleTheme}
        activeModule={activeModule}
        onNavigateHome={handleNavigateHome}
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
        2. MAIN VIEWPORT, HERO & EDITORIAL LANDING SECTIONS
        ==================================================
      */}
      <main className="relative w-full flex flex-col">
        <section className="relative min-h-[100svh] w-full overflow-hidden flex flex-col justify-between pt-[calc(4.5rem+24px)] pb-6">
          
          {/* LAYER 1: SUPREME COURT BACKGROUND (Contained cleanly, no edge bleed) */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <img 
              src="/assets/supremecourt.png" 
              alt="Supreme Court of India"
              style={{
                transform: `translate3d(${bgShiftX}px, ${bgShiftY}px, 0) scale(${isLoaded ? 1.0 : 1.02})`,
                transition: isLoaded 
                  ? 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)' 
                  : 'transform 1.2s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="w-full h-full object-cover object-[center_32%] sm:object-[center_35%] lg:object-[center_38%] brightness-[0.82] contrast-[1.06]"
              loading="eager"
            />

            {/* Cream / Deep-Ink Left-to-Right Scrim */}
            <div className="absolute inset-0 hero-charcoal-scrim pointer-events-none" />

            {/* Decorative Blush Organic Shape behind left hero text */}
            <svg
              aria-hidden="true"
              viewBox="0 0 700 700"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -left-24 -top-12 w-[min(78vw,680px)] h-[min(92vh,680px)] opacity-45"
            >
              <path
                d="M95,60 C235,10 420,45 525,165 C625,280 610,465 490,575 C370,685 170,670 65,550 C-35,435 -25,115 95,60 Z"
                fill="var(--surface-tint)"
              />
            </svg>

            {/* Decorative Sandy Brown Organic Shape at right edge */}
            <svg
              aria-hidden="true"
              viewBox="0 0 500 600"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -right-24 top-16 w-[min(45vw,420px)] h-[min(75vh,520px)] opacity-35 dark:opacity-20"
            >
              <path
                d="M280,35 C395,15 485,120 485,260 C485,410 410,555 275,575 C150,595 45,495 35,345 C25,195 165,55 280,35 Z"
                fill="var(--accent-sand)"
              />
            </svg>
          </div>

          {/* Supreme Court Architectural Landmark Label */}
          <div
            style={{ zIndex: 'var(--z-content)' }}
            className="relative max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex justify-end pointer-events-none"
          >
            <div className="hidden md:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-pill text-xs font-mono uppercase tracking-[0.16em] text-[var(--ink)]">
              <Landmark className="w-3.5 h-3.5 text-[var(--primary)]" />
              <span>{t('hero.supremeCourt')}</span>
            </div>
          </div>

          {/* MAIN HERO COMPOSITION (LAYER 2 & LAYER 3) */}
          <div
            style={{ zIndex: 'var(--z-content)' }}
            className="relative max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-4 flex-1 flex flex-col justify-center"
          >
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full">
              
              {/* LAYER 2: Editorial Headline & Hero Content */}
              <div className="lg:col-span-7 xl:col-span-8 flex flex-col justify-center">
                <HeroContent 
                  currentLang={currentLang}
                  onOpenAskVidhi={handleOpenAskVidhi}
                  onOpenLegalSources={handleOpenLegalSources}
                  mouseOffset={mouseOffset}
                />
              </div>

              {/* LAYER 3: Floating Constitution Card & Legal Sources Card */}
              <div className="lg:col-span-5 xl:col-span-4 flex flex-col sm:flex-row lg:flex-col items-center lg:items-end gap-4 justify-end">
                
                {/* Floating Constitution of India Visual Card */}
                <div 
                  style={{
                    transform: `translate3d(${cardShiftX}px, ${cardShiftY}px, 0)`,
                    transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
                  }}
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
                  className="w-full sm:w-auto lg:w-full flex justify-center lg:justify-end"
                >
                  <LegalSourcesCard 
                    onOpenLegalSources={handleOpenLegalSources}
                    mouseOffset={mouseOffset}
                  />
                </div>

              </div>

            </div>

            {/* Vermilion Scroll Cue Line + Traveling Dot (hides after first scroll) */}
            <div
              className={`mt-6 flex justify-center transition-opacity duration-300 ${
                hasScrolled ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            >
              <div className="flex flex-col items-center gap-1.5 text-[13px] font-mono uppercase tracking-[0.08em] text-[var(--ink-2)]">
                <span>{t('hero.scroll')}</span>
                <div className="relative w-px h-10 bg-[var(--vermilion)]/35" aria-hidden="true">
                  <span className="scroll-dot absolute -left-[3px] top-0 w-[7px] h-[7px] rounded-full bg-[var(--vermilion)]" />
                </div>
              </div>
            </div>

          </div>

        </section>

        {/* b–h) Editorial Landing Sections */}
        <LandingSections
          onOpenAskVidhi={handleOpenAskVidhi}
          onOpenBnsExplorer={handleOpenBnsExplorer}
          onOpenBnssExplorer={handleOpenBnssExplorer}
          onOpenBsaExplorer={handleOpenBsaExplorer}
          onOpenCompare={handleOpenCompare}
          onOpenCaseAnalyzer={handleOpenCaseAnalyzer}
          onOpenActionChecklists={handleOpenActionChecklists}
          onOpenCaseLibrary={handleOpenCaseLibrary}
          onOpenLegalSources={handleOpenLegalSources}
          onOpenAbout={handleOpenAbout}
        />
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

      {/* Cold-Start Waking Up Toast (bottom-center mobile, top-right desktop) */}
      {coldStartMessage && (
        <div
          role="status"
          aria-live="polite"
          style={{ zIndex: 'var(--z-toast)' }}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 md:translate-x-0 md:left-auto md:bottom-auto md:top-20 md:right-4 w-full max-w-[calc(100%-24px)] sm:max-w-sm rounded-2xl glass-panel border border-[var(--accent)]/40 px-4 py-3 text-sm text-[var(--ink)] shadow-lg"
        >
          {coldStartMessage}
        </div>
      )}

    </div>
  );
}
