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
import { BnsCompareModal } from './components/BnsCompareModal';
import { authService } from './services/auth';
import { Landmark } from 'lucide-react';

export default function App() {
  const [currentLang, setCurrentLang] = useState('en');
  const [user, setUser] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [authModalMessage, setAuthModalMessage] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);
  const [askVidhiTab, setAskVidhiTab] = useState('ask');

  const [isConstitutionDocOpen, setIsConstitutionDocOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isAskVidhiOpen, setIsAskVidhiOpen] = useState(false);
  const [isLegalSourcesOpen, setIsLegalSourcesOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isBnsExplorerOpen, setIsBnsExplorerOpen] = useState(false);
  const [isBnssExplorerOpen, setIsBnssExplorerOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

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

    // Handle Google OAuth Callback in URL (e.g. ?code=... or ?error=...)
    const urlParams = new URLSearchParams(window.location.search);
    const oauthCode = urlParams.get('code');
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
      authService.exchangeGoogleCode(oauthCode)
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

    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  const handleMouseMove = useCallback((e) => {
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
      className="relative min-h-screen w-full bg-[#080C14] text-[#F7F4EB] overflow-x-hidden font-sans selection:bg-amber-900/40 selection:text-amber-100"
    >
      
      {/* 
        ==================================================
        1. HERO — FULL SCREEN IMMERSIVE CINEMATIC VIEWPORT
        ==================================================
      */}
      <section className="relative h-screen w-full overflow-hidden flex flex-col justify-between">
        
        {/* LAYER 1: SUPREME COURT BACKGROUND (Clearly Visible & Cinematic) */}
        <div className="absolute inset-[-20px] z-0 overflow-hidden pointer-events-none">
          <img 
            src="/assets/supremecourt.png" 
            alt="Supreme Court of India"
            style={{
              transform: `translate3d(${bgShiftX}px, ${bgShiftY}px, 0) scale(${isLoaded ? 1.0 : 1.04})`,
              transition: isLoaded 
                ? 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)' 
                : 'transform 1.8s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="w-full h-full object-cover object-center filter brightness-[0.88] contrast-[1.05]"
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
        <div className="absolute top-24 right-6 sm:right-12 z-10 hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel-subtle text-legal-ivory/70 border border-white/10 animate-fade-in pointer-events-none shadow-md">
          <Landmark className="w-3.5 h-3.5 text-legal-gold" />
          <span className="text-[10px] font-mono uppercase tracking-[0.25em]">
            SUPREME COURT OF INDIA
          </span>
        </div>

        {/* 
          ==================================================
          2. TOP NAVIGATION WITH USER AUTH
          ==================================================
        */}
        <Navbar 
          currentLang={currentLang}
          onSelectLang={setCurrentLang}
          onOpenAskVidhi={() => handleProtectedAskVidhi('ask')}
          onOpenLegalSources={() => setIsLegalSourcesOpen(true)}
          onOpenAbout={() => setIsAboutOpen(true)}
          onOpenBnsExplorer={() => setIsBnsExplorerOpen(true)}
          onOpenBnssExplorer={() => setIsBnssExplorerOpen(true)}
          onOpenCompare={() => setIsCompareOpen(true)}
          user={user}
          onOpenAuth={() => {
            setAuthModalMessage(null);
            setIsAuthModalOpen(true);
          }}
          onOpenProfile={() => setIsProfileOpen(true)}
          onLogout={handleLogout}
        />

        {/* 
          ==================================================
          3. MAIN HERO COMPOSITION (LAYER 2 & LAYER 3)
          ==================================================
        */}
        <div className="relative z-20 max-w-7xl w-full mx-auto px-4 sm:px-8 pt-24 sm:pt-28 pb-6 sm:pb-10 flex-1 flex flex-col justify-end">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end w-full">
            
            {/* LAYER 2: Lower-Left Editorial Headline & Hero Content */}
            <div className="lg:col-span-7 xl:col-span-8 flex flex-col justify-end">
              <HeroContent 
                currentLang={currentLang}
                onOpenAskVidhi={handleProtectedAskVidhi}
                onOpenLegalSources={() => setIsLegalSourcesOpen(true)}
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
                  onOpenLegalSources={() => setIsLegalSourcesOpen(true)}
                  mouseOffset={mouseOffset}
                />
              </div>

            </div>

          </div>

          {/* Minimal Bottom Bar / Trust Footnote */}
          <div className="mt-6 pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-legal-ivory/60 font-sans">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
              <span>BNS (358) &amp; BNSS (531) Sections Indexed &amp; Grounded</span>
            </div>

            <div className="flex items-center gap-4">
              <span>BNS · BNSS · BSA · Constitution</span>
              <span>•</span>
              <span className="text-legal-gold/90 font-medium">Vidhi AI Legal Assistant</span>
            </div>
          </div>

        </div>

      </section>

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
          setIsBnsExplorerOpen(true);
        }}
        onOpenBnssExplorer={() => {
          setIsLegalSourcesOpen(false);
          setIsBnssExplorerOpen(true);
        }}
      />

      {/* BNS Section Explorer Modal (Direct Structured Access) */}
      <BnsExplorerModal 
        isOpen={isBnsExplorerOpen}
        onClose={() => setIsBnsExplorerOpen(false)}
      />

      {/* BNSS Section Explorer Modal (Direct Structured Access) */}
      <BnssExplorerModal 
        isOpen={isBnssExplorerOpen}
        onClose={() => setIsBnssExplorerOpen(false)}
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

    </div>
  );
}
