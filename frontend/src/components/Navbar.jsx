import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Scale,
  Globe,
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  User,
  LogOut,
  Sparkles,
  Sun,
  Moon,
  AlertCircle,
} from 'lucide-react';

export const Navbar = ({
  currentLang = 'en',
  onSelectLang,
  onOpenAskVidhi,
  user = null,
  onOpenAuth,
  onOpenProfile,
  onLogout,
  theme = 'light',
  onToggleTheme,
  activeModule = 'home',
  onNavigateHome,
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
  onOpenLegalSources,
}) => {
  const { t } = useTranslation();
  const [openMenu, setOpenMenu] = useState(null); // 'codes' | 'tools' | null
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState({ codes: true, tools: false });
  const [avatarError, setAvatarError] = useState(false);

  const navRef = useRef(null);
  const desktopNavRef = useRef(null);
  const codesTriggerRef = useRef(null);
  const toolsTriggerRef = useRef(null);
  const hoverCloseTimer = useRef(null);
  const [underlineStyle, setUnderlineStyle] = useState({ left: 0, width: 0, opacity: 0 });

  useEffect(() => {
    setAvatarError(false);
  }, [user?.picture, user?.email]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null);
        setLangDropdownOpen(false);
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Close mobile drawer on Escape
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setMobileDrawerOpen(false);
        setLangDropdownOpen(false);
        setUserDropdownOpen(false);
        if (openMenu === 'codes') {
          setOpenMenu(null);
          codesTriggerRef.current?.focus();
        } else if (openMenu === 'tools') {
          setOpenMenu(null);
          toolsTriggerRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [openMenu]);

  // Lock body scroll only when mobile drawer is open
  useEffect(() => {
    if (mobileDrawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileDrawerOpen]);

  const languages = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
    { code: 'mr', label: 'Marathi', native: 'मराठी' },
  ];
  const activeLanguage = languages.find((l) => l.code === currentLang) || languages[0];

  const getUserInitials = (name) => {
    if (!name) return 'V';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  const statutoryItems = [
    { id: 'bns', label: t('nav.bnsExplorer'), badge: '358', action: () => onOpenBnsExplorer?.(null) },
    { id: 'bnss', label: t('nav.bnssExplorer'), badge: '531', action: () => onOpenBnssExplorer?.(null) },
    { id: 'bsa', label: t('nav.bsaExplorer'), badge: '170', action: () => onOpenBsaExplorer?.(null) },
    { id: 'compare', label: t('nav.compareSections'), badge: null, action: onOpenCompare },
  ];

  const toolItems = [
    { id: 'checklists', label: t('nav.checklists'), badge: t('nav.sos'), action: onOpenActionChecklists },
    { id: 'analyzer', label: t('nav.caseAnalyzer'), badge: null, action: onOpenCaseAnalyzer },
    { id: 'timeline', label: t('nav.timelineBuilder'), badge: null, action: onOpenTimeline },
    { id: 'efir', label: t('nav.efirGuide'), badge: null, action: onOpenEFIRAssistant },
    { id: 'caselib', label: t('nav.caseLibrary'), badge: null, action: onOpenCaseLibrary },
    { id: 'sources', label: t('nav.legalSources'), badge: null, action: onOpenLegalSources },
  ];

  const isCodesActive = statutoryItems.some((i) => i.id === activeModule);
  const isToolsActive = toolItems.some((i) => i.id === activeModule);

  const moveUnderlineTo = (el) => {
    if (!el || !desktopNavRef.current) return;
    const navRect = desktopNavRef.current.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    setUnderlineStyle({
      left: elRect.left - navRect.left + 10,
      width: Math.max(16, elRect.width - 20),
      opacity: 1,
    });
  };

  useEffect(() => {
    if (!desktopNavRef.current) return;
    const activeEl = desktopNavRef.current.querySelector('[data-nav-active="true"]');
    if (activeEl) {
      moveUnderlineTo(activeEl);
    } else {
      setUnderlineStyle((prev) => ({ ...prev, opacity: 0 }));
    }
  }, [activeModule]);

  const handleMenuMouseEnter = (key) => {
    if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current);
    setOpenMenu(key);
  };

  const handleMenuMouseLeave = () => {
    hoverCloseTimer.current = setTimeout(() => setOpenMenu(null), 130);
  };

  const handleDropdownKeyDown = (e, menuKey, triggerRef) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const container = e.currentTarget;
      const items = Array.from(container.querySelectorAll('[role="menuitem"]'));
      if (!items.length) return;
      const idx = items.indexOf(document.activeElement);
      const nextIdx = e.key === 'ArrowDown'
        ? (idx + 1) % items.length
        : (idx - 1 + items.length) % items.length;
      items[nextIdx]?.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpenMenu(null);
      triggerRef.current?.focus();
    }
  };

  const triggerAction = (fn) => {
    setOpenMenu(null);
    setMobileDrawerOpen(false);
    fn?.();
  };

  const navLinkClass = (active) =>
    `min-h-[44px] px-2.5 lg:px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-150 flex items-center gap-1 whitespace-nowrap relative ${
      active
        ? 'text-[var(--vermilion)] font-semibold'
        : 'text-[var(--ink)] hover:text-[var(--vermilion)]'
    }`;

  return (
    <>
      <header
        ref={navRef}
        style={{ zIndex: 'var(--z-nav)' }}
        className="fixed top-3 left-3 right-3 max-w-[calc(100vw-24px)] box-border min-w-0 min-h-[56px] px-3 sm:px-5 rounded-[20px] frosted-bar transition-colors duration-200 flex items-center justify-between gap-3"
      >
        {/* LEFT: BRAND LOGO */}
        <button
          type="button"
          onClick={() => {
            triggerAction(onNavigateHome);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2.5 min-h-[44px] pr-2 rounded-xl text-left shrink-0"
          aria-label="VIDHI Home"
        >
          <div className="w-9 h-9 rounded-xl bg-[var(--primary)]/12 border border-[var(--primary)]/25 flex items-center justify-center shrink-0">
            <Scale className="w-4 h-4 text-[var(--primary)]" />
          </div>
          <div className="flex flex-col leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="font-serif text-xl font-bold tracking-[0.14em] text-[var(--text-heading)]">
                VIDHI
              </span>
              <span className="text-xs font-mono font-semibold px-1.5 py-0.5 rounded bg-[var(--accent)]/12 text-[var(--accent)] border border-[var(--accent)]/25">
                AI
              </span>
            </div>
            <span className="text-xs text-[var(--ink-muted)] hidden 2xl:inline">
              {t('nav.brandSub')}
            </span>
          </div>
        </button>

        {/* CENTER: HORIZONTAL DESKTOP NAVIGATION (lg+ >= 1024px) */}
        <nav
          ref={desktopNavRef}
          aria-label="Primary Navigation"
          onMouseLeave={() => {
            const activeEl = desktopNavRef.current?.querySelector('[data-nav-active="true"]');
            if (activeEl) moveUnderlineTo(activeEl);
            else setUnderlineStyle((p) => ({ ...p, opacity: 0 }));
          }}
          className="hidden lg:flex items-center justify-center gap-0.5 xl:gap-1 min-w-0 flex-1 relative"
        >
          {/* Sliding Vermilion Underline */}
          <span
            aria-hidden="true"
            style={{
              transform: `translateX(${underlineStyle.left}px)`,
              width: `${underlineStyle.width}px`,
              opacity: underlineStyle.opacity,
            }}
            className="pointer-events-none absolute bottom-1.5 left-0 h-[2px] bg-[var(--vermilion)] transition-all duration-250 ease-out"
          />

          <button
            type="button"
            data-nav-active={activeModule === 'home' ? 'true' : undefined}
            onMouseEnter={(e) => moveUnderlineTo(e.currentTarget)}
            onClick={() => triggerAction(onNavigateHome)}
            className={`${navLinkClass(activeModule === 'home')} hidden xl:flex`}
          >
            <span>{t('nav.home')}</span>
          </button>

          <button
            type="button"
            data-nav-active={activeModule === 'ask' ? 'true' : undefined}
            onMouseEnter={(e) => moveUnderlineTo(e.currentTarget)}
            onClick={() => triggerAction(onOpenAskVidhi)}
            className={`${navLinkClass(activeModule === 'ask')} hidden xl:flex`}
          >
            <span>{t('nav.askVidhi')}</span>
          </button>

          <button
            type="button"
            data-nav-active={activeModule === 'about' ? 'true' : undefined}
            onMouseEnter={(e) => moveUnderlineTo(e.currentTarget)}
            onClick={() => triggerAction(onOpenAbout)}
            className={`${navLinkClass(activeModule === 'about')} hidden xl:flex`}
          >
            <span>{t('nav.about')}</span>
          </button>

          {/* Statutory Codes Dropdown */}
          <div
            className="relative"
            onMouseEnter={(e) => {
              handleMenuMouseEnter('codes');
              moveUnderlineTo(e.currentTarget);
            }}
            onMouseLeave={handleMenuMouseLeave}
          >
            <button
              ref={codesTriggerRef}
              type="button"
              data-nav-active={isCodesActive ? 'true' : undefined}
              aria-haspopup="menu"
              aria-expanded={openMenu === 'codes'}
              onClick={() => setOpenMenu((prev) => (prev === 'codes' ? null : 'codes'))}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setOpenMenu('codes');
                }
              }}
              className={navLinkClass(isCodesActive)}
            >
              <span>{t('nav.statutoryCodes')}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${openMenu === 'codes' ? 'rotate-180' : ''}`} />
            </button>

            {openMenu === 'codes' && (
              <div
                role="menu"
                aria-label={t('nav.statutoryCodes')}
                onKeyDown={(e) => handleDropdownKeyDown(e, 'codes', codesTriggerRef)}
                style={{ zIndex: 'var(--z-nav)' }}
                className="dropdown-clip-reveal absolute left-0 mt-2 w-64 p-2 rounded-[20px] frosted-panel"
              >
                {statutoryItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    onClick={() => triggerAction(item.action)}
                    title={item.label}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-lg text-sm flex items-center justify-between gap-2 text-left transition-colors duration-150 ${
                      activeModule === item.id
                        ? 'bg-[var(--paper-2)] text-[var(--vermilion)] font-semibold'
                        : 'text-[var(--ink)] hover:bg-[var(--paper-2)] hover:text-[var(--vermilion)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="text-[13px] font-mono font-semibold px-2 py-0.5 rounded border border-[var(--ink)]/30 text-[var(--ink)]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Analysis & Tools Dropdown */}
          <div
            className="relative"
            onMouseEnter={(e) => {
              handleMenuMouseEnter('tools');
              moveUnderlineTo(e.currentTarget);
            }}
            onMouseLeave={handleMenuMouseLeave}
          >
            <button
              ref={toolsTriggerRef}
              type="button"
              data-nav-active={isToolsActive ? 'true' : undefined}
              aria-haspopup="menu"
              aria-expanded={openMenu === 'tools'}
              onClick={() => setOpenMenu((prev) => (prev === 'tools' ? null : 'tools'))}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setOpenMenu('tools');
                }
              }}
              className={navLinkClass(isToolsActive)}
            >
              <span>{t('nav.analysisTools')}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${openMenu === 'tools' ? 'rotate-180' : ''}`} />
            </button>

            {openMenu === 'tools' && (
              <div
                role="menu"
                aria-label={t('nav.analysisTools')}
                onKeyDown={(e) => handleDropdownKeyDown(e, 'tools', toolsTriggerRef)}
                style={{ zIndex: 'var(--z-nav)' }}
                className="dropdown-clip-reveal absolute left-0 mt-2 w-72 p-2 rounded-[20px] frosted-panel"
              >
                {/* Show Home / Ask Vidhi / About here on 1024px-1279px so no link is lost */}
                <div className="xl:hidden pb-1.5 mb-1.5 border-b border-[var(--soft-stone)] space-y-0.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => triggerAction(onNavigateHome)}
                    className="w-full min-h-[44px] px-3 py-2 rounded-lg text-sm text-left text-[var(--ink)] hover:bg-[var(--paper-2)] hover:text-[var(--vermilion)]"
                  >
                    {t('nav.home')}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => triggerAction(onOpenAbout)}
                    className="w-full min-h-[44px] px-3 py-2 rounded-lg text-sm text-left text-[var(--ink)] hover:bg-[var(--paper-2)] hover:text-[var(--vermilion)]"
                  >
                    {t('nav.about')}
                  </button>
                </div>
                {toolItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    onClick={() => triggerAction(item.action)}
                    title={item.label}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-lg text-sm flex items-center justify-between gap-2 text-left transition-colors duration-150 ${
                      activeModule === item.id
                        ? 'bg-[var(--paper-2)] text-[var(--vermilion)] font-semibold'
                        : 'text-[var(--ink)] hover:bg-[var(--paper-2)] hover:text-[var(--vermilion)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="text-[13px] font-mono font-bold px-2 py-0.5 rounded bg-[var(--vermilion)] text-white">
                        {item.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

        </nav>

        {/* RIGHT: SOS + THEME TOGGLE + LANGUAGE + USER + PRIMARY ASK VIDHI */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Distinct Brick SOS Pill (lg+) */}
          <button
            type="button"
            onClick={() => triggerAction(onOpenActionChecklists)}
            className="hidden lg:flex items-center justify-center gap-1 min-w-[64px] min-h-[36px] px-2.5 py-1 rounded-full bg-[var(--accent)] hover:opacity-90 text-white text-xs font-bold tracking-wide border border-black/15 transition-opacity duration-150 shrink-0 whitespace-nowrap"
            title={t('nav.checklists')}
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{t('nav.sos')}</span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center justify-center min-w-[44px] min-h-[44px] p-2 rounded-full glass-panel-subtle text-[var(--ink)] hover:text-[var(--primary)] transition-colors duration-150 shrink-0"
            aria-label={theme === 'dark' ? t('nav.lightMode') : t('nav.darkMode')}
            title={theme === 'dark' ? t('nav.lightMode') : t('nav.darkMode')}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[var(--primary)]" />
            ) : (
              <Moon className="w-4 h-4 text-[var(--primary)]" />
            )}
          </button>

          {/* Language Selector */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setLangDropdownOpen((prev) => !prev)}
              className="flex items-center justify-center gap-1.5 min-w-[44px] sm:min-w-[104px] min-h-[44px] px-3 py-2 rounded-full glass-panel-subtle text-xs sm:text-sm text-[var(--ink)] hover:text-[var(--primary)] transition-colors duration-150 shrink-0 whitespace-nowrap"
              aria-label={t('nav.selectLanguage')}
              aria-haspopup="listbox"
              aria-expanded={langDropdownOpen}
            >
              <Globe className="w-4 h-4 text-[var(--primary)]" />
              <span className="font-medium hidden sm:inline">{activeLanguage.native}</span>
              <span className="font-mono text-xs uppercase sm:hidden">{activeLanguage.code}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${langDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {langDropdownOpen && (
              <div
                role="listbox"
                aria-label={t('nav.availableLanguages')}
                style={{ zIndex: 'var(--z-nav)' }}
                className="absolute right-0 mt-2 w-40 py-1.5 rounded-[20px] frosted-panel shadow-xl"
              >
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    role="option"
                    aria-selected={currentLang === lang.code}
                    onClick={() => {
                      onSelectLang(lang.code);
                      setLangDropdownOpen(false);
                    }}
                    className={`w-full min-h-[44px] px-3.5 py-2 text-left text-sm flex items-center justify-between transition-colors ${
                      currentLang === lang.code
                        ? 'text-[var(--primary)] bg-[var(--primary)]/10 font-semibold'
                        : 'text-[var(--ink)] hover:bg-[var(--primary)]/8'
                    }`}
                  >
                    <span>{lang.native}</span>
                    <span className="text-xs font-mono text-[var(--ink-muted)] uppercase">{lang.code}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* User Menu / Sign In (Desktop lg+) */}
          <div className="hidden lg:block relative shrink-0">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen((prev) => !prev)}
                  className="flex items-center justify-center gap-2 min-w-[44px] min-h-[44px] pl-1.5 pr-2.5 xl:pr-3 py-1 rounded-full glass-panel-subtle hover:border-[var(--primary)]/40 transition-all shrink-0"
                  aria-label="User Account Menu"
                >
                  {user.picture && !avatarError ? (
                    <img
                      src={user.picture}
                      alt={user.name || 'User'}
                      referrerPolicy="no-referrer"
                      crossOrigin="anonymous"
                      onError={() => setAvatarError(true)}
                      className="w-7 h-7 rounded-full object-cover border border-[var(--primary)]/30 shrink-0"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-[var(--primary)] text-[var(--primary-ink)] font-bold text-xs flex items-center justify-center shrink-0">
                      {getUserInitials(user.name)}
                    </div>
                  )}
                  <span className="text-xs font-semibold text-[var(--ink)] max-w-[96px] truncate hidden xl:inline">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-[var(--ink-muted)] transition-transform ${userDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {userDropdownOpen && (
                  <div
                    style={{ zIndex: 'var(--z-nav)' }}
                    className="absolute right-0 mt-2 w-56 py-2 rounded-[20px] frosted-panel shadow-xl divide-y divide-[var(--border)]"
                  >
                    <div className="px-4 py-2.5">
                      <p className="text-sm font-bold text-[var(--ink)] truncate">{user.name}</p>
                      <p className="text-xs text-[var(--ink-muted)] truncate font-mono">{user.email}</p>
                    </div>
                    <div className="py-1">
                      <button
                        type="button"
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onOpenProfile?.();
                        }}
                        className="w-full min-h-[44px] px-4 py-2 text-left text-sm text-[var(--ink)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/8 flex items-center gap-2"
                      >
                        <User className="w-4 h-4 text-[var(--primary)]" />
                        <span>{t('nav.viewProfile')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onOpenAskVidhi?.();
                        }}
                        className="w-full min-h-[44px] px-4 py-2 text-left text-sm text-[var(--ink)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/8 flex items-center gap-2"
                      >
                        <Sparkles className="w-4 h-4 text-[var(--primary)]" />
                        <span>{t('nav.askVidhiAssistant')}</span>
                      </button>
                    </div>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onLogout?.();
                        }}
                        className="w-full min-h-[44px] px-4 py-2 text-left text-sm text-[var(--accent)] hover:bg-[var(--accent)]/10 flex items-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{t('nav.signOut')}</span>
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="flex items-center justify-center gap-1.5 min-w-[92px] min-h-[44px] px-3.5 py-2 rounded-full glass-panel-subtle text-xs sm:text-sm font-medium text-[var(--ink)] hover:text-[var(--primary)] transition-colors shrink-0 whitespace-nowrap"
              >
                <User className="w-4 h-4 text-[var(--primary)]" />
                <span>{t('nav.signIn')}</span>
              </button>
            )}
          </div>

          {/* Ask Vidhi Primary Nav Button (Ink & Cream with Sandy Brown Hover, lg+) */}
          <button
            type="button"
            onClick={() => triggerAction(onOpenAskVidhi)}
            className="btn-primary-blush hidden lg:flex items-center justify-center gap-1.5 min-w-[116px] min-h-[44px] px-4 py-2 rounded-full text-sm font-semibold border border-[var(--border-ink)] transition-all duration-150 shrink-0 whitespace-nowrap"
          >
            <span>{t('nav.askVidhi')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Mobile & Tablet Hamburger (< 1024px) */}
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="flex lg:hidden items-center justify-center min-w-[44px] min-h-[44px] p-2 rounded-full glass-panel-subtle text-[var(--ink)] shrink-0"
            aria-label={t('nav.openMenu')}
            aria-expanded={mobileDrawerOpen}
          >
            <Menu className="w-5 h-5 text-[var(--primary)]" />
          </button>
        </div>
      </header>

      {/* MOBILE & TABLET FULL-HEIGHT GLASS DRAWER FROM RIGHT (< 1024px) */}
      {mobileDrawerOpen && (
        <div style={{ zIndex: 'var(--z-drawer)' }} className="lg:hidden fixed inset-0 flex justify-end">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-sm"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile Navigation"
            className="relative w-80 max-w-[88vw] h-full frosted-panel rounded-l-[20px] rounded-r-none flex flex-col overflow-y-auto pb-[max(1rem,env(safe-area-inset-bottom))] pr-[env(safe-area-inset-right)]"
          >
            <div className="p-4 border-b border-[var(--border)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-[var(--primary)]" />
                <span className="font-serif text-lg font-bold tracking-wider text-[var(--text-heading)]">
                  VIDHI
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[var(--ink)] hover:bg-[var(--ink)]/5"
                aria-label="Close Navigation Drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 p-4 space-y-2">
              <button
                type="button"
                onClick={() => triggerAction(onNavigateHome)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl text-left text-base font-medium text-[var(--ink)] hover:bg-[var(--primary)]/10"
              >
                {t('nav.home')}
              </button>
              <button
                type="button"
                onClick={() => triggerAction(onOpenAskVidhi)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl text-left text-base font-semibold bg-[var(--primary)] text-[var(--primary-ink)]"
              >
                {t('nav.askVidhi')}
              </button>
              <button
                type="button"
                onClick={() => triggerAction(onOpenAbout)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl text-left text-base font-medium text-[var(--ink)] hover:bg-[var(--primary)]/10"
              >
                {t('nav.about')}
              </button>

              {/* Accordion: Statutory Codes */}
              <div className="pt-2 border-t border-[var(--border)]">
                <button
                  type="button"
                  aria-expanded={mobileAccordion.codes}
                  onClick={() => setMobileAccordion((p) => ({ ...p, codes: !p.codes }))}
                  className="w-full min-h-[44px] px-3 py-2 flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)] font-semibold"
                >
                  <span>{t('nav.statutoryCodes')}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${mobileAccordion.codes ? 'rotate-180' : ''}`} />
                </button>
                {mobileAccordion.codes && (
                  <div className="space-y-1 pl-2">
                    {statutoryItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => triggerAction(item.action)}
                        className="w-full min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between text-sm text-[var(--ink)] hover:bg-[var(--primary)]/10"
                      >
                        <span>{item.label}</span>
                        {item.badge && (
                          <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-[var(--primary)]/12 text-[var(--primary)]">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Accordion: Analysis & Tools */}
              <div className="pt-2 border-t border-[var(--border)]">
                <button
                  type="button"
                  aria-expanded={mobileAccordion.tools}
                  onClick={() => setMobileAccordion((p) => ({ ...p, tools: !p.tools }))}
                  className="w-full min-h-[44px] px-3 py-2 flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)] font-semibold"
                >
                  <span>{t('nav.analysisTools')}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${mobileAccordion.tools ? 'rotate-180' : ''}`} />
                </button>
                {mobileAccordion.tools && (
                  <div className="space-y-1 pl-2">
                    {toolItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => triggerAction(item.action)}
                        className="w-full min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between text-sm text-[var(--ink)] hover:bg-[var(--primary)]/10"
                      >
                        <span>{item.label}</span>
                        {item.badge && (
                          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-[var(--accent)] text-white">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* SOS & Account in Mobile Drawer */}
              <div className="pt-3 border-t border-[var(--border)] space-y-2">
                <button
                  type="button"
                  onClick={() => triggerAction(onOpenActionChecklists)}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-bold flex items-center justify-center gap-2"
                >
                  <AlertCircle className="w-4 h-4" />
                  <span>{t('nav.sosFull')}</span>
                </button>
                {user ? (
                  <button
                    type="button"
                    onClick={() => triggerAction(onOpenProfile)}
                    className="w-full min-h-[44px] px-4 py-2 rounded-xl glass-panel-subtle text-sm font-medium text-[var(--ink)]"
                  >
                    {t('nav.profile')} ({user.name.split(' ')[0]})
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => triggerAction(onOpenAuth)}
                    className="w-full min-h-[44px] px-4 py-2 rounded-xl glass-panel-subtle text-sm font-medium text-[var(--ink)]"
                  >
                    {t('nav.signIn')}
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
