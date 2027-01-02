import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  X, 
  Scale, 
  Lock, 
  Mail, 
  User, 
  ArrowRight, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  ShieldCheck, 
  ExternalLink,
  Eye,
  EyeOff
} from 'lucide-react';
import { authService } from '../services/auth';

export const AuthModal = ({ isOpen, onClose, onSuccess, initialMessage = null }) => {
  const { t } = useTranslation();
  const [tab, setTab] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(initialMessage);
  const [googleStatus, setGoogleStatus] = useState({ isConfigured: true, url: '' });
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const emailInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMessage(initialMessage || null);
      setIsGoogleLoading(false);
      setIsLoading(false);
      setShowPassword(false);
      
      // Auto focus email input
      setTimeout(() => {
        if (emailInputRef.current) {
          emailInputRef.current.focus();
        }
      }, 100);

      // Fetch Google OAuth URL and configuration status from backend
      authService.getGoogleAuthUrl()
        .then(data => {
          setGoogleStatus({
            isConfigured: data.is_configured,
            url: data.url
          });
        })
        .catch(err => {
          console.warn("Could not retrieve Google auth URL:", err);
        });
    }
  }, [isOpen, initialMessage]);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    if (isGoogleLoading || isLoading) return;
    setIsGoogleLoading(true);
    setErrorMessage(null);

    try {
      // Fetch latest authorization URL matching current window.location.origin
      const data = await authService.getGoogleAuthUrl();
      if (data && data.url) {
        window.location.href = data.url;
      } else {
        throw new Error("Google OAuth service is unavailable. Please check backend server.");
      }
    } catch (err) {
      console.error("Google sign-in error:", err);
      setErrorMessage(err.message || "Failed to initialize Google Sign-In.");
      setIsGoogleLoading(false);
    }
  };

  const validateForm = () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Please enter your email address.");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address (e.g. name@example.com).");
      return false;
    }

    if (tab === 'register') {
      const trimmedName = name.trim();
      if (!trimmedName || trimmedName.length < 2) {
        setErrorMessage("Please enter your full name (at least 2 characters).");
        return false;
      }
      if (password.length < 6) {
        setErrorMessage("Password must be at least 6 characters long.");
        return false;
      }
      if (password.length > 72) {
        setErrorMessage("Password must not exceed 72 characters.");
        return false;
      }
    } else {
      if (!password) {
        setErrorMessage("Please enter your password.");
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading || isGoogleLoading) return;
    setErrorMessage(null);

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      let user;
      if (tab === 'login') {
        user = await authService.login(email, password);
      } else {
        user = await authService.register(email, name, password);
      }

      if (user) {
        if (onSuccess) onSuccess(user);
        onClose();
      }
    } catch (err) {
      setErrorMessage(err.message || "Authentication failed. Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-2xl animate-fade-in">
      <div className="relative w-full vidhi-modal-shell frosted-panel max-w-md rounded-2xl border border-amber-500/30 shadow-2xl shadow-black overflow-hidden flex flex-col min-w-0">
        
        {/* Top subtle highlight rim */}
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />

        {/* Close Button */}
        <button 
          onClick={onClose}
          disabled={isLoading || isGoogleLoading}
          className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-white/10 text-legal-ivory/60 hover:text-white transition-colors z-10 disabled:opacity-50"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="p-6 pb-4 text-center flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500/20 via-amber-900/10 to-transparent border border-amber-500/40 flex items-center justify-center text-legal-gold shadow-lg shadow-black/60 mb-3">
            <Scale className="w-6 h-6 text-legal-gold" />
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-legal-ivory">
            {t('auth.welcome')}
          </h2>
          <p className="text-xs sm:text-sm text-legal-ivory/60 font-sans mt-1">
            {t('auth.subtitle')}
          </p>
        </div>

        {/* Modal Body */}
        <div className="px-6 pb-6 space-y-4">
          
          {/* Google OAuth Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isGoogleLoading || isLoading}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl bg-white hover:bg-neutral-100 disabled:opacity-60 text-neutral-800 font-semibold text-xs sm:text-sm shadow-xl transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] border border-white/20 group"
          >
            {isGoogleLoading ? (
              <div className="w-4 h-4 rounded-full border-2 border-neutral-600 border-t-transparent animate-spin" />
            ) : (
              /* Official Google 'G' SVG Logo */
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            )}
            <span>{isGoogleLoading ? t('auth.connectingGoogle') : t('auth.continueGoogle')}</span>
          </button>

          {/* Configuration Hint if Google Client ID not yet set */}
          {!googleStatus.isConfigured && (
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-200/80 flex items-start gap-2">
              <Sparkles className="w-3.5 h-3.5 text-legal-gold shrink-0 mt-0.5" />
              <span>
                {t('auth.googleConfigHint')}
              </span>
            </div>
          )}

          {/* Divider */}
          <div className="flex items-center gap-3 my-2">
            <div className="flex-1 h-[1px] bg-white/10" />
            <span className="text-[10px] uppercase font-mono tracking-widest text-legal-ivory/40">
              {t('auth.orEmail')}
            </span>
            <div className="flex-1 h-[1px] bg-white/10" />
          </div>

          {/* Tabs: Sign In / Create Account */}
          <div className="flex p-1 rounded-xl glass-panel-subtle border border-white/10">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setErrorMessage(null);
              }}
              disabled={isLoading || isGoogleLoading}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                tab === 'login' 
                  ? 'bg-amber-500/20 text-legal-gold border border-amber-500/30' 
                  : 'text-legal-ivory/60 hover:text-legal-ivory'
              }`}
            >
              {t('auth.signIn')}
            </button>

            <button
              type="button"
              onClick={() => {
                setTab('register');
                setErrorMessage(null);
              }}
              disabled={isLoading || isGoogleLoading}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                tab === 'register' 
                  ? 'bg-amber-500/20 text-legal-gold border border-amber-500/30' 
                  : 'text-legal-ivory/60 hover:text-legal-ivory'
              }`}
            >
              {t('auth.createAccount')}
            </button>
          </div>

          {/* Error Message Banner */}
          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-200 flex items-start gap-2.5 animate-fade-in shadow-lg">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span className="leading-snug">{errorMessage}</span>
            </div>
          )}

          {/* Email / Password Form */}
          <form onSubmit={handleSubmit} className="space-y-3 pt-1">
            
            {tab === 'register' && (
              <div>
                <label className="block text-[11px] font-medium text-legal-ivory/70 mb-1 font-sans">
                  {t('auth.fullName')}
                </label>
                <div className="relative flex items-center">
                  <User className="w-4 h-4 text-legal-ivory/40 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    required
                    disabled={isLoading || isGoogleLoading}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('auth.fullNamePlaceholder')}
                    className="w-full bg-black/50 border border-white/10 focus:border-amber-400/50 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-legal-ivory placeholder:text-legal-ivory/30 outline-none transition-colors disabled:opacity-50"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-medium text-legal-ivory/70 mb-1 font-sans">
                {t('auth.emailAddress')}
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-legal-ivory/40 absolute left-3 pointer-events-none" />
                <input
                  ref={emailInputRef}
                  type="email"
                  required
                  disabled={isLoading || isGoogleLoading}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('auth.emailPlaceholder')}
                  className="w-full bg-black/50 border border-white/10 focus:border-amber-400/50 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-legal-ivory placeholder:text-legal-ivory/30 outline-none transition-colors disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-legal-ivory/70 mb-1 font-sans">
                {t('auth.password')}
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-legal-ivory/40 absolute left-3 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  maxLength={72}
                  disabled={isLoading || isGoogleLoading}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={tab === 'register' ? t('auth.passwordPlaceholderRegister') : '••••••••••••'}
                  className="w-full bg-black/50 border border-white/10 focus:border-amber-400/50 rounded-xl pl-9 pr-10 py-2.5 text-xs text-legal-ivory placeholder:text-legal-ivory/30 outline-none transition-colors disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 p-1 text-legal-ivory/40 hover:text-legal-ivory transition-colors"
                  aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || isGoogleLoading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-legal-ivory hover:bg-white text-legal-obsidian text-xs font-semibold shadow-lg transition-all duration-200 mt-2 disabled:opacity-60 hover:scale-[1.01] active:scale-[0.99]"
            >
              {isLoading && (
                <div className="w-3.5 h-3.5 rounded-full border-2 border-neutral-800 border-t-transparent animate-spin" />
              )}
              <span>
                {isLoading 
                  ? t('common.processing') 
                  : (tab === 'login' ? t('auth.signInSubmit') : t('auth.registerSubmit'))}
              </span>
              {!isLoading && <ArrowRight className="w-3.5 h-3.5" />}
            </button>

          </form>

        </div>

        {/* Security Footnote */}
        <div className="px-6 py-3 border-t border-white/10 bg-[#1D1915]/95 flex items-center justify-center gap-2 text-[10px] text-legal-ivory/40">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400/80" />
          <span>{t('auth.securityFootnote')}</span>
        </div>

      </div>
    </div>
  );
};

