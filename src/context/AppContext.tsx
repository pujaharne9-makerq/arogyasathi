import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { FontScale, Language, SiteContent, User } from '../types.ts';
import { translations } from '../i18n/translations.ts';

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  pick: <T extends Record<string, unknown>>(obj: T, prefix: string) => string;
  fontScale: FontScale;
  setFontScale: (scale: FontScale) => void;
  highContrast: boolean;
  setHighContrast: (v: boolean) => void;
  autoReadAloud: boolean;
  setAutoReadAloud: (v: boolean) => void;
  resetAccessibility: () => void;
  isSpeaking: boolean;
  speakText: (text: string) => void;
  stopSpeaking: () => void;
  user: User | null;
  authToken: string | null;
  authStatus: 'authenticated' | 'guest';
  loginWithPassword: (identifier: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerAccount: (payload: {
    name: string;
    email?: string;
    mobile?: string;
    village?: string;
    district?: string;
    password: string;
    consent: boolean;
  }) => Promise<{ ok: boolean; error?: string }>;
  requestOtp: (mobile: string) => Promise<{ ok: boolean; devOtp?: string; demoMode?: boolean; error?: string }>;
  verifyOtp: (mobile: string, otp: string) => Promise<{ ok: boolean; error?: string }>;
  updateProfile: (payload: { name: string; village: string; district: string; language: Language }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  enterGuest: () => void;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
  siteContent: SiteContent | null;
  refreshSiteContent: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const LANG_KEY = 'aarogya-language';
const A11Y_KEY = 'aarogya-a11y-v2';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'mr' || saved === 'hi' || saved === 'en') return saved;
    } catch {
      // ignore storage errors
    }
    return 'mr';
  });

  const [fontScale, setFontScale] = useState<FontScale>(() => {
    try {
      const raw = localStorage.getItem(A11Y_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.fontScale === 'large' || parsed.fontScale === 'xl') return parsed.fontScale;
      }
    } catch {
      // ignore
    }
    return 'normal';
  });

  const [highContrast, setHighContrast] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(A11Y_KEY);
      if (raw) return Boolean(JSON.parse(raw).highContrast);
    } catch {
      // ignore
    }
    return false;
  });

  const [autoReadAloud, setAutoReadAloud] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  // Tokens are stored strictly in React memory for security
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authStatus, setAuthStatus] = useState<'authenticated' | 'guest'>('guest');
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [siteContent, setSiteContent] = useState<SiteContent | null>(null);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = language;
    html.classList.toggle('a11y-large-text', fontScale === 'large');
    html.classList.toggle('a11y-xl-text', fontScale === 'xl');
    html.classList.toggle('a11y-high-contrast', highContrast);
    try {
      localStorage.setItem(A11Y_KEY, JSON.stringify({ fontScale, highContrast }));
    } catch {
      // ignore
    }
  }, [language, fontScale, highContrast]);

  const refreshSiteContent = useCallback(async () => {
    try {
      const res = await fetch('/api/content');
      if (res.ok) {
        const data = (await res.json()) as SiteContent;
        setSiteContent(data);
      }
    } catch {
      // ignore offline
    }
  }, []);

  useEffect(() => {
    void refreshSiteContent();
  }, [refreshSiteContent]);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakText = useCallback((text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const targetLang = language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    utterance.lang = targetLang;
    const voices = window.speechSynthesis.getVoices();
    const matched = voices.find((v) => v.lang.toLowerCase().startsWith(language)) || voices.find((v) => v.lang.includes('IN'));
    if (matched) utterance.voice = matched;
    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }, [language]);

  const resetAccessibility = useCallback(() => {
    setFontScale('normal');
    setHighContrast(false);
    setAutoReadAloud(false);
    stopSpeaking();
  }, [stopSpeaking]);

  const t = useCallback((key: string, vars?: Record<string, string | number>) => {
    let val = translations[language]?.[key] ?? translations.en[key] ?? translations.mr[key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        val = val.replaceAll(`{${k}}`, String(v));
      }
    }
    return val;
  }, [language]);

  const pick = useCallback(<T extends Record<string, unknown>>(obj: T, prefix: string): string => {
    const localized = obj[`${prefix}_${language}`];
    if (typeof localized === 'string' && localized.trim()) return localized;
    const fallbackMr = obj[`${prefix}_mr`];
    if (typeof fallbackMr === 'string' && fallbackMr.trim()) return fallbackMr;
    const fallbackEn = obj[`${prefix}_en`];
    return typeof fallbackEn === 'string' ? fallbackEn : '';
  }, [language]);

  const loginWithPassword = useCallback(async (identifier: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'LOGIN_FAILED' };
      setAuthToken(data.token);
      setUser(data.user);
      setAuthStatus('authenticated');
      return { ok: true };
    } catch {
      return { ok: false, error: 'NETWORK_ERROR' };
    }
  }, []);

  const registerAccount = useCallback(async (payload: {
    name: string;
    email?: string;
    mobile?: string;
    village?: string;
    district?: string;
    password: string;
    consent: boolean;
  }) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, language }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'REGISTER_FAILED' };
      setAuthToken(data.token);
      setUser(data.user);
      setAuthStatus('authenticated');
      return { ok: true };
    } catch {
      return { ok: false, error: 'NETWORK_ERROR' };
    }
  }, [language]);

  const requestOtp = useCallback(async (mobile: string) => {
    try {
      const res = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'OTP_FAILED' };
      return { ok: true, devOtp: data.devOtp, demoMode: data.demoMode };
    } catch {
      return { ok: false, error: 'NETWORK_ERROR' };
    }
  }, []);

  const verifyOtp = useCallback(async (mobile: string, otp: string) => {
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, otp }),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'OTP_INVALID' };
      setAuthToken(data.token);
      setUser(data.user);
      setAuthStatus('authenticated');
      return { ok: true };
    } catch {
      return { ok: false, error: 'NETWORK_ERROR' };
    }
  }, []);

  const updateProfile = useCallback(async (payload: { name: string; village: string; district: string; language: Language }) => {
    if (!authToken) return { ok: false, error: 'AUTH_REQUIRED' };
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'UPDATE_FAILED' };
      setUser(data.user);
      setLanguage(payload.language);
      return { ok: true };
    } catch {
      return { ok: false, error: 'NETWORK_ERROR' };
    }
  }, [authToken, setLanguage]);

  const logout = useCallback(() => {
    setAuthToken(null);
    setUser(null);
    setAuthStatus('guest');
    void fetch('/api/auth/logout', { method: 'POST' });
  }, []);

  const enterGuest = useCallback(() => {
    setAuthToken(null);
    setUser(null);
    setAuthStatus('guest');
  }, []);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t,
        pick,
        fontScale,
        setFontScale,
        highContrast,
        setHighContrast,
        autoReadAloud,
        setAutoReadAloud,
        resetAccessibility,
        isSpeaking,
        speakText,
        stopSpeaking,
        user,
        authToken,
        authStatus,
        loginWithPassword,
        registerAccount,
        requestOtp,
        verifyOtp,
        updateProfile,
        logout,
        enterGuest,
        adminToken,
        setAdminToken,
        siteContent,
        refreshSiteContent,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
