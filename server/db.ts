import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'aarogyasathi.db');
export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE,
    mobile TEXT UNIQUE,
    village TEXT DEFAULT '',
    district TEXT DEFAULT '',
    language TEXT DEFAULT 'mr',
    password_hash TEXT,
    role TEXT NOT NULL DEFAULT 'user',
    reset_token_hash TEXT,
    reset_expires INTEGER,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS otp_challenges (
    mobile TEXT PRIMARY KEY,
    code_hash TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS admin_config (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS diseases (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL,
    name_mr TEXT NOT NULL,
    name_hi TEXT NOT NULL,
    name_en TEXT NOT NULL,
    intro_mr TEXT NOT NULL,
    intro_hi TEXT NOT NULL,
    intro_en TEXT NOT NULL,
    symptoms_mr TEXT NOT NULL,
    symptoms_hi TEXT NOT NULL,
    symptoms_en TEXT NOT NULL,
    causes_mr TEXT NOT NULL,
    causes_hi TEXT NOT NULL,
    causes_en TEXT NOT NULL,
    prevention_mr TEXT NOT NULL,
    prevention_hi TEXT NOT NULL,
    prevention_en TEXT NOT NULL,
    guidance_mr TEXT NOT NULL,
    guidance_hi TEXT NOT NULL,
    guidance_en TEXT NOT NULL,
    consult_mr TEXT NOT NULL,
    consult_hi TEXT NOT NULL,
    consult_en TEXT NOT NULL,
    first_aid_mr TEXT NOT NULL,
    first_aid_hi TEXT NOT NULL,
    first_aid_en TEXT NOT NULL,
    not_to_do_mr TEXT NOT NULL,
    not_to_do_hi TEXT NOT NULL,
    not_to_do_en TEXT NOT NULL,
    source TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS articles (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    title_mr TEXT NOT NULL,
    title_hi TEXT NOT NULL,
    title_en TEXT NOT NULL,
    summary_mr TEXT NOT NULL,
    summary_hi TEXT NOT NULL,
    summary_en TEXT NOT NULL,
    content_mr TEXT NOT NULL,
    content_hi TEXT NOT NULL,
    content_en TEXT NOT NULL,
    image_url TEXT DEFAULT '',
    resource_type TEXT DEFAULT 'article',
    downloadable_text_mr TEXT DEFAULT '',
    downloadable_text_hi TEXT DEFAULT '',
    downloadable_text_en TEXT DEFAULT '',
    read_minutes INTEGER DEFAULT 4,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS facilities (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    name_mr TEXT NOT NULL,
    name_hi TEXT NOT NULL,
    name_en TEXT NOT NULL,
    city TEXT NOT NULL DEFAULT 'Shegaon',
    locality TEXT NOT NULL DEFAULT '',
    district TEXT NOT NULL,
    taluka TEXT NOT NULL,
    address_mr TEXT NOT NULL,
    address_hi TEXT NOT NULL,
    address_en TEXT NOT NULL,
    phone TEXT NOT NULL,
    timings TEXT NOT NULL,
    services_mr TEXT NOT NULL,
    services_hi TEXT NOT NULL,
    services_en TEXT NOT NULL,
    emergency_24x7 INTEGER DEFAULT 0,
    lat REAL,
    lng REAL,
    coords_verified INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS schemes (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    name_mr TEXT NOT NULL,
    name_hi TEXT NOT NULL,
    name_en TEXT NOT NULL,
    purpose_mr TEXT NOT NULL,
    purpose_hi TEXT NOT NULL,
    purpose_en TEXT NOT NULL,
    eligibility_mr TEXT NOT NULL,
    eligibility_hi TEXT NOT NULL,
    eligibility_en TEXT NOT NULL,
    benefits_mr TEXT NOT NULL,
    benefits_hi TEXT NOT NULL,
    benefits_en TEXT NOT NULL,
    documents_mr TEXT NOT NULL,
    documents_hi TEXT NOT NULL,
    documents_en TEXT NOT NULL,
    apply_mr TEXT NOT NULL,
    apply_hi TEXT NOT NULL,
    apply_en TEXT NOT NULL,
    helpline TEXT DEFAULT '',
    official_url TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS feedback (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    name TEXT NOT NULL,
    contact TEXT NOT NULL,
    village TEXT DEFAULT '',
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    consent_given INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'pending',
    admin_note TEXT DEFAULT '',
    created_at TEXT NOT NULL
  );
`);

const facilityCols = db.prepare('PRAGMA table_info(facilities)').all() as Array<{ name: string; notnull: number }>;
const hasCity = facilityCols.some((c) => c.name === 'city');
const hasLocality = facilityCols.some((c) => c.name === 'locality');
const hasCoordsVerified = facilityCols.some((c) => c.name === 'coords_verified');
const latCol = facilityCols.find((c) => c.name === 'lat');

if (!hasCity || !hasLocality || !hasCoordsVerified || (latCol && latCol.notnull === 1)) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS facilities_new (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      name_mr TEXT NOT NULL,
      name_hi TEXT NOT NULL,
      name_en TEXT NOT NULL,
      city TEXT NOT NULL DEFAULT 'Shegaon',
      locality TEXT NOT NULL DEFAULT '',
      district TEXT NOT NULL,
      taluka TEXT NOT NULL,
      address_mr TEXT NOT NULL,
      address_hi TEXT NOT NULL,
      address_en TEXT NOT NULL,
      phone TEXT NOT NULL,
      timings TEXT NOT NULL,
      services_mr TEXT NOT NULL,
      services_hi TEXT NOT NULL,
      services_en TEXT NOT NULL,
      emergency_24x7 INTEGER DEFAULT 0,
      lat REAL,
      lng REAL,
      coords_verified INTEGER NOT NULL DEFAULT 0
    );
    INSERT INTO facilities_new (
      id, type, name_mr, name_hi, name_en, city, locality, district, taluka,
      address_mr, address_hi, address_en, phone, timings,
      services_mr, services_hi, services_en, emergency_24x7, lat, lng, coords_verified
    )
    SELECT
      id, type, name_mr, name_hi, name_en,
      ${hasCity ? "COALESCE(city, 'Shegaon')" : "'Shegaon'"},
      ${hasLocality ? "COALESCE(locality, '')" : "''"},
      district, taluka,
      address_mr, address_hi, address_en, phone, timings,
      services_mr, services_hi, services_en, emergency_24x7, lat, lng,
      ${hasCoordsVerified ? 'COALESCE(coords_verified, 0)' : '0'}
    FROM facilities;
    DROP TABLE facilities;
    ALTER TABLE facilities_new RENAME TO facilities;
  `);
}

export function getConfigValue(key: string): string | null {
  const row = db.prepare('SELECT value FROM admin_config WHERE key = ?').get(key) as { value: string } | undefined;
  return row ? row.value : null;
}

export function setConfigValue(key: string, value: string): void {
  db.prepare(`
    INSERT INTO admin_config (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `).run(key, value);
}
