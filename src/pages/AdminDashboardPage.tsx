import React, { useCallback, useEffect, useState } from 'react';
import { ShieldAlert, Plus, Trash2, CheckCircle2, LogOut, Lock, Pencil } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import type {
  AdminOverview,
  ArticleItem,
  DiseaseItem,
  FacilityItem,
  SchemeItem,
  SiteContent,
} from '../types.ts';

type AdminTab = 'overview' | 'diseases' | 'articles' | 'facilities' | 'schemes' | 'feedback' | 'content';

export function AdminDashboardPage() {
  const { language, t, adminToken, setAdminToken, siteContent, refreshSiteContent } = useApp();

  const [needsSetup, setNeedsSetup] = useState(false);
  const [statusLoading, setStatusLoading] = useState(true);
  const [passInput, setPassInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [diseases, setDiseases] = useState<DiseaseItem[]>([]);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [facilities, setFacilities] = useState<FacilityItem[]>([]);
  const [schemes, setSchemes] = useState<SchemeItem[]>([]);
  const [notice, setNotice] = useState('');

  // Quick Add Forms
  const [disForm, setDisForm] = useState({ name_mr: '', name_hi: '', name_en: '', category: 'seasonal', intro_mr: '', intro_en: '', symptoms_mr: '', symptoms_en: '', prevention_mr: '', prevention_en: '', consult_mr: '', consult_en: '', source: 'NHM India' });
  const [artForm, setArtForm] = useState({ title_mr: '', title_en: '', category: 'preventive', summary_mr: '', summary_en: '', content_mr: '', content_en: '', read_minutes: 4 });
  const emptyFacForm = {
    type: 'private',
    name_mr: '',
    name_hi: '',
    name_en: '',
    city: 'Shegaon',
    locality: '',
    district: 'Buldhana',
    taluka: 'Shegaon',
    address_mr: '',
    address_en: '',
    phone: '',
    timings: '',
    services_mr: '',
    services_en: '',
    emergency_24x7: false,
    lat: '',
    lng: '',
    coords_verified: false,
  };
  const [facForm, setFacForm] = useState(emptyFacForm);
  const [editingFacId, setEditingFacId] = useState<string | null>(null);
  const [schForm, setSchForm] = useState({ category: 'family', name_mr: '', name_en: '', purpose_mr: '', purpose_en: '', eligibility_mr: '', eligibility_en: '', benefits_mr: '', benefits_en: '', apply_mr: '', apply_en: '', helpline: '104', official_url: 'https://nhm.gov.in' });
  const [contentForm, setContentForm] = useState<Partial<SiteContent>>({});

  useEffect(() => {
    fetch('/api/admin/status', {
      headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
    })
      .then((r) => r.json())
      .then((d) => {
        setNeedsSetup(Boolean(d.needsSetup));
        setStatusLoading(false);
      })
      .catch(() => setStatusLoading(false));
  }, [adminToken]);

  const loadAllAdminData = useCallback(async () => {
    if (!adminToken) return;
    try {
      const [ovRes, disRes, artRes, facRes, schRes] = await Promise.all([
        fetch('/api/admin/overview', { headers: { Authorization: `Bearer ${adminToken}` } }),
        fetch('/api/diseases'),
        fetch('/api/articles'),
        fetch('/api/facilities'),
        fetch('/api/schemes'),
      ]);
      if (ovRes.status === 401 || ovRes.status === 403) {
        setAdminToken(null);
        return;
      }
      const ov = await ovRes.json();
      setOverview(ov);
      setDiseases((await disRes.json()).items || []);
      setArticles((await artRes.json()).items || []);
      setFacilities((await facRes.json()).items || []);
      setSchemes((await schRes.json()).items || []);
    } catch {
      // ignore
    }
  }, [adminToken, setAdminToken]);

  useEffect(() => {
    if (adminToken) {
      void loadAllAdminData();
    }
  }, [adminToken, loadAllAdminData]);

  useEffect(() => {
    if (siteContent) {
      setContentForm(siteContent);
    }
  }, [siteContent]);

  const handleAdminSetupOrLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = needsSetup ? '/api/admin/setup' : '/api/admin/login';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'AUTHENTICATION_FAILED');
        return;
      }
      setAdminToken(data.token);
      setNeedsSetup(false);
      setPassInput('');
    } catch {
      setAuthError('Network error');
    }
  };

  const flashNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2500);
  };

  const addDisease = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/diseases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify(disForm),
    });
    if (res.ok) {
      setDisForm({ name_mr: '', name_hi: '', name_en: '', category: 'seasonal', intro_mr: '', intro_en: '', symptoms_mr: '', symptoms_en: '', prevention_mr: '', prevention_en: '', consult_mr: '', consult_en: '', source: 'NHM India' });
      flashNotice('Disease record added');
      void loadAllAdminData();
    }
  };

  const deleteItem = async (endpoint: string, label: string) => {
    const res = await fetch(endpoint, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      flashNotice(`${label} deleted`);
      void loadAllAdminData();
    }
  };

  const addArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/articles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify(artForm),
    });
    if (res.ok) {
      setArtForm({ title_mr: '', title_en: '', category: 'preventive', summary_mr: '', summary_en: '', content_mr: '', content_en: '', read_minutes: 4 });
      flashNotice('Article published');
      void loadAllAdminData();
    }
  };

  const saveFacility = async (e: React.FormEvent) => {
    e.preventDefault();
    const hasCoords = facForm.lat.trim() !== '' && facForm.lng.trim() !== '';
    const payload = {
      ...facForm,
      lat: hasCoords ? Number(facForm.lat) : null,
      lng: hasCoords ? Number(facForm.lng) : null,
      coords_verified: hasCoords ? facForm.coords_verified : false,
    };
    const url = editingFacId ? `/api/admin/facilities/${editingFacId}` : '/api/admin/facilities';
    const method = editingFacId ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setFacForm(emptyFacForm);
      setEditingFacId(null);
      flashNotice(editingFacId ? 'Facility updated' : 'Facility added');
      void loadAllAdminData();
    }
  };

  const startEditFacility = (f: FacilityItem) => {
    setEditingFacId(f.id);
    setFacForm({
      type: f.type || 'private',
      name_mr: f.name_mr || '',
      name_hi: f.name_hi || '',
      name_en: f.name_en || '',
      city: f.city || 'Shegaon',
      locality: f.locality || '',
      district: f.district || 'Buldhana',
      taluka: f.taluka || 'Shegaon',
      address_mr: f.address_mr || '',
      address_en: f.address_en || '',
      phone: f.phone || '',
      timings: f.timings || '',
      services_mr: f.services_mr || '',
      services_en: f.services_en || '',
      emergency_24x7: f.emergency_24x7 === 1,
      lat: f.lat !== null && f.lat !== undefined ? String(f.lat) : '',
      lng: f.lng !== null && f.lng !== undefined ? String(f.lng) : '',
      coords_verified: f.coords_verified === 1,
    });
  };

  const addScheme = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/schemes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify(schForm),
    });
    if (res.ok) {
      setSchForm({ category: 'family', name_mr: '', name_en: '', purpose_mr: '', purpose_en: '', eligibility_mr: '', eligibility_en: '', benefits_mr: '', benefits_en: '', apply_mr: '', apply_en: '', helpline: '104', official_url: 'https://nhm.gov.in' });
      flashNotice('Scheme added');
      void loadAllAdminData();
    }
  };

  const updateFeedbackStatus = async (id: string, status: 'pending' | 'reviewed' | 'resolved') => {
    const res = await fetch(`/api/admin/feedback/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      flashNotice('Feedback status updated');
      void loadAllAdminData();
    }
  };

  const saveSiteContent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify(contentForm),
    });
    if (res.ok) {
      await refreshSiteContent();
      flashNotice('Website content updated');
    }
  };

  if (statusLoading) {
    return <div className="max-w-4xl mx-auto px-4 py-12 text-center text-sm text-slate-600">Loading...</div>;
  }

  if (!adminToken) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                {needsSetup
                  ? (language === 'mr' ? 'प्रशासक पासवर्ड सेट करा' : 'First-Run Admin Setup')
                  : (language === 'mr' ? 'प्रशासक लॉगिन (Admin)' : 'Administrator Sign In')}
              </h1>
              <p className="text-xs text-slate-500">
                {needsSetup
                  ? 'Set your initial administrator password (min 8 chars with letter & number).'
                  : 'Authorized administrators only.'}
              </p>
            </div>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">{authError}</div>
          )}

          <form onSubmit={handleAdminSetupOrLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('passwordLabel')}</label>
              <input
                type="password"
                required
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              {needsSetup && <p className="text-xs text-slate-500 mt-1">{t('passwordHint')}</p>}
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
            >
              {needsSetup ? 'Claim Admin Access' : t('welcomeLoginTab')}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ShieldAlert className="w-6 h-6 text-emerald-700" />
          <div>
            <h1 className="text-2xl font-bold text-slate-900">AarogyaSathi Admin Dashboard</h1>
            <p className="text-xs text-slate-500">Live SQLite database management for users, diseases, articles, facilities, schemes, feedback &amp; site content</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setAdminToken(null)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <LogOut className="w-4 h-4" />
          <span>{t('logout')}</span>
        </button>
      </div>

      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          <span>{notice}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-200/70 rounded-xl w-fit">
        {(
          [
            ['overview', 'Overview & Users'],
            ['diseases', 'Diseases'],
            ['articles', 'Articles'],
            ['facilities', 'Facilities'],
            ['schemes', 'Schemes'],
            ['feedback', 'Feedback'],
            ['content', 'Website Content'],
          ] as Array<[AdminTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === id ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Overview & Registered Users */}
      {tab === 'overview' && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              ['Registered Users', overview.counts.users],
              ['Diseases', overview.counts.diseases],
              ['Articles', overview.counts.articles],
              ['Facilities', overview.counts.facilities],
              ['Schemes', overview.counts.schemes],
              ['Pending Feedback', overview.counts.pendingFeedback],
            ].map(([label, val]) => (
              <div key={String(label)} className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="text-xs text-slate-500">{label}</div>
                <div className="font-tabular text-2xl font-bold text-slate-900 mt-1">{val}</div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 font-bold text-slate-900">
              Registered Users ({overview.users.length})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Email / Mobile</th>
                    <th className="py-3 px-4">Village / District</th>
                    <th className="py-3 px-4">Language</th>
                    <th className="py-3 px-4">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {overview.users.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">No registered users yet.</td>
                    </tr>
                  ) : (
                    overview.users.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-medium text-slate-900">{u.name}</td>
                        <td className="py-3 px-4 text-slate-600 font-tabular">{u.email || u.mobile || '-'}</td>
                        <td className="py-3 px-4 text-slate-600">{[u.village, u.district].filter(Boolean).join(', ') || '-'}</td>
                        <td className="py-3 px-4 uppercase text-xs text-slate-700">{u.language}</td>
                        <td className="py-3 px-4 font-tabular text-xs text-slate-500">{u.created_at?.slice(0, 10)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Diseases Management */}
      {tab === 'diseases' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={addDisease} className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-700" />
              <span>Add Disease Record</span>
            </h2>
            <input required placeholder="Disease Name (Marathi) *" value={disForm.name_mr} onChange={(e) => setDisForm({ ...disForm, name_mr: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <input required placeholder="Disease Name (English) *" value={disForm.name_en} onChange={(e) => setDisForm({ ...disForm, name_en: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <select value={disForm.category} onChange={(e) => setDisForm({ ...disForm, category: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white">
              <option value="seasonal">Seasonal</option>
              <option value="waterborne">Waterborne</option>
              <option value="nutrition">Nutrition</option>
              <option value="communicable">Communicable</option>
              <option value="chronic">Chronic</option>
              <option value="women">Women</option>
              <option value="children">Children</option>
              <option value="emergency">Emergency</option>
            </select>
            <textarea required rows={2} placeholder="Introduction (Marathi) *" value={disForm.intro_mr} onChange={(e) => setDisForm({ ...disForm, intro_mr: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <textarea required rows={2} placeholder="Introduction (English) *" value={disForm.intro_en} onChange={(e) => setDisForm({ ...disForm, intro_en: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <textarea required rows={2} placeholder="Symptoms (Marathi) *" value={disForm.symptoms_mr} onChange={(e) => setDisForm({ ...disForm, symptoms_mr: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <textarea required rows={2} placeholder="Symptoms (English) *" value={disForm.symptoms_en} onChange={(e) => setDisForm({ ...disForm, symptoms_en: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <textarea required rows={2} placeholder="Prevention (Marathi) *" value={disForm.prevention_mr} onChange={(e) => setDisForm({ ...disForm, prevention_mr: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <textarea required rows={2} placeholder="Prevention (English) *" value={disForm.prevention_en} onChange={(e) => setDisForm({ ...disForm, prevention_en: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <input placeholder="Source (e.g., WHO / NHM)" value={disForm.source} onChange={(e) => setDisForm({ ...disForm, source: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800">Save Disease</button>
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
            {diseases.map((d) => (
              <div key={d.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-sm text-slate-900">{d.name_mr} · {d.name_en}</div>
                  <div className="text-xs text-slate-500">{d.category} · {d.updated_at}</div>
                </div>
                <button type="button" onClick={() => void deleteItem(`/api/admin/diseases/${d.id}`, d.name_en)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" aria-label={`Delete ${d.name_en}`}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Articles Management */}
      {tab === 'articles' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={addArticle} className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Publish Health Article</h2>
            <input required placeholder="Title (Marathi) *" value={artForm.title_mr} onChange={(e) => setArtForm({ ...artForm, title_mr: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <input required placeholder="Title (English) *" value={artForm.title_en} onChange={(e) => setArtForm({ ...artForm, title_en: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <select value={artForm.category} onChange={(e) => setArtForm({ ...artForm, category: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white">
              <option value="water_sanitation">Water &amp; Sanitation</option>
              <option value="nutrition">Nutrition</option>
              <option value="maternal_child">Maternal &amp; Child</option>
              <option value="preventive">Preventive Care</option>
            </select>
            <textarea required rows={2} placeholder="Summary (Marathi) *" value={artForm.summary_mr} onChange={(e) => setArtForm({ ...artForm, summary_mr: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <textarea required rows={2} placeholder="Summary (English) *" value={artForm.summary_en} onChange={(e) => setArtForm({ ...artForm, summary_en: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <textarea required rows={3} placeholder="Full Content (Marathi) *" value={artForm.content_mr} onChange={(e) => setArtForm({ ...artForm, content_mr: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <textarea required rows={3} placeholder="Full Content (English) *" value={artForm.content_en} onChange={(e) => setArtForm({ ...artForm, content_en: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800">Publish Article</button>
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
            {articles.map((a) => (
              <div key={a.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-sm text-slate-900">{a.title_mr}</div>
                  <div className="text-xs text-slate-500">{a.title_en} · {a.updated_at}</div>
                </div>
                <button type="button" onClick={() => void deleteItem(`/api/admin/articles/${a.id}`, a.title_en)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Facilities Management */}
      {tab === 'facilities' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={saveFacility} className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900">
                {editingFacId ? 'Edit Healthcare Facility' : 'Add Healthcare Facility'}
              </h2>
              {editingFacId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingFacId(null);
                    setFacForm(emptyFacForm);
                  }}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <select value={facForm.type} onChange={(e) => setFacForm({ ...facForm, type: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white">
              <option value="government">Government Hospital / UPHC</option>
              <option value="private">Private Hospital</option>
              <option value="college_dispensary">College Dispensary</option>
              <option value="clinic">Clinic / Dispensary</option>
              <option value="phc">Primary Health Centre (PHC)</option>
              <option value="rural_hospital">Rural Hospital</option>
              <option value="chc">Community Health Centre</option>
            </select>

            <input required placeholder="Facility Name (English) *" value={facForm.name_en} onChange={(e) => setFacForm({ ...facForm, name_en: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <input placeholder="Facility Name (Marathi)" value={facForm.name_mr} onChange={(e) => setFacForm({ ...facForm, name_mr: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />

            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="City *" value={facForm.city} onChange={(e) => setFacForm({ ...facForm, city: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <input placeholder="Locality (e.g., SBI Colony)" value={facForm.locality} onChange={(e) => setFacForm({ ...facForm, locality: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="District *" value={facForm.district} onChange={(e) => setFacForm({ ...facForm, district: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <input required placeholder="Taluka *" value={facForm.taluka} onChange={(e) => setFacForm({ ...facForm, taluka: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>

            <input required placeholder="Complete Address (English) *" value={facForm.address_en} onChange={(e) => setFacForm({ ...facForm, address_en: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <input placeholder="Complete Address (Marathi)" value={facForm.address_mr} onChange={(e) => setFacForm({ ...facForm, address_mr: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />

            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Verified Phone (optional)" value={facForm.phone} onChange={(e) => setFacForm({ ...facForm, phone: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-tabular" />
              <input placeholder="Opening Hours (optional)" value={facForm.timings} onChange={(e) => setFacForm({ ...facForm, timings: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>

            <textarea rows={2} placeholder="Available Services (English) *" required value={facForm.services_en} onChange={(e) => setFacForm({ ...facForm, services_en: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />

            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Latitude (leave blank if unverified)" value={facForm.lat} onChange={(e) => setFacForm({ ...facForm, lat: e.target.value, coords_verified: e.target.value.trim() !== '' && facForm.lng.trim() !== '' })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-tabular" />
              <input placeholder="Longitude (leave blank if unverified)" value={facForm.lng} onChange={(e) => setFacForm({ ...facForm, lng: e.target.value, coords_verified: facForm.lat.trim() !== '' && e.target.value.trim() !== '' })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-tabular" />
            </div>

            <div className="space-y-1.5 text-xs text-slate-700 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={facForm.emergency_24x7} onChange={(e) => setFacForm({ ...facForm, emergency_24x7: e.target.checked })} />
                <span>24x7 Emergency available</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={facForm.coords_verified} onChange={(e) => setFacForm({ ...facForm, coords_verified: e.target.checked })} />
                <span>Coordinates verified for map pin &amp; distance calculation</span>
              </label>
            </div>

            <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800">
              {editingFacId ? 'Save Facility Changes' : 'Add Facility'}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
            {facilities.map((f) => (
              <div key={f.id} className="p-4 flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="font-semibold text-sm text-slate-900">{f.name_en}</div>
                  <div className="text-xs text-slate-500">
                    {f.type} · {f.city}{f.locality ? ` (${f.locality})` : ''} · {f.phone || 'Phone unverified'}
                  </div>
                  <div className="text-[11px] text-slate-400 font-tabular">
                    {f.coords_verified === 1 && f.lat !== null && f.lng !== null
                      ? `Map Coords: ${f.lat}, ${f.lng}`
                      : 'Map Coords: Unverified'}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditFacility(f)}
                    className="p-2 text-sky-700 hover:bg-sky-50 rounded-lg"
                    aria-label={`Edit ${f.name_en}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteItem(`/api/admin/facilities/${f.id}`, f.name_en)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    aria-label={`Delete ${f.name_en}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Schemes Management */}
      {tab === 'schemes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={addScheme} className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Add Government Scheme</h2>
            <select value={schForm.category} onChange={(e) => setSchForm({ ...schForm, category: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white">
              <option value="family">Family</option>
              <option value="women">Women</option>
              <option value="pregnancy">Pregnancy</option>
              <option value="children">Children</option>
            </select>
            <input required placeholder="Scheme Name (Marathi) *" value={schForm.name_mr} onChange={(e) => setSchForm({ ...schForm, name_mr: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <input required placeholder="Scheme Name (English) *" value={schForm.name_en} onChange={(e) => setSchForm({ ...schForm, name_en: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <textarea required rows={2} placeholder="Purpose (English) *" value={schForm.purpose_en} onChange={(e) => setSchForm({ ...schForm, purpose_en: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <textarea required rows={2} placeholder="Eligibility (English) *" value={schForm.eligibility_en} onChange={(e) => setSchForm({ ...schForm, eligibility_en: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <textarea required rows={2} placeholder="Benefits (English) *" value={schForm.benefits_en} onChange={(e) => setSchForm({ ...schForm, benefits_en: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <input required placeholder="Official URL (https://...)" value={schForm.official_url} onChange={(e) => setSchForm({ ...schForm, official_url: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800">Save Scheme</button>
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
            {schemes.map((s) => (
              <div key={s.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-sm text-slate-900">{s.name_mr}</div>
                  <div className="text-xs text-slate-500">{s.name_en} · {s.official_url}</div>
                </div>
                <button type="button" onClick={() => void deleteItem(`/api/admin/schemes/${s.id}`, s.name_en)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Feedback Management */}
      {tab === 'feedback' && overview && (
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          {overview.feedback.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No feedback or contact submissions yet.</div>
          ) : (
            overview.feedback.map((fb) => (
              <div key={fb.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs text-slate-500">
                    {fb.type.toUpperCase()} · {fb.name} ({fb.contact}) · {fb.created_at.slice(0, 10)}
                  </div>
                  <div className="font-bold text-sm text-slate-900">{fb.subject}</div>
                  <p className="text-sm text-slate-700">{fb.message}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={fb.status}
                    onChange={(e) => void updateFeedbackStatus(fb.id, e.target.value as 'pending' | 'reviewed' | 'resolved')}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="pending">Pending</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="resolved">Resolved</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => void deleteItem(`/api/admin/feedback/${fb.id}`, fb.subject)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Website Content Management */}
      {tab === 'content' && (
        <form onSubmit={saveSiteContent} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Homepage Announcements &amp; Hero Copy</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Announcement (Marathi)</label>
              <textarea rows={3} value={contentForm.announcement_mr || ''} onChange={(e) => setContentForm({ ...contentForm, announcement_mr: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Announcement (Hindi)</label>
              <textarea rows={3} value={contentForm.announcement_hi || ''} onChange={(e) => setContentForm({ ...contentForm, announcement_hi: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Announcement (English)</label>
              <textarea rows={3} value={contentForm.announcement_en || ''} onChange={(e) => setContentForm({ ...contentForm, announcement_en: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Title (Marathi)</label>
              <input value={contentForm.hero_title_mr || ''} onChange={(e) => setContentForm({ ...contentForm, hero_title_mr: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Title (Hindi)</label>
              <input value={contentForm.hero_title_hi || ''} onChange={(e) => setContentForm({ ...contentForm, hero_title_hi: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Title (English)</label>
              <input value={contentForm.hero_title_en || ''} onChange={(e) => setContentForm({ ...contentForm, hero_title_en: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
          </div>

          <button type="submit" className="px-6 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800">
            {t('saveBtn')}
          </button>
        </form>
      )}
    </div>
  );
}
