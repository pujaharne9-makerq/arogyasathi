import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Search, Volume2, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import type { ArticleItem } from '../types.ts';

const ARTICLE_CATEGORIES = [
  { id: 'all', mr: 'सर्व विषय', hi: 'सभी विषय', en: 'All Topics' },
  { id: 'water_sanitation', mr: 'शुद्ध पाणी व स्वच्छता', hi: 'शुद्ध पानी व स्वच्छता', en: 'Water & Sanitation' },
  { id: 'nutrition', mr: 'संतुलित पोषण', hi: 'संतुलित पोषण', en: 'Nutrition & Diet' },
  { id: 'maternal_child', mr: 'माता-बाल व लसीकरण', hi: 'मातृ-शिशु व टीकाकरण', en: 'Maternal, Child & Vaccines' },
  { id: 'preventive', mr: 'हंगामी व प्रतिबंधक काळजी', hi: 'मौसमी व बचाव देखभाल', en: 'Seasonal & Preventive Care' },
];

const AWARENESS_PILLARS = [
  { mr: 'वैयक्तिक स्वच्छता (हात धुणे व नखे)', hi: 'व्यक्तिगत स्वच्छता', en: 'Personal Hygiene' },
  { mr: 'सकस व संतुलित आहार', hi: 'संतुलित आहार', en: 'Nutrition & Balanced Diet' },
  { mr: 'शुद्ध पिण्याचे पाणी', hi: 'स्वच्छ पेयजल', en: 'Clean Drinking Water' },
  { mr: 'परिसर व शौचालय स्वच्छता', hi: 'स्वच्छता व शौचालय', en: 'Sanitation' },
  { mr: 'माता आरोग्य व प्रसूती काळजी', hi: 'मातृ स्वास्थ्य', en: 'Maternal Health' },
  { mr: 'बाल आरोग्य व पोषण', hi: 'बाल स्वास्थ्य', en: 'Child Healthcare' },
  { mr: 'वेळेवर लसीकरण जागरूकता', hi: 'टीकाकरण जागरूकता', en: 'Vaccination Awareness' },
  { mr: 'पावसाळी व उन्हाळी आजार', hi: 'मौसमी रोग', en: 'Seasonal Diseases' },
  { mr: 'संसर्गजन्य आजार प्रतिबंध', hi: 'संक्रामक रोग बचाव', en: 'Communicable Diseases' },
  { mr: 'प्रतिबंधात्मक तपासणी', hi: 'निवारक स्वास्थ्य जांच', en: 'Preventive Healthcare' },
];

export function ArticlesAwarenessPage() {
  const { language, t, pick, speakText } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedId, setSelectedId] = useState(searchParams.get('id') || '');

  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (category !== 'all') params.set('category', category);
    fetch(`/api/articles?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setArticles(d.items || []))
      .catch(() => {});
  }, [query, category]);

  const selectedArticle = useMemo(
    () => articles.find((a) => a.id === selectedId) || null,
    [articles, selectedId]
  );

  const downloadResource = (art: ArticleItem) => {
    const title = pick(art as unknown as Record<string, unknown>, 'title');
    const body = pick(art as unknown as Record<string, unknown>, 'downloadable_text')
      || pick(art as unknown as Record<string, unknown>, 'content');
    const content = `${title}\n${'='.repeat(40)}\n\n${body}\n\n--\nAarogyaSathi Rural Health Awareness Portal\nEmergency Ambulance: 108 | Health Helpline: 104\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${art.id}-${language}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="space-y-2">
          <div className="text-xs font-semibold text-emerald-700">{t('navArticles')}</div>
          <h1 className="text-3xl font-bold text-slate-900">
            {language === 'mr'
              ? 'आरोग्य जनजागृती लेख, पोस्टर व डाउनलोड करण्यायोग्य साधने'
              : language === 'hi'
              ? 'स्वास्थ्य जागरूकता लेख, पोस्टर व डाउनलोड संसाधन'
              : 'Health Awareness Articles, Posters & Downloadable Resources'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-3xl">
            {language === 'mr'
              ? 'वैयक्तिक स्वच्छता, शुद्ध पाणी, संतुलित आहार, माता-बाल आरोग्य, लसीकरण आणि हंगामी आजारांविषयी सोपे मार्गदर्शक वाचा व जतन करा.'
              : language === 'hi'
              ? 'व्यक्तिगत स्वच्छता, शुद्ध जल, संतुलित आहार, मातृ-शिशु देखभाल, टीकाकरण और मौसमी रोगों पर सरल गाइड पढ़ें और सहेजें।'
              : 'Read and download easy-to-follow community guides covering hygiene, clean water, nutrition, maternal care, vaccination, and disease prevention.'}
          </p>
        </div>

        {/* 10 Awareness Pillars Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2">
          {AWARENESS_PILLARS.map((p, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-sky-50/70 border border-sky-100 text-xs font-medium text-slate-800">
              <span className="font-tabular text-sky-800 font-bold mr-1.5">{String(idx + 1).padStart(2, '0')}.</span>
              <span>{p[language]}</span>
            </div>
          ))}
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-3 pt-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setSelectedId(''); }}
              placeholder={language === 'mr' ? 'लेख किंवा विषय शोधा...' : language === 'hi' ? 'लेख या विषय खोजें...' : 'Search articles or guides...'}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ARTICLE_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => { setCategory(c.id); setSelectedId(''); }}
                className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  category === c.id ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {c[language]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {selectedArticle ? (
        <article className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="h-64 sm:h-80 w-full overflow-hidden">
            <SafeImage
              src={selectedArticle.image_url}
              alt={pick(selectedArticle as unknown as Record<string, unknown>, 'title')}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => { setSelectedId(''); setSearchParams({}); }}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t('backToAll')}</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakText(`${pick(selectedArticle as unknown as Record<string, unknown>, 'title')}. ${pick(selectedArticle as unknown as Record<string, unknown>, 'content')}`)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{t('readAloud')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadResource(selectedArticle)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
                >
                  <Download className="w-4 h-4" />
                  <span>{t('downloadGuide')}</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-xs text-slate-500">
                {selectedArticle.read_minutes} min read · {t('updatedLabel')}: {selectedArticle.updated_at}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                {pick(selectedArticle as unknown as Record<string, unknown>, 'title')}
              </h2>
              <p className="text-base text-slate-700 leading-relaxed">
                {pick(selectedArticle as unknown as Record<string, unknown>, 'content')}
              </p>
            </div>

            {pick(selectedArticle as unknown as Record<string, unknown>, 'downloadable_text') && (
              <div className="p-5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                <h3 className="text-sm font-bold text-emerald-900">
                  {language === 'mr' ? 'त्वरित तपासणी व पोस्टर सारांश' : language === 'hi' ? 'त्वरित सारांश व पोस्टर बिंदु' : 'Printable Poster Summary'}
                </h3>
                <pre className="whitespace-pre-wrap text-sm text-slate-800 font-sans leading-relaxed">
                  {pick(selectedArticle as unknown as Record<string, unknown>, 'downloadable_text')}
                </pre>
              </div>
            )}
          </div>
        </article>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {articles.map((art) => (
            <div key={art.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
              <div className="h-52 overflow-hidden">
                <SafeImage
                  src={art.image_url}
                  alt={pick(art as unknown as Record<string, unknown>, 'title')}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="text-xs text-slate-500">
                    {art.resource_type === 'poster_guide' ? 'Poster & Checklist' : 'Health Article'} · {art.read_minutes} min · {art.updated_at}
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {pick(art as unknown as Record<string, unknown>, 'title')}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {pick(art as unknown as Record<string, unknown>, 'summary')}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => { setSelectedId(art.id); setSearchParams({ id: art.id }); }}
                    className="text-sm font-semibold text-emerald-800 hover:underline"
                  >
                    {language === 'mr' ? 'संपूर्ण वाचा →' : language === 'hi' ? 'पूरा पढ़ें →' : 'Read full guide →'}
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadResource(art)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t('downloadGuide')}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
