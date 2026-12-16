import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, KeyRound, Phone, ShieldCheck, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { LANGUAGES } from '../i18n/translations.ts';
import { SafeImage } from '../components/SafeImage.tsx';

type AuthTab = 'login' | 'register' | 'otp' | 'forgot';

const AUTH_ERRORS: Record<string, Record<'mr' | 'hi' | 'en', string>> = {
  INVALID_CREDENTIALS: {
    mr: 'ईमेल/मोबाईल किंवा पासवर्ड चुकीचा आहे.',
    hi: 'ईमेल/मोबाइल या पासवर्ड गलत है।',
    en: 'Invalid email/mobile or password.',
  },
  PASSWORD_TOO_SHORT: {
    mr: 'पासवर्ड किमान ८ अक्षरांचा असावा.',
    hi: 'पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।',
    en: 'Password must be at least 8 characters long.',
  },
  PASSWORD_NEEDS_LETTER_AND_NUMBER: {
    mr: 'पासवर्डमध्ये किमान एक अक्षर आणि एक अंक असावा.',
    hi: 'पासवर्ड में कम से कम एक अक्षर और एक अंक होना चाहिए।',
    en: 'Password must include at least one letter and one number.',
  },
  EMAIL_ALREADY_REGISTERED: {
    mr: 'हा ईमेल आधीच नोंदणीकृत आहे.',
    hi: 'यह ईमेल पहले से पंजीकृत है।',
    en: 'This email is already registered.',
  },
  MOBILE_ALREADY_REGISTERED: {
    mr: 'हा मोबाईल क्रमांक आधीच नोंदणीकृत आहे.',
    hi: 'यह मोबाइल नंबर पहले से पंजीकृत है।',
    en: 'This mobile number is already registered.',
  },
  CONSENT_REQUIRED: {
    mr: 'कृपया माहिती जतन करण्यास संमती द्या.',
    hi: 'कृपया जानकारी सहेजने की सहमति दें।',
    en: 'Please provide consent before registering.',
  },
  INVALID_MOBILE: {
    mr: 'कृपया वैध १० अंकी मोबाईल नंबर टाका.',
    hi: 'कृपया वैध 10 अंकों का मोबाइल नंबर दर्ज करें।',
    en: 'Please enter a valid 10-digit Indian mobile number.',
  },
  INVALID_OTP: {
    mr: 'चुकीचा OTP कोड. कृपया पुन्हा तपासा.',
    hi: 'गलत OTP कोड। कृपया पुनः जांचें।',
    en: 'Incorrect OTP code. Please try again.',
  },
  ACCOUNT_NOT_FOUND: {
    mr: 'या ईमेल किंवा मोबाईलवर खाते सापडले नाही.',
    hi: 'इस ईमेल या मोबाइल पर खाता नहीं मिला।',
    en: 'No account found for this email or mobile number.',
  },
};

export function WelcomeAuthPage() {
  const {
    language,
    setLanguage,
    t,
    loginWithPassword,
    registerAccount,
    requestOtp,
    verifyOtp,
    enterGuest,
    user,
    authStatus,
  } = useApp();
  const navigate = useNavigate();

  const [tab, setTab] = useState<AuthTab>('login');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Login form
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regVillage, setRegVillage] = useState('');
  const [regDistrict, setRegDistrict] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConsent, setRegConsent] = useState(false);

  // OTP form
  const [otpMobile, setOtpMobile] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [demoOtpValue, setDemoOtpValue] = useState('');

  // Forgot password form
  const [forgotId, setForgotId] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [demoResetCode, setDemoResetCode] = useState('');
  const [resetCodeInput, setResetCodeInput] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');

  const translateErr = (code?: string) => {
    if (!code) return t('LOGIN_FAILED');
    return AUTH_ERRORS[code]?.[language] || code;
  };

  const handleGuest = () => {
    enterGuest();
    navigate('/home');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);
    const res = await loginWithPassword(loginId, loginPassword);
    setLoading(false);
    if (!res.ok) {
      setErrorMsg(translateErr(res.error));
      return;
    }
    navigate('/home');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);
    const res = await registerAccount({
      name: regName,
      email: regEmail,
      mobile: regMobile,
      village: regVillage,
      district: regDistrict,
      password: regPassword,
      consent: regConsent,
    });
    setLoading(false);
    if (!res.ok) {
      setErrorMsg(translateErr(res.error));
      return;
    }
    navigate('/home');
  };

  const handleSendOtp = async () => {
    setErrorMsg('');
    setDemoOtpValue('');
    setLoading(true);
    const res = await requestOtp(otpMobile);
    setLoading(false);
    if (!res.ok) {
      setErrorMsg(translateErr(res.error));
      return;
    }
    setOtpSent(true);
    if (res.devOtp) setDemoOtpValue(res.devOtp);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    const res = await verifyOtp(otpMobile, otpCode);
    setLoading(false);
    if (!res.ok) {
      setErrorMsg(translateErr(res.error));
      return;
    }
    navigate('/home');
  };

  const handleSendResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: forgotId }),
      });
      const data = await res.json();
      setLoading(false);
      if (!res.ok) {
        setErrorMsg(translateErr(data.error));
        return;
      }
      setResetSent(true);
      if (data.demoResetCode) setDemoResetCode(data.demoResetCode);
    } catch {
      setLoading(false);
      setErrorMsg('Network error');
    }
  };

  const handleCompleteReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: forgotId,
          code: resetCodeInput,
          newPassword: resetNewPass,
        }),
      });
      const data = await res.json();
      setLoading(false);
      if (!res.ok) {
        setErrorMsg(translateErr(data.error));
        return;
      }
      setSuccessMsg(
        language === 'mr'
          ? 'पासवर्ड यशस्वीरित्या बदलला! कृपया नवीन पासवर्डने लॉगिन करा.'
          : language === 'hi'
          ? 'पासवर्ड सफलतापूर्वक बदल दिया गया! अब नए पासवर्ड से लॉगिन करें।'
          : 'Password updated successfully! Please sign in with your new password.'
      );
      setTab('login');
      setLoginId(forgotId);
      setResetSent(false);
    } catch {
      setLoading(false);
      setErrorMsg('Network error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Language & Guest Shortcut Bar */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="text-lg font-bold text-emerald-800 font-display">
          आरोग्यसाथी · AarogyaSathi
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex bg-slate-100 p-1 rounded-lg">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLanguage(l.code)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  language === l.code ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleGuest}
            className="px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border border-emerald-200 text-emerald-800 bg-emerald-50 hover:bg-emerald-100 transition-colors whitespace-nowrap"
          >
            {t('welcomeStartGuest')}
          </button>
        </div>
      </div>

      {/* Main Split Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Visual & Introduction */}
        <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-6 sm:p-8 space-y-4">
            <p className="text-xs font-semibold text-emerald-700 tracking-wide">
              {t('welcomeBadge')}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
              {language === 'mr'
                ? 'ग्रामीण आरोग्याची विश्वासार्ह माहिती, आता तुमच्या भाषेत'
                : language === 'hi'
                ? 'ग्रामीण स्वास्थ्य की विश्वसनीय जानकारी, अब आपकी भाषा में'
                : 'Trusted Rural Healthcare Guidance, Simple & Accessible'}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              {language === 'mr'
                ? 'लॉगिन करा किंवा पाहुणे (Guest) म्हणून थेट सुरुवात करा — आजारांची लक्षणे, सरकारी आरोग्य योजना, जवळचे PHC केंद्र, आपत्कालीन १०८ मदत आणि AI आरोग्यसाथी.'
                : language === 'hi'
                ? 'लॉगिन करें या अतिथि (Guest) के रूप में सीधे शुरू करें — रोग लक्षण, सरकारी स्वास्थ्य योजनाएं, नजदीकी PHC केंद्र, आपातकालीन 108 मदद और AI सहायक।'
                : 'Sign in or continue directly as a Guest to search diseases, explore government health schemes, find nearby PHCs, and ask our AI Health Assistant.'}
            </p>

            {authStatus === 'authenticated' && user && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-emerald-900">{user.name}</div>
                  <div className="text-xs text-emerald-700">{user.email || user.mobile}</div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/home')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800"
                >
                  <span>{t('navHome')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleGuest}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors"
              >
                <span>{t('welcomeStartGuest')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="relative h-64 sm:h-72 lg:h-full min-h-[240px]">
            <SafeImage
              src="/src/assets/images/hero_rural_health_1797395429713.jpg"
              alt="ASHA community health worker speaking with rural families"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Right Authentication Card */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-center">
          {/* Segmented Auth Mode Tabs */}
          <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-xl mb-6" role="tablist">
            <button
              type="button"
              onClick={() => { setTab('login'); setErrorMsg(''); }}
              className={`flex-1 min-w-[90px] py-2 px-3 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                tab === 'login' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('welcomeLoginTab')}
            </button>
            <button
              type="button"
              onClick={() => { setTab('register'); setErrorMsg(''); }}
              className={`flex-1 min-w-[90px] py-2 px-3 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                tab === 'register' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('welcomeRegisterTab')}
            </button>
            <button
              type="button"
              onClick={() => { setTab('otp'); setErrorMsg(''); }}
              className={`flex-1 min-w-[90px] py-2 px-3 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                tab === 'otp' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('welcomeOtpTab')}
            </button>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800" role="alert">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {tab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('emailOrMobile')}</label>
                <input
                  type="text"
                  required
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="name@example.com / 9876543210"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('passwordLabel')}</label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => { setTab('forgot'); setErrorMsg(''); }}
                  className="text-sky-700 hover:underline font-medium"
                >
                  {t('welcomeForgotLink')}
                </button>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors disabled:opacity-60"
              >
                {loading ? '...' : t('welcomeLoginTab')}
              </button>
            </form>
          )}

          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('fullName')} *</label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Mobile (10 digits)</label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={regMobile}
                    onChange={(e) => setRegMobile(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-tabular focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('villageLabel')}</label>
                  <input
                    type="text"
                    value={regVillage}
                    onChange={(e) => setRegVillage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('districtLabel')}</label>
                  <input
                    type="text"
                    value={regDistrict}
                    onChange={(e) => setRegDistrict(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('passwordLabel')} *</label>
                <input
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
                <p className="text-xs text-slate-500 mt-1">{t('passwordHint')}</p>
              </div>
              <label className="flex items-start gap-2.5 text-xs text-slate-700 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={regConsent}
                  onChange={(e) => setRegConsent(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-emerald-700"
                />
                <span>{t('consentText')}</span>
              </label>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <UserPlus className="w-4 h-4" />
                <span>{loading ? '...' : t('welcomeRegisterTab')}</span>
              </button>
            </form>
          )}

          {tab === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-emerald-700" />
                    <span>{t('emailOrMobile')}</span>
                  </span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    maxLength={10}
                    required
                    value={otpMobile}
                    onChange={(e) => setOtpMobile(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-tabular focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={loading}
                    className="px-4 py-2.5 rounded-xl bg-sky-700 text-white text-sm font-medium hover:bg-sky-800 whitespace-nowrap"
                  >
                    {t('sendOtp')}
                  </button>
                </div>
              </div>

              {demoOtpValue && (
                <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
                  <span className="font-semibold">{t('demoOtpBanner')}:</span>{' '}
                  <span className="font-tabular font-bold text-base ml-1">{demoOtpValue}</span>
                </div>
              )}

              {otpSent && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">OTP (6 digits)</label>
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="123456"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-tabular tracking-widest focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-4 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors"
                  >
                    {t('verifyOtp')}
                  </button>
                </>
              )}
            </form>
          )}

          {tab === 'forgot' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <KeyRound className="w-5 h-5 text-sky-700" />
                <span>{t('forgotTitle')}</span>
              </div>
              {!resetSent ? (
                <form onSubmit={handleSendResetCode} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('emailOrMobile')}</label>
                    <input
                      type="text"
                      required
                      value={forgotId}
                      onChange={(e) => setForgotId(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-4 rounded-xl bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800"
                  >
                    {t('sendResetCode')}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleCompleteReset} className="space-y-4">
                  {demoResetCode && (
                    <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
                      <span className="font-semibold">{t('demoResetBanner')}:</span>{' '}
                      <span className="font-tabular font-bold text-base ml-1">{demoResetCode}</span>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('resetCodeLabel')}</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={resetCodeInput}
                      onChange={(e) => setResetCodeInput(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('newPasswordLabel')}</label>
                    <input
                      type="password"
                      required
                      value={resetNewPass}
                      onChange={(e) => setResetNewPass(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                    <p className="text-xs text-slate-500 mt-1">{t('passwordHint')}</p>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-4 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
                  >
                    {t('updatePasswordBtn')}
                  </button>
                </form>
              )}
              <button
                type="button"
                onClick={() => setTab('login')}
                className="text-xs font-medium text-slate-600 hover:underline"
              >
                ← {t('welcomeLoginTab')}
              </button>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-slate-200 flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{t('disclaimerBanner')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
