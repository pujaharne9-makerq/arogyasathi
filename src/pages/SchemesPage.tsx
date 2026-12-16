import { useEffect, useState } from 'react';
import { ExternalLink, PhoneCall, Search } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import type { SchemeItem } from '../types.ts';

const SCHEME_FILTERS = ['all', 'women', 'pregnancy', 'children', 'family'];

export function SchemesPage() {
  const { language, t, pick } = useApp();
  const [schemes, setSchemes] = useState<SchemeItem[]>([]);
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== 'all') params.set('category', category);
    if (query.trim()) params.set('q', query.trim());
    fetch(`/api/schemes?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        setSchemes(d.items || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [category, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="space-y-2">
          <div className="text-xs font-semibold text-emerald-700">
            {language === 'mr' ? 'तुमच्या हक्काच्या सरकारी योजना' : language === 'hi' ? 'आपके अधिकार की सरकारी योजनाएं' : 'Verified Public Health Entitlements'}
          </div>
          <h1 className="text-3xl font-bold text-slate-900">{t('navSchemes')}</h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-3xl">
            {language === 'mr'
              ? 'ग्रामीण नागरिकांसाठी मोफत उपचार, प्रसूती सेवा, बाल तपासणी आणि रुग्णवाहिका योजनांची अधिकृत माहिती व अर्ज प्रक्रिया.'
              : language === 'hi'
              ? 'ग्रामीण नागरिकों के लिए मुफ्त इलाज, प्रसव सेवा, बाल स्वास्थ्य जांच और एम्बुलेंस योजनाओं की आधिकारिक जानकारी।'
              : 'Verified Indian government and Maharashtra state health schemes with eligibility, benefits, documents, and official portal links.'}
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={language === 'mr' ? 'योजना शोधा (उदा. आयुष्मान, JSSK, अस्मिता)...' : language === 'hi' ? 'योजना खोजें...' : 'Search schemes...'}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Scheme categories">
            {SCHEME_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  category === cat ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat === 'all' ? t('allCategories') : t(cat)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-64 bg-white border border-slate-200 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {schemes.map((s) => {
            const rec = s as unknown as Record<string, unknown>;
            return (
              <article key={s.id} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>{t(s.category)}</span>
                    {s.helpline && (
                      <span className="font-tabular font-semibold text-emerald-800">
                        {t('helpline')}: {s.helpline}
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">{pick(rec, 'name')}</h2>
                  <p className="text-sm text-slate-700 leading-relaxed">{pick(rec, 'purpose')}</p>

                  <div className="space-y-2.5 pt-2 border-t border-slate-100 text-sm">
                    <div>
                      <span className="font-semibold text-slate-900">{t('eligibility')}: </span>
                      <span className="text-slate-700">{pick(rec, 'eligibility')}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-emerald-900">{t('benefits')}: </span>
                      <span className="text-slate-700">{pick(rec, 'benefits')}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900">{t('documents')}: </span>
                      <span className="text-slate-700">{pick(rec, 'documents')}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900">{t('howToApply')}: </span>
                      <span className="text-slate-700">{pick(rec, 'apply')}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <a
                    href={s.official_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:underline"
                  >
                    <span>{t('officialSite')}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <a
                    href="tel:104"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span className="font-tabular">104</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
