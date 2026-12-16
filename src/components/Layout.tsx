import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  PhoneCall,
  Volume2,
  Square,
  Contrast,
  Type,
  ShieldCheck,
  UserCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { LANGUAGES } from '../i18n/translations.ts';

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    language,
    setLanguage,
    t,
    fontScale,
    setFontScale,
    highContrast,
    setHighContrast,
    isSpeaking,
    speakText,
    stopSpeaking,
    user,
    authStatus,
  } = useApp();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const primaryLinks = [
    { to: '/home', label: t('navHome') },
    { to: '/health', label: t('navHealth') },
    { to: '/schemes', label: t('navSchemes') },
    { to: '/facilities', label: t('navFacilities') },
    { to: '/ai', label: t('navAi') },
  ];

  const secondaryLinks = [
    { to: '/articles', label: t('navArticles') },
    { to: '/emergency', label: t('navEmergency') },
    { to: '/contact', label: t('navContact') },
    { to: '/admin', label: t('navAdmin') },
  ];

  const isActive = (path: string) => location.pathname === path;

  const handleGlobalReadAloud = () => {
    if (isSpeaking) {
      stopSpeaking();
      return;
    }
    const mainEl = document.getElementById('main-content');
    const text = mainEl?.innerText?.slice(0, 1400) || t('disclaimerBanner');
    speakText(text);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar: Strict 3-zone contract separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/home"
            className="text-lg sm:text-xl font-bold tracking-tight text-emerald-800 whitespace-nowrap shrink-0 font-display focus-visible:outline-2 focus-visible:outline-emerald-700 rounded"
          >
            {language === 'en' ? 'AarogyaSathi' : 'आरोग्यसाथी · AarogyaSathi'}
          </Link>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600" aria-label="Primary">
            {primaryLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isActive(link.to)
                    ? 'text-emerald-800 border-emerald-700 font-semibold'
                    : 'border-transparent hover:text-emerald-800 hover:border-emerald-300'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: 1 primary action + mobile menu trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to={authStatus === 'authenticated' ? '/profile' : '/'}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
            >
              <UserCircle2 className="w-4 h-4 shrink-0" />
              <span>{authStatus === 'authenticated' && user ? user.name.split(' ')[0] : t('signIn')}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {[...primaryLinks, ...secondaryLinks].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive(link.to)
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
              <Link
                to={authStatus === 'authenticated' ? '/profile' : '/'}
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 text-white text-sm font-medium"
              >
                <UserCircle2 className="w-4 h-4" />
                <span>{authStatus === 'authenticated' && user ? user.name : t('signIn')}</span>
              </Link>
              <Link
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-sky-700 hover:underline px-3 py-2"
              >
                {t('navProfile')}
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Utility Toolbar (Below fold/sticky bar — Language Switcher, Secondary Modules, Accessibility, Emergency 108) */}
      <div className="bg-sky-50/70 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Secondary Portal Links */}
          <div className="hidden md:flex items-center gap-5 text-xs font-medium text-slate-600">
            {secondaryLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`whitespace-nowrap shrink-0 transition-colors ${
                  isActive(link.to) ? 'text-sky-800 font-semibold underline underline-offset-4' : 'hover:text-sky-800'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              to="/profile"
              className={`whitespace-nowrap shrink-0 transition-colors ${
                isActive('/profile') ? 'text-sky-800 font-semibold underline underline-offset-4' : 'hover:text-sky-800'
              }`}
            >
              {t('navProfile')}
            </Link>
          </div>

          {/* Language, Accessibility & Emergency Controls */}
          <div className="flex flex-wrap items-center gap-2 ml-auto">
            {/* Language Segmented Switch */}
            <div className="inline-flex items-center bg-white border border-slate-200 rounded-lg p-0.5" role="group" aria-label="Language selector">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    language === lang.code
                      ? 'bg-emerald-700 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            {/* Font Size Toggle */}
            <button
              type="button"
              onClick={() => setFontScale(fontScale === 'normal' ? 'large' : fontScale === 'large' ? 'xl' : 'normal')}
              title={t('fontLarge')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                fontScale !== 'normal'
                  ? 'bg-sky-700 text-white border-sky-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              <span>{fontScale === 'xl' ? 'A++' : 'A+'}</span>
            </button>

            {/* Contrast Toggle */}
            <button
              type="button"
              onClick={() => setHighContrast(!highContrast)}
              title={t('highContrast')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                highContrast
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Contrast className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('highContrast')}</span>
            </button>

            {/* Read Aloud Toggle */}
            <button
              type="button"
              onClick={handleGlobalReadAloud}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                isSpeaking
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-white text-emerald-800 border-emerald-200 hover:bg-emerald-50'
              }`}
            >
              {isSpeaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{isSpeaking ? t('stopReading') : t('readAloud')}</span>
            </button>

            {/* Emergency 108 */}
            <Link
              to="/emergency"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors whitespace-nowrap shrink-0"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span className="font-tabular">{t('emergency108')}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main id="main-content" className="flex-1 w-full">
        {children}
      </main>

      {/* Clean Healthcare Footer */}
      <footer className="bg-white border-t border-slate-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
          {/* Verified National & State Helplines */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <a href="tel:108" className="p-4 rounded-xl bg-red-50 border border-red-200 hover:bg-red-100/70 transition-colors">
              <div className="font-tabular text-xl font-bold text-red-700">108</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">
                {language === 'mr' ? 'मोफत रुग्णवाहिका (२४ तास)' : language === 'hi' ? 'मुफ्त एम्बुलेंस (24 घंटे)' : '24x7 Free Ambulance'}
              </div>
              <div className="text-xs text-slate-600 mt-1">Maharashtra Emergency Medical Services</div>
            </a>

            <a href="tel:104" className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100/70 transition-colors">
              <div className="font-tabular text-xl font-bold text-emerald-800">104</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">
                {language === 'mr' ? 'आरोग्य सल्ला हेल्पलाइन' : language === 'hi' ? 'स्वास्थ्य सलाह हेल्पलाइन' : 'State Health Advisory'}
              </div>
              <div className="text-xs text-slate-600 mt-1">24x7 Medical Guidance &amp; Grievance</div>
            </a>

            <a href="tel:1098" className="p-4 rounded-xl bg-sky-50 border border-sky-200 hover:bg-sky-100/70 transition-colors">
              <div className="font-tabular text-xl font-bold text-sky-800">1098</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">
                {language === 'mr' ? 'बाल मदत केंद्र (Childline)' : language === 'hi' ? 'चाइल्डलाइन मदद केंद्र' : 'Childline Helpline'}
              </div>
              <div className="text-xs text-slate-600 mt-1">Child Protection &amp; Support</div>
            </a>

            <a href="tel:112" className="p-4 rounded-xl bg-slate-100 border border-slate-200 hover:bg-slate-200/70 transition-colors">
              <div className="font-tabular text-xl font-bold text-slate-900">112</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">
                {language === 'mr' ? 'राष्ट्रीय आपत्कालीन क्रमांक' : language === 'hi' ? 'राष्ट्रीय आपातकालीन नंबर' : 'National Emergency'}
              </div>
              <div className="text-xs text-slate-600 mt-1">Integrated Police, Fire &amp; Medical</div>
            </a>
          </div>

          {/* Navigation Directory */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pt-6 border-t border-slate-200">
            <div className="space-y-2 md:col-span-1">
              <div className="text-base font-bold text-emerald-800 font-display">आरोग्यसाथी · AarogyaSathi</div>
              <p className="text-sm text-slate-600 leading-relaxed">{t('disclaimerBanner')}</p>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-semibold text-slate-900">{t('quickModulesTitle')}</div>
              <ul className="space-y-1.5 text-sm text-slate-600">
                <li><Link to="/health" className="hover:text-emerald-800 hover:underline">{t('navHealth')}</Link></li>
                <li><Link to="/schemes" className="hover:text-emerald-800 hover:underline">{t('navSchemes')}</Link></li>
                <li><Link to="/facilities" className="hover:text-emerald-800 hover:underline">{t('navFacilities')}</Link></li>
                <li><Link to="/articles" className="hover:text-emerald-800 hover:underline">{t('navArticles')}</Link></li>
                <li><Link to="/ai" className="hover:text-emerald-800 hover:underline">{t('navAi')}</Link></li>
              </ul>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-semibold text-slate-900">
                {language === 'mr' ? 'कुटुंब व महिला आरोग्य' : language === 'hi' ? 'परिवार व महिला स्वास्थ्य' : 'Family & Maternal Care'}
              </div>
              <ul className="space-y-1.5 text-sm text-slate-600">
                <li><Link to="/pregnancy" className="hover:text-emerald-800 hover:underline">{language === 'mr' ? 'गरोदरपण काळजी' : language === 'hi' ? 'गर्भावस्था देखभाल' : 'Pregnancy & Safe Motherhood'}</Link></li>
                <li><Link to="/periods" className="hover:text-emerald-800 hover:underline">{language === 'mr' ? 'मासिक पाळी आरोग्य' : language === 'hi' ? 'मासिक धर्म स्वास्थ्य' : 'Period Health Corner'}</Link></li>
                <li><Link to="/period-tracker" className="hover:text-emerald-800 hover:underline">{language === 'mr' ? 'पाळी कॅलेंडर ट्रॅकर' : language === 'hi' ? 'पीरियड ट्रैकर' : 'Period Tracker'}</Link></li>
                <li><Link to="/nutrition" className="hover:text-emerald-800 hover:underline">{language === 'mr' ? 'संतुलित पोषण आहार' : language === 'hi' ? 'संतुलित पोषण आहार' : 'Nutrition & Diet'}</Link></li>
                <li><Link to="/quizzes" className="hover:text-emerald-800 hover:underline">{language === 'mr' ? 'आरोग्य प्रश्नमंजुषा' : language === 'hi' ? 'स्वास्थ्य प्रश्नोत्तरी' : 'Health Quiz & Certificate'}</Link></li>
              </ul>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-semibold text-slate-900">
                {language === 'mr' ? 'सहाय्य व प्रशासन' : language === 'hi' ? 'सहायता व प्रशासन' : 'Support & Portal'}
              </div>
              <ul className="space-y-1.5 text-sm text-slate-600">
                <li><Link to="/tips" className="hover:text-emerald-800 hover:underline">{language === 'mr' ? 'रोजचे आरोग्य नियम' : language === 'hi' ? 'दैनिक स्वास्थ्य नियम' : 'Daily Health Tips'}</Link></li>
                <li><Link to="/emergency" className="hover:text-emerald-800 hover:underline">{t('navEmergency')}</Link></li>
                <li><Link to="/contact" className="hover:text-emerald-800 hover:underline">{t('navContact')}</Link></li>
                <li><Link to="/profile" className="hover:text-emerald-800 hover:underline">{t('navProfile')}</Link></li>
                <li><Link to="/admin" className="hover:text-emerald-800 hover:underline">{t('navAdmin')}</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>© {new Date().getFullYear()} आरोग्यसाथी · AarogyaSathi Rural Health Awareness Portal</span>
            </div>
            <div>
              <span>Verified public health references: NHM India · WHO · ICMR · NVBDCP</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
