import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const ADMIN_CONFIG_PATH = path.join(DATA_DIR, 'admin-auth.json');

function ensureAdminConfig() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  let existing = {};
  if (fs.existsSync(ADMIN_CONFIG_PATH)) {
    try {
      existing = JSON.parse(fs.readFileSync(ADMIN_CONFIG_PATH, 'utf8'));
    } catch {
      existing = {};
    }
  }
  const config = {
    email: process.env.ADMIN_EMAIL || existing.email || 'admin@optimusnetworks.co.uk',
    name: process.env.ADMIN_NAME || existing.name || 'Optimus Admin',
    password:
      process.env.ADMIN_PASSWORD ||
      existing.password ||
      crypto.randomBytes(18).toString('base64url'),
    tokenSecret:
      process.env.ADMIN_TOKEN_SECRET ||
      existing.tokenSecret ||
      crypto.randomBytes(32).toString('hex'),
  };
  if (
    !fs.existsSync(ADMIN_CONFIG_PATH) ||
    existing.email !== config.email ||
    existing.password !== config.password ||
    existing.tokenSecret !== config.tokenSecret
  ) {
    fs.writeFileSync(ADMIN_CONFIG_PATH, JSON.stringify(config, null, 2), { mode: 0o600 });
  }
  return config;
}

export function getAdminAuthConfig() {
  return ensureAdminConfig();
}

export function verifyAdminCredentials(emailInput, passwordInput) {
  const { email, password, name } = ensureAdminConfig();
  if (!emailInput || !passwordInput || typeof emailInput !== 'string' || typeof passwordInput !== 'string') {
    return null;
  }
  if (emailInput.trim().toLowerCase() !== email.trim().toLowerCase()) {
    return null;
  }
  const a = Buffer.from(passwordInput);
  const b = Buffer.from(password);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  return { email, name };
}

export function verifyAdminPassword(input) {
  const { password } = ensureAdminConfig();
  if (!input || typeof input !== 'string') return false;
  const a = Buffer.from(input);
  const b = Buffer.from(password);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createAdminSessionToken(adminUser) {
  const cfg = ensureAdminConfig();
  const payload = {
    role: 'admin',
    email: adminUser?.email || cfg.email,
    name: adminUser?.name || cfg.name,
    iat: Date.now(),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', cfg.tokenSecret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminSessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return false;
  const [encoded, sig] = token.split('.');
  const { tokenSecret } = ensureAdminConfig();
  const expected = crypto.createHmac('sha256', tokenSecret).update(encoded).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    return Boolean(payload.role === 'admin' && payload.exp > Date.now());
  } catch {
    return false;
  }
}

export function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      out[k] = decodeURIComponent(v);
    }
  }
  return out;
}

export function getOrCreateVisitorId(req, res) {
  const cookies = parseCookies(req);
  if (cookies.opt_vid && /^[a-zA-Z0-9_-]{12,64}$/.test(cookies.opt_vid)) {
    return cookies.opt_vid;
  }
  const vid = crypto.randomBytes(16).toString('hex');
  res.setHeader(
    'Set-Cookie',
    `opt_vid=${vid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}`
  );
  return vid;
}

export function checkHoneypot(body) {
  const candidates = [
    body?.honeypot,
    body?.website_url,
    body?.company_fax,
    body?.formMeta?.honeypot,
  ];
  return candidates.some((v) => typeof v === 'string' && v.trim().length > 0);
}

export async function verifyBotProtection({ body, ip, settings }) {
  if (checkHoneypot(body)) {
    return { ok: false, reason: 'bot_honeypot' };
  }

  const provider = settings?.captcha?.provider || 'none';
  const token = body?.captchaToken || '';

  if (provider === 'turnstile') {
    const secret = process.env.TURNSTILE_SECRET_KEY;
    if (!secret) {
      return { ok: false, reason: 'turnstile_secret_missing' };
    }
    if (!token) {
      return { ok: false, reason: 'captcha_missing' };
    }
    try {
      const form = new URLSearchParams({
        secret,
        response: token,
      });
      if (ip && ip !== 'unknown') {
        form.set('remoteip', ip);
      }
      const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        body: form,
      });
      const data = await r.json();
      if (!data.success) {
        return { ok: false, reason: 'captcha_failed' };
      }
      return { ok: true, status: 'turnstile_verified' };
    } catch {
      return { ok: false, reason: 'captcha_error' };
    }
  }

  if (provider === 'recaptcha_v3') {
    const secret = process.env.RECAPTCHA_SECRET_KEY;
    if (!secret) {
      return { ok: true, status: 'recaptcha_secret_missing' };
    }
    if (!token) {
      return { ok: false, reason: 'captcha_missing' };
    }
    try {
      const form = new URLSearchParams({
        secret,
        response: token,
        remoteip: ip,
      });
      const r = await fetch('https://www.google.com/recaptcha/api/siteverify', {
        method: 'POST',
        body: form,
      });
      const data = await r.json();
      if (!data.success || (typeof data.score === 'number' && data.score < 0.3)) {
        return { ok: false, reason: 'captcha_failed' };
      }
      return { ok: true, status: 'recaptcha_verified' };
    } catch {
      return { ok: false, reason: 'captcha_error' };
    }
  }

  return { ok: true, status: 'honeypot_only' };
}

export function enforceRateLimit(db, { ip, visitorId, maxPerHour = 10, maxPerDay = 30 }) {
  const now = Date.now();
  const oneHourAgo = now - 60 * 60 * 1000;
  const oneDayAgo = now - 24 * 60 * 60 * 1000;

  const keys = [`ip:${ip}`, `sid:${visitorId}`];
  for (const key of keys) {
    const existing = (db.rateLimits[key]?.timestamps || []).filter((ts) => ts > oneDayAgo);
    const hourCount = existing.filter((ts) => ts > oneHourAgo).length;
    if (hourCount >= maxPerHour) {
      db.rateLimits[key] = { timestamps: existing };
      return {
        allowed: false,
        reason: 'hourly_limit',
        message: `You have reached the maximum of ${maxPerHour} checks per hour. Please try again later or request a callback.`,
      };
    }
    if (existing.length >= maxPerDay) {
      db.rateLimits[key] = { timestamps: existing };
      return {
        allowed: false,
        reason: 'daily_limit',
        message: `You have reached the maximum of ${maxPerDay} checks per day. Please request a callback and our team will check for you.`,
      };
    }
    existing.push(now);
    db.rateLimits[key] = { timestamps: existing };
  }

  return { allowed: true };
}
