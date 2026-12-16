import React, { useState } from 'react';
import { CheckCircle2, MessageSquareHeart, Send } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

export function ContactFeedbackPage() {
  const { language, t, user } = useApp();
  const [type, setType] = useState<'feedback' | 'contact' | 'suggestion'>('feedback');
  const [name, setName] = useState(user?.name || '');
  const [contact, setContact] = useState(user?.mobile || user?.email || '');
  const [village, setVillage] = useState(user?.village || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!consent) {
      setErrorMsg(t('consentText'));
      return;
    }
    if (!name.trim() || !contact.trim() || !subject.trim() || !message.trim()) {
      setErrorMsg(
        language === 'mr'
          ? 'कृपया सर्व आवश्यक माहिती भरा.'
          : language === 'hi'
          ? 'कृपया सभी आवश्यक फ़ील्ड भरें।'
          : 'Please complete all required fields.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, name, contact, village, subject, message, consent }),
      });
      const data = await res.json();
      setSubmitting(false);

      if (!res.ok) {
        setErrorMsg(data.error || 'SUBMISSION_FAILED');
        return;
      }

      setSuccessMsg(
        language === 'mr'
          ? 'तुमचा संदेश यशस्वीरित्या जतन झाला आहे! आरोग्यसाथी टीम त्याचे अवलोकन करेल.'
          : language === 'hi'
          ? 'आपका संदेश सफलतापूर्वक सहेजा गया है! आरोग्यसाथी टीम इसकी समीक्षा करेगी।'
          : 'Thank you! Your submission has been saved and will be reviewed by the AarogyaSathi team.'
      );
      setSubject('');
      setMessage('');
    } catch {
      setSubmitting(false);
      setErrorMsg('Network error. Please try again.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
          <MessageSquareHeart className="w-4 h-4" />
          <span>{t('navContact')}</span>
        </div>
        <h1 className="text-3xl font-bold text-slate-900">
          {language === 'mr'
            ? 'संपर्क, अभिप्राय आणि सूचना केंद्र'
            : language === 'hi'
            ? 'संपर्क, प्रतिक्रिया एवं सुझाव केंद्र'
            : 'Contact, Feedback & Community Suggestions'}
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          {language === 'mr'
            ? 'तुमच्या गावातील आरोग्य केंद्राची माहिती, सूचना किंवा वेबसाईटबाबत अभिप्राय येथे नोंदवा.'
            : language === 'hi'
            ? 'अपने गांव के स्वास्थ्य केंद्र की जानकारी, सुझाव या पोर्टल से जुड़ी प्रतिक्रिया यहां दर्ज करें।'
            : 'Share feedback, suggest new rural health topics, or request updates to nearby facility details.'}
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap gap-2 p-1 bg-slate-100 rounded-xl w-fit">
          {[
            { id: 'feedback' as const, mr: 'अभिप्राय (Feedback)', hi: 'प्रतिक्रिया (Feedback)', en: 'Feedback' },
            { id: 'contact' as const, mr: 'संपर्क (Contact)', hi: 'संपर्क (Contact)', en: 'Contact Us' },
            { id: 'suggestion' as const, mr: 'सूचना (Suggestion)', hi: 'सुझाव (Suggestion)', en: 'Suggestion' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setType(item.id)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors ${
                type === item.id ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item[language]}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800" role="alert">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('fullName')} *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('emailOrMobile')} *</label>
              <input
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('villageLabel')}</label>
              <input
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {language === 'mr' ? 'विषय *' : language === 'hi' ? 'विषय *' : 'Subject *'}
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              {language === 'mr' ? 'संदेश / तपशील *' : language === 'hi' ? 'संदेश / विवरण *' : 'Message / Details *'}
            </label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-emerald-700"
            />
            <span>{t('consentText')}</span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? '...' : t('submitBtn')}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
