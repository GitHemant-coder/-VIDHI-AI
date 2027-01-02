import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  X, 
  User, 
  Mail, 
  Calendar, 
  ShieldCheck, 
  LogOut, 
  Scale, 
  Bookmark, 
  Clock, 
  Key, 
  CheckCircle2, 
  ExternalLink,
  Shield,
  Sparkles
} from 'lucide-react';

export const UserProfileModal = ({ 
  isOpen, 
  onClose, 
  user, 
  onLogout, 
  onOpenAskVidhi, 
  onOpenBookmarks, 
  onOpenHistory 
}) => {
  const { t } = useTranslation();
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [user?.picture, user?.email]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !user) return null;

  const getUserInitials = (name) => {
    if (!name) return 'V';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const formatJoinDate = (dateStr) => {
    if (!dateStr) return 'Active Member';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return 'Active Member';
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-2xl animate-fade-in">
      <div className="relative w-full vidhi-modal-shell frosted-panel max-w-lg rounded-2xl border border-amber-500/30 shadow-2xl shadow-black overflow-hidden flex flex-col min-w-0">
        
        {/* Top gold accent rim */}
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />

        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-white/10 text-legal-ivory/60 hover:text-white transition-colors z-10"
          aria-label="Close profile modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="px-6 pt-6 pb-4 border-b border-white/10 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500/20 via-amber-900/10 to-transparent border border-amber-500/30 flex items-center justify-center text-legal-gold shadow-md">
            <Scale className="w-4 h-4 text-legal-gold" />
          </div>
          <div>
            <h2 className="font-serif text-lg sm:text-xl font-bold tracking-tight text-legal-ivory">
              {t('profile.title')}
            </h2>
            <p className="text-[11px] text-legal-ivory/50 font-sans">
              {t('profile.subtitle')}
            </p>
          </div>
        </div>

        {/* Profile Body */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          
          {/* Avatar & User Details Hero */}
          <div className="p-4 rounded-2xl bg-black/50 border border-white/10 flex flex-col sm:flex-row items-center sm:items-start gap-4">
            
            {/* Profile Avatar with safe fallback */}
            {user.picture && !imgError ? (
              <img 
                src={user.picture} 
                alt={user.name || "User"} 
                referrerPolicy="no-referrer"
                crossOrigin="anonymous"
                onError={() => setImgError(true)}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400/40 shadow-lg shadow-black shrink-0" 
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-600 via-amber-500 to-amber-300 text-legal-obsidian font-bold text-xl flex items-center justify-center shadow-lg shadow-black shrink-0 border border-amber-300/60">
                {getUserInitials(user.name)}
              </div>
            )}

            {/* Info */}
            <div className="space-y-1.5 text-center sm:text-left flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <h3 className="font-serif text-lg font-bold text-legal-ivory truncate">
                  {user.name}
                </h3>
                <span className="inline-flex items-center gap-1 text-[9px] uppercase font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 w-fit mx-auto sm:mx-0">
                  <CheckCircle2 className="w-2.5 h-2.5" />
                  {user.provider === 'google' ? t('profile.googleVerified') : t('profile.verifiedMember')}
                </span>
              </div>

              <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-legal-ivory/70 font-mono truncate">
                <Mail className="w-3.5 h-3.5 text-legal-gold/70 shrink-0" />
                <span className="truncate">{user.email}</span>
              </div>

              <div className="flex items-center justify-center sm:justify-start gap-1.5 text-[11px] text-legal-ivory/45 font-sans">
                <Calendar className="w-3 h-3 text-legal-ivory/40 shrink-0" />
                <span>{t('profile.memberSince')} {formatJoinDate(user.created_at)}</span>
              </div>
            </div>

          </div>

          {/* Session & Security Overview */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#27221C] to-[#231F1A] border border-amber-500/20 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-legal-gold">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>{t('profile.sessionSecurity')}</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
              <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[10px] font-mono text-legal-ivory/50 block">{t('profile.sessionStatus')}</span>
                <div className="flex items-center gap-1.5 text-emerald-300 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{t('profile.activeSession')}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[10px] font-mono text-legal-ivory/50 block">{t('profile.encryption')}</span>
                <span className="text-legal-ivory/90 font-mono font-medium text-[11px]">256-Bit HS256 JWT</span>
              </div>

              <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[10px] font-mono text-legal-ivory/50 block">{t('profile.dataPrivacy')}</span>
                <span className="text-legal-ivory/90 font-sans text-[11px]">{t('profile.strictIsolation')}</span>
              </div>

              <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1">
                <span className="text-[10px] font-mono text-legal-ivory/50 block">{t('profile.authProvider')}</span>
                <span className="text-legal-ivory/90 font-mono uppercase text-[11px]">{user.provider || 'email'}</span>
              </div>
            </div>
          </div>

          {/* Quick Features Navigation */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-legal-ivory/50 block px-1">
              {t('profile.quickActions')}
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onOpenAskVidhi) onOpenAskVidhi();
                }}
                className="p-3 rounded-xl glass-panel-subtle hover:bg-white/5 border border-white/10 hover:border-amber-400/40 text-left transition-all group flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-legal-gold">
                    <Scale className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-legal-ivory group-hover:text-legal-gold transition-colors">
                      {t('profile.askVidhiLaw')}
                    </p>
                    <p className="text-[10px] text-legal-ivory/50">{t('profile.askVidhiSub')}</p>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onOpenBookmarks) onOpenBookmarks();
                }}
                className="p-3 rounded-xl glass-panel-subtle hover:bg-white/5 border border-white/10 hover:border-amber-400/40 text-left transition-all group flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-legal-gold">
                    <Bookmark className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-legal-ivory group-hover:text-legal-gold transition-colors">
                      {t('profile.savedBookmarks')}
                    </p>
                    <p className="text-[10px] text-legal-ivory/50">{t('profile.savedBookmarksSub')}</p>
                  </div>
                </div>
              </button>
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 px-6 border-t border-white/10 bg-[#1D1915]/95 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl glass-panel-subtle hover:bg-white/10 text-xs font-medium text-legal-ivory transition-colors border border-white/10"
          >
            {t('profile.close')}
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-red-200 border border-red-500/40 text-xs font-semibold shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <LogOut className="w-3.5 h-3.5 text-red-400" />
            <span>{t('profile.signOut')}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
