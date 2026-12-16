import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapPin,
  Phone,
  Clock,
  ExternalLink,
  Search,
  Navigation,
  ArrowUpDown,
  AlertCircle,
  LocateFixed,
} from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import type { FacilityItem } from '../types.ts';

const SSGMCE_REF = {
  lat: 20.7600,
  lng: 76.6700,
  name_mr: 'श्री संत गजानन महाराज कॉलेज ऑफ इंजिनिअरिंग (SSGMCE), शेगाव',
  name_hi: 'श्री संत गजानन महाराज कॉलेज ऑफ इंजीनियरिंग (SSGMCE), शेगांव',
  name_en: 'Shri Sant Gajanan Maharaj College of Engineering (SSGMCE), Shegaon',
  address_mr: 'खामगाव रोड, शेगाव, जि. बुलढाणा, महाराष्ट्र – ४४४२०३',
  address_hi: 'खामगांव रोड, शेगांव, जिला बुलढाणा, महाराष्ट्र – 444203',
  address_en: 'Khamgaon Road, Shegaon, Dist. Buldhana, Maharashtra – 444203',
};

const CATEGORY_FILTERS = [
  { id: 'all', mr: 'सर्व केंद्रे', hi: 'सभी केंद्र', en: 'All' },
  { id: 'government', mr: 'सरकारी', hi: 'सरकारी', en: 'Government' },
  { id: 'private', mr: 'खाजगी', hi: 'निजी', en: 'Private' },
  { id: 'clinic_dispensary', mr: 'दवाखाने व क्लिनिक', hi: 'औषधालय व क्लिनिक', en: 'Clinics & Dispensaries' },
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function createPinIcon(color: string, label: string, isRef = false): L.DivIcon {
  const size = isRef ? 34 : 28;
  const ring = isRef ? 'border: 3px solid #fef3c7; box-shadow: 0 3px 10px rgba(0,0,0,0.35);' : 'border: 2px solid #ffffff; box-shadow: 0 2px 8px rgba(0,0,0,0.28);';
  return L.divIcon({
    className: 'aarogya-map-pin',
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${color};${ring}display:flex;align-items:center;justify-content:center;color:#ffffff;font-weight:700;font-size:${isRef ? 13 : 11}px;font-family:system-ui,sans-serif;">${escapeHtml(label)}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

export function FacilitiesPage() {
  const { language, t, pick } = useApp();
  const [facilities, setFacilities] = useState<FacilityItem[]>([]);
  const [cities, setCities] = useState<string[]>(['Shegaon']);
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [city, setCity] = useState('Shegaon');
  const [nearSsgmce, setNearSsgmce] = useState(false);
  const [sortByDistance, setSortByDistance] = useState(true);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markerByIdRef = useRef<Record<string, L.Marker>>({});

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (type !== 'all') params.set('type', type);
    if (city !== 'all') params.set('city', city);
    if (nearSsgmce) params.set('nearSsgmce', '1');
    if (sortByDistance || nearSsgmce) params.set('sort', 'distance');

    fetch(`/api/facilities?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        const list = (d.items || []) as FacilityItem[];
        setFacilities(list);
        if (Array.isArray(d.cities) && d.cities.length > 0) {
          setCities(d.cities);
        }
        if (list.length > 0 && (!selectedId || !list.some((item) => item.id === selectedId))) {
          setSelectedId(list[0].id);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [query, type, city, nearSsgmce, sortByDistance]);

  const getCategoryLabel = (facType: string) => {
    if (facType === 'college_dispensary') {
      return language === 'mr' ? 'कॉलेज दवाखाना' : language === 'hi' ? 'कॉलेज औषधालय' : 'College Dispensary';
    }
    if (facType === 'government' || facType === 'phc' || facType === 'govt_hospital' || facType === 'rural_hospital' || facType === 'chc') {
      return language === 'mr' ? 'सरकारी रुग्णालय / केंद्र' : language === 'hi' ? 'सरकारी अस्पताल / केंद्र' : 'Government';
    }
    if (facType === 'clinic') {
      return language === 'mr' ? 'क्लिनिक / दवाखाना' : language === 'hi' ? 'क्लिनिक / औषधालय' : 'Clinic / Dispensary';
    }
    return language === 'mr' ? 'खाजगी रुग्णालय' : language === 'hi' ? 'निजी अस्पताल' : 'Private';
  };

  const isGovernmentType = (facType: string) =>
    ['government', 'phc', 'govt_hospital', 'rural_hospital', 'chc'].includes(facType);

  const verifiedMapFacilities = useMemo(
    () => facilities.filter((f) => f.coords_verified === 1 && typeof f.lat === 'number' && typeof f.lng === 'number'),
    [facilities]
  );

  const unverifiedMapFacilities = useMemo(
    () => facilities.filter((f) => f.coords_verified !== 1 || f.lat === null || f.lng === null),
    [facilities]
  );

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [SSGMCE_REF.lat, SSGMCE_REF.lng],
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = layerGroup;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
      markerByIdRef.current = {};
    };
  }, []);

  // Sync markers whenever filtered facilities or language changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = markersLayerRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();
    markerByIdRef.current = {};

    const boundsPoints: L.LatLngExpression[] = [[SSGMCE_REF.lat, SSGMCE_REF.lng]];

    const refTitle = language === 'mr' ? SSGMCE_REF.name_mr : language === 'hi' ? SSGMCE_REF.name_hi : SSGMCE_REF.name_en;
    const refAddr = language === 'mr' ? SSGMCE_REF.address_mr : language === 'hi' ? SSGMCE_REF.address_hi : SSGMCE_REF.address_en;
    const refPopup = `
      <div style="min-width:200px;font-family:system-ui,sans-serif;">
        <div style="font-size:11px;font-weight:700;color:#b45309;text-transform:uppercase;margin-bottom:2px;">Reference Location</div>
        <div style="font-size:13px;font-weight:700;color:#0f172a;">${escapeHtml(refTitle)}</div>
        <div style="font-size:12px;color:#475569;margin-top:4px;">${escapeHtml(refAddr)}</div>
      </div>
    `;
    L.marker([SSGMCE_REF.lat, SSGMCE_REF.lng], {
      icon: createPinIcon('#b45309', '★', true),
      zIndexOffset: 500,
    })
      .bindPopup(refPopup)
      .addTo(layerGroup);

    for (const fac of verifiedMapFacilities) {
      if (fac.lat === null || fac.lng === null) continue;
      const rec = fac as unknown as Record<string, unknown>;
      const name = pick(rec, 'name');
      const addr = pick(rec, 'address');
      const catLabel = getCategoryLabel(fac.type);
      const isCol = fac.type === 'college_dispensary';
      const isGov = isGovernmentType(fac.type);
      const pinColor = isCol ? '#047857' : isGov ? '#0284c7' : '#4f46e5';
      const pinCode = isCol ? 'C' : isGov ? 'G' : 'P';

      const dirUrl = `https://www.google.com/maps/dir/?api=1&origin=${SSGMCE_REF.lat},${SSGMCE_REF.lng}&destination=${fac.lat},${fac.lng}`;
      const osmUrl = `https://www.openstreetmap.org/?mlat=${fac.lat}&mlon=${fac.lng}#map=16/${fac.lat}/${fac.lng}`;

      const popupHtml = `
        <div style="min-width:220px;font-family:system-ui,sans-serif;line-height:1.4;">
          <div style="font-size:11px;font-weight:700;color:${pinColor};margin-bottom:2px;">${escapeHtml(catLabel)}</div>
          <div style="font-size:13px;font-weight:700;color:#0f172a;">${escapeHtml(name)}</div>
          <div style="font-size:11px;color:#475569;margin-top:3px;">${escapeHtml(addr)}</div>
          ${typeof fac.distance_km === 'number' ? `<div style="font-size:11px;font-weight:600;color:#047857;margin-top:4px;">${fac.distance_km.toFixed(2)} km from SSGMCE</div>` : ''}
          ${fac.phone ? `<div style="font-size:11px;color:#0f172a;margin-top:3px;">Tel: ${escapeHtml(fac.phone)}</div>` : ''}
          <div style="display:flex;gap:10px;margin-top:8px;">
            <a href="${dirUrl}" target="_blank" rel="noopener noreferrer" style="font-size:11px;font-weight:600;color:#047857;text-decoration:underline;">Directions</a>
            <a href="${osmUrl}" target="_blank" rel="noopener noreferrer" style="font-size:11px;font-weight:600;color:#0284c7;text-decoration:underline;">OpenStreetMap</a>
          </div>
        </div>
      `;

      const marker = L.marker([fac.lat, fac.lng], {
        icon: createPinIcon(pinColor, pinCode, false),
      })
        .bindPopup(popupHtml)
        .on('click', () => setSelectedId(fac.id))
        .addTo(layerGroup);

      markerByIdRef.current[fac.id] = marker;
      boundsPoints.push([fac.lat, fac.lng]);
    }

    if (boundsPoints.length > 1) {
      map.fitBounds(L.latLngBounds(boundsPoints), { padding: [40, 40], maxZoom: 15 });
    } else {
      map.setView([SSGMCE_REF.lat, SSGMCE_REF.lng], 13);
    }
  }, [verifiedMapFacilities, language]);

  const focusFacilityOnMap = (fac: FacilityItem) => {
    setSelectedId(fac.id);
    const map = mapInstanceRef.current;
    const marker = markerByIdRef.current[fac.id];
    if (map && marker && fac.lat !== null && fac.lng !== null) {
      map.setView([fac.lat, fac.lng], 15, { animate: true });
      marker.openPopup();
    }
  };

  const resetMapToSsgmce = () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (verifiedMapFacilities.length > 0) {
      const pts: L.LatLngExpression[] = [[SSGMCE_REF.lat, SSGMCE_REF.lng]];
      verifiedMapFacilities.forEach((f) => {
        if (f.lat !== null && f.lng !== null) pts.push([f.lat, f.lng]);
      });
      map.fitBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 15 });
    } else {
      map.setView([SSGMCE_REF.lat, SSGMCE_REF.lng], 13);
    }
  };

  const buildDirectionsUrl = (fac: FacilityItem) => {
    if (fac.coords_verified === 1 && fac.lat !== null && fac.lng !== null) {
      return `https://www.google.com/maps/dir/?api=1&origin=${SSGMCE_REF.lat},${SSGMCE_REF.lng}&destination=${fac.lat},${fac.lng}`;
    }
    return `https://www.google.com/maps/dir/?api=1&origin=${SSGMCE_REF.lat},${SSGMCE_REF.lng}&destination=${encodeURIComponent(`${fac.name_en}, ${fac.address_en}`)}`;
  };

  const buildOsmLink = (fac: FacilityItem) => {
    if (fac.coords_verified === 1 && fac.lat !== null && fac.lng !== null) {
      return `https://www.openstreetmap.org/?mlat=${fac.lat}&mlon=${fac.lng}#map=16/${fac.lat}/${fac.lng}`;
    }
    return `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${fac.name_en}, Shegaon, Maharashtra`)}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-slate-200 rounded-2xl overflow-hidden items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 space-y-4 flex flex-col justify-center">
          <div className="text-xs font-semibold text-emerald-700">{t('navFacilities')}</div>
          <h1 className="text-3xl font-bold text-slate-900">
            {language === 'mr'
              ? 'शेगाव व SSGMCE जवळील आरोग्य केंद्रे व रुग्णालये'
              : language === 'hi'
              ? 'शेगांव व SSGMCE के पास के स्वास्थ्य केंद्र और अस्पताल'
              : 'Shegaon & SSGMCE Area Healthcare Facilities'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {language === 'mr'
              ? 'श्री संत गजानन महाराज कॉलेज ऑफ इंजिनिअरिंग (SSGMCE), शेगाव (४४४२०३) परिसरातील सत्यापित सरकारी रुग्णालये, कॉलेज दवाखाना, UPHC आणि खाजगी रुग्णालयांची अचूक माहिती.'
              : language === 'hi'
              ? 'श्री संत गजानन महाराज कॉलेज ऑफ इंजीनियरिंग (SSGMCE), शेगांव (444203) के आसपास के सत्यापित सरकारी अस्पताल, कॉलेज औषधालय, UPHC और निजी अस्पतालों की जानकारी।'
              : 'Verified hospitals, clinics, and dispensaries in Shegaon (444203), anchored around Shri Sant Gajanan Maharaj College of Engineering (SSGMCE).'}
          </p>
          <div className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-950 flex items-start gap-2.5">
            <LocateFixed className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">
                {language === 'mr' ? 'संदर्भ ठिकाण (Reference Location):' : language === 'hi' ? 'संदर्भ स्थान (Reference Location):' : 'Reference Location:'}{' '}
                {language === 'mr' ? SSGMCE_REF.name_mr : language === 'hi' ? SSGMCE_REF.name_hi : SSGMCE_REF.name_en}
              </div>
              <div className="text-emerald-800 mt-0.5 font-tabular">
                {language === 'mr' ? SSGMCE_REF.address_mr : language === 'hi' ? SSGMCE_REF.address_hi : SSGMCE_REF.address_en} · {SSGMCE_REF.lat.toFixed(4)}° N, {SSGMCE_REF.lng.toFixed(4)}° E
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-5 min-h-[210px]">
          <SafeImage
            src="/src/assets/images/rural_phc_facility_1797395429404.jpg"
            alt="Rural Primary Health Centre building surrounded by green trees"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Search, Location Selector & Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-5">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                language === 'mr'
                  ? 'रुग्णालयाचे नाव किंवा भाग शोधा (उदा. कालपाडे जिन, SBI कॉलनी)...'
                  : language === 'hi'
                  ? 'अस्पताल का नाम या क्षेत्र खोजें...'
                  : 'Search by hospital name or locality (e.g. Kalpade Jin, SBI Colony)...'
              }
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              aria-label="Location selector"
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {language === 'mr' ? `स्थान: ${c}` : language === 'hi' ? `स्थान: ${c}` : `Location: ${c}`}
                </option>
              ))}
              <option value="all">
                {language === 'mr' ? 'स्थान: सर्व शहरे' : language === 'hi' ? 'स्थान: सभी शहर' : 'Location: All Cities'}
              </option>
            </select>
          </div>

          <div className="md:col-span-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setNearSsgmce((v) => !v)}
              className={`flex-1 px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                nearSsgmce
                  ? 'bg-emerald-700 border-emerald-700 text-white'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {language === 'mr' ? 'SSGMCE जवळचे' : language === 'hi' ? 'SSGMCE के पास' : 'Near SSGMCE'}
            </button>
            <button
              type="button"
              onClick={() => setSortByDistance((v) => !v)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                sortByDistance
                  ? 'bg-sky-700 border-sky-700 text-white'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>{language === 'mr' ? 'अंतरानुसार' : language === 'hi' ? 'दूरी के अनुसार' : 'Sort by Distance'}</span>
            </button>
          </div>
        </div>

        {/* Category Segmented Tabs */}
        <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-100">
          {CATEGORY_FILTERS.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setType(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                type === cat.id
                  ? 'bg-emerald-700 border-emerald-700 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {cat[language]}
            </button>
          ))}
        </div>
      </div>

      {/* Directory Split: Facility Cards + Interactive Leaflet Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Facility Cards List */}
        <div className="lg:col-span-6 space-y-4">
          {loading ? (
            <div className="h-64 bg-white border border-slate-200 rounded-2xl animate-pulse" />
          ) : facilities.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-600">
              {language === 'mr'
                ? 'या निकषांनुसार कोणतेही आरोग्य केंद्र सापडले नाही.'
                : language === 'hi'
                ? 'इस खोज के अनुसार कोई स्वास्थ्य केंद्र नहीं मिला।'
                : 'No matching healthcare facility found.'}
            </div>
          ) : (
            facilities.map((fac) => {
              const rec = fac as unknown as Record<string, unknown>;
              const active = selectedId === fac.id;
              const hasVerifiedCoords = fac.coords_verified === 1 && fac.lat !== null && fac.lng !== null;
              const hasPhone = Boolean(fac.phone && fac.phone.trim());
              const hasTimings = Boolean(fac.timings && fac.timings.trim());
              const servicesText = pick(rec, 'services').trim();

              return (
                <article
                  key={fac.id}
                  onClick={() => setSelectedId(fac.id)}
                  className={`bg-white border rounded-2xl p-5 transition-colors space-y-3 cursor-pointer ${
                    active ? 'border-emerald-600 ring-1 ring-emerald-600' : 'border-slate-200 hover:border-sky-400'
                  }`}
                >
                  {/* Metadata Line (Zero-pill format) */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                    <span className="font-semibold text-emerald-800">
                      {getCategoryLabel(fac.type)}
                      {fac.locality ? ` · ${fac.locality}` : ''}
                    </span>
                    <span className="font-tabular font-semibold text-slate-700">
                      {typeof fac.distance_km === 'number'
                        ? `${fac.distance_km.toFixed(2)} km ${language === 'mr' ? 'SSGMCE पासून' : language === 'hi' ? 'SSGMCE से' : 'from SSGMCE'}`
                        : language === 'mr'
                        ? 'अंतर उपलब्ध नाही (अचूक निर्देशांक प्रलंबित)'
                        : language === 'hi'
                        ? 'दूरी उपलब्ध नहीं (सटीक निर्देशांक लंबित)'
                        : 'Distance unavailable (unverified coordinates)'}
                    </span>
                  </div>

                  {/* Hospital Name */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="text-lg font-bold text-slate-900">{pick(rec, 'name')}</h2>
                    {fac.emergency_24x7 === 1 && (
                      <span className="text-xs font-bold text-red-700">24x7 Emergency</span>
                    )}
                  </div>

                  {/* Address */}
                  <p className="text-xs text-slate-600 flex items-start gap-1.5 leading-relaxed">
                    <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{pick(rec, 'address')}</span>
                  </p>

                  {/* Services */}
                  {servicesText && (
                    <div className="p-3 rounded-xl bg-sky-50/60 border border-sky-100 text-xs text-slate-700 leading-relaxed">
                      <span className="font-semibold text-sky-900">
                        {language === 'mr' ? 'सेवा: ' : language === 'hi' ? 'सेवाएं: ' : 'Services: '}
                      </span>
                      {servicesText}
                    </div>
                  )}

                  {/* Verified Contact & Timings */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 pt-0.5">
                    <div className="inline-flex items-center gap-1.5 font-tabular">
                      <Phone className="w-3.5 h-3.5 text-sky-700 shrink-0" />
                      <span>
                        {hasPhone
                          ? fac.phone
                          : language === 'mr'
                          ? 'संपर्क क्रमांक सत्यापित नाही'
                          : language === 'hi'
                          ? 'फ़ोन नंबर सत्यापित नहीं'
                          : 'Contact number not verified'}
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span>
                        {hasTimings
                          ? fac.timings
                          : language === 'mr'
                          ? 'वेळ उपलब्ध नाही'
                          : language === 'hi'
                          ? 'समय उपलब्ध नहीं'
                          : 'Opening hours not verified'}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100" onClick={(e) => e.stopPropagation()}>
                    {hasPhone && (
                      <a
                        href={`tel:${fac.phone.replace(/[^+\d]/g, '')}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 font-tabular"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>{language === 'mr' ? 'आता कॉल करा' : language === 'hi' ? 'अभी कॉल करें' : 'Call Now'}</span>
                      </a>
                    )}

                    <a
                      href={buildDirectionsUrl(fac)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>{language === 'mr' ? 'दिशा पहा' : language === 'hi' ? 'दिशा देखें' : 'Get Directions'}</span>
                    </a>

                    <a
                      href={buildOsmLink(fac)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                    >
                      <span>OSM</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>

                    {hasVerifiedCoords && (
                      <button
                        type="button"
                        onClick={() => focusFacilityOnMap(fac)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-emerald-300 text-emerald-800 text-xs font-semibold hover:bg-emerald-50 ml-auto"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{language === 'mr' ? 'नकाशावर पहा' : language === 'hi' ? 'नक्शे पर देखें' : 'View Pin'}</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Interactive Leaflet OpenStreetMap Panel */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl overflow-hidden lg:sticky lg:top-24">
          <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {language === 'mr'
                  ? 'शेगाव परस्परसंवादी नकाशा (OpenStreetMap)'
                  : language === 'hi'
                  ? 'शेगांव इंटरएक्टिव मानचित्र (OpenStreetMap)'
                  : 'Interactive Shegaon Facility Map (OpenStreetMap)'}
              </h2>
              <p className="text-xs text-slate-500">
                {language === 'mr'
                  ? 'मार्करवर क्लिक करून नाव व दिशा पहा'
                  : language === 'hi'
                  ? 'नाम व दिशा देखने के लिए मार्कर पर क्लिक करें'
                  : 'Click map pins for facility name & directions'}
              </p>
            </div>
            <button
              type="button"
              onClick={resetMapToSsgmce}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <LocateFixed className="w-3.5 h-3.5 text-emerald-700" />
              <span>{language === 'mr' ? 'SSGMCE कडे केंद्रित करा' : language === 'hi' ? 'SSGMCE पर केंद्रित करें' : 'Reset View'}</span>
            </button>
          </div>

          <div ref={mapContainerRef} className="h-[360px] sm:h-[420px] w-full bg-slate-100 z-0" />

          {/* Map Marker Legend */}
          <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center gap-4 text-xs text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-700 inline-block" />
              <span>SSGMCE Reference</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-700 inline-block" />
              <span>{language === 'mr' ? 'कॉलेज दवाखाना' : language === 'hi' ? 'कॉलेज औषधालय' : 'College Dispensary'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-sky-600 inline-block" />
              <span>{language === 'mr' ? 'सरकारी' : language === 'hi' ? 'सरकारी' : 'Government'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-indigo-600 inline-block" />
              <span>{language === 'mr' ? 'खाजगी' : language === 'hi' ? 'निजी' : 'Private'}</span>
            </span>
          </div>

          {/* Honest Notice for Unverified Coordinates */}
          {unverifiedMapFacilities.length > 0 && (
            <div className="p-4 border-t border-amber-200 bg-amber-50/70 text-xs text-amber-950 flex items-start gap-2.5 leading-relaxed">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">
                  {language === 'mr'
                    ? 'काही रुग्णालयांचे अचूक नकाशा निर्देशांक (GPS) अद्याप सत्यापित नाहीत:'
                    : language === 'hi'
                    ? 'कुछ अस्पतालों के सटीक नक्शा निर्देशांक (GPS) अभी सत्यापित नहीं हैं:'
                    : 'Exact GPS map coordinates are not yet verified for:'}
                </div>
                <div className="mt-1 text-amber-900">
                  {unverifiedMapFacilities.map((f) => pick(f as unknown as Record<string, unknown>, 'name')).join(' · ')}
                </div>
                <div className="mt-1 text-amber-800">
                  {language === 'mr'
                    ? 'चुकीचे अंतर किंवा पिन दाखवण्याऐवजी या केंद्रांसाठी "दिशा पहा" बटण पत्त्यावर आधारित मार्गदर्शन उघडते.'
                    : language === 'hi'
                    ? 'गलत दूरी दिखाने के बजाय, इनके लिए "दिशा देखें" बटन पते के आधार पर मार्गदर्शन खोलता है।'
                    : 'To avoid guessed distances or misplaced pins, their "Get Directions" button searches by verified street address. Administrators can add exact coordinates anytime.'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
