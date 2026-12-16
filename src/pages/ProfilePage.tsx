import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserCircle2, LogOut, RotateCcw, CheckCircle2, Sliders } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { LANGUAGES } from '../i18n/translations.ts';
import type { Language } from '../types.ts';

export function ProfilePage() {
  const {
    language,
    setLanguage,
    t,
    user,
    authStatus,
    updateProfile,
    logout,
    fontScale,
    setFontScale,
    highContrast,
    setHighContrast,
    autoReadAloud,
    setAutoReadAloud,
    resetAccessibility,
  } = useApp();

  const [name, setName] = useState(user?.name || '');
  const [village, setVillage] = useState(user?.village || '');
  const [district, setDistrict] = useState(user?.district || '');
  const [prefLang, setPrefLang] = useState<Language>(user?.language || language);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg('');
    setErrMsg('');
    setSaving(true);
    const res = await updateProfile({ name, village, district, language: prefLang });
    setSaving(false);
    if (!res.ok) {
      setErrMsg(res.error || 'Failed to update');
      return;
    }
    setSavedMsg(
      language === 'mr'
        ? 'प्रोफाइल माहिती जतन झाली!'
        : language === 'hi'
        ? 'प्रोफ़ाइल जानकारी सहेजी गई!'
        : 'Profile updated successfully!'
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
            <UserCircle2 className="w-8 h-8" />
          </div>
          <div>
            <div className="text-xs font-semibold text-emerald-700">{t('navProfile')}</div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {authStatus === 'authenticated' && user ? user.name : t('guestMode')}
            </h1>
            <p className="text-xs text-slate-500">
              {authStatus === 'authenticated' && user ? `${user.email || ''} ${user.mobile ? `· +91 ${user.mobile}` : ''}` : language === 'mr' ? 'या डिव्हाइसवर पाहुणे मोड सक्रिय आहे' : 'Active in Guest Mode on this device'}
            </p>
          </div>
        </div>

        {authStatus === 'authenticated' ? (
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-red-200 text-red-700 text-sm font-semibold hover:bg-red-50"
          >
            <LogOut className="w-4 h-4" />
            <span>{t('logout')}</span>
          </button>
        ) : (
          <Link
            to="/"
            className="px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
          >
            {t('signIn')}
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Account Details */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <h2 className="text-xl font-bold text-slate-900">
            {language === 'mr' ? 'वैयक्तिक माहिती' : language === 'hi' ? 'व्यक्तिगत जानकारी' : 'Personal Information'}
          </h2>

          {authStatus !== 'authenticated' ? (
            <div className="p-5 rounded-xl bg-sky-50 border border-sky-200 space-y-3 text-sm text-slate-700">
              <p>
                {language === 'mr'
                  ? 'तुमची गाव/जिल्हा माहिती व प्रोफाइल जतन करण्यासाठी कृपया लॉगिन किंवा नवीन नोंदणी करा.'
                  : language === 'hi'
                  ? 'अपना गांव व जिला प्रोफ़ाइल सहेजने के लिए कृपया लॉगिन या पंजीकरण करें।'
                  : 'Sign in or create an account to save your village, district, and preferred language across sessions.'}
              </p>
              <Link
                to="/"
                className="inline-flex items-center px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
              >
                {t('signIn')} →
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              {savedMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>{savedMsg}</span>
                </div>
              )}
              {errMsg && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">{errMsg}</div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('fullName')}</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('villageLabel')}</label>
                  <input
                    type="text"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('districtLabel')}</label>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Language</label>
                <select
                  value={prefLang}
                  onChange={(e) => setPrefLang(e.target.value as Language)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>{l.label}</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
              >
                {saving ? '...' : t('saveBtn')}
              </button>
            </form>
          )}
        </section>

        {/* Accessibility Support Center (from Reference Site) */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-sky-700" />
              <span>
                {language === 'mr' ? 'प्रवेशयोग्यता सहाय्य (Accessibility)' : language === 'hi' ? 'सुगम्यता सेटिंग्स' : 'Accessibility Support Center'}
              </span>
            </h2>
            <button
              type="button"
              onClick={resetAccessibility}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t('resetA11y')}</span>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <div className="text-sm font-medium text-slate-700 mb-2">
                {language === 'mr' ? 'अक्षरांचा आकार' : language === 'hi' ? 'फ़ॉन्ट आकार' : 'Text Size'}
              </div>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'normal', label: t('fontNormal') },
                    { id: 'large', label: t('fontLarge') },
                    { id: 'xl', label: t('fontXl') },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFontScale(opt.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      fontScale === opt.id
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <div className="text-sm font-semibold text-slate-900">{t('highContrast')}</div>
                <div className="text-xs text-slate-500">
                  {language === 'mr' ? 'वाचण्यासाठी अधिक गडद रंग व स्पष्ट सीमा' : 'Higher visual contrast for clearer reading'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setHighContrast(!highContrast)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold ${
                  highContrast ? 'bg-slate-900 text-white' : 'bg-white border border-slate-300 text-slate-700'
                }`}
              >
                {highContrast ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  {language === 'mr' ? 'मोठ्याने ऐका (Read Aloud)' : language === 'hi' ? 'बोलकर सुनाएं (Read Aloud)' : 'Read Aloud Assistant'}
                </div>
                <div className="text-xs text-slate-500">
                  {language === 'mr' ? 'माहिती आवाजात ऐकण्याचा मोड' : 'Enable voice playback preference'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAutoReadAloud(!autoReadAloud)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold ${
                  autoReadAloud ? 'bg-emerald-700 text-white' : 'bg-white border border-slate-300 text-slate-700'
                }`}
              >
                {autoReadAloud ? 'ON' : 'OFF'}
              </button>
            </div>

            <div>
              <div className="text-sm font-medium text-slate-700 mb-2">
                {language === 'mr' ? 'पोर्टलची भाषा' : language === 'hi' ? 'पोर्टल की भाषा' : 'Portal Language'}
              </div>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setLanguage(l.code)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      language === l.code
                        ? 'bg-sky-700 text-white border-sky-700'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
