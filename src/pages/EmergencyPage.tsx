import { Link } from 'react-router-dom';
import { PhoneCall, Ambulance, AlertTriangle, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

const VERIFIED_NUMBERS = [
  {
    number: '108',
    title: { mr: 'मोफत आपत्कालीन रुग्णवाहिका', hi: 'मुफ्त आपातकालीन एम्बुलेंस', en: '24x7 Free Emergency Ambulance' },
    desc: { mr: 'अपघात, हृदयविकार, सर्पदंश, श्वसन त्रास किंवा गंभीर स्थितीत तात्काळ रुग्णवाहिका.', hi: 'दुर्घटना, हृदय आघात, सर्पदंश या गंभीर स्थिति में तुरंत एम्बुलेंस।', en: 'Immediate paramedic ambulance dispatch for accidents, cardiac distress, snakebite, or trauma.' },
    urgent: true,
  },
  {
    number: '104',
    title: { mr: 'महाराष्ट्र आरोग्य सल्ला हेल्पलाइन', hi: 'स्वास्थ्य सलाह हेल्पलाइन', en: 'State Health Advisory Helpline' },
    desc: { mr: '२४ तास मोफत डॉक्टर सल्ला, सरकारी योजना माहिती व तक्रार निवारण.', hi: '24 घंटे मुफ्त डॉक्टर सलाह, योजना जानकारी व शिकायत निवारण।', en: '24x7 free medical guidance, public hospital assistance, and scheme support.' },
    urgent: false,
  },
  {
    number: '102',
    title: { mr: 'माता व बाल रुग्णवाहिका (JSSK)', hi: 'मातृ व शिशु एम्बुलेंस (JSSK)', en: 'Maternal & Newborn Ambulance' },
    desc: { mr: 'गरोदर माता व नवजात बाळांना घर ते सरकारी रुग्णालय मोफत ने-आण.', hi: 'गर्भवती माताओं और नवजात शिशुओं के लिए मुफ्त अस्पताल वाहन।', en: 'Free pickup and drop between home and public hospital for pregnant women & infants.' },
    urgent: false,
  },
  {
    number: '112',
    title: { mr: 'राष्ट्रीय एकात्मिक आपत्कालीन सेवा', hi: 'राष्ट्रीय एकीकृत आपातकालीन सेवा', en: 'National Emergency Number' },
    desc: { mr: 'पोलीस, अग्निशमन आणि वैद्यकीय आपत्कालीन मदतीसाठी एकच क्रमांक.', hi: 'पुलिस, अग्निशमन और चिकित्सा आपातकाल के लिए एकल नंबर।', en: 'Unified national helpline for police, fire, and emergency rescue.' },
    urgent: true,
  },
  {
    number: '1098',
    title: { mr: 'चाइल्डलाइन बाल मदत केंद्र', hi: 'चाइल्डलाइन (बाल सहायता)', en: 'Childline Emergency Helpline' },
    desc: { mr: 'संरक्षण व मदतीच्या गरजेत असलेल्या मुलांसाठी २४ तास सेवा.', hi: 'सहायता व सुरक्षा की जरूरत वाले बच्चों के लिए 24 घंटे सेवा।', en: '24x7 national helpline for children in distress or needing urgent care.' },
    urgent: false,
  },
  {
    number: '181',
    title: { mr: 'महिला हेल्पलाइन', hi: 'महिला हेल्पलाइन', en: 'Women Helpline' },
    desc: { mr: 'संकटातील महिलांसाठी तातडीचे मार्गदर्शन व मदत.', hi: 'संकट में महिलाओं के लिए त्वरित सहायता व मार्गदर्शन।', en: '24x7 support and emergency referral for women in distress.' },
    urgent: false,
  },
];

const EMERGENCY_GUIDES = [
  {
    title: { mr: 'छातीत दुखणे / हृदयविकार संशय', hi: 'सीने में दर्द / हार्ट अटैक संदेह', en: 'Chest Pain / Suspected Cardiac Event' },
    steps: {
      mr: 'व्यक्तीला शांत बसवा, घट्ट कपडे सैल करा, चालू देऊ नका आणि त्वरित १०८ वर कॉल करा.',
      hi: 'व्यक्ति को आराम से बैठाएं, कपड़े ढीले करें, चलने न दें और तुरंत 108 पर कॉल करें।',
      en: 'Keep the person seated upright and calm, loosen tight clothing, prevent walking, and call 108 immediately.',
    },
  },
  {
    title: { mr: 'सर्पदंश (साप चावणे)', hi: 'सर्पदंश (सांप काटना)', en: 'Snakebite Emergency' },
    steps: {
      mr: 'दंश झालेला भाग स्थिर ठेवा, घाबरू नका, जखम कापू नका किंवा मांत्रिकाकडे नेऊ नका — थेट PHC/ग्रामीण रुग्णालयात ASV साठी न्या.',
      hi: 'काटे गए अंग को स्थिर रखें, चीरा न लगाएं, झाड़-फूंक न करें — सीधे सरकारी अस्पताल में ASV इंजेक्शन के लिए ले जाएं।',
      en: 'Immobilize the limb gently, do NOT cut or suck the wound or tie tight tourniquets; rush immediately to a government hospital for Anti-Snake Venom (ASV).',
    },
  },
  {
    title: { mr: 'अति रक्तस्त्राव किंवा अपघात', hi: 'अधिक रक्तस्राव या दुर्घटना', en: 'Severe Bleeding or Trauma' },
    steps: {
      mr: 'स्वच्छ कापडाने जखमेवर थेट व स्थिर दाब द्या, जखमी भाग शक्य असल्यास उंच ठेवा आणि १०८ बोलवा.',
      hi: 'साफ कपड़े से घाव पर सीधा दबाव डालें और तुरंत 108 एम्बुलेंस बुलाएं।',
      en: 'Apply firm, direct pressure over the wound with a clean cloth, keep the injured person warm, and call 108.',
    },
  },
  {
    title: { mr: 'उष्माघात / चक्कर येऊन कोसळणे', hi: 'लू लगना / बेहोशी', en: 'Heatstroke / Fainting' },
    steps: {
      mr: 'रुग्णाला ताबडतोब सावलीत न्या, डोक्यावर व अंगावर थंड ओले कापड ठेवा; शुद्धीवर असल्यासच थोडे-थोडे पाणी/ओआरएस द्या.',
      hi: 'तुरंत छांव में लिटाएं, गीले कपड़े से शरीर ठंडा करें; होश में होने पर ही थोड़ा ORS/पानी दें।',
      en: 'Move to shade immediately, cool with wet cloths and fanning; give small sips of ORS only if fully conscious.',
    },
  },
];

export function EmergencyPage() {
  const { language, t } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-red-800">
            <AlertTriangle className="w-4 h-4" />
            <span>{t('navEmergency')}</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900">
            {language === 'mr'
              ? 'तातडीची आपत्कालीन वैद्यकीय मदत (२४ तास मोफत)'
              : language === 'hi'
              ? 'आपातकालीन चिकित्सा सहायता (24 घंटे मुफ्त)'
              : 'Emergency Healthcare Assistance (24x7 Toll-Free)'}
          </h1>
          <p className="text-sm sm:text-base text-slate-700">
            {language === 'mr'
              ? 'खालील सर्व क्रमांक अधिकृत शासकीय व मोफत राष्ट्रीय हेल्पलाइन आहेत.'
              : language === 'hi'
              ? 'नीचे दिए गए सभी नंबर सत्यापित आधिकारिक एवं निःशुल्क सरकारी हेल्पलाइन हैं।'
              : 'All helplines below are verified, toll-free Indian government and Maharashtra state emergency numbers.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <a
            href="tel:108"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-red-600 text-white text-base font-bold hover:bg-red-700 transition-colors font-tabular"
          >
            <Ambulance className="w-5 h-5" />
            <span>Call 108</span>
          </a>
          <Link
            to="/facilities"
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm font-semibold hover:bg-slate-100"
          >
            <MapPin className="w-4 h-4 text-emerald-700" />
            <span>{t('navFacilities')}</span>
          </Link>
        </div>
      </div>

      {/* Verified Helplines Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {VERIFIED_NUMBERS.map((item) => (
          <a
            key={item.number}
            href={`tel:${item.number}`}
            className={`rounded-2xl p-6 border transition-colors flex flex-col justify-between gap-4 ${
              item.urgent
                ? 'bg-white border-red-200 hover:border-red-400'
                : 'bg-white border-slate-200 hover:border-emerald-400'
            }`}
          >
            <div className="space-y-2">
              <div className={`font-tabular text-3xl font-bold ${item.urgent ? 'text-red-700' : 'text-emerald-800'}`}>
                {item.number}
              </div>
              <h2 className="text-lg font-bold text-slate-900">{item.title[language]}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{item.desc[language]}</p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
              <PhoneCall className="w-3.5 h-3.5" />
              <span>{language === 'mr' ? 'आता कॉल करा' : language === 'hi' ? 'अभी कॉल करें' : 'Tap to call'}</span>
            </div>
          </a>
        ))}
      </div>

      {/* Emergency First Aid Guidance */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">
          {language === 'mr' ? 'प्रथमोपचार व तातडीचे मार्गदर्शन' : language === 'hi' ? 'प्राथमिक उपचार और आपातकालीन मार्गदर्शन' : 'Critical Emergency Guidance'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {EMERGENCY_GUIDES.map((g, idx) => (
            <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
              <h3 className="text-lg font-bold text-slate-900">{g.title[language]}</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{g.steps[language]}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
