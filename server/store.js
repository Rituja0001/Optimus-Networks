import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'broadband-db.json');

export const DEFAULT_PRICING_ROWS = [
  { id: '1-160/30', term: 1, tier: '160/30', supplierRef: 'VH-1', mrc: 40, nrcNew: 100, nrcMigrate: 25, kitNrc: 75 },
  { id: '1-550/75', term: 1, tier: '550/75', supplierRef: 'VH-1', mrc: 50, nrcNew: 100, nrcMigrate: 25, kitNrc: 75 },
  { id: '1-1000/115', term: 1, tier: '1000/115', supplierRef: 'VH-1', mrc: 55, nrcNew: 100, nrcMigrate: 25, kitNrc: 150 },
  { id: '1-1800/120', term: 1, tier: '1800/120', supplierRef: 'EL-1', mrc: 60, nrcNew: 150, nrcMigrate: 150, kitNrc: 150 },
  { id: '1-SoGEA 80/20', term: 1, tier: 'SoGEA 80/20', supplierRef: 'VH-1', mrc: 35, nrcNew: 100, nrcMigrate: 25, kitNrc: 125 },
];

export const DEFAULT_ADDONS = {
  wifiRouter: {
    id: 'wifiRouter',
    name: 'WiFi 7 Router',
    description: "Pre-configured by our engineers, so you're online the moment you plug it in.",
    priceExVat: 75,
    billingType: 'one-off',
  },
  backup5g: {
    id: 'backup5g',
    name: '5G Backup',
    description: 'Unlimited data SIM across Three, Vodafone, O2 and EE, so coverage is never an issue.',
    priceExVat: 35,
    billingType: 'monthly',
  },
};

export const DEFAULT_SETTINGS = {
  supplierMode: 'elite', // 'elite' (live api.elite.net.uk) | 'sample' (captured Elite 1.2.4 responses)
  eliteBaseUrl: 'https://api.elite.net.uk',
  itsBaseUrl: '',
  paymentMode: 'test', // 'test' | 'live'
  vatRate: 0.2,
  rateLimit: {
    maxPerHour: 10,
    maxPerDay: 30,
    cacheTtlHours: 24,
  },
  captcha: {
    provider: 'none', // 'none' | 'turnstile' | 'recaptcha_v3'
    siteKey: '',
  },
  awin: {
    enabled: true,
    merchantId: '131537',
    masterTagCode: 'https://www.dwin1.com/131537.js',
    conversionTagCode: '',
  },
  salesEmail: 'salesteam@optimusnetworks.co.uk',
  bacs: {
    enabled: true,
    accountName: 'Optimus Networks Ltd',
    bankName: '',
    sortCode: '',
    accountNumber: '',
    instructions:
      'Please transfer the total amount using your order reference as the payment reference so our accounts team can match your payment quickly.',
  },
  termsHighlight: 'All broadband packages are sold on a Monthly Rolling contract subject to line check and Openreach survey.',
};

function createInitialDb() {
  return {
    version: 2,
    pricing: DEFAULT_PRICING_ROWS,
    addons: DEFAULT_ADDONS,
    settings: DEFAULT_SETTINGS,
    eliteQuota: {
      remaining: null,
      periodTotal: 1000,
      updatedAt: null,
      lowAlertSentAt: null,
    },
    cache: {
      addresses: {},
      availability: {},
    },
    rateLimits: {},
    checks: [],
    leads: [],
    orders: [],
    emailLogs: [],
    webhookLogs: [],
    trash: [],
    notifications: [],
  };
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadDb() {
  ensureDataDir();
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDb();
    saveDb(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    const existingPricing = Array.isArray(parsed.pricing) ? parsed.pricing : DEFAULT_PRICING_ROWS;
    const mergedPricing = [...existingPricing];
    for (const defRow of DEFAULT_PRICING_ROWS) {
      if (!mergedPricing.some((r) => Number(r.term) === Number(defRow.term) && r.tier === defRow.tier)) {
        mergedPricing.push(defRow);
      }
    }

    const rawMode = parsed.settings?.supplierMode;
    const normalizedMode = rawMode === 'elite' ? 'elite' : 'sample';
    const rawEliteUrl = String(parsed.settings?.eliteBaseUrl || DEFAULT_SETTINGS.eliteBaseUrl).replace(/\/api\/v[0-9.]+$/i, '');

    return {
      ...createInitialDb(),
      ...parsed,
      version: 2,
      pricing: mergedPricing,
      addons: { ...DEFAULT_ADDONS, ...(parsed.addons || {}) },
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings || {}),
        supplierMode: normalizedMode,
        eliteBaseUrl: rawEliteUrl,
        rateLimit: { ...DEFAULT_SETTINGS.rateLimit, ...(parsed.settings?.rateLimit || {}) },
        captcha: { ...DEFAULT_SETTINGS.captcha, ...(parsed.settings?.captcha || {}) },
        awin: { ...DEFAULT_SETTINGS.awin, ...(parsed.settings?.awin || {}) },
        bacs: { ...DEFAULT_SETTINGS.bacs, ...(parsed.settings?.bacs || {}) },
      },
      eliteQuota: {
        remaining: null,
        periodTotal: 1000,
        updatedAt: null,
        lowAlertSentAt: null,
        ...(parsed.eliteQuota || {}),
      },
      cache: {
        addresses: parsed.cache?.addresses || {},
        availability: parsed.cache?.availability || {},
      },
      trash: Array.isArray(parsed.trash) ? parsed.trash : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
    };
  } catch (err) {
    console.error('Failed to read broadband-db.json, recovering:', err);
    const initial = createInitialDb();
    saveDb(initial);
    return initial;
  }
}

export function saveDb(db) {
  ensureDataDir();
  const tmpPath = `${DB_PATH}.tmp.${process.pid}`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

export function updateDb(mutator) {
  const db = loadDb();
  const result = mutator(db);
  saveDb(db);
  return result !== undefined ? result : db;
}

export function pushNotification(draft, { type = 'info', title, message, targetTab = 'dashboard', targetId = null }) {
  draft.notifications = Array.isArray(draft.notifications) ? draft.notifications : [];
  draft.notifications.unshift({
    id: `ntf_${crypto.randomBytes(6).toString('hex')}`,
    type,
    title,
    message,
    targetTab,
    targetId,
    read: false,
    createdAt: new Date().toISOString(),
  });
  if (draft.notifications.length > 200) {
    draft.notifications.length = 200;
  }
}

export function getPublicPricingPayload(db) {
  return {
    rows: db.pricing.map(({ id, term, tier, mrc, nrcNew, nrcMigrate, kitNrc }) => ({
      id,
      term,
      tier,
      mrc,
      nrcNew,
      nrcMigrate,
      kitNrc: kitNrc ?? db.addons?.wifiRouter?.priceExVat ?? 75,
    })),
    addons: db.addons,
    vatRate: db.settings.vatRate ?? 0.2,
    termsHighlight: db.settings.termsHighlight,
  };
}

export function getSecretStatus() {
  return {
    eliteConfigured: Boolean(process.env.ELITE_API_USER && process.env.ELITE_API_PASS),
    itsConfigured: Boolean(process.env.ITS_API_KEY || process.env.ITS_API_TOKEN),
    stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
    stripeWebhookConfigured: Boolean(process.env.STRIPE_WEBHOOK_SECRET),
    paypalConfigured: Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET),
    paypalEnv: process.env.PAYPAL_ENV || 'sandbox',
    brevoConfigured: Boolean(process.env.VITE_BREVO_API_KEY || process.env.BREVO_API_KEY),
    captchaSecretConfigured: Boolean(process.env.TURNSTILE_SECRET_KEY || process.env.RECAPTCHA_SECRET_KEY),
  };
}
