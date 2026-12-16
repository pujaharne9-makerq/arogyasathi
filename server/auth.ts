import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { db, getConfigValue, setConfigValue } from './db.ts';

const TOKEN_SECRET = process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
  ? process.env.SESSION_SECRET
  : crypto.randomBytes(32).toString('hex');

export interface TokenPayload {
  sub: string;
  role: 'user' | 'admin';
  name: string;
  exp: number;
}

export interface AuthedRequest extends Request {
  auth?: TokenPayload;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

export function hashSimple(input: string): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}

export function signToken(payload: Omit<TokenPayload, 'exp'>, ttlMs = 1000 * 60 * 60 * 24 * 7): string {
  const full: TokenPayload = { ...payload, exp: Date.now() + ttlMs };
  const body = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const [body, sig] = token.split('.');
    if (!body || !sig) return null;
    const expectedSig = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'AUTH_REQUIRED' });
    return;
  }
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'INVALID_OR_EXPIRED_TOKEN' });
    return;
  }
  req.auth = payload;
  next();
}

export function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'ADMIN_AUTH_REQUIRED' });
    return;
  }
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'admin') {
    res.status(403).json({ error: 'ADMIN_ACCESS_DENIED' });
    return;
  }
  req.auth = payload;
  next();
}

export function validatePasswordStrength(password: string): string | null {
  if (typeof password !== 'string' || password.length < 8) {
    return 'PASSWORD_TOO_SHORT';
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'PASSWORD_NEEDS_LETTER_AND_NUMBER';
  }
  return null;
}

export function getAdminAuthStatus() {
  const envPass = (process.env.ADMIN_PASSCODE || '').trim();
  const storedHash = getConfigValue('admin_passcode_hash');
  return {
    envConfigured: envPass.length > 0,
    claimed: Boolean(storedHash),
    needsSetup: envPass.length === 0 && !storedHash,
  };
}

export function verifyAdminPasscode(candidate: string): boolean {
  const envPass = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPass.length > 0) {
    const a = Buffer.from(hashSimple(candidate));
    const b = Buffer.from(hashSimple(envPass));
    return crypto.timingSafeEqual(a, b);
  }
  const storedHash = getConfigValue('admin_passcode_hash');
  if (!storedHash) return false;
  return verifyPassword(candidate, storedHash);
}

export function claimAdminPasscode(password: string): { ok: boolean; error?: string } {
  const status = getAdminAuthStatus();
  if (!status.needsSetup) {
    return { ok: false, error: 'ADMIN_ALREADY_CONFIGURED' };
  }
  const strengthErr = validatePasswordStrength(password);
  if (strengthErr) {
    return { ok: false, error: strengthErr };
  }
  const hash = hashPassword(password);
  setConfigValue('admin_passcode_hash', hash);
  return { ok: true };
}

export function sanitizeUser(row: Record<string, unknown>) {
  return {
    id: row.id,
    name: row.name,
    email: row.email || '',
    mobile: row.mobile || '',
    village: row.village || '',
    district: row.district || '',
    language: row.language || 'mr',
    role: row.role || 'user',
    created_at: row.created_at,
  };
}

export function getUserById(id: string) {
  return db.prepare('SELECT id, name, email, mobile, village, district, language, role, created_at FROM users WHERE id = ?').get(id) as Record<string, unknown> | undefined;
}
