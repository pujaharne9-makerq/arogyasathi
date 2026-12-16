import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { db, getConfigValue, setConfigValue } from './server/db.ts';
import { ensureSeedData, DEFAULT_SITE_CONTENT } from './server/seedData.ts';
import {
  claimAdminPasscode,
  getAdminAuthStatus,
  getUserById,
  hashPassword,
  hashSimple,
  requireAdmin,
  requireAuth,
  sanitizeUser,
  signToken,
  validatePasswordStrength,
  verifyAdminPasscode,
  verifyPassword,
  type AuthedRequest,
} from './server/auth.ts';

ensureSeedData();

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

const geminiApiKey = (process.env.GEMINI_API_KEY || '').trim();
const ai = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

function isNonEmptyString(val: unknown, maxLen = 4000): val is string {
  return typeof val === 'string' && val.trim().length > 0 && val.trim().length <= maxLen;
}

function cleanStr(val: unknown, maxLen = 4000): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(ai),
    timestamp: new Date().toISOString(),
  });
});

// Public site content
app.get('/api/content', (_req, res) => {
  const raw = getConfigValue('site_content');
  try {
    res.json(raw ? JSON.parse(raw) : DEFAULT_SITE_CONTENT);
  } catch {
    res.json(DEFAULT_SITE_CONTENT);
  }
});

// Diseases search & list
app.get('/api/diseases', (req, res) => {
  const q = cleanStr(req.query.q, 120).toLowerCase();
  const category = cleanStr(req.query.category, 60);
  let rows = db.prepare('SELECT * FROM diseases ORDER BY updated_at DESC').all() as Record<string, unknown>[];
  if (category && category !== 'all') {
    rows = rows.filter((r) => r.category === category);
  }
  if (q) {
    rows = rows.filter((r) =>
      ['name_mr', 'name_hi', 'name_en', 'intro_mr', 'intro_hi', 'intro_en', 'symptoms_mr', 'symptoms_hi', 'symptoms_en']
        .some((k) => String(r[k] || '').toLowerCase().includes(q))
    );
  }
  res.json({ items: rows });
});

app.get('/api/diseases/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM diseases WHERE id = ? OR slug = ?').get(req.params.id, req.params.id);
  if (!row) {
    res.status(404).json({ error: 'NOT_FOUND' });
    return;
  }
  res.json({ item: row });
});

// Articles & awareness resources
app.get('/api/articles', (req, res) => {
  const q = cleanStr(req.query.q, 120).toLowerCase();
  const category = cleanStr(req.query.category, 60);
  let rows = db.prepare('SELECT * FROM articles ORDER BY updated_at DESC').all() as Record<string, unknown>[];
  if (category && category !== 'all') {
    rows = rows.filter((r) => r.category === category);
  }
  if (q) {
    rows = rows.filter((r) =>
      ['title_mr', 'title_hi', 'title_en', 'summary_mr', 'summary_hi', 'summary_en']
        .some((k) => String(r[k] || '').toLowerCase().includes(q))
    );
  }
  res.json({ items: rows });
});

const SSGMCE_REFERENCE = {
  name: 'Shri Sant Gajanan Maharaj College of Engineering (SSGMCE), Shegaon',
  address: 'Khamgaon Road, Shegaon, Dist. Buldhana, Maharashtra – 444203',
  lat: 20.7600,
  lng: 76.6700,
};

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
}

// Healthcare facilities directory
app.get('/api/facilities', (req, res) => {
  const q = cleanStr(req.query.q, 120).toLowerCase();
  const type = cleanStr(req.query.type, 60);
  const city = cleanStr(req.query.city, 60);
  const district = cleanStr(req.query.district, 60);
  const nearSsgmce = req.query.nearSsgmce === '1' || req.query.nearSsgmce === 'true';
  const sort = cleanStr(req.query.sort, 30);

  const allRows = db.prepare('SELECT * FROM facilities ORDER BY emergency_24x7 DESC, name_en ASC').all() as Record<string, unknown>[];
  const cities = Array.from(new Set(allRows.map((r) => String(r.city || 'Shegaon').trim()).filter(Boolean)));

  let rows: Array<Record<string, unknown> & { distance_km: number | null }> = allRows.map((r) => {
    const hasCoords = Number(r.coords_verified) === 1 && typeof r.lat === 'number' && typeof r.lng === 'number';
    const distanceKm = hasCoords
      ? haversineKm(SSGMCE_REFERENCE.lat, SSGMCE_REFERENCE.lng, r.lat as number, r.lng as number)
      : null;
    return {
      ...r,
      distance_km: distanceKm,
    };
  });

  if (city && city !== 'all') {
    rows = rows.filter((r) => String(r.city || '').toLowerCase() === city.toLowerCase());
  }
  if (district && district !== 'all') {
    rows = rows.filter((r) => String(r.district || '').toLowerCase() === district.toLowerCase());
  }
  if (type && type !== 'all') {
    if (type === 'clinic_dispensary') {
      rows = rows.filter(
        (r) =>
          r.type === 'college_dispensary' ||
          r.type === 'clinic' ||
          r.type === 'phc' ||
          String(r.id) === 'uphc-shegaon' ||
          String(r.name_en || '').toLowerCase().includes('uphc') ||
          String(r.name_en || '').toLowerCase().includes('dispensary')
      );
    } else {
      rows = rows.filter((r) => r.type === type);
    }
  }
  if (nearSsgmce) {
    rows = rows.filter((r) => {
      if (typeof r.distance_km === 'number') {
        return r.distance_km <= 8;
      }
      return String(r.city || '').toLowerCase() === 'shegaon';
    });
  }
  if (q) {
    rows = rows.filter((r) =>
      [
        'name_mr',
        'name_hi',
        'name_en',
        'city',
        'locality',
        'district',
        'taluka',
        'address_mr',
        'address_hi',
        'address_en',
        'services_mr',
        'services_hi',
        'services_en',
      ].some((k) => String(r[k] || '').toLowerCase().includes(q))
    );
  }

  if (sort === 'distance' || nearSsgmce) {
    rows.sort((a, b) => {
      const aDist = typeof a.distance_km === 'number' ? a.distance_km : Number.POSITIVE_INFINITY;
      const bDist = typeof b.distance_km === 'number' ? b.distance_km : Number.POSITIVE_INFINITY;
      if (aDist !== bDist) return aDist - bDist;
      return String(a.name_en || '').localeCompare(String(b.name_en || ''));
    });
  }

  res.json({ items: rows, reference: SSGMCE_REFERENCE, cities });
});

// Government schemes
app.get('/api/schemes', (req, res) => {
  const category = cleanStr(req.query.category, 60);
  const q = cleanStr(req.query.q, 120).toLowerCase();
  let rows = db.prepare('SELECT * FROM schemes').all() as Record<string, unknown>[];
  if (category && category !== 'all') {
    rows = rows.filter((r) => r.category === category || r.category === 'family');
  }
  if (q) {
    rows = rows.filter((r) =>
      ['name_mr', 'name_hi', 'name_en', 'purpose_mr', 'purpose_hi', 'purpose_en', 'benefits_mr', 'benefits_en']
        .some((k) => String(r[k] || '').toLowerCase().includes(q))
    );
  }
  res.json({ items: rows });
});

// Feedback & Contact form submission
app.post('/api/feedback', (req, res) => {
  const { type, name, contact, village, subject, message, consent } = req.body ?? {};
  if (!consent) {
    res.status(400).json({ error: 'CONSENT_REQUIRED' });
    return;
  }
  if (!isNonEmptyString(name, 100) || !isNonEmptyString(contact, 100) || !isNonEmptyString(subject, 180) || !isNonEmptyString(message, 2500)) {
    res.status(400).json({ error: 'INVALID_FIELDS' });
    return;
  }
  const safeType = ['contact', 'feedback', 'suggestion'].includes(type) ? type : 'feedback';
  const id = `fb_${crypto.randomUUID()}`;
  const createdAt = new Date().toISOString();
  db.prepare(`
    INSERT INTO feedback (id, type, name, contact, village, subject, message, consent_given, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, 'pending', ?)
  `).run(id, safeType, cleanStr(name, 100), cleanStr(contact, 100), cleanStr(village, 100), cleanStr(subject, 180), cleanStr(message, 2500), createdAt);

  res.status(201).json({ ok: true, id, created_at: createdAt });
});

// User Authentication Routes
app.post('/api/auth/register', (req, res) => {
  const { name, email, mobile, village, district, language, password, consent } = req.body ?? {};
  if (!consent) {
    res.status(400).json({ error: 'CONSENT_REQUIRED' });
    return;
  }
  if (!isNonEmptyString(name, 100)) {
    res.status(400).json({ error: 'INVALID_NAME' });
    return;
  }
  const cleanEmail = cleanStr(email, 160).toLowerCase();
  const cleanMobile = cleanStr(mobile, 15).replace(/\D/g, '');
  if (!cleanEmail && cleanMobile.length !== 10) {
    res.status(400).json({ error: 'EMAIL_OR_MOBILE_REQUIRED' });
    return;
  }
  if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    res.status(400).json({ error: 'INVALID_EMAIL' });
    return;
  }
  if (cleanMobile && cleanMobile.length !== 10) {
    res.status(400).json({ error: 'INVALID_MOBILE' });
    return;
  }
  const passErr = validatePasswordStrength(password);
  if (passErr) {
    res.status(400).json({ error: passErr });
    return;
  }

  if (cleanEmail) {
    const existingEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existingEmail) {
      res.status(409).json({ error: 'EMAIL_ALREADY_REGISTERED' });
      return;
    }
  }
  if (cleanMobile) {
    const existingMob = db.prepare('SELECT id FROM users WHERE mobile = ?').get(cleanMobile);
    if (existingMob) {
      res.status(409).json({ error: 'MOBILE_ALREADY_REGISTERED' });
      return;
    }
  }

  const id = `usr_${crypto.randomUUID()}`;
  const createdAt = new Date().toISOString();
  const passwordHash = hashPassword(password);
  const lang = ['mr', 'hi', 'en'].includes(language) ? language : 'mr';

  db.prepare(`
    INSERT INTO users (id, name, email, mobile, village, district, language, password_hash, role, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'user', ?)
  `).run(
    id,
    cleanStr(name, 100),
    cleanEmail || null,
    cleanMobile || null,
    cleanStr(village, 100),
    cleanStr(district, 100),
    lang,
    passwordHash,
    createdAt
  );

  const user = sanitizeUser(getUserById(id)!);
  const token = signToken({ sub: id, role: 'user', name: String(user.name) });
  res.status(201).json({ ok: true, token, user });
});

app.post('/api/auth/login', (req, res) => {
  const { identifier, password } = req.body ?? {};
  if (!isNonEmptyString(identifier, 160) || typeof password !== 'string') {
    res.status(400).json({ error: 'INVALID_CREDENTIALS' });
    return;
  }
  const cleanId = identifier.trim().toLowerCase();
  const cleanDigits = cleanId.replace(/\D/g, '');
  const row = db.prepare('SELECT * FROM users WHERE email = ? OR mobile = ?').get(cleanId, cleanDigits) as Record<string, unknown> | undefined;
  if (!row || typeof row.password_hash !== 'string' || !verifyPassword(password, row.password_hash)) {
    res.status(401).json({ error: 'INVALID_CREDENTIALS' });
    return;
  }
  const user = sanitizeUser(row);
  const token = signToken({ sub: String(user.id), role: 'user', name: String(user.name) });
  res.json({ ok: true, token, user });
});

// Mobile OTP login (preserved from reference site with clearly labelled Demo Mode)
app.post('/api/auth/request-otp', (req, res) => {
  const cleanMobile = cleanStr(req.body?.mobile, 20).replace(/\D/g, '');
  if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
    res.status(400).json({ error: 'INVALID_MOBILE' });
    return;
  }
  const code = String(crypto.randomInt(100000, 999999));
  const expiresAt = Date.now() + 5 * 60 * 1000;
  db.prepare(`
    INSERT INTO otp_challenges (mobile, code_hash, expires_at, attempts)
    VALUES (?, ?, ?, 0)
    ON CONFLICT(mobile) DO UPDATE SET code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0
  `).run(cleanMobile, hashSimple(code), expiresAt);

  res.json({
    ok: true,
    demoMode: true,
    devOtp: code,
    expiresInSeconds: 300,
  });
});

app.post('/api/auth/verify-otp', (req, res) => {
  const cleanMobile = cleanStr(req.body?.mobile, 20).replace(/\D/g, '');
  const otp = cleanStr(req.body?.otp, 10);
  if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
    res.status(400).json({ error: 'INVALID_MOBILE' });
    return;
  }
  if (!/^\d{6}$/.test(otp)) {
    res.status(400).json({ error: 'INVALID_OTP_FORMAT' });
    return;
  }
  const challenge = db.prepare('SELECT * FROM otp_challenges WHERE mobile = ?').get(cleanMobile) as { mobile: string; code_hash: string; expires_at: number; attempts: number } | undefined;
  if (!challenge) {
    res.status(400).json({ error: 'INVALID_OTP' });
    return;
  }
  if (challenge.expires_at < Date.now()) {
    res.status(400).json({ error: 'OTP_EXPIRED' });
    return;
  }
  if (challenge.attempts >= 5) {
    res.status(429).json({ error: 'TOO_MANY_ATTEMPTS' });
    return;
  }
  if (hashSimple(otp) !== challenge.code_hash) {
    db.prepare('UPDATE otp_challenges SET attempts = attempts + 1 WHERE mobile = ?').run(cleanMobile);
    res.status(401).json({ error: 'INVALID_OTP' });
    return;
  }

  db.prepare('DELETE FROM otp_challenges WHERE mobile = ?').run(cleanMobile);

  let row = db.prepare('SELECT * FROM users WHERE mobile = ?').get(cleanMobile) as Record<string, unknown> | undefined;
  if (!row) {
    const id = `usr_${crypto.randomUUID()}`;
    const createdAt = new Date().toISOString();
    db.prepare(`
      INSERT INTO users (id, name, mobile, language, role, created_at)
      VALUES (?, ?, ?, 'mr', 'user', ?)
    `).run(id, `नागरिक ${cleanMobile.slice(-4)}`, cleanMobile, createdAt);
    row = getUserById(id)!;
  }

  const user = sanitizeUser(row);
  const token = signToken({ sub: String(user.id), role: 'user', name: String(user.name) });
  res.json({ ok: true, token, user });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const cleanId = cleanStr(req.body?.identifier, 160).toLowerCase();
  const cleanDigits = cleanId.replace(/\D/g, '');
  if (!cleanId) {
    res.status(400).json({ error: 'IDENTIFIER_REQUIRED' });
    return;
  }
  const row = db.prepare('SELECT id FROM users WHERE email = ? OR mobile = ?').get(cleanId, cleanDigits) as { id: string } | undefined;
  if (!row) {
    res.status(404).json({ error: 'ACCOUNT_NOT_FOUND' });
    return;
  }
  const resetCode = String(crypto.randomInt(100000, 999999));
  const resetExpires = Date.now() + 15 * 60 * 1000;
  db.prepare('UPDATE users SET reset_token_hash = ?, reset_expires = ? WHERE id = ?').run(hashSimple(resetCode), resetExpires, row.id);

  res.json({
    ok: true,
    demoMode: true,
    demoResetCode: resetCode,
    expiresInSeconds: 900,
  });
});

app.post('/api/auth/reset-password', (req, res) => {
  const cleanId = cleanStr(req.body?.identifier, 160).toLowerCase();
  const cleanDigits = cleanId.replace(/\D/g, '');
  const code = cleanStr(req.body?.code, 12);
  const newPassword = req.body?.newPassword;

  const passErr = validatePasswordStrength(newPassword);
  if (passErr) {
    res.status(400).json({ error: passErr });
    return;
  }
  const row = db.prepare('SELECT id, reset_token_hash, reset_expires FROM users WHERE email = ? OR mobile = ?').get(cleanId, cleanDigits) as { id: string; reset_token_hash: string | null; reset_expires: number | null } | undefined;
  if (!row || !row.reset_token_hash || !row.reset_expires || row.reset_expires < Date.now()) {
    res.status(400).json({ error: 'RESET_EXPIRED_OR_INVALID' });
    return;
  }
  if (hashSimple(code) !== row.reset_token_hash) {
    res.status(400).json({ error: 'INVALID_RESET_CODE' });
    return;
  }
  db.prepare('UPDATE users SET password_hash = ?, reset_token_hash = NULL, reset_expires = NULL WHERE id = ?').run(hashPassword(newPassword), row.id);
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
  if (req.auth?.role === 'admin') {
    res.json({ user: { id: 'admin', name: 'Administrator', role: 'admin', language: 'mr' } });
    return;
  }
  const user = req.auth ? getUserById(req.auth.sub) : undefined;
  if (!user) {
    res.status(404).json({ error: 'USER_NOT_FOUND' });
    return;
  }
  res.json({ user: sanitizeUser(user) });
});

app.put('/api/auth/profile', requireAuth, (req: AuthedRequest, res) => {
  if (!req.auth || req.auth.role === 'admin') {
    res.status(403).json({ error: 'FORBIDDEN' });
    return;
  }
  const { name, village, district, language } = req.body ?? {};
  if (!isNonEmptyString(name, 100)) {
    res.status(400).json({ error: 'INVALID_NAME' });
    return;
  }
  const lang = ['mr', 'hi', 'en'].includes(language) ? language : 'mr';
  db.prepare('UPDATE users SET name = ?, village = ?, district = ?, language = ? WHERE id = ?')
    .run(cleanStr(name, 100), cleanStr(village, 100), cleanStr(district, 100), lang, req.auth.sub);
  const updated = getUserById(req.auth.sub);
  res.json({ ok: true, user: updated ? sanitizeUser(updated) : null });
});

app.post('/api/auth/logout', (_req, res) => {
  res.json({ ok: true });
});

// AI Health Assistant endpoint using @google/genai Interactions API
app.post('/api/ai/chat', async (req, res) => {
  const message = cleanStr(req.body?.message, 1500);
  const requestedLangRaw = req.body?.language;
  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];

  if (!message) {
    res.status(400).json({
      error: 'EMPTY_MESSAGE',
      message: 'Please enter a health question before sending.',
    });
    return;
  }

  if (requestedLangRaw !== undefined && requestedLangRaw !== null && !['auto', 'mr', 'hi', 'en'].includes(String(requestedLangRaw))) {
    res.status(400).json({
      error: 'UNSUPPORTED_LANGUAGE',
      message: 'Supported languages are Marathi (mr), Hindi (hi), English (en), or auto.',
    });
    return;
  }

  const fallbackLang = ['mr', 'hi', 'en'].includes(String(requestedLangRaw)) ? String(requestedLangRaw) : 'en';

  if (!ai) {
    console.warn('[AI Chat] Request rejected: GEMINI_API_KEY is not configured.');
    res.status(503).json({
      error: 'AI_NOT_CONFIGURED',
      message: 'GEMINI_API_KEY is not configured on the server.',
    });
    return;
  }

  const detectMessageLanguage = (text: string, fallback: string): 'mr' | 'hi' | 'en' => {
    const hasDevanagari = /[\u0900-\u097F]/.test(text);
    if (!hasDevanagari) {
      if (/\b(kya|kaise|kaisa|bukhar|dast|ilaj|bachav|bimari|batao|karein)\b/i.test(text)) return 'hi';
      if (/\b(kay|kase|ahe|aahe|upay|aajar|taap|kalji|karave|sanga)\b/i.test(text)) return 'mr';
      return 'en';
    }
    const mrHits = (text.match(/(आहे|आहेत|काय|कसे|करावे|कशा|पाहिजे|ठेवा|घ्या|प्यावे|द्या|साठी|मध्ये|पासून|मुलांना|तुमच्या|माझ्या|लक्षणे|आजारा)/g) || []).length;
    const hiHits = (text.match(/(हैं|है|क्या|कैसे|करें|होने|नहीं|चाहिए|के लिए|में|बच्चों|लक्षण|बीमारी|दें|बताएं|करना|मुझे)/g) || []).length;
    if (hiHits > mrHits) return 'hi';
    if (mrHits > hiHits) return 'mr';
    return fallback === 'mr' || fallback === 'hi' ? fallback : 'hi';
  };

  const resolvedLang = detectMessageLanguage(message, fallbackLang);

  const langMap: Record<string, string> = {
    mr: 'Marathi (मराठी)',
    hi: 'Hindi (हिन्दी)',
    en: 'English',
  };

  const systemInstruction = `You are AarogyaSathi, a multilingual rural health awareness assistant helping rural citizens in India.
Language instructions:
- Respond strictly in ${langMap[resolvedLang]}. Do NOT mix or switch to another language (for example, do not reply in Marathi when the user asks in Hindi, and do not reply in Hindi when the user asks in Marathi).
- Write in clear, compassionate, simple everyday language suitable for rural families.
Strict medical safety guardrails:
1. Never claim to diagnose a disease, never prescribe medicines or dosages, and never replace a qualified doctor.
2. Provide accurate general health education, preventive hygiene, clean water practices, nutrition, ORS/hydration guidance, and explain when to consult a qualified doctor or visit a clinic/hospital.
3. For urgent red-flag symptoms (chest pain, difficulty breathing, unconsciousness, heavy bleeding, snakebite, seizures, severe pregnancy complications), immediately advise calling 108 (Free Ambulance) or 104 / 112 and going to the nearest hospital.
4. Keep answers concise, structured with easy bullet points, and never invent unverified phone numbers or hospital details.`;

  const contextBlock = history
    .map((h: { role?: string; text?: string }) => `${h.role === 'user' ? 'User' : 'AarogyaSathi'}: ${cleanStr(h.text, 500)}`)
    .join('\n');

  const fullInput = contextBlock
    ? `Recent conversation:\n${contextBlock}\n\nCurrent question: ${message}`
    : message;

  const AI_TIMEOUT_MS = 35000;
  let timer: ReturnType<typeof setTimeout> | null = null;

  try {
    const timeoutPromise = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => {
        reject(new Error('AI_TIMEOUT'));
      }, AI_TIMEOUT_MS);
    });

    const interaction = await Promise.race([
      ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: fullInput,
        system_instruction: systemInstruction,
        store: false,
      }),
      timeoutPromise,
    ]);

    if (timer) clearTimeout(timer);

    const replyText = interaction.output_text?.trim();
    if (!replyText) {
      console.error('[AI Chat] Empty output returned by model.');
      res.status(502).json({
        error: 'EMPTY_AI_RESPONSE',
        message: 'The AI assistant returned an empty response. Please try rephrasing your question.',
      });
      return;
    }

    res.json({ ok: true, reply: replyText });
  } catch (err: unknown) {
    if (timer) clearTimeout(timer);

    const rawMsg = err instanceof Error ? err.message : String(err);
    const errStatus = typeof (err as { status?: unknown })?.status === 'number' ? (err as { status: number }).status : 0;

    if (rawMsg === 'AI_TIMEOUT') {
      console.error('[AI Chat] Request timed out after 25000ms.');
      res.status(504).json({
        error: 'AI_TIMEOUT',
        message: 'The AI request timed out. Please try again.',
      });
      return;
    }

    if (
      errStatus === 401 ||
      errStatus === 403 ||
      /API_KEY_INVALID|PERMISSION_DENIED|invalid api key/i.test(rawMsg)
    ) {
      console.error('[AI Chat] Upstream API key/permission error.');
      res.status(401).json({
        error: 'AI_INVALID_KEY',
        message: 'The server Gemini API key is invalid or unauthorized.',
      });
      return;
    }

    if (errStatus === 429 || /RESOURCE_EXHAUSTED|quota|rate limit/i.test(rawMsg)) {
      console.error('[AI Chat] Upstream API quota exceeded.');
      res.status(429).json({
        error: 'AI_QUOTA_EXCEEDED',
        message: 'AI service quota has been reached. Please try again later.',
      });
      return;
    }

    if (
      errStatus === 503 ||
      /ENOTFOUND|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|fetch failed|network|unavailable/i.test(rawMsg)
    ) {
      console.error('[AI Chat] Upstream Gemini server unreachable.');
      res.status(503).json({
        error: 'AI_SERVER_UNAVAILABLE',
        message: 'The AI service is currently unreachable. Please try again shortly.',
      });
      return;
    }

    console.error(`[AI Chat] Unexpected upstream error (status=${errStatus || 'unknown'}).`);
    res.status(502).json({
      error: 'AI_REQUEST_FAILED',
      message: 'Failed to generate AI response. Please try again.',
    });
  }
});

// Admin Auth & First-run Setup
app.get('/api/admin/status', (req, res) => {
  const status = getAdminAuthStatus();
  const token = req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7).trim() : null;
  let isAuthenticated = false;
  if (token) {
    // lightweight check via verify
    try {
      const [body] = token.split('.');
      if (body) {
        const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
        if (parsed?.role === 'admin' && parsed?.exp > Date.now()) {
          isAuthenticated = true;
        }
      }
    } catch {
      isAuthenticated = false;
    }
  }
  res.json({ ...status, isAuthenticated });
});

app.post('/api/admin/setup', (req, res) => {
  const password = req.body?.password;
  const result = claimAdminPasscode(password);
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  const token = signToken({ sub: 'admin', role: 'admin', name: 'Administrator' });
  res.json({ ok: true, token });
});

app.post('/api/admin/login', (req, res) => {
  const password = req.body?.password;
  if (typeof password !== 'string' || !password) {
    res.status(400).json({ error: 'PASSWORD_REQUIRED' });
    return;
  }
  const status = getAdminAuthStatus();
  if (status.needsSetup) {
    res.status(409).json({ error: 'ADMIN_SETUP_REQUIRED' });
    return;
  }
  if (!verifyAdminPasscode(password)) {
    res.status(401).json({ error: 'INVALID_ADMIN_PASSWORD' });
    return;
  }
  const token = signToken({ sub: 'admin', role: 'admin', name: 'Administrator' });
  res.json({ ok: true, token });
});

// Protected Admin Dashboard Routes
app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const totalUsers = (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c;
  const totalDiseases = (db.prepare('SELECT COUNT(*) as c FROM diseases').get() as { c: number }).c;
  const totalArticles = (db.prepare('SELECT COUNT(*) as c FROM articles').get() as { c: number }).c;
  const totalFacilities = (db.prepare('SELECT COUNT(*) as c FROM facilities').get() as { c: number }).c;
  const totalSchemes = (db.prepare('SELECT COUNT(*) as c FROM schemes').get() as { c: number }).c;
  const totalFeedback = (db.prepare('SELECT COUNT(*) as c FROM feedback').get() as { c: number }).c;
  const pendingFeedback = (db.prepare("SELECT COUNT(*) as c FROM feedback WHERE status = 'pending'").get() as { c: number }).c;

  const users = db.prepare('SELECT id, name, email, mobile, village, district, language, role, created_at FROM users ORDER BY created_at DESC LIMIT 100').all();
  const feedback = db.prepare('SELECT * FROM feedback ORDER BY created_at DESC LIMIT 100').all();

  res.json({
    counts: {
      users: totalUsers,
      diseases: totalDiseases,
      articles: totalArticles,
      facilities: totalFacilities,
      schemes: totalSchemes,
      feedback: totalFeedback,
      pendingFeedback,
    },
    users,
    feedback,
  });
});

// Admin Diseases CRUD
app.post('/api/admin/diseases', requireAdmin, (req, res) => {
  const b = req.body ?? {};
  if (!isNonEmptyString(b.name_en, 160) || !isNonEmptyString(b.name_mr, 160)) {
    res.status(400).json({ error: 'NAME_REQUIRED' });
    return;
  }
  const id = `dis_${crypto.randomUUID().slice(0, 8)}`;
  const slug = cleanStr(b.slug || b.name_en, 80).toLowerCase().replace(/[^a-z0-9]+/g, '-') || id;
  const updated = new Date().toISOString().slice(0, 10);

  db.prepare(`
    INSERT INTO diseases (
      id, slug, category, name_mr, name_hi, name_en, intro_mr, intro_hi, intro_en,
      symptoms_mr, symptoms_hi, symptoms_en, causes_mr, causes_hi, causes_en,
      prevention_mr, prevention_hi, prevention_en, guidance_mr, guidance_hi, guidance_en,
      consult_mr, consult_hi, consult_en, first_aid_mr, first_aid_hi, first_aid_en,
      not_to_do_mr, not_to_do_hi, not_to_do_en, source, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, slug, cleanStr(b.category, 60) || 'seasonal',
    cleanStr(b.name_mr, 200), cleanStr(b.name_hi || b.name_mr, 200), cleanStr(b.name_en, 200),
    cleanStr(b.intro_mr, 1500), cleanStr(b.intro_hi || b.intro_mr, 1500), cleanStr(b.intro_en, 1500),
    cleanStr(b.symptoms_mr, 1500), cleanStr(b.symptoms_hi || b.symptoms_mr, 1500), cleanStr(b.symptoms_en, 1500),
    cleanStr(b.causes_mr, 1500), cleanStr(b.causes_hi || b.causes_mr, 1500), cleanStr(b.causes_en, 1500),
    cleanStr(b.prevention_mr, 1500), cleanStr(b.prevention_hi || b.prevention_mr, 1500), cleanStr(b.prevention_en, 1500),
    cleanStr(b.guidance_mr, 1500), cleanStr(b.guidance_hi || b.guidance_mr, 1500), cleanStr(b.guidance_en, 1500),
    cleanStr(b.consult_mr, 1500), cleanStr(b.consult_hi || b.consult_mr, 1500), cleanStr(b.consult_en, 1500),
    cleanStr(b.first_aid_mr, 1500), cleanStr(b.first_aid_hi || b.first_aid_mr, 1500), cleanStr(b.first_aid_en, 1500),
    cleanStr(b.not_to_do_mr, 1500), cleanStr(b.not_to_do_hi || b.not_to_do_mr, 1500), cleanStr(b.not_to_do_en, 1500),
    cleanStr(b.source, 200) || 'AarogyaSathi Medical Board / NHM', updated
  );
  res.status(201).json({ ok: true, id });
});

app.put('/api/admin/diseases/:id', requireAdmin, (req, res) => {
  const b = req.body ?? {};
  const updated = new Date().toISOString().slice(0, 10);
  const info = db.prepare(`
    UPDATE diseases SET
      category = COALESCE(NULLIF(?, ''), category),
      name_mr = ?, name_hi = ?, name_en = ?,
      intro_mr = ?, intro_hi = ?, intro_en = ?,
      symptoms_mr = ?, symptoms_hi = ?, symptoms_en = ?,
      prevention_mr = ?, prevention_hi = ?, prevention_en = ?,
      consult_mr = ?, consult_hi = ?, consult_en = ?,
      source = COALESCE(NULLIF(?, ''), source),
      updated_at = ?
    WHERE id = ?
  `).run(
    cleanStr(b.category, 60),
    cleanStr(b.name_mr, 200), cleanStr(b.name_hi || b.name_mr, 200), cleanStr(b.name_en, 200),
    cleanStr(b.intro_mr, 1500), cleanStr(b.intro_hi || b.intro_mr, 1500), cleanStr(b.intro_en, 1500),
    cleanStr(b.symptoms_mr, 1500), cleanStr(b.symptoms_hi || b.symptoms_mr, 1500), cleanStr(b.symptoms_en, 1500),
    cleanStr(b.prevention_mr, 1500), cleanStr(b.prevention_hi || b.prevention_mr, 1500), cleanStr(b.prevention_en, 1500),
    cleanStr(b.consult_mr, 1500), cleanStr(b.consult_hi || b.consult_mr, 1500), cleanStr(b.consult_en, 1500),
    cleanStr(b.source, 200),
    updated,
    req.params.id
  );
  if (info.changes === 0) {
    res.status(404).json({ error: 'NOT_FOUND' });
    return;
  }
  res.json({ ok: true });
});

app.delete('/api/admin/diseases/:id', requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM diseases WHERE id = ?').run(req.params.id);
  res.json({ ok: info.changes > 0 });
});

// Admin Articles CRUD
app.post('/api/admin/articles', requireAdmin, (req, res) => {
  const b = req.body ?? {};
  if (!isNonEmptyString(b.title_en, 200) && !isNonEmptyString(b.title_mr, 200)) {
    res.status(400).json({ error: 'TITLE_REQUIRED' });
    return;
  }
  const id = `art_${crypto.randomUUID().slice(0, 8)}`;
  const updated = new Date().toISOString().slice(0, 10);
  db.prepare(`
    INSERT INTO articles (
      id, category, title_mr, title_hi, title_en, summary_mr, summary_hi, summary_en,
      content_mr, content_hi, content_en, image_url, resource_type, read_minutes, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, cleanStr(b.category, 60) || 'preventive',
    cleanStr(b.title_mr, 200), cleanStr(b.title_hi || b.title_mr, 200), cleanStr(b.title_en || b.title_mr, 200),
    cleanStr(b.summary_mr, 500), cleanStr(b.summary_hi || b.summary_mr, 500), cleanStr(b.summary_en || b.summary_mr, 500),
    cleanStr(b.content_mr, 4000), cleanStr(b.content_hi || b.content_mr, 4000), cleanStr(b.content_en || b.content_mr, 4000),
    cleanStr(b.image_url, 300), cleanStr(b.resource_type, 40) || 'article',
    Number(b.read_minutes) || 4, updated
  );
  res.status(201).json({ ok: true, id });
});

app.delete('/api/admin/articles/:id', requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM articles WHERE id = ?').run(req.params.id);
  res.json({ ok: info.changes > 0 });
});

// Admin Facilities CRUD
function parseOptionalCoords(rawLat: unknown, rawLng: unknown, explicitVerified: unknown): { lat: number | null; lng: number | null; coordsVerified: number } {
  const latStr = rawLat === null || rawLat === undefined ? '' : String(rawLat).trim();
  const lngStr = rawLng === null || rawLng === undefined ? '' : String(rawLng).trim();
  if (!latStr || !lngStr) {
    return { lat: null, lng: null, coordsVerified: 0 };
  }
  const latNum = Number(latStr);
  const lngNum = Number(lngStr);
  if (!Number.isFinite(latNum) || !Number.isFinite(lngNum) || latNum < -90 || latNum > 90 || lngNum < -180 || lngNum > 180) {
    return { lat: null, lng: null, coordsVerified: 0 };
  }
  const verified = explicitVerified === false || explicitVerified === 0 || explicitVerified === '0' ? 0 : 1;
  return { lat: latNum, lng: lngNum, coordsVerified: verified };
}

app.post('/api/admin/facilities', requireAdmin, (req, res) => {
  const b = req.body ?? {};
  if (!isNonEmptyString(b.name_en, 200) && !isNonEmptyString(b.name_mr, 200)) {
    res.status(400).json({ error: 'FACILITY_NAME_REQUIRED' });
    return;
  }
  const id = `fac_${crypto.randomUUID().slice(0, 8)}`;
  const { lat, lng, coordsVerified } = parseOptionalCoords(b.lat, b.lng, b.coords_verified);
  db.prepare(`
    INSERT INTO facilities (
      id, type, name_mr, name_hi, name_en, city, locality, district, taluka,
      address_mr, address_hi, address_en, phone, timings,
      services_mr, services_hi, services_en, emergency_24x7, lat, lng, coords_verified
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    cleanStr(b.type, 40) || 'private',
    cleanStr(b.name_mr || b.name_en, 200),
    cleanStr(b.name_hi || b.name_mr || b.name_en, 200),
    cleanStr(b.name_en || b.name_mr, 200),
    cleanStr(b.city, 80) || 'Shegaon',
    cleanStr(b.locality, 120),
    cleanStr(b.district, 80) || 'Buldhana',
    cleanStr(b.taluka, 80) || 'Shegaon',
    cleanStr(b.address_mr || b.address_en, 300),
    cleanStr(b.address_hi || b.address_mr || b.address_en, 300),
    cleanStr(b.address_en || b.address_mr, 300),
    cleanStr(b.phone, 80),
    cleanStr(b.timings, 160),
    cleanStr(b.services_mr || b.services_en, 500),
    cleanStr(b.services_hi || b.services_mr || b.services_en, 500),
    cleanStr(b.services_en || b.services_mr, 500),
    b.emergency_24x7 ? 1 : 0,
    lat,
    lng,
    coordsVerified
  );
  res.status(201).json({ ok: true, id });
});

app.put('/api/admin/facilities/:id', requireAdmin, (req, res) => {
  const b = req.body ?? {};
  if (!isNonEmptyString(b.name_en, 200) && !isNonEmptyString(b.name_mr, 200)) {
    res.status(400).json({ error: 'FACILITY_NAME_REQUIRED' });
    return;
  }
  const { lat, lng, coordsVerified } = parseOptionalCoords(b.lat, b.lng, b.coords_verified);
  const info = db.prepare(`
    UPDATE facilities SET
      type = ?,
      name_mr = ?,
      name_hi = ?,
      name_en = ?,
      city = ?,
      locality = ?,
      district = ?,
      taluka = ?,
      address_mr = ?,
      address_hi = ?,
      address_en = ?,
      phone = ?,
      timings = ?,
      services_mr = ?,
      services_hi = ?,
      services_en = ?,
      emergency_24x7 = ?,
      lat = ?,
      lng = ?,
      coords_verified = ?
    WHERE id = ?
  `).run(
    cleanStr(b.type, 40) || 'private',
    cleanStr(b.name_mr || b.name_en, 200),
    cleanStr(b.name_hi || b.name_mr || b.name_en, 200),
    cleanStr(b.name_en || b.name_mr, 200),
    cleanStr(b.city, 80) || 'Shegaon',
    cleanStr(b.locality, 120),
    cleanStr(b.district, 80) || 'Buldhana',
    cleanStr(b.taluka, 80) || 'Shegaon',
    cleanStr(b.address_mr || b.address_en, 300),
    cleanStr(b.address_hi || b.address_mr || b.address_en, 300),
    cleanStr(b.address_en || b.address_mr, 300),
    cleanStr(b.phone, 80),
    cleanStr(b.timings, 160),
    cleanStr(b.services_mr || b.services_en, 500),
    cleanStr(b.services_hi || b.services_mr || b.services_en, 500),
    cleanStr(b.services_en || b.services_mr, 500),
    b.emergency_24x7 ? 1 : 0,
    lat,
    lng,
    coordsVerified,
    req.params.id
  );
  if (info.changes === 0) {
    res.status(404).json({ error: 'NOT_FOUND' });
    return;
  }
  res.json({ ok: true });
});

app.delete('/api/admin/facilities/:id', requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM facilities WHERE id = ?').run(req.params.id);
  res.json({ ok: info.changes > 0 });
});

// Admin Schemes CRUD
app.post('/api/admin/schemes', requireAdmin, (req, res) => {
  const b = req.body ?? {};
  if (!isNonEmptyString(b.name_en, 200) && !isNonEmptyString(b.name_mr, 200)) {
    res.status(400).json({ error: 'SCHEME_NAME_REQUIRED' });
    return;
  }
  const id = `sch_${crypto.randomUUID().slice(0, 8)}`;
  const rawUrl = cleanStr(b.official_url, 300) || 'https://nhm.gov.in';
  const safeUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : 'https://nhm.gov.in';
  db.prepare(`
    INSERT INTO schemes (
      id, category, name_mr, name_hi, name_en, purpose_mr, purpose_hi, purpose_en,
      eligibility_mr, eligibility_hi, eligibility_en, benefits_mr, benefits_hi, benefits_en,
      documents_mr, documents_hi, documents_en, apply_mr, apply_hi, apply_en, helpline, official_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, cleanStr(b.category, 60) || 'family',
    cleanStr(b.name_mr, 200), cleanStr(b.name_hi || b.name_mr, 200), cleanStr(b.name_en || b.name_mr, 200),
    cleanStr(b.purpose_mr, 600), cleanStr(b.purpose_hi || b.purpose_mr, 600), cleanStr(b.purpose_en || b.purpose_mr, 600),
    cleanStr(b.eligibility_mr, 600), cleanStr(b.eligibility_hi || b.eligibility_mr, 600), cleanStr(b.eligibility_en || b.eligibility_mr, 600),
    cleanStr(b.benefits_mr, 600), cleanStr(b.benefits_hi || b.benefits_mr, 600), cleanStr(b.benefits_en || b.benefits_mr, 600),
    cleanStr(b.documents_mr, 400) || 'आधार कार्ड', cleanStr(b.documents_hi, 400) || 'आधार कार्ड', cleanStr(b.documents_en, 400) || 'Aadhaar Card',
    cleanStr(b.apply_mr, 500), cleanStr(b.apply_hi || b.apply_mr, 500), cleanStr(b.apply_en || b.apply_mr, 500),
    cleanStr(b.helpline, 60) || '104', safeUrl
  );
  res.status(201).json({ ok: true, id });
});

app.delete('/api/admin/schemes/:id', requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM schemes WHERE id = ?').run(req.params.id);
  res.json({ ok: info.changes > 0 });
});

// Admin Feedback management
app.put('/api/admin/feedback/:id', requireAdmin, (req, res) => {
  const status = ['pending', 'reviewed', 'resolved'].includes(req.body?.status) ? req.body.status : 'reviewed';
  const adminNote = cleanStr(req.body?.admin_note, 500);
  const info = db.prepare('UPDATE feedback SET status = ?, admin_note = ? WHERE id = ?').run(status, adminNote, req.params.id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'NOT_FOUND' });
    return;
  }
  res.json({ ok: true });
});

app.delete('/api/admin/feedback/:id', requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM feedback WHERE id = ?').run(req.params.id);
  res.json({ ok: info.changes > 0 });
});

// Admin Website Content Management
app.put('/api/admin/content', requireAdmin, (req, res) => {
  const b = req.body ?? {};
  const existingRaw = getConfigValue('site_content');
  const current = existingRaw ? JSON.parse(existingRaw) : { ...DEFAULT_SITE_CONTENT };
  const updated = {
    ...current,
    announcement_mr: cleanStr(b.announcement_mr, 600) || current.announcement_mr,
    announcement_hi: cleanStr(b.announcement_hi, 600) || current.announcement_hi,
    announcement_en: cleanStr(b.announcement_en, 600) || current.announcement_en,
    hero_title_mr: cleanStr(b.hero_title_mr, 200) || current.hero_title_mr,
    hero_title_hi: cleanStr(b.hero_title_hi, 200) || current.hero_title_hi,
    hero_title_en: cleanStr(b.hero_title_en, 200) || current.hero_title_en,
    hero_subtitle_mr: cleanStr(b.hero_subtitle_mr, 500) || current.hero_subtitle_mr,
    hero_subtitle_hi: cleanStr(b.hero_subtitle_hi, 500) || current.hero_subtitle_hi,
    hero_subtitle_en: cleanStr(b.hero_subtitle_en, 500) || current.hero_subtitle_en,
  };
  setConfigValue('site_content', JSON.stringify(updated));
  res.json({ ok: true, content: updated });
});

// Start server with Vite dev middleware or static dist serving
async function startServer() {
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`AarogyaSathi server running on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
