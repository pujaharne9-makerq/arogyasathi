import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Send, Mic, MicOff, Volume2, Trash2, AlertTriangle, PhoneCall } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  isError?: boolean;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: (ev: { error?: string }) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
}

const SUGGESTED_QUESTIONS: Record<'mr' | 'hi' | 'en', string[]> = {
  mr: [
    'डेंग्यू आणि मलेरिया टाळण्यासाठी घरी काय काळजी घ्यावी?',
    'जुलाब व उलट्या होत असल्यास ओआरएस (ORS) कसे बनवावे व प्यावे?',
    'रक्तवाढ (हिमोग्लोबिन) वाढवण्यासाठी घरगुती आहार कोणता?',
    'गरोदरपणात कोणत्या लक्षणांवर डॉक्टरांकडे लगेच जावे?',
  ],
  hi: [
    'डेंगू और मलेरिया से बचने के लिए घर में क्या सावधानी रखें?',
    'दस्त होने पर ORS घोल कैसे बनाएं और पिलाएं?',
    'हीमोग्लोबिन बढ़ाने के लिए घर का कौन सा आहार अच्छा है?',
    'गर्भावस्था में किन लक्षणों पर तुरंत डॉक्टर के पास जाएं?',
  ],
  en: [
    'How can rural families prevent dengue and malaria at home?',
    'How to prepare and use ORS safely during diarrhea?',
    'Which local foods help improve low hemoglobin / anemia?',
    'What warning signs during fever require an urgent doctor visit?',
  ],
};

export function AiAssistantPage() {
  const { language, t, speakText } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState<'mr-IN' | 'hi-IN' | 'en-IN'>(
    language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : 'en-IN'
  );
  const [voiceNotice, setVoiceNotice] = useState('');
  const [inputWarning, setInputWarning] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    setVoiceLang(language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : 'en-IN');
  }, [language]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore cleanup error
      }
    };
  }, []);

  const mapBackendErrorToUserMessage = (code: string | undefined): string => {
    switch (code) {
      case 'EMPTY_MESSAGE':
      case 'MESSAGE_REQUIRED':
        return language === 'mr'
          ? 'कृपया पाठवण्यापूर्वी तुमचा आरोग्य प्रश्न टाइप करा.'
          : language === 'hi'
          ? 'कृपया भेजने से पहले अपना स्वास्थ्य प्रश्न लिखें।'
          : 'Please enter a health question before sending.';
      case 'UNSUPPORTED_LANGUAGE':
        return language === 'mr'
          ? 'हा सहाय्यक केवळ मराठी, हिंदी आणि इंग्रजी भाषांना सपोर्ट करतो.'
          : language === 'hi'
          ? 'यह सहायक केवल मराठी, हिन्दी और अंग्रेजी भाषाओं का समर्थन करता है।'
          : 'Supported languages are Marathi, Hindi, and English.';
      case 'AI_NOT_CONFIGURED':
        return language === 'mr'
          ? 'AI आरोग्य सहाय्यक सध्या सर्व्हरवर कॉन्फिगर केलेला नाही. कृपया पोर्टल प्रशासकाशी संपर्क साधा. तोपर्यंत आजार माहिती विभाग पहा किंवा १०४ / १०८ वर कॉल करा.'
          : language === 'hi'
          ? 'AI स्वास्थ्य सहायक अभी सर्वर पर कॉन्फ़िगर नहीं है। कृपया पोर्टल प्रशासक से संपर्क करें। तब तक रोग जानकारी पृष्ठ देखें या 104 / 108 पर कॉल करें।'
          : 'AI Assistant is not configured on the server yet. Please contact the portal administrator. Meanwhile, please browse Diseases & Care or call 104 / 108.';
      case 'AI_INVALID_KEY':
        return language === 'mr'
          ? 'सर्व्हरवरील AI API की अमान्य किंवा अवैध आहे. कृपया पोर्टल प्रशासकाशी संपर्क साधा.'
          : language === 'hi'
          ? 'सर्वर पर सेट API कुंजी अमान्य है। कृपया पोर्टल प्रशासक से संपर्क करें।'
          : 'The AI service key configured on the server is invalid or unauthorized. Please inform the administrator.';
      case 'AI_QUOTA_EXCEEDED':
        return language === 'mr'
          ? 'AI सेवेची सध्याची मर्यादा (Quota) पूर्ण झाली आहे. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.'
          : language === 'hi'
          ? 'AI सेवा की उपयोग सीमा (Quota) अभी पूरी हो गई है। कृपया थोड़ी देर बाद प्रयास करें।'
          : 'AI service usage quota is currently exhausted. Please try again after a short wait.';
      case 'AI_TIMEOUT':
        return language === 'mr'
          ? 'AI उत्तर मिळण्यास खूप वेळ लागला (Timeout). कृपया पुन्हा प्रयत्न करा.'
          : language === 'hi'
          ? 'AI से उत्तर मिलने में अधिक समय लगा (Timeout)। कृपया पुनः प्रयास करें।'
          : 'The AI service took too long to respond (request timed out). Please try again.';
      case 'AI_SERVER_UNAVAILABLE':
        return language === 'mr'
          ? 'AI सर्व्हर सध्या उपलब्ध नाही. कृपया काही क्षणांनी पुन्हा प्रयत्न करा.'
          : language === 'hi'
          ? 'AI सर्वर अभी उपलब्ध नहीं है। कृपया कुछ समय बाद पुनः प्रयास करें।'
          : 'The AI server is temporarily unavailable. Please try again shortly.';
      default:
        return language === 'mr'
          ? 'क्षमस्व, AI उत्तर मिळवताना तांत्रिक त्रुटी आली. कृपया पुन्हा प्रयत्न करा.'
          : language === 'hi'
          ? 'क्षमा करें, AI उत्तर प्राप्त करने में त्रुटि हुई। कृपया पुनः प्रयास करें।'
          : 'Unable to fetch an AI response right now. Please try again shortly.';
    }
  };

  const sendMessage = async (textOverride?: string) => {
    const query = (textOverride ?? input).trim();
    if (loading) return;

    if (!query) {
      setInputWarning(mapBackendErrorToUserMessage('EMPTY_MESSAGE'));
      return;
    }

    setInputWarning('');
    setVoiceNotice('');

    const userMsg: ChatMessage = { id: `u_${Date.now()}`, role: 'user', text: query };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!textOverride) setInput('');

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: 'ai',
          text:
            language === 'mr'
              ? 'तुमचे इंटरनेट कनेक्शन बंद आहे. कृपया इंटरनेट तपासा आणि पुन्हा प्रयत्न करा.'
              : language === 'hi'
              ? 'आपका इंटरनेट कनेक्शन बंद है। कृपया नेटवर्क जांचें और पुनः प्रयास करें।'
              : 'You appear to be offline. Please check your internet connection and try again.',
          isError: true,
        },
      ]);
      return;
    }

    setLoading(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 40000);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: query,
          language,
          history: nextMessages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      window.clearTimeout(timeoutId);

      let data: { error?: string; reply?: string } = {};
      try {
        data = (await res.json()) as { error?: string; reply?: string };
      } catch {
        data = {};
      }
      setLoading(false);

      if (!res.ok) {
        const errText = mapBackendErrorToUserMessage(data.error);
        setMessages((prev) => [...prev, { id: `e_${Date.now()}`, role: 'ai', text: errText, isError: true }]);
        return;
      }

      setMessages((prev) => [...prev, { id: `a_${Date.now()}`, role: 'ai', text: data.reply || '' }]);
    } catch (err: unknown) {
      window.clearTimeout(timeoutId);
      setLoading(false);
      const isTimeout = err instanceof Error && err.name === 'AbortError';
      const errText = isTimeout
        ? mapBackendErrorToUserMessage('AI_TIMEOUT')
        : language === 'mr'
        ? 'नेटवर्क किंवा सर्व्हर त्रुटी. कृपया इंटरनेट तपासा आणि पुन्हा प्रयत्न करा.'
        : language === 'hi'
        ? 'नेटवर्क या सर्वर त्रुटि। कृपया इंटरनेट जांचें और पुनः प्रयास करें।'
        : 'Network or server connection error. Please check your internet and try again.';
      setMessages((prev) => [...prev, { id: `e_${Date.now()}`, role: 'ai', text: errText, isError: true }]);
    }
  };

  const handleVoiceInput = () => {
    setVoiceNotice('');

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNotice(t('voiceUnsupported'));
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = voiceLang;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const spoken = event.results[0]?.[0]?.transcript?.trim() || '';
        if (spoken) {
          setInput((prev) => (prev.trim() ? `${prev.trim()} ${spoken}` : spoken));
          setVoiceNotice(
            language === 'mr'
              ? 'बोललेला मजकूर बॉक्समध्ये आला आहे. तपासून "पाठवा" वर क्लिक करा.'
              : language === 'hi'
              ? 'आपका प्रश्न बॉक्स में लिखा गया है। जांचकर "भेजें" दबाएं।'
              : 'Voice transcript added to input. Review and click Send when ready.'
          );
        }
        setListening(false);
      };

      recognition.onerror = (ev) => {
        setListening(false);
        if (ev?.error === 'not-allowed' || ev?.error === 'service-not-allowed') {
          setVoiceNotice(
            language === 'mr'
              ? 'मायक्रोफोन परवानगी नाकारली आहे. कृपया ब्राउझर सेटिंग्जमधून मायक्रोफोन सुरू करा.'
              : language === 'hi'
              ? 'माइक्रोफोन की अनुमति नहीं मिली। कृपया ब्राउज़र में माइक्रोफोन अनुमति दें।'
              : 'Microphone permission was denied. Please allow microphone access in your browser settings.'
          );
        } else {
          setVoiceNotice(
            language === 'mr'
              ? 'आवाज स्पष्ट ऐकू आला नाही. कृपया पुन्हा प्रयत्न करा.'
              : language === 'hi'
              ? 'आवाज़ स्पष्ट नहीं मिली। कृपया पुनः प्रयास करें।'
              : 'Could not capture speech clearly. Please try again.'
          );
        }
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      setVoiceNotice(t('voiceUnsupported'));
    }
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header & Safety Guardrail */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <Bot className="w-4 h-4" />
            <span>{t('navAi')}</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900">
            {language === 'mr'
              ? 'AI आरोग्यसाथी माहिती सहाय्यक'
              : language === 'hi'
              ? 'AI आरोग्यसाथी स्वास्थ्य सहायक'
              : 'AI AarogyaSathi Health Educator'}
          </h1>
          <p className="text-sm text-slate-600">{t('aiDisclaimer')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href="tel:108"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 font-tabular"
          >
            <PhoneCall className="w-4 h-4" />
            <span>{t('emergency108')}</span>
          </a>
          <Link
            to="/facilities"
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-100"
          >
            {t('navFacilities')}
          </Link>
        </div>
      </div>

      {/* Chat Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Suggested Questions Sidebar */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">
            {language === 'mr' ? 'नमुना आरोग्य प्रश्न' : language === 'hi' ? 'सुझाए गए प्रश्न' : 'Suggested Questions'}
          </h2>
          <div className="space-y-2">
            {SUGGESTED_QUESTIONS[language].map((q, idx) => (
              <button
                key={idx}
                type="button"
                disabled={loading}
                onClick={() => void sendMessage(q)}
                className="w-full text-left p-3 rounded-xl bg-sky-50/70 hover:bg-sky-100 border border-sky-100 text-xs text-slate-800 leading-relaxed transition-colors disabled:opacity-60"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              {language === 'mr'
                ? 'गंभीर लक्षणे असल्यास चॅटवर अवलंबून न राहता त्वरित जवळच्या रुग्णालयात जा किंवा १०८ वर कॉल करा.'
                : language === 'hi'
                ? 'गंभीर लक्षण होने पर चैट का इंतजार न करें, तुरंत अस्पताल जाएं या 108 पर कॉल करें।'
                : 'For any urgent or severe symptoms, visit a hospital immediately or call 108.'}
            </span>
          </div>
        </div>

        {/* Conversation Panel */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl flex flex-col h-[580px]">
          <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-sm font-semibold text-slate-800">
                {language === 'mr' ? 'संभाषण (मराठी · हिन्दी · English)' : language === 'hi' ? 'संवाद (मराठी · हिन्दी · English)' : 'Health Education Chat (Marathi · Hindi · English)'}
              </span>
            </div>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  setInputWarning('');
                }}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-700"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t('aiClear')}</span>
              </button>
            )}
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-3 text-slate-500">
                <Bot className="w-12 h-12 text-emerald-700" />
                <p className="text-sm leading-relaxed">
                  {language === 'mr'
                    ? 'नमस्कार! मी आरोग्यसाथी आहे. मला ताप, स्वच्छता, पाणी, पोषण, लसीकरण किंवा आजारांच्या प्रतिबंधाबद्दल मराठी, हिंदी किंवा इंग्रजीमध्ये प्रश्न विचारा.'
                    : language === 'hi'
                    ? 'नमस्ते! मैं आरोग्यसाथी हूं। मुझसे बुखार, स्वच्छता, पानी, पोषण या बचाव के बारे में मराठी, हिन्दी या अंग्रेजी में पूछें।'
                    : 'Hello! I am AarogyaSathi. Ask general health awareness questions in Marathi, Hindi, or English — I will automatically reply in your language.'}
                </p>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col max-w-[85%] ${m.role === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                >
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-emerald-700 text-white'
                        : m.isError
                        ? 'bg-red-50 border border-red-200 text-red-900'
                        : 'bg-slate-100 text-slate-900'
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.role === 'ai' && !m.isError && (
                    <button
                      type="button"
                      onClick={() => speakText(m.text)}
                      className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-800 hover:underline px-1"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{t('readAloud')}</span>
                    </button>
                  )}
                </div>
              ))
            )}
            {loading && (
              <div className="mr-auto bg-slate-100 text-slate-600 rounded-2xl px-4 py-3 text-sm">
                {language === 'mr' ? 'उत्तर तयार करत आहे...' : language === 'hi' ? 'उत्तर तैयार किया जा रहा है...' : 'Preparing response...'}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="p-4 border-t border-slate-200 space-y-2"
          >
            {(voiceNotice || inputWarning) && (
              <div className={`text-xs px-3 py-2 rounded-lg ${inputWarning ? 'bg-red-50 text-red-800 border border-red-200' : 'bg-sky-50 text-sky-900 border border-sky-200'}`}>
                {inputWarning || voiceNotice}
              </div>
            )}

            <div className="flex flex-wrap sm:flex-nowrap items-end gap-2">
              <div className="flex items-center gap-1.5 shrink-0">
                <select
                  value={voiceLang}
                  onChange={(e) => setVoiceLang(e.target.value as 'mr-IN' | 'hi-IN' | 'en-IN')}
                  aria-label="Voice recognition language"
                  className="px-2 py-2.5 rounded-xl border border-slate-300 text-xs bg-white text-slate-700"
                >
                  <option value="mr-IN">MR</option>
                  <option value="hi-IN">HI</option>
                  <option value="en-IN">EN</option>
                </select>
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  title={listening ? t('listening') : t('voiceSearch')}
                  aria-label={listening ? t('listening') : t('voiceSearch')}
                  className={`p-3 rounded-xl border transition-colors shrink-0 ${
                    listening
                      ? 'bg-red-50 border-red-300 text-red-700'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              </div>

              <textarea
                rows={2}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  if (inputWarning) setInputWarning('');
                }}
                onKeyDown={handleTextareaKeyDown}
                placeholder={t('aiPlaceholder')}
                className="flex-1 min-w-[200px] px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 resize-none"
              />

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>{t('aiSend')}</span>
              </button>
            </div>
            <div className="text-[11px] text-slate-400">
              {language === 'mr'
                ? 'पाठवण्यासाठी Enter दाबा · नवीन ओळीसाठी Shift + Enter'
                : language === 'hi'
                ? 'भेजने के लिए Enter दबाएं · नई लाइन के लिए Shift + Enter'
                : 'Press Enter to send · Shift + Enter for new line'}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
