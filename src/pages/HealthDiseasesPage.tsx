import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Mic,
  Volume2,
  ArrowLeft,
  AlertTriangle,
  ShieldCheck,
  Stethoscope,
  Bandage,
  Ban,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import type { DiseaseItem } from '../types.ts';

const CATEGORIES = [
  'all',
  'seasonal',
  'waterborne',
  'nutrition',
  'communicable',
  'chronic',
  'women',
  'children',
  'emergency',
];

export function HealthDiseasesPage() {
  const { language, t, pick, speakText } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialTopic = searchParams.get('topic') || '';

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState('all');
  const [items, setItems] = useState<DiseaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string>(initialTopic);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (category !== 'all') params.set('category', category);
    fetch(`/api/diseases?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        setItems(d.items || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [query, category]);

  useEffect(() => {
    const topicParam = searchParams.get('topic');
    if (topicParam) setSelectedId(topicParam);
  }, [searchParams]);

  const selectedDisease = useMemo(
    () => items.find((d) => d.id === selectedId || d.slug === selectedId) || null,
    [items, selectedId]
  );

  const handleVoiceSearch = () => {
    const SpeechRec = (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown }).SpeechRecognition
      || (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;
    if (!SpeechRec) {
      speakText(t('voiceUnsupported'));
      return;
    }
    const recognition = new SpeechRec() as {
      lang: string;
      onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    recognition.lang = language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.onresult = (event) => {
      const spoken = event.results[0]?.[0]?.transcript || '';
      setQuery(spoken);
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    setListening(true);
    recognition.start();
  };

  const openDetail = (id: string) => {
    setSelectedId(id);
    setSearchParams({ topic: id });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeDetail = () => {
    setSelectedId('');
    setSearchParams(query ? { q: query } : {});
  };

  const getCategoryLabel = (cat: string) => {
    if (cat === 'all') return t('allCategories');
    if (cat === 'emergency') return t('emergencyCat');
    return t(cat);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="space-y-2">
          <div className="text-xs font-semibold text-emerald-700">{t('navHealth')}</div>
          <h1 className="text-3xl font-bold text-slate-900">
            {language === 'mr'
              ? 'आजार माहिती, लक्षणे आणि प्रतिबंध शोध केंद्र'
              : language === 'hi'
              ? 'रोग जानकारी, लक्षण और बचाव खोज केंद्र'
              : 'Disease Information & Symptom Search Center'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-3xl">
            {t('disclaimerBanner')}
          </p>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setSelectedId(''); }}
              placeholder={t('searchPlaceholder')}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          <button
            type="button"
            onClick={handleVoiceSearch}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border text-sm font-medium transition-colors whitespace-nowrap ${
              listening ? 'bg-red-50 border-red-300 text-red-700' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Mic className="w-4 h-4" />
            <span>{listening ? t('listening') : t('voiceSearch')}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Disease category filter">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => { setCategory(cat); setSelectedId(''); }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {getCategoryLabel(cat)}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Disease Detail View */}
      {selectedDisease ? (
        <article className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <button
              type="button"
              onClick={closeDetail}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t('backToAll')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const r = selectedDisease as unknown as Record<string, unknown>;
                speakText(`${pick(r, 'name')}. ${pick(r, 'intro')}. ${t('symptoms')}: ${pick(r, 'symptoms')}. ${t('prevention')}: ${pick(r, 'prevention')}`);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
            >
              <Volume2 className="w-4 h-4" />
              <span>{t('readAloud')}</span>
            </button>
          </div>

          <div className="space-y-2">
            <div className="text-xs text-slate-500">
              {getCategoryLabel(selectedDisease.category)} · {t('sourceLabel')}: {selectedDisease.source} · {t('updatedLabel')}: {selectedDisease.updated_at}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {pick(selectedDisease as unknown as Record<string, unknown>, 'name')}
            </h2>
            <p className="text-base text-slate-700 leading-relaxed">
              {pick(selectedDisease as unknown as Record<string, unknown>, 'intro')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-sky-700" />
                <span>{t('symptoms')}</span>
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                {pick(selectedDisease as unknown as Record<string, unknown>, 'symptoms')}
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <h3 className="text-base font-bold text-slate-900">{t('causes')}</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                {pick(selectedDisease as unknown as Record<string, unknown>, 'causes')}
              </p>
            </div>

            <div className="p-5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
              <h3 className="text-base font-bold text-emerald-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>{t('prevention')}</span>
              </h3>
              <p className="text-sm text-slate-800 leading-relaxed">
                {pick(selectedDisease as unknown as Record<string, unknown>, 'prevention')}
              </p>
            </div>

            <div className="p-5 rounded-xl bg-sky-50/70 border border-sky-200 space-y-2">
              <h3 className="text-base font-bold text-sky-900">{t('guidance')}</h3>
              <p className="text-sm text-slate-800 leading-relaxed">
                {pick(selectedDisease as unknown as Record<string, unknown>, 'guidance')}
              </p>
            </div>

            <div className="p-5 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
              <h3 className="text-base font-bold text-amber-950 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-700" />
                <span>{t('whenConsult')}</span>
              </h3>
              <p className="text-sm text-amber-950 leading-relaxed">
                {pick(selectedDisease as unknown as Record<string, unknown>, 'consult')}
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Bandage className="w-4 h-4 text-emerald-700" />
                <span>{t('firstAid')}</span>
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                {pick(selectedDisease as unknown as Record<string, unknown>, 'first_aid')}
              </p>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-red-50 border border-red-200 space-y-1.5">
            <h3 className="text-base font-bold text-red-900 flex items-center gap-2">
              <Ban className="w-4 h-4 text-red-700" />
              <span>{t('notToDo')}</span>
            </h3>
            <p className="text-sm text-red-900 leading-relaxed">
              {pick(selectedDisease as unknown as Record<string, unknown>, 'not_to_do')}
            </p>
          </div>
        </article>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-44 rounded-2xl bg-white border border-slate-200 animate-pulse p-6" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
          <p className="text-base font-semibold text-slate-800">
            {language === 'mr' ? 'कोणताही आजार सापडला नाही.' : language === 'hi' ? 'कोई रोग नहीं मिला।' : 'No matching disease topic found.'}
          </p>
          <button
            type="button"
            onClick={() => { setQuery(''); setCategory('all'); }}
            className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-medium"
          >
            {t('allCategories')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openDetail(item.id)}
              className="text-left bg-white border border-slate-200 rounded-2xl p-6 hover:border-emerald-500 transition-colors flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="text-xs text-slate-500">
                  {getCategoryLabel(item.category)} · {item.updated_at}
                </div>
                <h2 className="text-lg font-bold text-slate-900">
                  {pick(item as unknown as Record<string, unknown>, 'name')}
                </h2>
                <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                  {pick(item as unknown as Record<string, unknown>, 'intro')}
                </p>
              </div>
              <span className="text-xs font-semibold text-emerald-800">
                {language === 'mr' ? 'संपूर्ण माहिती वाचा →' : language === 'hi' ? 'पूरी जानकारी पढ़ें →' : 'Read full guidance →'}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
