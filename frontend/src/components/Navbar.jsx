import React, { useState, useEffect } from 'react';
import { 
  Scale, 
  Globe, 
  ChevronDown, 
  Menu, 
  ArrowRight, 
  User, 
  LogOut, 
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  Sun,
  Moon
} from 'lucide-react';

export const Navbar = ({ 
  currentLang = 'en', 
  onSelectLang, 
  onOpenAskVidhi, 
  user = null, 
  onOpenAuth, 
  onOpenProfile, 
  onLogout,
  isSidebarCollapsed = false,
  onToggleSidebarCollapse,
  onToggleMobileSidebar,
  theme = 'light',
  onToggleTheme
}) => {
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  // Reset avatar error fallback if user picture or email changes
  useEffect(() => {
    setAvatarError(false);
  }, [user?.picture, user?.email]);

  const languages = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
    { code: 'mr', label: 'Marathi', native: 'मराठी' },
  ];

  const activeLanguage = languages.find(l => l.code === currentLang) || languages[0];

  const getUserInitials = (name) => {
    if (!name) return 'V';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-16 z-40 px-4 sm:px-6 bg-[#070A0F]/90 border-b border-white/10 backdrop-blur-md transition-all duration-300 flex items-center justify-between">
      
      {/* ──────────────────────────────────────────────────────────── */}
      {/* LEFT: SIDEBAR TOGGLE & BRAND LOGO                            */}
      {/* ──────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 sm:gap-4">
        
        {/* Mobile Hamburger Toggle (< md) */}
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          className="flex md:hidden items-center justify-center min-w-[44px] min-h-[44px] p-2 rounded-xl glass-panel-subtle text-legal-ivory hover:text-white border border-white/10 hover:border-amber-400/30 transition-colors"
          aria-label="Toggle Navigation Drawer"
          title="Open Navigation Menu"
        >
          <Menu className="w-5 h-5 text-legal-gold" />
        </button>

        {/* Desktop & Tablet Sidebar Collapse Toggle (md+) */}
        <button
          type="button"
          onClick={onToggleSidebarCollapse}
          className="hidden md:flex items-center justify-center min-w-[44px] min-h-[44px] p-2 rounded-xl glass-panel-subtle text-legal-ivory hover:text-white border border-white/10 hover:border-amber-400/30 transition-all group"
          aria-label={isSidebarCollapsed ? "Expand Sidebar Navigation" : "Collapse Sidebar Navigation"}
          title={isSidebarCollapsed ? "Expand Sidebar (Ctrl+B)" : "Collapse Sidebar"}
        >
          {isSidebarCollapsed ? (
            <PanelLeftOpen className="w-5 h-5 text-legal-gold group-hover:scale-105 transition-transform" />
          ) : (
            <PanelLeftClose className="w-5 h-5 text-legal-ivory/80 group-hover:text-legal-gold transition-colors" />
          )}
        </button>

        {/* VIDHI Brand Logo */}
        <div 
          className="flex items-center gap-3 cursor-pointer group" 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500/20 via-amber-900/10 to-transparent border border-amber-500/30 flex items-center justify-center text-amber-200 shadow-md group-hover:border-amber-400/50 transition-all duration-300">
            <Scale className="w-4 h-4 text-legal-gold" />
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-serif text-xl sm:text-2xl font-bold tracking-[0.16em] text-legal-ivory">
                VIDHI
              </span>
              <span className="text-[9px] uppercase font-mono tracking-widest px-1.5 py-0.2 rounded bg-amber-400/10 text-legal-gold border border-amber-400/20">
                AI
              </span>
            </div>
            <span className="text-[11px] uppercase font-sans tracking-[0.18em] text-legal-ivory/75 hidden sm:inline">
              Legal Assistant
            </span>
          </div>
        </div>

      </div>

      {/* ──────────────────────────────────────────────────────────── */}
      {/* RIGHT: LANGUAGE + USER AUTH + ASK VIDHI CTA                  */}
      {/* ──────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        
        {/* Theme Toggle (Dark / Light Mode) */}
        <button
          type="button"
          onClick={onToggleTheme}
          className="flex items-center justify-center min-w-[44px] min-h-[44px] p-2 rounded-full glass-panel-subtle text-legal-ivory/90 hover:text-legal-ivory hover:border-amber-400/30 transition-all duration-200 border border-white/10"
          aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-legal-gold" />
          ) : (
            <Moon className="w-4 h-4 text-legal-gold" />
          )}
        </button>

        {/* Language Selector Dropdown (Keyboard Accessible) */}
        <div
          className="relative"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setLangDropdownOpen(false);
          }}
        >
          <button 
            type="button"
            onClick={() => setLangDropdownOpen(!langDropdownOpen)}
            className="flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-full glass-panel-subtle text-xs text-legal-ivory/95 hover:text-legal-ivory hover:border-amber-400/30 transition-all duration-200 border border-white/10"
            aria-label="Select Language"
            aria-haspopup="listbox"
            aria-expanded={langDropdownOpen}
          >
            <Globe className="w-4 h-4 text-legal-gold" />
            <span className="font-medium hidden sm:inline">{activeLanguage.native}</span>
            <span className="font-mono text-xs uppercase sm:hidden">{activeLanguage.code}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-legal-ivory/75 transition-transform duration-200 ${langDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {langDropdownOpen && (
            <div 
              role="listbox"
              aria-label="Available languages"
              className="absolute right-0 mt-2 w-40 py-1.5 rounded-xl glass-panel border border-white/15 shadow-2xl shadow-black/80 z-50 animate-fade-in bg-[#0B0F17]"
              onMouseLeave={() => setLangDropdownOpen(false)}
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
                  className={`w-full min-h-[44px] px-3.5 py-2 text-left text-xs flex items-center justify-between transition-colors ${
                    currentLang === lang.code 
                      ? 'text-legal-gold bg-amber-500/15 font-semibold' 
                      : 'text-legal-ivory/90 hover:text-legal-ivory hover:bg-white/5'
                  }`}
                >
                  <span>{lang.native}</span>
                  <span className="text-xs font-mono text-legal-ivory/70 uppercase">{lang.code}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* User Authenticated State or Sign In Button */}
        {user ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              className="flex items-center gap-2 pl-1.5 pr-2.5 sm:pr-3 py-1 rounded-full glass-panel border border-amber-400/30 hover:border-amber-400/60 transition-all shadow-md"
            >
              {user.picture && !avatarError ? (
                <img 
                  src={user.picture} 
                  alt={user.name || "User"} 
                  referrerPolicy="no-referrer"
                  crossOrigin="anonymous"
                  onError={() => setAvatarError(true)}
                  className="w-7 h-7 rounded-full object-cover border border-amber-400/40 shrink-0"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 text-legal-obsidian font-bold text-xs flex items-center justify-center shadow-sm shrink-0">
                  {getUserInitials(user.name)}
                </div>
              )}

              <div className="flex items-center gap-1">
                <span className="text-xs font-semibold text-legal-ivory max-w-[80px] sm:max-w-[110px] truncate hidden sm:inline">
                  {user.name.split(' ')[0]}
                </span>
                <ChevronDown className={`w-3 h-3 text-legal-ivory/60 transition-transform ${userDropdownOpen ? 'rotate-180' : ''}`} />
              </div>
            </button>

            {/* User Dropdown Menu */}
            {userDropdownOpen && (
              <div 
                className="absolute right-0 mt-2 w-56 py-2 rounded-2xl glass-panel border border-white/15 shadow-2xl z-50 animate-fade-in divide-y divide-white/10 bg-[#0B0F17]"
                onMouseLeave={() => setUserDropdownOpen(false)}
              >
                <div className="px-4 py-2.5">
                  <p className="text-xs font-bold text-legal-ivory truncate">{user.name}</p>
                  <p className="text-[11px] text-legal-ivory/60 truncate font-mono">{user.email}</p>
                  <span className="inline-block mt-1 text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                    {user.provider === 'google' ? 'Google Account' : 'Verified Member'}
                  </span>
                </div>

                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      setUserDropdownOpen(false);
                      if (onOpenProfile) onOpenProfile();
                    }}
                    className="w-full px-4 py-2 text-left text-xs text-legal-ivory/90 hover:text-legal-gold hover:bg-white/5 flex items-center gap-2 transition-colors"
                  >
                    <User className="w-3.5 h-3.5 text-legal-gold" />
                    <span>View Profile &amp; Account</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onOpenAskVidhi();
                    }}
                    className="w-full px-4 py-2 text-left text-xs text-legal-ivory/90 hover:text-legal-gold hover:bg-white/5 flex items-center gap-2 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-legal-gold" />
                    <span>Ask Vidhi Legal Assistant</span>
                  </button>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onLogout();
                    }}
                    className="w-full px-4 py-2 text-left text-xs text-red-300 hover:text-red-200 hover:bg-red-950/30 flex items-center gap-2 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5 text-red-400" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full glass-panel-subtle hover:bg-white/10 text-xs font-medium text-legal-ivory hover:text-white border border-white/15 hover:border-amber-400/35 transition-all"
          >
            <User className="w-3.5 h-3.5 text-legal-gold" />
            <span>Sign In</span>
          </button>
        )}

        {/* Secondary Top-bar Ask Vidhi Shortcut (Hero holds the primary CTA) */}
        <button 
          type="button"
          onClick={onOpenAskVidhi}
          className="hidden sm:flex group relative items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full glass-panel-subtle hover:bg-amber-500/15 text-legal-ivory border border-amber-400/35 hover:border-amber-400/60 text-xs font-medium tracking-wide transition-all duration-200"
        >
          <Sparkles className="w-3 h-3 text-legal-obsidian" />
          <span className="hidden sm:inline">Ask Vidhi</span>
          <ArrowRight className="w-3 h-3 text-legal-obsidian group-hover:translate-x-0.5 transition-transform" />
        </button>

      </div>

    </header>
  );
};
