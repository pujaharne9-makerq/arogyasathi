import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Volume2,
  Trash2,
  CheckCircle2,
  XCircle,
  Download,
  RotateCcw,
  Calendar,
  Award,
  HeartHandshake,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { SafeImage } from '../components/SafeImage.tsx';

// 1. Nutrition & Balanced Diet Page
const NUTRITION_GROUPS = [
  {
    id: 'kids',
    label: { mr: 'लहान मुले (१-५ वर्षे)', hi: 'छोटे बच्चे (1-5 वर्ष)', en: 'Young Children (1–5 yrs)' },
    plate: {
      mr: 'मऊ मूगडाळ-तांदळाची खिचडी, तूप, केळी किंवा पपई, दूध/दही आणि उकडलेले बटाटे किंवा रताळे. दिवसातून ४-५ वेळा थोडा-थोडा सकस आहार द्या.',
      hi: 'नरम मूंग दाल-चावल खिचड़ी, घी, केला या पपीता, दूध/दही और उबला आलू। दिन में 4-5 बार थोड़ा-थोड़ा पोषक आहार दें।',
      en: 'Soft moong dal khichdi with a spoon of ghee, mashed banana/papaya, milk/curd, and boiled vegetables in 4–5 small meals daily.',
    },
  },
  {
    id: 'women',
    label: { mr: 'किशोरवयीन मुली व महिला', hi: 'किशोरियां व महिलाएं', en: 'Adolescent Girls & Women' },
    plate: {
      mr: 'नाचणी किंवा बाजरीची भाकरी, पालक-मेथी-शेवग्याची पालेभाजी, गूळ-शेंगदाणे लाडू, मोड आलेली मटकी आणि लिंबू-आवळा (रक्तवाढीसाठी).',
      hi: 'रागी या बाजरे की रोटी, पालक-मेथी-सहजन की सब्जी, गुड़-मूंगफली लड्डू, अंकुरित दालें और नींबू-आंवला।',
      en: 'Nachni/bajra bhakri, dark leafy greens (spinach, drumstick leaves), jaggery-peanut laddoo, sprouted pulses, and vitamin C for iron.',
    },
  },
  {
    id: 'mothers',
    label: { mr: 'गरोदर व स्तनदा माता', hi: 'गर्भवती व स्तनपान माताएं', en: 'Pregnant & Nursing Mothers' },
    plate: {
      mr: 'रोज नियमित जेवणासोबत एक अधिकचा सकस आहार — अंगणवाडीतून मिळणारा पोषण आहार (THR), अंडी/दूध, डाळी, फळे व लोह-कॅल्शियम गोळ्या.',
      hi: 'नियमित भोजन के साथ एक अतिरिक्त पोषक आहार — आंगनवाड़ी THR, दूध/अंडा, दालें, फल व आयरन-कैल्शियम गोलियां।',
      en: 'One extra nutritious meal daily alongside Anganwadi Take-Home Ration (THR), milk/eggs/pulses, seasonal fruit, and IFA + Calcium tablets.',
    },
  },
  {
    id: 'men',
    label: { mr: 'कष्टाळू शेतकरी व पुरुष', hi: 'किसान व मेहनतकश पुरुष', en: 'Farmers & Working Men' },
    plate: {
      mr: 'ज्वारी-बाजरी भाकरी, तूर/हरभरा डाळ, ताक किंवा दही, कांदा-कोशिंबीर आणि शेतात कामादरम्यान पुरेसे स्वच्छ पाणी व ओआरएस.',
      hi: 'ज्वार-बाजरा रोटी, अरहर/चना दाल, छाछ-दही, सलाद और खेत में काम के समय पर्याप्त पानी।',
      en: 'Jowar-bajra bhakri, thick lentils, buttermilk/curd, raw salad, and adequate clean hydration while working in fields.',
    },
  },
  {
    id: 'elders',
    label: { mr: 'ज्येष्ठ नागरिक', hi: 'वरिष्ठ नागरिक', en: 'Senior Citizens' },
    plate: {
      mr: 'पचायला हलका, कमी मीठ व कमी तेलाचा आहार — वरण-भात, मऊ भाजी, पपई, ताक आणि सकाळचे कोवळे ऊन (ड जीवनसत्त्वासाठी).',
      hi: 'हल्का, कम नमक व कम तेल वाला भोजन — दाल-चावल, नरम सब्जी, पपीता, छाछ और सुबह की धूप।',
      en: 'Light, low-salt, low-oil meals such as soft dal-rice, cooked vegetables, papaya, buttermilk, and morning sunlight for Vitamin D.',
    },
  },
];

export function NutritionPage() {
  const { language, t, speakText } = useApp();
  const [group, setGroup] = useState('women');
  const active = NUTRITION_GROUPS.find((g) => g.id === group) || NUTRITION_GROUPS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-slate-200 rounded-2xl overflow-hidden items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="text-xs font-semibold text-emerald-700">
              {language === 'mr' ? 'ग्रामीण पोषण थाळी' : language === 'hi' ? 'ग्रामीण पोषण थाली' : 'Village Nutrition Guide'}
            </div>
            <h1 className="text-3xl font-bold text-slate-900">
              {language === 'mr' ? 'घरच्या धान्यातून परिपूर्ण व संतुलित आहार' : language === 'hi' ? 'घर के अनाज से संतुलित पोषण आहार' : 'Nutritious & Balanced Family Diet at Home'}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              {language === 'mr'
                ? 'ज्वारी, बाजरी, नाचणी, डाळी, हिरव्या पालेभाज्या आणि गूळ-शेंगदाणे या स्थानिक अन्नातून संपूर्ण कुटुंबाला शक्ती व आजारांपासून संरक्षण मिळते.'
                : language === 'hi'
                ? 'ज्वार, बाजरा, रागी, दालें, हरी सब्जियां और गुड़-मूंगफली से पूरे परिवार को संपूर्ण पोषण मिलता है।'
                : 'Everyday local foods like jowar, bajra, pulses, greens, peanuts, and jaggery deliver complete nutrition affordably.'}
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={() => speakText(`${active.label[language]}. ${active.plate[language]}`)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
            >
              <Volume2 className="w-4 h-4" />
              <span>{t('readAloud')}</span>
            </button>
          </div>
        </div>
        <div className="lg:col-span-5 min-h-[240px]">
          <SafeImage
            src="/src/assets/images/awareness_nutrition_thali_1797395426424.jpg"
            alt="Nutritious rural Indian thali with bhakri, dal, palak and peanut jaggery"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
        <h2 className="text-xl font-bold text-slate-900">
          {language === 'mr' ? 'वय व गरजेनुसार विशेष आहार निवडा' : language === 'hi' ? 'आयु व आवश्यकता के अनुसार आहार चुनें' : 'Select Nutrition Guidance by Family Member'}
        </h2>
        <div className="flex flex-wrap gap-2">
          {NUTRITION_GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGroup(g.id)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                group === g.id ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {g.label[language]}
            </button>
          ))}
        </div>
        <div className="p-6 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
          <h3 className="text-lg font-bold text-emerald-900">{active.label[language]}</h3>
          <p className="text-base text-slate-800 leading-relaxed">{active.plate[language]}</p>
        </div>
        <div className="p-5 rounded-xl bg-sky-50 border border-sky-200 text-sm text-slate-800">
          <strong>{language === 'mr' ? 'अंगणवाडी पोषण मदत:' : language === 'hi' ? 'आंगनवाड़ी पोषण सहायता:' : 'Anganwadi Support:'}</strong>{' '}
          {language === 'mr'
            ? 'अंगणवाडी केंद्रामार्फत गरोदर माता, स्तनदा माता व ६ महिने ते ६ वर्षे वयोगटातील बालकांना घरपोच पोषण आहार (THR) व गरम आहार दिला जातो.'
            : language === 'hi'
            ? 'आंगनवाड़ी केंद्रों के माध्यम से गर्भवती माताओं और 6 वर्ष तक के बच्चों को निःशुल्क पोषण आहार (THR) दिया जाता है।'
            : 'Take-Home Ration (THR) and hot cooked meals are provided free at village Anganwadi centres for pregnant/lactating mothers and children under 6.'}
        </div>
      </div>
    </div>
  );
}

// 2. Pregnancy & Safe Motherhood Page
const PREGNANCY_STAGES = [
  {
    step: '01',
    title: { mr: 'पहिले ३ महिने (१ ते १२ आठवडे)', hi: 'पहले 3 महीने (1-12 सप्ताह)', en: 'First Trimester (Months 1–3)' },
    desc: {
      mr: 'जवळच्या अंगणवाडी किंवा PHC मध्ये नोंदणी करून MCP कार्ड घ्या. फॉलिक अ‍ॅसिड गोळी सुरू करा. सकाळची मळमळ असल्यास थोडा-थोडा हलका आहार घ्या.',
      hi: 'नजदीकी आंगनवाड़ी या PHC में पंजीकरण कर MCP कार्ड बनवाएं। फोलिक एसिड की गोली शुरू करें।',
      en: 'Register early at your Anganwadi/PHC to receive an MCP Card. Start Folic Acid tablets and take small frequent meals for nausea.',
    },
  },
  {
    step: '02',
    title: { mr: 'मधले ३ महिने (४ ते ६ महिने)', hi: 'मध्य 3 महीने (4-6 माह)', en: 'Second Trimester (Months 4–6)' },
    desc: {
      mr: 'टीडी (TD) लस, लोह (IFA) आणि कॅल्शियमच्या गोळ्या नियमित घ्या. रक्तदाब, वजन आणि हिमोग्लोबिन तपासा. सोनोग्राफी तपासणी डॉक्टरांच्या सल्ल्याने करा.',
      hi: 'TD टीका, आयरन (IFA) और कैल्शियम गोलियां नियमित लें। बीपी, वजन और हीमोग्लोबिन की जांच कराएं।',
      en: 'Take TD vaccination, Iron-Folic Acid, and Calcium daily. Complete routine BP, weight, hemoglobin checks and advised ultrasound.',
    },
  },
  {
    step: '03',
    title: { mr: 'शेवटचे ३ महिने (७ ते ९ महिने)', hi: 'अंतिम 3 महीने (7-9 माह)', en: 'Third Trimester (Months 7–9)' },
    desc: {
      mr: 'प्रसूतीसाठी सरकारी रुग्णालय निश्चित करा व १०२/१०८ रुग्णवाहिका क्रमांक जवळ ठेवा. जड काम टाळा, दिवसातून २ तास विश्रांती घ्या आणि बाळाच्या हालचालींवर लक्ष ठेवा.',
      hi: 'प्रसव के लिए सरकारी अस्पताल तय करें और 102/108 नंबर तैयार रखें। भारी काम से बचें और शिशु की हलचल पर ध्यान दें।',
      en: 'Plan institutional delivery in advance, keep 102/108 numbers handy, rest 2 hours every afternoon, and monitor baby movements daily.',
    },
  },
  {
    step: '04',
    title: { mr: 'प्रसूतीनंतरची काळजी', hi: 'प्रसव के बाद की देखभाल', en: 'Postnatal Care (After Delivery)' },
    desc: {
      mr: 'जन्मानंतर १ तासाच्या आत बाळाला आईचे पहिले घट्ट दूध (चीक) पाजा. ६ महिने फक्त स्तनपान करा. आशा ताईच्या गृहभेटींद्वारे माता व बाळाची तपासणी करून घ्या.',
      hi: 'जन्म के 1 घंटे के भीतर मां का पहला गाढ़ा दूध (कोलोस्ट्रम) पिलाएं। 6 माह तक केवल स्तनपान कराएं।',
      en: 'Initiate breastfeeding within 1 hour of birth, practice exclusive breastfeeding for 6 months, and complete ASHA home checkups.',
    },
  },
];

export function PregnancyPage() {
  const { language, t, speakText } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-slate-200 rounded-2xl overflow-hidden items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="text-xs font-semibold text-emerald-700">
              {language === 'mr' ? 'सुरक्षित मातृत्व मार्गदर्शक' : language === 'hi' ? 'सुरक्षित मातृत्व गाइड' : 'Safe Motherhood Guide'}
            </div>
            <h1 className="text-3xl font-bold text-slate-900">
              {language === 'mr' ? 'गरोदरपणातील प्रत्येक टप्प्याची सोपी काळजी' : language === 'hi' ? 'गर्भावस्था के हर चरण की सरल देखभाल' : 'Safe Motherhood: Care for Every Stage of Pregnancy'}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              {language === 'mr'
                ? 'वेळेवर तपासण्या, पौष्टिक आहार आणि रुग्णालयात सुरक्षित प्रसूतीमुळे आई व बाळ दोघेही निरोगी राहतात. JSSK अंतर्गत सरकारी रुग्णालयात सर्व सेवा मोफत आहेत.'
                : language === 'hi'
                ? 'समय पर जांच, पौष्टिक आहार और अस्पताल में सुरक्षित प्रसव से मां और शिशु स्वस्थ रहते हैं। JSSK के तहत सरकारी अस्पताल में सभी सेवाएं मुफ्त हैं।'
                : 'Regular checkups, nutrition, and institutional delivery under JSSK keep mother and baby safe at zero cost in government hospitals.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => speakText(PREGNANCY_STAGES.map((s) => `${s.title[language]}: ${s.desc[language]}`).join(' '))}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
            >
              <Volume2 className="w-4 h-4" />
              <span>{t('readAloud')}</span>
            </button>
            <Link
              to="/schemes"
              className="inline-flex items-center px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-800 hover:bg-slate-100"
            >
              {t('navSchemes')} →
            </Link>
          </div>
        </div>
        <div className="lg:col-span-5 min-h-[240px]">
          <SafeImage
            src="/src/assets/images/awareness_maternal_child_1797395429687.jpg"
            alt="Doctor and nurse checking expectant mother and newborn at rural PHC"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {PREGNANCY_STAGES.map((stage) => (
          <div key={stage.step} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2.5">
            <div className="text-xs font-bold text-emerald-700 font-tabular">{stage.step}.</div>
            <h2 className="text-xl font-bold text-slate-900">{stage.title[language]}</h2>
            <p className="text-sm text-slate-700 leading-relaxed">{stage.desc[language]}</p>
          </div>
        ))}
      </div>

      <div className="p-6 rounded-2xl bg-red-50 border border-red-200 space-y-2">
        <h3 className="text-lg font-bold text-red-900">
          {language === 'mr' ? 'तातडीची धोक्याची लक्षणे (लगेच १०८ वर कॉल करा)' : language === 'hi' ? 'गंभीर खतरे के संकेत (तुरंत 108 पर कॉल करें)' : 'Pregnancy Danger Signs (Call 108 Immediately)'}
        </h3>
        <p className="text-sm text-red-900 leading-relaxed">
          {language === 'mr'
            ? 'रक्तस्त्राव होणे, चेहरा व पायांवर अचानक सूज येणे, तीव्र डोकेदुखी किंवा अंधारी येणे, तेज ताप, प्रसूती कळा १२ तासांपेक्षा जास्त राहणे किंवा बाळाची हालचाल थांबणे.'
            : language === 'hi'
            ? 'योनि से रक्तस्राव, चेहरे व पैरों में सूजन, तेज सिरदर्द या धुंधला दिखना, तेज बुखार, या शिशु की हलचल कम होना।'
            : 'Vaginal bleeding, sudden swelling of face/hands, severe headache or blurred vision, high fever, convulsions, or reduced baby movement.'}
        </p>
      </div>
    </div>
  );
}

// 3. Period Health Page
export function PeriodHealthPage() {
  const { language, t, speakText } = useApp();

  const summary = language === 'mr'
    ? 'मासिक पाळी ही प्रत्येक महिलेच्या शरीरातील नैसर्गिक व निरोगी प्रक्रिया आहे. लाज न बाळगता स्वच्छता पाळा. दर ४ ते ६ तासांनी सॅनिटरी नॅपकिन बदला, स्वच्छ सुती कापड वापरत असल्यास साबणाने धुऊन कडक उन्हात वाळवा आणि भरपूर पाणी व गूळ-शेंगदाणे खा.'
    : language === 'hi'
    ? 'मासिक धर्म हर महिला के शरीर की एक प्राकृतिक और स्वस्थ प्रक्रिया है। बिना संकोच स्वच्छता अपनाएं। हर 4-6 घंटे में पैड बदलें, साफ सूती कपड़ा हो तो साबुन से धोकर धूप में सुखाएं।'
    : 'Menstruation is a natural, healthy biological cycle. Change sanitary pads every 4–6 hours, wash reusable cotton cloths thoroughly and dry in direct sunlight, stay hydrated, and eat iron-rich foods.';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="text-xs font-semibold text-sky-800">
          {language === 'mr' ? 'महिला आरोग्य व सन्मान कक्ष' : language === 'hi' ? 'महिला स्वास्थ्य एवं सम्मान' : "Women's Health & Respect Corner"}
        </div>
        <h1 className="text-3xl font-bold text-slate-900">
          {language === 'mr' ? 'मासिक पाळी: एक नैसर्गिक, पवित्र व निरोगी प्रक्रिया' : language === 'hi' ? 'मासिक धर्म: एक प्राकृतिक व स्वस्थ प्रक्रिया' : 'Menstrual Health: Hygiene, Dignity & Care'}
        </h1>
        <p className="text-base text-slate-700 leading-relaxed max-w-3xl">{summary}</p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => speakText(summary)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
          >
            <Volume2 className="w-4 h-4" />
            <span>{t('readAloud')}</span>
          </button>
          <Link
            to="/period-tracker"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800"
          >
            <Calendar className="w-4 h-4" />
            <span>{language === 'mr' ? 'पाळी कॅलेंडर ट्रॅकर उघडा' : language === 'hi' ? 'पीरियड ट्रैकर खोलें' : 'Open Period Tracker'}</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
          <h2 className="text-lg font-bold text-slate-900">
            {language === 'mr' ? '२८ दिवसांचे चक्र समजून घ्या' : language === 'hi' ? '28 दिन का चक्र समझें' : 'Understanding the 28-Day Cycle'}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {language === 'mr'
              ? 'सामान्य पाळी चक्र २१ ते ३५ दिवसांचे असते आणि रक्तस्त्राव ३ ते ५ दिवस चालतो. हे पूर्णपणे नैसर्गिक आहे.'
              : language === 'hi'
              ? 'सामान्य चक्र 21 से 35 दिन का होता है और रक्तस्राव 3 से 5 दिन रहता है। यह पूरी तरह स्वाभाविक है।'
              : 'A healthy menstrual cycle spans 21–35 days with 3–5 days of flow. Mild variation between cycles is normal.'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
          <h2 className="text-lg font-bold text-slate-900">
            {language === 'mr' ? 'शरीर स्वच्छता व अस्मिता योजना' : language === 'hi' ? 'स्वच्छता व अस्मिता योजना' : 'Hygiene & Asmita Yojana'}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {language === 'mr'
              ? 'दर ४-६ तासांनी पॅड बदला. वापरलेले पॅड कागदात गुंडाळून कचराकुंडीत टाका. महिला बचत गटांद्वारे ₹५ ते ₹२४ मध्ये सॅनिटरी पॅड मिळतात.'
              : language === 'hi'
              ? 'हर 4-6 घंटे में पैड बदलें। उपयोग किए गए पैड को कागज में लपेटकर कूड़ेदान में डालें। SHG से ₹5-₹24 में पैड उपलब्ध हैं।'
              : 'Change pads every 4–6 hours, wrap and dispose responsibly, and obtain subsidized packs via Asmita Yojana SHGs.'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
          <h2 className="text-lg font-bold text-slate-900">
            {language === 'mr' ? 'डॉक्टरांना कधी भेटावे?' : language === 'hi' ? 'डॉक्टर को कब दिखाएं?' : 'When to Consult a Doctor'}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {language === 'mr'
              ? 'अतिरक्तस्त्राव (दर तासाला पॅड भरावा लागणे), असह्य पोटदुखी, दुर्गंधीयुक्त स्त्राव किंवा २ महिन्यांहून अधिक काळ पाळी न आल्यास PHC डॉक्टरांचा सल्ला घ्या.'
              : language === 'hi'
              ? 'बहुत अधिक रक्तस्राव, असहनीय दर्द, या 2 महीने से अधिक समय तक माहवारी न आने पर डॉक्टर से सलाह लें।'
              : 'Seek medical advice for excessive bleeding, severe pain disrupting daily life, foul-smelling discharge, or missed periods over 2 months.'}
          </p>
        </div>
      </div>
    </div>
  );
}

// 4. Period Tracker Page (from Reference Site)
const PT_STORAGE_KEY = 'aarogya-period-tracker';

export function PeriodTrackerPage() {
  const { language, t } = useApp();
  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const [lastStart, setLastStart] = useState<string>(() => {
    try {
      const raw = localStorage.getItem(PT_STORAGE_KEY);
      if (raw) return JSON.parse(raw).lastStart || todayStr;
    } catch {
      // ignore
    }
    return todayStr;
  });

  const [cycleLength, setCycleLength] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(PT_STORAGE_KEY);
      if (raw && typeof JSON.parse(raw).cycleLength === 'number') return JSON.parse(raw).cycleLength;
    } catch {
      // ignore
    }
    return 28;
  });

  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(PT_STORAGE_KEY, JSON.stringify({ lastStart, cycleLength }));
    } catch {
      // ignore
    }
  }, [lastStart, cycleLength]);

  const setDaysAgo = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    setLastStart(d.toISOString().slice(0, 10));
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const nextDate = useMemo(() => {
    const start = new Date(`${lastStart}T00:00:00`);
    const next = new Date(start);
    next.setDate(start.getDate() + cycleLength);
    return next;
  }, [lastStart, cycleLength]);

  const daysLeft = useMemo(() => {
    const now = new Date(`${todayStr}T00:00:00`);
    return Math.round((nextDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  }, [nextDate, todayStr]);

  const formattedNext = nextDate.toLocaleDateString(
    language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : 'en-IN',
    { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
  );

  const deleteData = () => {
    try {
      localStorage.removeItem(PT_STORAGE_KEY);
    } catch {
      // ignore
    }
    setLastStart(todayStr);
    setCycleLength(28);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="text-xs font-semibold text-sky-800">
          {language === 'mr' ? 'सोपे पाळी स्मरण साधन' : language === 'hi' ? 'सरल पीरियड रिमाइंडर' : 'Simple Period Reminder Tool'}
        </div>
        <h1 className="text-3xl font-bold text-slate-900">
          {language === 'mr' ? 'सोपा पाळी कॅलेंडर ट्रॅकर' : language === 'hi' ? 'सरल पीरियड ट्रैकर' : 'Simple Period Tracker'}
        </h1>
        <p className="text-sm text-slate-600">
          {language === 'mr'
            ? 'ही माहिती फक्त तुमच्या डिव्हाइसवर सुरक्षित राहते. शेवटची पाळी कधी सुरू झाली ते निवडा.'
            : language === 'hi'
            ? 'यह जानकारी केवल आपके डिवाइस पर सहेजी जाती है। अपनी पिछली माहवारी की तारीख चुनें।'
            : 'Saved privately on this device only. Pick when your last period started to estimate your next cycle.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-800">
              {language === 'mr' ? 'शेवटची पाळी कधी सुरू झाली? (झटपट बटणे):' : language === 'hi' ? 'पिछली माहवारी कब शुरू हुई?' : 'Quick select when your last period started:'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { days: 1, mr: 'काल', hi: 'कल', en: 'Yesterday' },
                { days: 3, mr: '३ दिवसांपूर्वी', hi: '3 दिन पहले', en: '3 days ago' },
                { days: 7, mr: '१ आठवड्यापूर्वी', hi: '1 सप्ताह पहले', en: '1 week ago' },
                { days: 14, mr: '२ आठवड्यांपूर्वी', hi: '2 सप्ताह पहले', en: '2 weeks ago' },
              ].map((opt) => (
                <button
                  key={opt.days}
                  type="button"
                  onClick={() => setDaysAgo(opt.days)}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 text-xs font-semibold text-slate-800 transition-colors"
                >
                  {opt[language]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                {language === 'mr' ? 'तारीख निवडा' : language === 'hi' ? 'तारीख चुनें' : 'Last period start date'}
              </label>
              <input
                type="date"
                value={lastStart}
                max={todayStr}
                onChange={(e) => { setLastStart(e.target.value); setSavedNotice(true); setTimeout(() => setSavedNotice(false), 1500); }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-tabular"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                {language === 'mr' ? 'पाळी चक्र (दिवस)' : language === 'hi' ? 'माहवारी चक्र (दिन)' : 'Cycle length (days)'}
              </label>
              <select
                value={cycleLength}
                onChange={(e) => setCycleLength(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-tabular bg-white"
              >
                {Array.from({ length: 15 }, (_, i) => 21 + i).map((d) => (
                  <option key={d} value={d}>{d} {language === 'en' ? 'days' : language === 'hi' ? 'दिन' : 'दिवस'}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs font-medium text-emerald-700">
              {savedNotice ? (language === 'mr' ? '✓ जतन झाले' : language === 'hi' ? '✓ सहेजा गया' : '✓ Saved on device') : ''}
            </span>
            <button
              type="button"
              onClick={deleteData}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:underline"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{language === 'mr' ? 'माझा डेटा हटवा' : language === 'hi' ? 'मेरा डेटा हटाएं' : 'Delete my data'}</span>
            </button>
          </div>
        </div>

        <div className="md:col-span-5 bg-sky-50 border border-sky-200 rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-sky-900">
              {language === 'mr' ? 'पुढील पाळीची अंदाजित तारीख' : language === 'hi' ? 'अगली माहवारी की अनुमानित तारीख' : 'Expected Next Period Date'}
            </div>
            <div className="text-2xl font-bold text-slate-900">{formattedNext}</div>
            <div className="font-tabular text-sm font-semibold text-emerald-800">
              {daysLeft <= 0
                ? (language === 'mr' ? 'आज किंवा लवकरच अपेक्षित' : language === 'hi' ? 'आज या जल्द अपेक्षित' : 'Expected today or soon')
                : (language === 'mr' ? `${daysLeft} दिवस बाकी` : language === 'hi' ? `${daysLeft} दिन शेष` : `${daysLeft} days remaining`)}
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed pt-3 border-t border-sky-200">
            {language === 'mr'
              ? 'ही केवळ अंदाजे गणना आहे. प्रत्येक महिलेचे चक्र वेगळे असते. अतिरक्तस्त्राव किंवा २ महिने पाळी न आल्यास डॉक्टरांचा सल्ला घ्या.'
              : language === 'hi'
              ? 'यह केवल अनुमान है। अधिक रक्तस्राव या 2 माह से अधिक देरी होने पर डॉक्टर से मिलें।'
              : 'Estimate only. Cycles naturally vary. Consult a doctor for heavy bleeding, severe pain, or missed periods > 2 months.'}
          </p>
        </div>
      </div>

      <div className="text-xs text-slate-500">
        {t('disclaimerBanner')}
      </div>
    </div>
  );
}

// 5. Health Quiz & Certificate Page (from Reference Site)
const QUIZ_QUESTIONS = [
  {
    q: {
      mr: '६ महिन्यांपर्यंत बाळाला आईच्या दुधाव्यतिरिक्त वरचे पाणी किंवा मध पाजावे का?',
      hi: 'क्या 6 महीने तक शिशु को मां के दूध के अलावा पानी या शहद देना चाहिए?',
      en: 'Should an infant under 6 months be given extra water or honey besides breast milk?',
    },
    options: {
      mr: ['होय, तहान लागते म्हणून पाणी द्यावे.', 'नाही, पहिले ६ महिने फक्त आईचे दूध द्यावे.', 'फक्त मध देऊ शकतो.', 'दिवसातून दोनदा पाणी द्यावे.'],
      hi: ['हां, प्यास लगने पर पानी दें।', 'नहीं, पहले 6 महीने केवल मां का दूध दें।', 'केवल शहद दे सकते हैं।', 'दिन में दो बार पानी दें।'],
      en: ['Yes, give plain water when thirsty.', 'No, give ONLY breast milk for the first 6 months.', 'Give honey and water daily.', 'Give water twice a day.'],
    },
    correct: 1,
    expl: {
      mr: 'पहिले ६ महिने आईच्या दुधात बाळासाठी आवश्यक सर्व पाणी आणि पोषण असते. वरचे पाणी दिल्यास संसर्ग व जुलाब होऊ शकतात.',
      hi: 'पहले 6 महीने मां के दूध में शिशु के लिए सभी जरूरी पानी व पोषण मौजूद होता है।',
      en: 'Breast milk contains all the water and nutrients an infant needs for the first 6 months; extra water raises diarrhea risk.',
    },
  },
  {
    q: {
      mr: 'जेवणापूर्वी हात धुण्याची सर्वात योग्य पद्धत कोणती?',
      hi: 'भोजन से पहले हाथ धोने का सबसे सही तरीका क्या है?',
      en: 'What is the safest way to wash hands before meals?',
    },
    options: {
      mr: ['फक्त पाण्याने धुवावे.', 'साबण आणि पाण्याने किमान २० सेकंद चोळून धुवावे.', 'फक्त कपड्याने पुसावे.', 'हात पाण्यात बुडवणे पुरेसे आहे.'],
      hi: ['केवल पानी से धोएं।', 'साबुन और पानी से कम से कम 20 सेकंड मलकर धोएं।', 'कपड़े से पोंछ लें।', 'हाथ गीले करना काफी है।'],
      en: ['Rinse briefly with plain water.', 'Scrub with soap and clean water for at least 20 seconds.', 'Wipe with a dry cloth.', 'Dip fingers in a bowl.'],
    },
    correct: 1,
    expl: {
      mr: 'साबणाने २० सेकंद हात धुतल्याने जंतू नष्ट होतात आणि जुलाब व पोटाचे आजार टळतात.',
      hi: 'साबुन से 20 सेकंड हाथ धोने से कीटाणु नष्ट होते हैं और दस्त जैसी बीमारियां रुकती हैं।',
      en: 'Washing with soap for 20 seconds removes germs and prevents diarrhea and respiratory infections.',
    },
  },
  {
    q: {
      mr: 'रक्तवाढ (हिमोग्लोबिन वाढवणे) आणि शक्तीसाठी कोणता घरगुती पदार्थ उत्तम आहे?',
      hi: 'हीमोग्लोबिन बढ़ाने के लिए कौन सा घरेलू आहार सबसे उत्तम है?',
      en: 'Which everyday rural food combination best helps prevent anemia?',
    },
    options: {
      mr: ['गूळ, शेंगदाणे आणि हिरव्या पालेभाज्या.', 'फक्त मैद्याचे पदार्थ.', 'फक्त चहा व बिस्किटे.', 'तांदळाचे पाणी.'],
      hi: ['गुड़, मूंगफली और हरी पत्तेदार सब्जियां।', 'केवल मैदा।', 'चाय और बिस्कुट।', 'सिर्फ चावल का पानी।'],
      en: ['Jaggery, roasted peanuts, and leafy greens.', 'Refined flour snacks only.', 'Tea and biscuits.', 'Plain rice water only.'],
    },
    correct: 0,
    expl: {
      mr: 'गूळ-शेंगदाणे आणि हिरव्या पालेभाज्यांमध्ये लोह भरपूर असते जे रक्तातील हिमोग्लोबिन वाढवते.',
      hi: 'गुड़-मूंगफली और हरी सब्जियों में भरपूर आयरन होता है जो खून बढ़ाता है।',
      en: 'Jaggery, peanuts, and leafy greens are rich in dietary iron that supports healthy hemoglobin.',
    },
  },
  {
    q: {
      mr: 'डेंग्यू आणि मलेरियापासून बचावासाठी घरातील साचलेल्या पाण्याचे काय करावे?',
      hi: 'डेंगू व मलेरिया से बचाव के लिए घर के पानी के बर्तनों का क्या करें?',
      en: 'How should household water containers be managed to prevent dengue & malaria?',
    },
    options: {
      mr: ['पाणी उघडे ठेवावे.', 'आठवड्यातून एकदा पाणी बदलून भांडी झाकून व कोरडी ठेवावी.', 'पाण्याकडे दुर्लक्ष करावे.', 'फक्त पावसाची वाट पहावी.'],
      hi: ['पानी खुला छोड़ दें।', 'सप्ताह में एक बार पानी बदलें और बर्तन ढककर सुखाएं।', 'ध्यान न दें।', 'बारिश रुकने का इंतजार करें।'],
      en: ['Leave containers uncovered.', 'Empty, scrub, and dry weekly and keep storage tightly covered.', 'Ignore stagnant water.', 'Add sugar to water.'],
    },
    correct: 1,
    expl: {
      mr: 'डास साचलेल्या पाण्यात अंडी घालतात; आठवड्यातून एकदा कोरडा दिवस पाळल्यास डासांची पैदास थांबते.',
      hi: 'मच्छर जमा पानी में अंडे देते हैं; साप्ताहिक ड्राई डे से मच्छर नहीं पनपते।',
      en: 'Mosquitoes breed in stagnant water; weekly emptying and tight covers stop breeding.',
    },
  },
  {
    q: {
      mr: 'तातडीच्या वैद्यकीय आपत्कालीन स्थितीत मोफत रुग्णवाहिकेसाठी कोणता क्रमांक डायल करावा?',
      hi: 'आपातकालीन स्थिति में मुफ्त एम्बुलेंस के लिए कौन सा नंबर डायल करें?',
      en: 'Which toll-free number should be dialed for a free emergency ambulance?',
    },
    options: {
      mr: ['१०८ (किंवा १०२/११२)', '९९९', '५००', '१२३'],
      hi: ['108 (या 102/112)', '999', '500', '123'],
      en: ['108 (or 102 / 112)', '999', '500', '123'],
    },
    correct: 0,
    expl: {
      mr: '१०८ रुग्णवाहिका सेवा २४ तास संपूर्ण महाराष्ट्रात मोफत उपलब्ध आहे.',
      hi: '108 एम्बुलेंस सेवा पूरे राज्य में 24 घंटे मुफ्त उपलब्ध है।',
      en: '108 Emergency Medical Ambulance operates 24x7 completely free of cost.',
    },
  },
];

export function HealthQuizPage() {
  const { language, t, speakText, user } = useApp();
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState(false);

  const q = QUIZ_QUESTIONS[idx];
  const selected = answers[idx];
  const answeredCount = Object.keys(answers).length;
  const score = QUIZ_QUESTIONS.reduce((acc, item, i) => (answers[i] === item.correct ? acc + 1 : acc), 0);

  const handleSelect = (optIdx: number) => {
    if (selected !== undefined || finished) return;
    setAnswers((prev) => ({ ...prev, [idx]: optIdx }));
  };

  const downloadCertificate = () => {
    const recipient = user?.name || (language === 'mr' ? 'सजग नागरिक' : language === 'hi' ? 'जागरूक नागरिक' : 'Community Health Champion');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 900 600">
      <rect width="900" height="600" fill="#f8fafc"/>
      <rect x="24" y="24" width="852" height="552" rx="18" fill="#ffffff" stroke="#0f766e" stroke-width="4"/>
      <rect x="42" y="42" width="816" height="516" rx="12" fill="none" stroke="#bae6fd" stroke-width="2"/>
      <text x="450" y="120" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="bold" fill="#0f766e">आरोग्यसाथी | AAROGYASATHI RURAL HEALTH PORTAL</text>
      <text x="450" y="185" text-anchor="middle" font-family="sans-serif" font-size="34" font-weight="bold" fill="#0f172a">Health Awareness Certificate</text>
      <text x="450" y="250" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#475569">Awarded with appreciation to</text>
      <text x="450" y="310" text-anchor="middle" font-family="sans-serif" font-size="32" font-weight="bold" fill="#0369a1">${recipient.replace(/[<>&]/g, '')}</text>
      <text x="450" y="375" text-anchor="middle" font-family="sans-serif" font-size="20" fill="#334155">Score: ${score} / ${QUIZ_QUESTIONS.length} (${Math.round((score / QUIZ_QUESTIONS.length) * 100)}% Accuracy)</text>
      <text x="450" y="460" text-anchor="middle" font-family="sans-serif" font-size="15" fill="#64748b">Date: ${new Date().toISOString().slice(0, 10)}</text>
    </svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'aarogyasathi-health-certificate.svg';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-emerald-700">
            {language === 'mr' ? 'शिका आणि जिंका' : language === 'hi' ? 'सीखें और जीतें' : 'Learn & Earn'}
          </div>
          <h1 className="text-3xl font-bold text-slate-900">
            {language === 'mr' ? 'आरोग्यसाथी प्रश्नमंजुषा' : language === 'hi' ? 'आरोग्यसाथी स्वास्थ्य प्रश्नोत्तरी' : 'AarogyaSathi Health Quiz'}
          </h1>
        </div>
        <div className="font-tabular text-sm font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-xl">
          {score * 10} pts · {answeredCount}/{QUIZ_QUESTIONS.length}
        </div>
      </div>

      {!finished ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-3">
            <span className="font-tabular text-xs font-semibold text-slate-500">
              {idx + 1} / {QUIZ_QUESTIONS.length}
            </span>
            <button
              type="button"
              onClick={() => speakText(`${q.q[language]}. ${q.options[language].join(', ')}`)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{t('readAloud')}</span>
            </button>
          </div>

          <h2 className="text-xl font-bold text-slate-900">{q.q[language]}</h2>

          <div className="space-y-3">
            {q.options[language].map((opt, optIdx) => {
              const isChosen = selected === optIdx;
              const isCorrect = optIdx === q.correct;
              let style = 'border-slate-200 bg-white hover:border-emerald-400 text-slate-800';
              if (selected !== undefined) {
                if (isCorrect) style = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold';
                else if (isChosen) style = 'border-red-500 bg-red-50 text-red-900';
              }
              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() => handleSelect(optIdx)}
                  className={`w-full text-left p-4 rounded-xl border text-sm transition-colors flex items-center justify-between gap-3 ${style}`}
                >
                  <span>{opt}</span>
                  {selected !== undefined && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />}
                  {selected !== undefined && isChosen && !isCorrect && <XCircle className="w-5 h-5 text-red-600 shrink-0" />}
                </button>
              );
            })}
          </div>

          {selected !== undefined && (
            <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 text-sm text-slate-800">
              {q.expl[language]}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 disabled:opacity-40"
            >
              ← {language === 'mr' ? 'मागील' : language === 'hi' ? 'पिछला' : 'Previous'}
            </button>
            {idx < QUIZ_QUESTIONS.length - 1 ? (
              <button
                type="button"
                onClick={() => setIdx((i) => i + 1)}
                className="px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
              >
                {language === 'mr' ? 'पुढील प्रश्न →' : language === 'hi' ? 'अगला प्रश्न →' : 'Next Question →'}
              </button>
            ) : (
              <button
                type="button"
                disabled={answeredCount < QUIZ_QUESTIONS.length}
                onClick={() => setFinished(true)}
                className="px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-50"
              >
                {language === 'mr' ? 'निकाल पहा' : language === 'hi' ? 'परिणाम देखें' : 'View Result'}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-5">
          <Award className="w-14 h-14 text-emerald-700 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-900">
            {language === 'mr' ? 'तुमचा आरोग्य ज्ञान निकाल' : language === 'hi' ? 'आपका स्वास्थ्य ज्ञान परिणाम' : 'Your Health Quiz Result'}
          </h2>
          <p className="font-tabular text-3xl font-bold text-emerald-800">
            {score} / {QUIZ_QUESTIONS.length} ({Math.round((score / QUIZ_QUESTIONS.length) * 100)}%)
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={downloadCertificate}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
            >
              <Download className="w-4 h-4" />
              <span>{language === 'mr' ? 'प्रमाणपत्र डाउनलोड करा' : language === 'hi' ? 'प्रमाणपत्र डाउनलोड करें' : 'Download Certificate'}</span>
            </button>
            <button
              type="button"
              onClick={() => { setAnswers({}); setIdx(0); setFinished(false); }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{language === 'mr' ? 'पुन्हा खेळा' : language === 'hi' ? 'फिर से खेलें' : 'Play Again'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// 6. Daily Health Tips Page (from Reference Site)
const TIPS_DATA = [
  {
    title: { mr: 'रोज भरपूर स्वच्छ पाणी प्या', hi: 'रोज पर्याप्त साफ पानी पिएं', en: 'Drink Plenty of Clean Water' },
    desc: { mr: 'दिवसातून किमान ८-१० ग्लास उकळलेले किंवा गाळलेले पाणी प्या.', hi: 'दिन में कम से कम 8-10 गिलास साफ पानी पिएं।', en: 'Drink 8–10 glasses of boiled or filtered water daily.' },
  },
  {
    title: { mr: 'संतुलित आहार घ्या', hi: 'संतुलित आहार लें', en: 'Eat a Balanced Rural Meal' },
    desc: { mr: 'भाकरी, डाळ, हिरव्या भाज्या व ऋतूनुसार फळे आहारात ठेवा.', hi: 'रोटी, दाल, हरी सब्जियां और मौसमी फल शामिल करें।', en: 'Include millets, pulses, leafy greens, and seasonal fruits.' },
  },
  {
    title: { mr: 'दररोज ३० मिनिटे सक्रिय राहा', hi: 'रोज 30 मिनट सक्रिय रहें', en: 'Stay Active 30 Minutes Daily' },
    desc: { mr: 'चालणे, शेतीकाम किंवा साधा व्यायाम शरीर निरोगी ठेवतो.', hi: 'टहलना, खेती या हल्का व्यायाम शरीर को स्वस्थ रखता है।', en: 'Daily walking or physical movement protects heart and bone health.' },
  },
  {
    title: { mr: 'स्वच्छता ठेवा व हात धुवा', hi: 'स्वच्छता रखें और हाथ धोएं', en: 'Maintain Cleanliness & Handwashing' },
    desc: { mr: 'जेवणापूर्वी व शौचालयानंतर साबणाने हात धुण्याने अनेक आजार टळतात.', hi: 'भोजन से पहले और शौच के बाद साबुन से हाथ धोएं।', en: 'Washing hands with soap prevents stomach and seasonal infections.' },
  },
  {
    title: { mr: 'पुरेशी ७-८ तास झोप घ्या', hi: '7-8 घंटे की पर्याप्त नींद लें', en: 'Get 7–8 Hours of Sleep' },
    desc: { mr: 'पुरेशी झोप रोगप्रतिकारक शक्ती वाढवते.', hi: 'पर्याप्त नींद रोग प्रतिरोधक क्षमता बढ़ाती है।', en: 'Restorative sleep strengthens natural immunity and energy.' },
  },
  {
    title: { mr: 'नियमित आरोग्य तपासणी करा', hi: 'नियमित स्वास्थ्य जांच कराएं', en: 'Regular PHC Health Checkups' },
    desc: { mr: 'दर ६ महिन्यांनी ग्राम आरोग्य केंद्रात मोफत बीपी व शुगर तपासा.', hi: 'हर 6 माह में उपकेंद्र पर मुफ्त बीपी और शुगर जांच कराएं।', en: 'Get free BP, diabetes, and hemoglobin screenings every 6 months.' },
  },
];

export function DailyTipsPage() {
  const { language, t, speakText } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-emerald-700">
            {language === 'mr' ? 'रोजच्या चांगल्या सवयी' : language === 'hi' ? 'अच्छी दैनिक आदतें' : 'Good Daily Habits'}
          </div>
          <h1 className="text-3xl font-bold text-slate-900">
            {language === 'mr' ? 'आरोग्य सूचना आणि सुवर्ण नियम' : language === 'hi' ? 'स्वास्थ्य सुझाव और सुनहरे नियम' : 'Daily Health Tips & Golden Rules'}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => speakText(TIPS_DATA.map((item) => `${item.title[language]}: ${item.desc[language]}`).join(' '))}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
        >
          <Volume2 className="w-4 h-4" />
          <span>{t('readAloud')}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {TIPS_DATA.map((tip, i) => (
          <div key={i} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
            <div className="font-tabular text-xs font-bold text-emerald-700">0{i + 1}.</div>
            <h2 className="text-lg font-bold text-slate-900">{tip.title[language]}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{tip.desc[language]}</p>
          </div>
        ))}
      </div>

      <div className="bg-sky-50 border border-sky-200 rounded-2xl p-6 flex items-start gap-3">
        <HeartHandshake className="w-6 h-6 text-sky-700 shrink-0 mt-0.5" />
        <div className="text-sm text-slate-800 leading-relaxed">
          {language === 'mr'
            ? 'सुवर्ण नियम: लक्षणे दिसताच डॉक्टरांना भेटा, स्वतःहून गोळ्या घेऊ नका; लसीकरणाचे सर्व डोस वेळेवर पूर्ण करा.'
            : language === 'hi'
            ? 'सुनहरा नियम: लक्षण दिखने पर डॉक्टर से मिलें, खुद दवा न लें और सभी टीके समय पर लगवाएं।'
            : 'Golden Rule: Consult a qualified doctor early instead of self-medicating, and keep all family vaccinations up to date.'}
        </div>
      </div>
    </div>
  );
}
