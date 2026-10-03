import React, { useState, useEffect } from 'react';
import { 
  Scale, 
  Globe, 
  ChevronDown, 
  Menu, 
  X, 
  ArrowRight, 
  User, 
  LogOut, 
  Sparkles 
} from 'lucide-react';

export const Navbar = ({ 
  currentLang, 
  onSelectLang, 
  onOpenAskVidhi, 
  onOpenLegalSources,
  onOpenAbout,
  onOpenBnsExplorer,
  onOpenBnssExplorer,
  onOpenCompare,
  user,
  onOpenAuth,
  onOpenProfile,
  onLogout
}) => {
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
    <header className="fixed top-0 left-0 right-0 z-40 px-4 sm:px-8 pt-5 pb-2 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand / Logo */}
        <div className="flex items-center gap-3.5 group cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 via-amber-900/10 to-transparent border border-amber-500/30 flex items-center justify-center text-amber-200 shadow-lg shadow-black/40 group-hover:border-amber-400/50 transition-all duration-300">
            <Scale className="w-5 h-5 text-legal-gold" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-serif text-2xl font-bold tracking-[0.18em] text-legal-ivory">
                VIDHI
              </span>
              <span className="text-[9px] uppercase font-mono tracking-widest px-1.5 py-0.5 rounded bg-amber-400/10 text-legal-gold border border-amber-400/20">
                AI
              </span>
            </div>
            <span className="text-[10px] uppercase font-sans tracking-[0.22em] text-legal-ivory/50">
              Legal Assistant
            </span>
          </div>
        </div>

        {/* Center Navigation Links (Desktop) */}
        <nav className="hidden md:flex items-center gap-1 px-4 py-1.5 rounded-full glass-pill shadow-xl shadow-black/30">
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="px-3 py-1.5 text-xs font-medium text-legal-ivory hover:text-legal-gold transition-colors duration-200 relative group"
          >
            Home
            <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-amber-400/80 scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left rounded-full" />
          </button>
          
          <button 
            onClick={onOpenAbout}
            className="px-3 py-1.5 text-xs font-medium text-legal-ivory/80 hover:text-legal-ivory transition-colors duration-200 relative group"
          >
            About
            <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-amber-400/80 scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left rounded-full" />
          </button>

          <button 
            onClick={onOpenLegalSources}
            className="px-3 py-1.5 text-xs font-medium text-legal-ivory/80 hover:text-legal-ivory transition-colors duration-200 relative group"
          >
            Legal Sources
            <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-amber-400/80 scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left rounded-full" />
          </button>

          <button 
            onClick={onOpenBnsExplorer}
            className="px-3 py-1.5 text-xs font-medium text-legal-gold/90 hover:text-legal-gold transition-colors duration-200 relative group flex items-center gap-1.5"
          >
            <span>BNS Explorer</span>
            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-400/15 text-amber-300 border border-amber-400/25">
              358
            </span>
            <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-amber-400/80 scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left rounded-full" />
          </button>

          <button 
            onClick={onOpenBnssExplorer}
            className="px-3 py-1.5 text-xs font-medium text-emerald-300/90 hover:text-emerald-300 transition-colors duration-200 relative group flex items-center gap-1.5"
          >
            <span>BNSS Explorer</span>
            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              531
            </span>
            <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-emerald-400/80 scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left rounded-full" />
          </button>

          <button 
            onClick={onOpenCompare}
            className="px-3 py-1.5 text-xs font-medium text-legal-ivory/80 hover:text-legal-gold transition-colors duration-200 relative group flex items-center gap-1.5"
          >
            <span>Compare</span>
            <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-amber-400/80 scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left rounded-full" />
          </button>
        </nav>

        {/* Right Side Actions: Language + Auth State + CTA */}
        <div className="hidden md:flex items-center gap-3">
          
          {/* Language Selector Dropdown */}
          <div className="relative">
            <button 
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-full glass-panel-subtle text-xs text-legal-ivory/90 hover:text-legal-ivory hover:border-amber-400/30 transition-all duration-200 border border-white/10"
              aria-label="Select Language"
            >
              <Globe className="w-3.5 h-3.5 text-legal-gold" />
              <span className="font-medium">{activeLanguage.native}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-legal-ivory/60 transition-transform duration-200 ${langDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {langDropdownOpen && (
              <div 
                className="absolute right-0 mt-2 w-36 py-1.5 rounded-xl glass-panel border border-white/15 shadow-2xl shadow-black/80 z-50 animate-fade-in"
                onMouseLeave={() => setLangDropdownOpen(false)}
              >
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      onSelectLang(lang.code);
                      setLangDropdownOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between transition-colors ${
                      currentLang === lang.code 
                        ? 'text-legal-gold bg-amber-500/10 font-semibold' 
                        : 'text-legal-ivory/80 hover:text-legal-ivory hover:bg-white/5'
                    }`}
                  >
                    <span>{lang.native}</span>
                    <span className="text-[10px] font-mono text-legal-ivory/40 uppercase">{lang.code}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* User Authenticated State or Sign In Button */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2.5 pl-2 pr-3.5 py-1.5 rounded-full glass-panel border border-amber-400/30 hover:border-amber-400/60 transition-all shadow-md"
              >
                {/* User Avatar with safe error fallback */}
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

                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-legal-ivory max-w-[110px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className={`w-3 h-3 text-legal-ivory/60 transition-transform ${userDropdownOpen ? 'rotate-180' : ''}`} />
                </div>
              </button>

              {/* User Dropdown Menu */}
              {userDropdownOpen && (
                <div 
                  className="absolute right-0 mt-2 w-56 py-2 rounded-2xl glass-panel border border-white/15 shadow-2xl z-50 animate-fade-in divide-y divide-white/10"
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
                      onClick={() => {
                        setUserDropdownOpen(false);
                        if (onOpenProfile) onOpenProfile();
                      }}
                      className="w-full px-4 py-2 text-left text-xs text-legal-ivory/90 hover:text-legal-gold hover:bg-white/5 flex items-center gap-2 transition-colors"
                    >
                      <User className="w-3.5 h-3.5 text-legal-gold" />
                      <span>View Profile & Account</span>
                    </button>

                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        onOpenAskVidhi();
                      }}
                      className="w-full px-4 py-2 text-left text-xs text-legal-ivory/90 hover:text-legal-gold hover:bg-white/5 flex items-center gap-2 transition-colors"
                    >
                      <Scale className="w-3.5 h-3.5 text-legal-gold" />
                      <span>Ask Vidhi Legal Assistant</span>
                    </button>
                  </div>

                  <div className="pt-1">
                    <button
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
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full glass-panel-subtle hover:bg-white/10 text-xs font-medium text-legal-ivory hover:text-white border border-white/10 hover:border-amber-400/30 transition-all"
            >
              <User className="w-3.5 h-3.5 text-legal-gold" />
              <span>Sign In</span>
            </button>
          )}

          {/* Ask Vidhi CTA Button */}
          <button 
            onClick={onOpenAskVidhi}
            className="group relative flex items-center gap-2 px-5 py-2 rounded-full bg-legal-ivory hover:bg-white text-legal-obsidian text-xs font-semibold tracking-wide shadow-lg shadow-black/40 transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]"
          >
            <span>Ask Vidhi</span>
            <ArrowRight className="w-3.5 h-3.5 text-legal-obsidian group-hover:translate-x-0.5 transition-transform duration-200" />
          </button>
        </div>

        {/* Mobile Menu Toggle Button */}
        <div className="flex md:hidden items-center gap-2">
          {user ? (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-8 h-8 rounded-full bg-amber-500 text-black font-bold text-xs flex items-center justify-center border border-amber-300 overflow-hidden shadow-sm"
              title="User Account"
            >
              {user.picture ? (
                <img src={user.picture} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                getUserInitials(user.name)
              )}
            </button>
          ) : (
            <button 
              onClick={onOpenAuth}
              className="px-2.5 py-1.5 rounded-lg glass-panel text-xs text-legal-ivory font-medium border border-white/10"
            >
              Sign In
            </button>
          )}

          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl glass-panel text-legal-ivory border border-white/10"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-3 p-4 rounded-2xl glass-panel border border-white/15 shadow-2xl animate-fade-in">
          <div className="flex flex-col gap-3">
            
            {user && (
              <>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0 flex-1 mr-2">
                    {user.picture && !avatarError ? (
                      <img 
                        src={user.picture} 
                        alt={user.name || "User"} 
                        referrerPolicy="no-referrer"
                        crossOrigin="anonymous"
                        onError={() => setAvatarError(true)}
                        className="w-9 h-9 rounded-full object-cover border border-amber-400/40 shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 text-legal-obsidian font-bold text-xs flex items-center justify-center shadow-sm shrink-0">
                        {getUserInitials(user.name)}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-legal-ivory truncate">{user.name}</p>
                      <p className="text-[10px] text-legal-ivory/50 font-mono truncate">{user.email}</p>
                      <span className="inline-block mt-0.5 text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                        {user.provider === 'google' ? 'Google Account' : 'Verified Member'}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      onLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="p-2 rounded-lg text-red-300 hover:bg-red-950/30 shrink-0"
                    title="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (onOpenProfile) onOpenProfile();
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl glass-panel-subtle text-xs text-legal-ivory font-medium border border-white/10 flex items-center gap-2 hover:bg-white/5"
                >
                  <User className="w-3.5 h-3.5 text-legal-gold" />
                  <span>View Profile & Account</span>
                </button>
              </>
            )}

            <button 
              onClick={() => {
                onOpenAskVidhi();
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2.5 rounded-xl bg-legal-ivory text-legal-obsidian text-xs font-semibold flex items-center justify-between"
            >
              <span>Ask Vidhi Legal Assistant</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button 
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setMobileMenuOpen(false);
              }}
              className="text-left px-3 py-2 text-sm text-legal-ivory font-medium hover:bg-white/5 rounded-lg"
            >
              Home
            </button>
            <button 
              onClick={() => {
                onOpenAbout();
                setMobileMenuOpen(false);
              }}
              className="text-left px-3 py-2 text-sm text-legal-ivory/80 hover:bg-white/5 rounded-lg"
            >
              About Project
            </button>
            <button 
              onClick={() => {
                onOpenLegalSources();
                setMobileMenuOpen(false);
              }}
              className="text-left px-3 py-2 text-sm text-legal-ivory/80 hover:bg-white/5 rounded-lg"
            >
              Legal Sources (BNS · BNSS · BSA · Constitution)
            </button>
            <button 
              onClick={() => {
                if (onOpenBnsExplorer) onOpenBnsExplorer();
                setMobileMenuOpen(false);
              }}
              className="text-left px-3 py-2 text-sm text-legal-gold font-medium hover:bg-white/5 rounded-lg flex items-center justify-between"
            >
              <span>BNS Section Explorer</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-200">
                358 Sections
              </span>
            </button>
            <button 
              onClick={() => {
                if (onOpenBnssExplorer) onOpenBnssExplorer();
                setMobileMenuOpen(false);
              }}
              className="text-left px-3 py-2 text-sm text-emerald-300 font-medium hover:bg-white/5 rounded-lg flex items-center justify-between"
            >
              <span>BNSS Section Explorer</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                531 Sections
              </span>
            </button>
            <button 
              onClick={() => {
                if (onOpenCompare) onOpenCompare();
                setMobileMenuOpen(false);
              }}
              className="text-left px-3 py-2 text-sm text-legal-gold font-medium hover:bg-white/5 rounded-lg flex items-center justify-between"
            >
              <span>Compare BNS Sections</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-200">
                Side-by-Side
              </span>
            </button>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="text-xs text-legal-ivory/60">Language:</span>
              <div className="flex gap-2">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      onSelectLang(lang.code);
                      setMobileMenuOpen(false);
                    }}
                    className={`px-2.5 py-1 text-xs rounded-lg transition-colors ${
                      currentLang === lang.code 
                        ? 'bg-amber-500/20 text-legal-gold border border-amber-500/40 font-semibold' 
                        : 'bg-white/5 text-legal-ivory/70 border border-white/5'
                    }`}
                  >
                    {lang.native}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
