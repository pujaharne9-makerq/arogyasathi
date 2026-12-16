import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Mic,
  Volume2,
  RefreshCw,
  CheckSquare,
  Square,
  RotateCcw,
  ArrowRight,
  PhoneCall,
  Stethoscope,
  Landmark,
  MapPin,
  Bot,
  BookOpen,
  Utensils,
  Baby,
  CalendarHeart,
  Sparkles,
  Award,
  HeartPulse,
  MessageSquareHeart,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import type { ArticleItem, DiseaseItem } from '../types.ts';

interface RoutineHabit {
  id: string;
  mr: string;
  hi: string;
  en: string;
}

const DAILY_HABITS: RoutineHabit[] = [
  { id: 'water', mr: 'सकाळी व दिवसभरात स्वच्छ उकळलेले किंवा गाळलेले पाणी पिणे', hi: 'दिन भर में स्वच्छ उबला या छना हुआ पानी पीना', en: 'Drink clean boiled or filtered water throughout the day' },
  { id: 'hands', mr: 'जेवणापूर्वी व शौचालयानंतर साबणाने २० सेकंद हात धुणे', hi: 'खाने से पहले और शौच के बाद साबुन से 20 सेकंड हाथ धोना', en: 'Wash hands with soap for 20 seconds before meals & after toilet use' },
  { id: 'nutrition', mr: 'भाकरी, डाळ, पालेभाज्या व गूळ-शेंगदाणे असा संतुलित आहार घेणे', hi: 'रोटी, दाल, हरी सब्जियां व गुड़-मूंगफली जैसा संतुलित भोजन लेना', en: 'Eat a balanced meal with millets, dal, leafy greens & peanuts/jaggery' },
  { id: 'walk', mr: 'दररोज किमान ३० मिनिटे चालणे किंवा शारीरिक हालचाल करणे', hi: 'प्रतिदिन कम से कम 30 मिनट टहलना या शारीरिक गतिविधि करना', en: 'Stay physically active for at least 30 minutes today' },
  { id: 'mosquito', mr: 'घराभोवती साचलेले पाणी तपासणे व रात्री मच्छरदाणी वापरणे', hi: 'घर के आसपास जमा पानी जांचना और रात में मच्छरदानी लगाना', en: 'Check for stagnant water around the home and use mosquito protection' },
];

export function HomePage() {
  const { language, t, pick, siteContent, speakText } = useApp();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [listening, setListening] = useState(false);
  const [thoughtIndex, setThoughtIndex] = useState(0);
  const [diseases, setDiseases] = useState<DiseaseItem[]>([]);
  const [articles, setArticles] = useState<ArticleItem[]>([]);

  const todayKey = useMemo(() => `aarogya-routine-${new Date().toISOString().slice(0, 10)}`, []);
  const [checkedHabits, setCheckedHabits] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(todayKey);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(todayKey, JSON.stringify(checkedHabits));
    } catch {
      // ignore
    }
  }, [checkedHabits, todayKey]);

  useEffect(() => {
    fetch('/api/diseases')
      .then((r) => r.json())
      .then((d) => setDiseases((d.items || []).slice(0, 4)))
      .catch(() => {});
    fetch('/api/articles')
      .then((r) => r.json())
      .then((d) => setArticles((d.items || []).slice(0, 3)))
      .catch(() => {});
  }, []);

  const thoughts = siteContent?.thoughts || [
    {
      mr: 'शुद्ध पाणी, स्वच्छ हात आणि वेळेवर लसीकरण हे निरोगी कुटुंबाचे तीन आधारस्तंभ आहेत.',
      hi: 'स्वच्छ पानी, साफ हाथ और समय पर टीकाकरण स्वस्थ परिवार के तीन स्तंभ हैं।',
      en: 'Safe water, clean hands, and timely vaccination are the three pillars of a healthy family.',
    },
  ];
  const activeThought = thoughts[thoughtIndex % thoughts.length];
  const completedCount = DAILY_HABITS.filter((h) => checkedHabits[h.id]).length;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(query.trim() ? `/health?q=${encodeURIComponent(query.trim())}` : '/health');
  };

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
      if (spoken.trim()) {
        navigate(`/health?q=${encodeURIComponent(spoken.trim())}`);
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    setListening(true);
    recognition.start();
  };

  const toggleHabit = (id: string) => {
    setCheckedHabits((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const modules = [
    {
      to: '/health',
      icon: Stethoscope,
      title: t('navHealth'),
      sub: language === 'mr' ? 'लक्षणे, कारणे व प्रतिबंध शोधा' : language === 'hi' ? 'लक्षण, कारण और बचाव खोजें' : 'Search symptoms, causes & prevention',
    },
    {
      to: '/ai',
      icon: Bot,
      title: t('navAi'),
      sub: language === 'mr' ? 'मराठी, हिंदी, English मध्ये प्रश्न विचारा' : language === 'hi' ? 'सरल भाषा में स्वास्थ्य प्रश्न पूछें' : 'Ask general health questions in your language',
    },
    {
      to: '/schemes',
      icon: Landmark,
      title: t('navSchemes'),
      sub: language === 'mr' ? 'आयुष्मान भारत, JSSK, RBSK, अस्मिता योजना' : language === 'hi' ? 'आयुष्मान भारत, JSSK, RBSK और लाभ' : 'Ayushman Bharat, JSSK, RBSK & eligibility',
    },
    {
      to: '/facilities',
      icon: MapPin,
      title: t('navFacilities'),
      sub: language === 'mr' ? 'जवळचे PHC, ग्रामीण रुग्णालय व नकाशा' : language === 'hi' ? 'नजदीकी PHC, ग्रामीण अस्पताल और नक्शा' : 'Nearby PHCs, rural hospitals & map',
    },
    {
      to: '/emergency',
      icon: PhoneCall,
      title: t('navEmergency'),
      sub: language === 'mr' ? '१०८ रुग्णवाहिका, १०४ सल्ला व प्रथमोपचार' : language === 'hi' ? '108 एम्बुलेंस, 104 सलाह व प्राथमिक उपचार' : '108 ambulance, 104 helpline & first aid',
    },
    {
      to: '/articles',
      icon: BookOpen,
      title: t('navArticles'),
      sub: language === 'mr' ? 'स्वच्छता, पाणी, लसीकरण लेख व पोस्टर' : language === 'hi' ? 'स्वच्छता, पानी, टीकाकरण लेख व पोस्टर' : 'Awareness guides, posters & downloads',
    },
    {
      to: '/nutrition',
      icon: Utensils,
      title: language === 'mr' ? 'पोषण व संतुलित आहार' : language === 'hi' ? 'पोषण और संतुलित आहार' : 'Nutrition & Balanced Diet',
      sub: language === 'mr' ? 'मुले, महिला, शेतकरी व ज्येष्ठांसाठी आहार' : language === 'hi' ? 'बच्चों, महिलाओं और बुजुर्गों का आहार' : 'Family meal plates by age & need',
    },
    {
      to: '/pregnancy',
      icon: Baby,
      title: language === 'mr' ? 'गरोदरपण व सुरक्षित मातृत्व' : language === 'hi' ? 'गर्भावस्था और सुरक्षित मातृत्व' : 'Pregnancy & Safe Motherhood',
      sub: language === 'mr' ? '९ महिन्यांचे टप्पे व माता-बाल काळजी' : language === 'hi' ? '9 महीने के चरण व मातृ-शिशु देखभाल' : '4 essential maternity stages & checks',
    },
    {
      to: '/periods',
      icon: HeartPulse,
      title: language === 'mr' ? 'मासिक पाळी आरोग्य' : language === 'hi' ? 'मासिक धर्म स्वास्थ्य' : 'Period Health Corner',
      sub: language === 'mr' ? 'स्वच्छता, २८ दिवसांचे चक्र व काळजी' : language === 'hi' ? 'स्वच्छता, 28 दिन का चक्र और देखभाल' : 'Menstrual hygiene & respectful guidance',
    },
    {
      to: '/period-tracker',
      icon: CalendarHeart,
      title: language === 'mr' ? 'पाळी कॅलेंडर ट्रॅकर' : language === 'hi' ? 'पीरियड ट्रैकर' : 'Period Tracker',
      sub: language === 'mr' ? 'पुढील पाळीची अंदाजित तारीख पहा' : language === 'hi' ? 'अगली माहवारी की अनुमानित तारीख देखें' : 'Simple offline date reminder & calendar',
    },
    {
      to: '/quizzes',
      icon: Award,
      title: language === 'mr' ? 'आरोग्य प्रश्नमंजुषा व प्रमाणपत्र' : language === 'hi' ? 'स्वास्थ्य प्रश्नोत्तरी व प्रमाणपत्र' : 'Health Quiz & Certificate',
      sub: language === 'mr' ? '५ प्रश्न सोडवा आणि प्रमाणपत्र मिळवा' : language === 'hi' ? '5 प्रश्न हल करें और प्रमाणपत्र पाएं' : 'Test knowledge & download certificate',
    },
    {
      to: '/contact',
      icon: MessageSquareHeart,
      title: t('navContact'),
      sub: language === 'mr' ? 'सूचना, तक्रार किंवा अभिप्राय पाठवा' : language === 'hi' ? 'सुझाव या प्रतिक्रिया भेजें' : 'Send suggestions, feedback or queries',
    },
  ];

  const heroTitle = siteContent
    ? (language === 'mr' ? siteContent.hero_title_mr : language === 'hi' ? siteContent.hero_title_hi : siteContent.hero_title_en)
    : t('welcomeBadge');
  const heroSubtitle = siteContent
    ? (language === 'mr' ? siteContent.hero_subtitle_mr : language === 'hi' ? siteContent.hero_subtitle_hi : siteContent.hero_subtitle_en)
    : '';
  const announcement = siteContent
    ? (language === 'mr' ? siteContent.announcement_mr : language === 'hi' ? siteContent.announcement_hi : siteContent.announcement_en)
    : '';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Announcement Strip */}
      {announcement && (
        <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-sm text-slate-800">
            <span className="font-semibold text-sky-900 mr-2">{t('announcementLabel')}:</span>
            <span>{announcement}</span>
          </div>
          <Link
            to="/emergency"
            className="text-xs font-semibold text-red-700 hover:underline whitespace-nowrap shrink-0"
          >
            {t('emergency108')} →
          </Link>
        </div>
      )}

      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="text-xs font-semibold text-emerald-700">
              {t('welcomeBadge')}
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 leading-tight">
              {heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              {heroSubtitle}
            </p>
          </div>

          {/* Functional Disease Search Bar */}
          <form onSubmit={handleSearch} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
              <button
                type="button"
                onClick={handleVoiceSearch}
                className={`inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border text-sm font-medium transition-colors whitespace-nowrap ${
                  listening
                    ? 'bg-red-50 border-red-300 text-red-700'
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Mic className="w-4 h-4" />
                <span>{listening ? t('listening') : t('voiceSearch')}</span>
              </button>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors whitespace-nowrap"
              >
                {t('searchButton')}
              </button>
            </div>
          </form>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Link
              to="/ai"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 transition-colors"
            >
              <Bot className="w-4 h-4" />
              <span>{t('navAi')}</span>
            </Link>
            <Link
              to="/facilities"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:underline"
            >
              <span>{t('navFacilities')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/tips"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:underline"
            >
              <Sparkles className="w-4 h-4 text-emerald-700" />
              <span>{language === 'mr' ? 'रोजचे आरोग्य नियम' : language === 'hi' ? 'दैनिक स्वास्थ्य नियम' : 'Daily Health Tips'}</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 min-h-[260px]">
          <SafeImage
            src="/src/assets/images/hero_rural_health_1797395429713.jpg"
            alt="Community health worker counseling rural families"
            className="w-full h-full lg:h-full object-cover"
          />
        </div>
      </section>

      {/* Thought of the Day & Daily Health Routine (Reference Site Core Interactive Widgets) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">{t('todayThought')}</h2>
            <button
              type="button"
              onClick={() => speakText(activeThought[language])}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-medium hover:bg-emerald-100"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{t('readAloud')}</span>
            </button>
          </div>
          <p className="text-base text-slate-700 leading-relaxed bg-sky-50/70 p-4 rounded-xl border border-sky-100">
            “{activeThought[language]}”
          </p>
          <button
            type="button"
            onClick={() => setThoughtIndex((i) => i + 1)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{t('anotherThought')}</span>
          </button>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">{t('routineTitle')}</h2>
              <p className="text-xs text-slate-500 mt-0.5">{t('routineSub')}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-tabular text-sm font-semibold text-emerald-800">
                {completedCount} / {DAILY_HABITS.length}
              </span>
              <button
                type="button"
                onClick={() => setCheckedHabits({})}
                className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('routineReset')}</span>
              </button>
            </div>
          </div>

          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all duration-200"
              style={{ width: `${Math.round((completedCount / DAILY_HABITS.length) * 100)}%` }}
            />
          </div>

          <ul className="divide-y divide-slate-100">
            {DAILY_HABITS.map((habit) => {
              const checked = Boolean(checkedHabits[habit.id]);
              return (
                <li key={habit.id}>
                  <button
                    type="button"
                    onClick={() => toggleHabit(habit.id)}
                    className="w-full py-2.5 flex items-center gap-3 text-left hover:bg-slate-50 rounded-lg px-2 transition-colors"
                  >
                    {checked ? (
                      <CheckSquare className="w-5 h-5 text-emerald-700 shrink-0" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400 shrink-0" />
                    )}
                    <span className={`text-sm ${checked ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                      {habit[language]}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {completedCount === DAILY_HABITS.length && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-semibold text-emerald-800">
              {t('routineDone')}
            </div>
          )}
        </div>
      </section>

      {/* Complete Portal Modules Grid */}
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{t('quickModulesTitle')}</h2>
          <p className="text-sm text-slate-600 mt-1">{t('quickModulesSub')}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.to}
                to={mod.to}
                className="group bg-white border border-slate-200 rounded-xl p-5 hover:border-emerald-400 transition-colors flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center group-hover:bg-emerald-700 group-hover:text-white transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{mod.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{mod.sub}</p>
                </div>
                <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
                  <span>{language === 'mr' ? 'उघडा' : language === 'hi' ? 'खोलें' : 'Open'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Common Diseases Quick Access */}
      {diseases.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-slate-900">{t('navHealth')}</h2>
            <Link to="/health" className="text-sm font-semibold text-emerald-800 hover:underline">
              {t('allCategories')} →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {diseases.map((d) => (
              <Link
                key={d.id}
                to={`/health?topic=${encodeURIComponent(d.id)}`}
                className="bg-white border border-slate-200 rounded-xl p-5 hover:border-sky-400 transition-colors space-y-2"
              >
                <div className="text-xs text-slate-500">
                  {t(d.category === 'emergency' ? 'emergencyCat' : d.category)} · {d.updated_at}
                </div>
                <h3 className="text-base font-bold text-slate-900">{pick(d as unknown as Record<string, unknown>, 'name')}</h3>
                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                  {pick(d as unknown as Record<string, unknown>, 'intro')}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Health Articles */}
      {articles.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-slate-900">{t('navArticles')}</h2>
            <Link to="/articles" className="text-sm font-semibold text-emerald-800 hover:underline">
              {t('allCategories')} →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {articles.map((art) => (
              <Link
                key={art.id}
                to={`/articles?id=${encodeURIComponent(art.id)}`}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-emerald-400 transition-colors flex flex-col"
              >
                <div className="h-44 overflow-hidden">
                  <SafeImage
                    src={art.image_url}
                    alt={pick(art as unknown as Record<string, unknown>, 'title')}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="text-xs text-slate-500">
                      {art.read_minutes} min read · {art.updated_at}
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      {pick(art as unknown as Record<string, unknown>, 'title')}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {pick(art as unknown as Record<string, unknown>, 'summary')}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
