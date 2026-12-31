import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

import {
  loadDb,
  updateDb,
  pushNotification,
  getPublicPricingPayload,
  getSecretStatus,
} from './server/store.js';
import {
  getAdminAuthConfig,
  verifyAdminCredentials,
  createAdminSessionToken,
  verifyAdminSessionToken,
  getClientIp,
  parseCookies,
  getOrCreateVisitorId,
  checkHoneypot,
  verifyBotProtection,
  enforceRateLimit,
} from './server/security.js';
import {
  EliteSupplierAdapter,
  getSupplierAdapter,
  normalizePostcode,
  formatPostcode,
} from './server/suppliers.js';
import {
  sendSalesOrderEmail,
  sendCustomerOrderEmail,
  sendBacsPaymentConfirmedEmail,
  sendExitLeadEmail,
  sendLowQuotaAlertEmail,
} from './server/email.js';
import {
  createStripeCheckoutSession,
  retrieveStripeSession,
  retrieveStripeInvoice,
  verifyStripeWebhookSignature,
  createPayPalSubscription,
  getPayPalSubscription,
} from './server/payments.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.join(__dirname, '.env'));
loadEnvFile(path.join(__dirname, 'data', 'secrets.env'));

const PORT = Number(process.env.PORT || 8008);
const BREVO_API_KEY =
  process.env.BREVO_API_KEY ||
  process.env.VITE_BREVO_API_KEY ||
  '';

const UK_POSTCODE_REGEX = /^[A-Za-z]{1,2}[0-9][A-Za-z0-9]?\s*[0-9][A-Za-z]{2}$/;
let cachedOutboundIp = null;

async function getServerOutboundIp() {
  if (cachedOutboundIp) return cachedOutboundIp;
  try {
    const res = await fetch('https://api.ipify.org');
    if (res.ok) {
      cachedOutboundIp = (await res.text()).trim();
      return cachedOutboundIp;
    }
  } catch {
    // ignore
  }
  return 'Unknown';
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

function readRawBody(req, maxBytes = 2e6) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > maxBytes) {
        req.destroy();
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

async function readJsonBody(req) {
  const raw = await readRawBody(req);
  if (!raw) return {};
  return JSON.parse(raw);
}

function getOrigin(req) {
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'www.optimusnetworks.co.uk';
  return `${proto}://${host}`;
}

function requireAdmin(req, res) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!verifyAdminSessionToken(token)) {
    sendJson(res, 401, { error: 'Unauthorized' });
    return false;
  }
  return true;
}

function sanitizeOrderForCustomer(order) {
  if (!order) return null;
  return {
    orderRef: order.orderRef,
    status: order.status,
    paymentStatus: order.paymentStatus,
    paymentProvider: order.paymentProvider,
    customer: {
      fullName: order.customer.fullName,
      phone: order.customer.phone,
      email: order.customer.email,
      businessName: order.customer.businessName,
      installDate: order.customer.installDate,
    },
    address: {
      fullAddress: order.address.fullAddress,
      postcode: order.address.postcode,
    },
    selection: order.selection,
    technology: order.checkContext?.technology || (order.selection?.tier === 'SoGEA 80/20' ? 'SOGEA' : 'FTTP'),
    minimumActivationDate: order.checkContext?.minimumActivationDate || null,
    appointmentRequired: order.checkContext?.appointmentRequired || null,
    sogeaEstimate: order.checkContext?.sogeaEstimate || null,
    pricing: {
      mrcExVat: order.pricing.mrcExVat,
      addonsMonthlyExVat: order.pricing.addonsMonthlyExVat,
      nrcExVat: order.pricing.nrcExVat,
      addonsOneOffExVat: order.pricing.addonsOneOffExVat,
      monthlyExVat: order.pricing.monthlyExVat,
      oneOffExVat: order.pricing.oneOffExVat,
      todaySubtotalExVat: order.pricing.todaySubtotalExVat,
      todayVat: order.pricing.todayVat,
      todayTotalIncVat: order.pricing.todayTotalIncVat,
      monthlyVat: order.pricing.monthlyVat,
      monthlyTotalIncVat: order.pricing.monthlyTotalIncVat,
      vatRate: order.pricing.vatRate,
    },
    termsAcceptedAt: order.termsAcceptedAt,
    bacsMandate: order.bacsMandate
      ? {
          accountHolderName: order.bacsMandate.accountHolderName,
          bankName: order.bacsMandate.bankName || '',
          sortCodeMasked: `**-**-${String(order.bacsMandate.sortCode || '').slice(-2)}`,
          accountLast4: order.bacsMandate.accountLast4,
          mandateAcceptedAt: order.bacsMandate.mandateAcceptedAt,
        }
      : null,
    createdAt: order.createdAt,
  };
}

function generateOrderRef() {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(
    d.getUTCDate()
  ).padStart(2, '0')}`;
  const rnd = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `OPT-${ymd}-${rnd}`;
}

function evaluateUnmatchedOrder({
  currentProvider,
  customerWants,
  technology,
  hasOnt,
  hasWorkingAccessLine,
  hasExistingSogeaLine,
  installType,
}) {
  const cp = String(currentProvider || '').trim();
  const cw = String(customerWants || '').trim();

  if (!cp || /^not sure$/i.test(cp)) {
    return {
      status: 'Check',
      detail: 'Check — customer answered Not sure',
    };
  }

  if (/^none/i.test(cp)) {
    if (hasOnt || hasWorkingAccessLine || hasExistingSogeaLine) {
      return {
        status: 'UNMATCHED',
        detail: `UNMATCHED — Customer says no broadband at the address, but check found a fibre box or working line (priced as ${installType})`,
      };
    }
    return { status: 'Matched', detail: 'Matched' };
  }

  if (/take over/i.test(cw)) {
    if (['Virgin Media', 'Hyperoptic', 'Other'].includes(cp)) {
      return {
        status: 'UNMATCHED',
        detail: `UNMATCHED — Customer wants to take over a line from ${cp}, which is not on the Openreach network (priced as ${installType})`,
      };
    }
    if (technology === 'FTTP' && !hasOnt) {
      return {
        status: 'UNMATCHED',
        detail: 'UNMATCHED — Customer wants to take over an existing line, but check found no fibre box (full fibre) — priced as New install',
      };
    }
    if (technology === 'SOGEA' && !hasExistingSogeaLine) {
      return {
        status: 'UNMATCHED',
        detail: 'UNMATCHED — Customer wants to take over an existing line, but check found no existing line (SoGEA) — priced as New install',
      };
    }
  }

  return { status: 'Matched', detail: 'Matched' };
}

async function sendAwinS2sConversion(order, awinSettings) {
  const merchantId = String(awinSettings?.merchantId || '').trim();
  if (!awinSettings?.enabled || !merchantId || !order?.orderRef || order.awinS2s?.sent) {
    return null;
  }
  const amount = Number(order.pricing?.todaySubtotalExVat || 0).toFixed(2);
  const parts = `DEFAULT:${amount}`;
  const cks = String(order.awinAwc || '').trim();
  const params = new URLSearchParams({
    tt: 'ss',
    tv: '2',
    merchant: merchantId,
    amount,
    ch: 'aw',
    parts,
    vc: '',
    cr: 'GBP',
    ref: order.orderRef,
    cks,
    customeracquisition: '',
  });
  const url = `https://www.awin1.com/sread.php?${params.toString()}`;
  try {
    const resp = await fetch(url, { method: 'GET' });
    return {
      sent: resp.ok,
      statusCode: resp.status,
      awcUsed: Boolean(cks),
      sentAt: new Date().toISOString(),
    };
  } catch (err) {
    return {
      sent: false,
      statusCode: 0,
      error: err.message,
      awcUsed: Boolean(cks),
      sentAt: new Date().toISOString(),
    };
  }
}

async function finalizePaidOrder(orderRef, paymentMeta = {}) {
  let targetOrder = null;
  let shouldSendEmails = false;
  const isAwaitingBacs = Boolean(paymentMeta.awaitingBacs);

  updateDb((db) => {
    const order = db.orders.find((o) => o.orderRef === orderRef);
    if (!order) return;
    const alreadySent = Boolean(order.emails?.salesSent);
    order.paymentStatus = paymentMeta.paymentStatus || 'paid';
    if (!isAwaitingBacs && order.status === 'pending_payment') {
      order.status = 'confirmed';
    }
    if (paymentMeta.stripeSessionId) order.stripeSessionId = paymentMeta.stripeSessionId;
    if (paymentMeta.stripeSubscriptionId) order.stripeSubscriptionId = paymentMeta.stripeSubscriptionId;
    if (paymentMeta.stripeCustomerId) order.stripeCustomerId = paymentMeta.stripeCustomerId;
    if (paymentMeta.paypalSubscriptionId) order.paypalSubscriptionId = paymentMeta.paypalSubscriptionId;
    order.updatedAt = new Date().toISOString();
    targetOrder = JSON.parse(JSON.stringify(order));
    shouldSendEmails = !alreadySent;
  });

  if (targetOrder && shouldSendEmails) {
    const db = loadDb();
    const [salesRes, custRes, awinRes] = await Promise.all([
      sendSalesOrderEmail(targetOrder, db.settings.salesEmail),
      sendCustomerOrderEmail(targetOrder, db.settings.bacs),
      !isAwaitingBacs ? sendAwinS2sConversion(targetOrder, db.settings.awin) : Promise.resolve(null),
    ]);
    updateDb((d) => {
      const o = d.orders.find((item) => item.orderRef === orderRef);
      if (o) {
        o.emails = {
          salesSent: salesRes.ok,
          customerSent: custRes.ok,
          lastSentAt: new Date().toISOString(),
        };
        if (awinRes) o.awinS2s = awinRes;
      }
      pushNotification(d, {
        type: 'order',
        title: isAwaitingBacs
          ? `New BACS Order (${targetOrder.orderRef})`
          : `New Paid Order (${targetOrder.orderRef})`,
        message: `${targetOrder.customer?.fullName || 'Customer'} · ${targetOrder.selection?.tier || ''} · £${Number(targetOrder.pricing?.todayTotalIncVat || 0).toFixed(2)}${isAwaitingBacs ? ' (Awaiting BACS)' : ''}`,
        targetTab: 'orders',
        targetId: targetOrder.orderRef,
      });
    });
  }

  return loadDb().orders.find((o) => o.orderRef === orderRef) || null;
}

const ALLOWED_CORS_ORIGINS = new Set([
  'https://optimusnetworks.co.uk',
  'https://www.optimusnetworks.co.uk',
]);

const server = http.createServer(async (req, res) => {
  res.setHeader('Vary', 'Origin');
  const reqOrigin = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';

  if (reqOrigin) {
    if (!ALLOWED_CORS_ORIGINS.has(reqOrigin)) {
      return sendJson(res, 403, { error: 'CORS origin not allowed' });
    }
    res.setHeader('Access-Control-Allow-Origin', reqOrigin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, getOrigin(req));
  const pathname = parsedUrl.pathname;

  try {
    // Health check
    if (pathname === '/api/health') {
      return sendJson(res, 200, { status: 'ok' });
    }

    // Legacy homepage & modal contact lead endpoint (emails via Brevo + stores in Admin Form Leads)
    if (req.method === 'POST' && (pathname === '/api/send-lead' || pathname === '/api/send-lead/')) {
      const payload = await readJsonBody(req);
      const { formMeta, honeypot, website_url, company_fax, captchaToken, ...brevoPayload } = payload || {};
      const ip = getClientIp(req);
      const db = loadDb();

      const botCheck = await verifyBotProtection({
        body: { honeypot, website_url, company_fax, captchaToken, formMeta },
        ip,
        settings: db.settings,
      });
      if (!botCheck.ok) {
        return sendJson(res, 400, { error: 'Security check failed. Please refresh and try again.' });
      }

      const brevoRes = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'api-key': BREVO_API_KEY,
          'content-type': 'application/json',
        },
        body: JSON.stringify(brevoPayload),
      });
      const data = await brevoRes.json().catch(() => ({}));

      // Extract lead fields from formMeta or fallback HTML parsing
      const html = String(brevoPayload.htmlContent || '');
      const stripTags = (s) => String(s || '').replace(/<[^>]+>/g, '').trim();
      const sourceMatch = html.match(/Source:\s*<strong>(.*?)<\/strong>/i);
      const inferredSource =
        String(formMeta?.label || '').trim() ||
        (sourceMatch ? stripTags(sourceMatch[1]) : 'Contact sales');
      const inferredType =
        formMeta?.type ||
        (/optic/i.test(inferredSource)
          ? 'optic_demo'
          : /find out more/i.test(inferredSource)
          ? 'find_out_more'
          : 'contact_sales');

      const extractField = (label) => {
        const re = new RegExp(
          `<td[^>]*>${label}<\\/td>\\s*<td[^>]*>(.*?)<\\/td>`,
          'is'
        );
        const m = html.match(re);
        if (!m) return '';
        const val = stripTags(m[1]);
        return /not provided/i.test(val) ? '' : val;
      };

      const leadRecord = {
        id: `lead_${crypto.randomBytes(5).toString('hex')}`,
        type: inferredType,
        status: 'new',
        sourcePage: String(formMeta?.sourcePage || '/').trim(),
        sourceLabel: inferredSource,
        postcode: '',
        fullAddress: '',
        addressReferenceNumber: '',
        districtCode: '',
        readyForServiceDate: null,
        name: String(formMeta?.name || extractField('Name') || brevoPayload.replyTo?.name || 'Website Visitor').trim(),
        phone: String(formMeta?.phone || extractField('Phone number') || '').trim(),
        email: String(formMeta?.email || extractField('Email') || brevoPayload.replyTo?.email || '').trim(),
        company: String(formMeta?.company || extractField('Company name') || '').trim(),
        notes: String(formMeta?.notes || '').trim(),
        ip,
        emailSent: brevoRes.ok,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      updateDb((draft) => {
        draft.leads.unshift(leadRecord);
        if (draft.leads.length > 2000) draft.leads.length = 2000;
        pushNotification(draft, {
          type: 'lead',
          title: `New Lead (${inferredSource})`,
          message: `${leadRecord.name}${leadRecord.company ? ` · ${leadRecord.company}` : ''} · ${leadRecord.phone || leadRecord.email || ''}`,
          targetTab: 'leads',
          targetId: leadRecord.id,
        });
        draft.emailLogs.unshift({
          id: `eml_${crypto.randomBytes(6).toString('hex')}`,
          kind: inferredType,
          to: (brevoPayload.to || []).map((r) => r.email).join(', '),
          subject: brevoPayload.subject || 'New Website Lead',
          orderRef: null,
          leadId: leadRecord.id,
          ok: brevoRes.ok,
          statusCode: brevoRes.status,
          response: data,
          createdAt: new Date().toISOString(),
        });
        if (draft.emailLogs.length > 500) draft.emailLogs.length = 500;
      });

      return sendJson(res, brevoRes.status, data);
    }

    // Public site bot-protection & tracking config (never cached)
    if (req.method === 'GET' && pathname === '/api/site-config') {
      const db = loadDb();
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      return sendJson(res, 200, {
        captcha: db.settings.captcha,
        awin: {
          enabled: Boolean(db.settings.awin?.enabled),
          merchantId: db.settings.awin?.merchantId || '',
        },
      });
    }

    // Awin 1st-party click cookie setter (HttpOnly + Secure + 365d, shared across www and apex domain)
    if (req.method === 'GET' && pathname === '/api/awin/click') {
      const awc = String(parsedUrl.searchParams.get('awc') || '').trim();
      if (/^[A-Za-z0-9_.-]{8,200}$/.test(awc)) {
        res.setHeader(
          'Set-Cookie',
          `awc=${encodeURIComponent(awc)}; Domain=.optimusnetworks.co.uk; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`
        );
      }
      res.setHeader('Cache-Control', 'no-store');
      return sendJson(res, 200, { ok: Boolean(awc) });
    }

    // 1. Public Broadband Config & Pricing (no Supplier REF, never cached so Admin edits reflect live!)
    if (req.method === 'GET' && pathname === '/api/broadband/config') {
      const db = loadDb();
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      return sendJson(res, 200, {
        ...getPublicPricingPayload(db),
        captcha: db.settings.captcha,
        awin: {
          enabled: Boolean(db.settings.awin?.enabled),
          merchantId: db.settings.awin?.merchantId || '',
          masterTagCode: db.settings.awin?.masterTagCode || '',
        },
        supplierMode: db.settings.supplierMode,
        paymentMode: db.settings.paymentMode,
        bacsEnabled: db.settings.bacs?.enabled !== false,
      });
    }

    // 2. Step 2: Address List lookup by postcode
    if (req.method === 'POST' && pathname === '/api/broadband/addresses') {
      const body = await readJsonBody(req);
      const ip = getClientIp(req);
      const visitorId = getOrCreateVisitorId(req, res);
      const db = loadDb();

      const botCheck = await verifyBotProtection({ body, ip, settings: db.settings });
      if (!botCheck.ok) {
        return sendJson(res, 400, { error: 'Security check failed. Please refresh and try again.' });
      }

      const rawPostcode = String(body.postcode || '').trim();
      if (!UK_POSTCODE_REGEX.test(rawPostcode)) {
        return sendJson(res, 400, { error: 'Please enter a valid UK postcode, e.g. CW12 2NX.' });
      }

      const postcodeNorm = normalizePostcode(rawPostcode);
      const postcodeFormatted = formatPostcode(rawPostcode);
      const ttlMs = (db.settings.rateLimit?.cacheTtlHours || 24) * 60 * 60 * 1000;
      const cachedEntry = db.cache.addresses[postcodeNorm];

      if (cachedEntry && Date.now() - cachedEntry.fetchedAt < ttlMs && cachedEntry.supplierMode === db.settings.supplierMode) {
        return sendJson(res, 200, {
          postcode: postcodeFormatted,
          addresses: cachedEntry.data,
          cached: true,
          source: cachedEntry.source || db.settings.supplierMode,
        });
      }

      const rateCheck = updateDb((draft) =>
        enforceRateLimit(draft, {
          ip,
          visitorId,
          maxPerHour: draft.settings.rateLimit?.maxPerHour || 10,
          maxPerDay: draft.settings.rateLimit?.maxPerDay || 30,
        })
      );
      if (!rateCheck.allowed) {
        return sendJson(res, 429, { error: rateCheck.message, rateLimited: true });
      }

      const adapter = getSupplierAdapter(db.settings);
      try {
        const addresses = await adapter.lookupAddresses(postcodeFormatted);
        updateDb((draft) => {
          draft.cache.addresses[postcodeNorm] = {
            fetchedAt: Date.now(),
            supplierMode: draft.settings.supplierMode,
            source: adapter.name,
            data: addresses,
          };
          if (addresses.length === 0) {
            draft.checks.unshift({
              id: `chk_${crypto.randomBytes(5).toString('hex')}`,
              postcode: postcodeFormatted,
              addressReferenceNumber: '',
              districtCode: '',
              fullAddress: '',
              qualifier: '',
              fttpAvailability: null,
              hasOnt: null,
              installType: null,
              result: 'address_not_found',
              source: adapter.name,
              ip,
              sessionId: visitorId,
              createdAt: new Date().toISOString(),
            });
            if (draft.checks.length > 2000) draft.checks.length = 2000;
          }
        });

        return sendJson(res, 200, {
          postcode: postcodeFormatted,
          addresses,
          cached: false,
          source: adapter.name,
        });
      } catch (err) {
        updateDb((draft) => {
          draft.checks.unshift({
            id: `chk_${crypto.randomBytes(5).toString('hex')}`,
            postcode: postcodeFormatted,
            addressReferenceNumber: '',
            districtCode: '',
            fullAddress: '',
            qualifier: '',
            fttpAvailability: null,
            hasOnt: null,
            installType: null,
            result: 'api_error_addresses',
            error: err.message,
            source: adapter.name,
            ip,
            sessionId: visitorId,
            createdAt: new Date().toISOString(),
          });
          if (draft.checks.length > 2000) draft.checks.length = 2000;
          pushNotification(draft, {
            type: 'alert',
            title: `Check Failed (${postcode})`,
            message: fullAddress || 'Availability check returned Critical/Error',
            targetTab: 'checks',
          });
        });

        return sendJson(res, 200, {
          postcode: postcodeFormatted,
          addresses: [],
          apiError: true,
          message: "Sorry, we couldn't reach our address checker right now. Leave your details and we'll check manually.",
        });
      }
    }

    // 3. Step 4: Availability check for chosen address
    if (req.method === 'POST' && pathname === '/api/broadband/availability') {
      const body = await readJsonBody(req);
      const ip = getClientIp(req);
      const visitorId = getOrCreateVisitorId(req, res);
      const db = loadDb();

      const botCheck = await verifyBotProtection({ body, ip, settings: db.settings });
      if (!botCheck.ok) {
        return sendJson(res, 400, { error: 'Security check failed. Please refresh and try again.' });
      }

      const addressReferenceNumber = String(body.addressReferenceNumber || '').trim();
      const districtCode = String(body.districtCode || '').trim();
      const fullAddress = String(body.fullAddress || '').trim();
      const postcode = formatPostcode(body.postcode || '');
      const postcodeNorm = normalizePostcode(body.postcode || '');
      const qualifier = String(body.qualifier || 'Silver').trim();

      if (qualifier.toLowerCase() !== 'gold') {
        updateDb((draft) => {
          draft.checks.unshift({
            id: `chk_${crypto.randomBytes(5).toString('hex')}`,
            postcode,
            addressReferenceNumber,
            districtCode,
            fullAddress,
            qualifier,
            technology: null,
            hasOnt: null,
            installType: null,
            result: 'silver_match',
            source: draft.settings.supplierMode,
            ip,
            sessionId: visitorId,
            createdAt: new Date().toISOString(),
          });
          if (draft.checks.length > 2000) draft.checks.length = 2000;
          pushNotification(draft, {
            type: 'alert',
            title: `Check Failed (${postcode})`,
            message: fullAddress || 'Availability check returned Critical/Error',
            targetTab: 'checks',
          });
        });
        return sendJson(res, 200, {
          outcome: 'silver',
          qualifier,
          message: "We need to check this address by hand — we can't complete this order online automatically.",
        });
      }

      const cacheKey = `${db.settings.supplierMode}:${districtCode}:${addressReferenceNumber}`;
      const ttlMs = (db.settings.rateLimit?.cacheTtlHours || 24) * 60 * 60 * 1000;
      const cached = db.cache.availability[cacheKey];

      let availResult = null;
      let fromCache = false;
      let sourceName = db.settings.supplierMode;

      if (cached && Date.now() - cached.fetchedAt < ttlMs && cached.data?.packages !== undefined) {
        availResult = cached.data;
        fromCache = true;
        sourceName = cached.source || db.settings.supplierMode;
      } else {
        // Brief v2 Section 3: below 20 remaining Elite checks, show callback form instead of calling Elite
        if (
          db.settings.supplierMode === 'elite' &&
          typeof db.eliteQuota?.remaining === 'number' &&
          db.eliteQuota.remaining < 20
        ) {
          updateDb((draft) => {
            draft.checks.unshift({
              id: `chk_${crypto.randomBytes(5).toString('hex')}`,
              postcode,
              addressReferenceNumber,
              districtCode,
              fullAddress,
              qualifier,
              technology: null,
              hasOnt: null,
              installType: null,
              result: 'quota_below_20',
              remainingChecks: draft.eliteQuota?.remaining ?? null,
              source: 'elite',
              ip,
              sessionId: visitorId,
              createdAt: new Date().toISOString(),
            });
            if (draft.checks.length > 2000) draft.checks.length = 2000;
          });
          return sendJson(res, 200, {
            outcome: 'error',
            quotaExhausted: true,
            message: 'Sorry, our live checker is temporarily unavailable — leave your details below for an immediate callback.',
          });
        }

        const rateCheck = updateDb((draft) =>
          enforceRateLimit(draft, {
            ip,
            visitorId,
            maxPerHour: draft.settings.rateLimit?.maxPerHour || 10,
            maxPerDay: draft.settings.rateLimit?.maxPerDay || 30,
          })
        );
        if (!rateCheck.allowed) {
          return sendJson(res, 429, { error: rateCheck.message, rateLimited: true });
        }

        const adapter = getSupplierAdapter(db.settings);
        sourceName = adapter.name;
        try {
          availResult = await adapter.checkAvailability({ districtCode, addressReferenceNumber });
          updateDb((draft) => {
            draft.cache.availability[cacheKey] = {
              fetchedAt: Date.now(),
              source: adapter.name,
              data: availResult,
            };
          });
        } catch (err) {
          updateDb((draft) => {
            draft.checks.unshift({
              id: `chk_${crypto.randomBytes(5).toString('hex')}`,
              postcode,
              addressReferenceNumber,
              districtCode,
              fullAddress,
              qualifier,
              technology: null,
              hasOnt: null,
              installType: null,
              result: 'api_error_availability',
              error: err.message,
              source: adapter.name,
              ip,
              sessionId: visitorId,
              createdAt: new Date().toISOString(),
            });
            if (draft.checks.length > 2000) draft.checks.length = 2000;
          });
          return sendJson(res, 200, {
            outcome: 'error',
            message: 'Sorry, try again shortly — or leave your details below for a quick callback.',
          });
        }
      }

      // Log & track remainingAvailabilityChecks (Section 3 alert < 100)
      let shouldAlertLowQuota = false;
      const remainingVal = availResult.remainingAvailabilityChecks?.remaining;
      const periodTotalVal = availResult.remainingAvailabilityChecks?.periodTotal || 1000;
      if (typeof remainingVal === 'number' && !Number.isNaN(remainingVal)) {
        updateDb((draft) => {
          const prevAlertAt = draft.eliteQuota?.lowAlertSentAt
            ? new Date(draft.eliteQuota.lowAlertSentAt).getTime()
            : 0;
          const prevRemaining = draft.eliteQuota?.remaining;
          draft.eliteQuota = {
            remaining: remainingVal,
            periodTotal: periodTotalVal,
            updatedAt: new Date().toISOString(),
            lowAlertSentAt: draft.eliteQuota?.lowAlertSentAt || null,
          };
          if (
            draft.settings.supplierMode === 'elite' &&
            remainingVal < 100 &&
            (Date.now() - prevAlertAt > 12 * 60 * 60 * 1000 ||
              (remainingVal < 20 && (prevRemaining === null || prevRemaining >= 20)))
          ) {
            shouldAlertLowQuota = true;
            draft.eliteQuota.lowAlertSentAt = new Date().toISOString();
            pushNotification(draft, {
              type: 'quota',
              title: 'Elite API Quota Low',
              message: `Only ${remainingVal} of ${periodTotalVal} availability checks remaining`,
              targetTab: 'settings',
            });
          }
        });
        if (shouldAlertLowQuota) {
          sendLowQuotaAlertEmail({ remaining: remainingVal, periodTotal: periodTotalVal }, db.settings.salesEmail).catch(
            (e) => console.error('Quota alert email failed:', e)
          );
        }
      }

      const cachedPostcodeEntry = db.cache.addresses[postcodeNorm]?.data || [];
      const hasOtherGoldEntries = cachedPostcodeEntry.length > 1;

      if (availResult.failedCheck) {
        updateDb((draft) => {
          draft.checks.unshift({
            id: `chk_${crypto.randomBytes(5).toString('hex')}`,
            postcode,
            addressReferenceNumber,
            districtCode,
            fullAddress,
            qualifier,
            technology: null,
            hasOnt: false,
            installType: null,
            result: 'failed_check',
            error: (availResult.errorMessages || []).map((m) => `${m.severity}: ${m.description}`).join(' | '),
            availabilityReference: availResult.availabilityReference || null,
            remainingChecks: remainingVal ?? null,
            cached: fromCache,
            source: sourceName,
            ip,
            sessionId: visitorId,
            createdAt: new Date().toISOString(),
          });
          if (draft.checks.length > 2000) draft.checks.length = 2000;
          pushNotification(draft, {
            type: 'alert',
            title: `Check Failed (${postcode})`,
            message: fullAddress || 'Availability check returned Critical/Error',
            targetTab: 'checks',
          });
        });

        return sendJson(res, 200, {
          outcome: 'error',
          failedCheck: true,
          hasOtherGoldEntries,
          errorMessages: availResult.errorMessages || [],
          availabilityReference: availResult.availabilityReference || null,
          remainingAvailabilityChecks: availResult.remainingAvailabilityChecks || null,
          message: hasOtherGoldEntries
            ? "We couldn't get availability results for this address entry. If this building has another entry in the list, please try selecting it — or leave your details for a callback."
            : 'We were unable to retrieve availability results for this address right now. Please try again or request a callback.',
        });
      }

      const outcome = availResult.outcome || 'not_available';

      updateDb((draft) => {
        draft.checks.unshift({
          id: `chk_${crypto.randomBytes(5).toString('hex')}`,
          postcode,
          addressReferenceNumber,
          districtCode,
          fullAddress,
          qualifier,
          technology: availResult.technology || null,
          availableTiers: availResult.availableTiers || [],
          readyForServiceDate: availResult.readyForServiceDate || null,
          hasOnt: availResult.hasOnt,
          installType: outcome === 'available' ? availResult.installType : null,
          result: outcome,
          availabilityReference: availResult.availabilityReference || null,
          remainingChecks: remainingVal ?? null,
          otherTechnologies: availResult.otherTechnologies || [],
          unorderableGroups: availResult.unorderableGroups || [],
          cached: fromCache,
          source: sourceName,
          ip,
          sessionId: visitorId,
          createdAt: new Date().toISOString(),
        });
        if (draft.checks.length > 2000) draft.checks.length = 2000;
      });

      return sendJson(res, 200, {
        outcome,
        technology: availResult.technology || null,
        packages: availResult.packages || [],
        availableTiers: availResult.availableTiers || [],
        allowedTerms: availResult.allowedTerms || [],
        readyForServiceDate: availResult.readyForServiceDate || null,
        hasOnt: Boolean(availResult.hasOnt),
        installType: availResult.installType,
        sogeaEstimate: availResult.sogeaEstimate || null,
        availabilityReference: availResult.availabilityReference || null,
        remainingAvailabilityChecks: availResult.remainingAvailabilityChecks || null,
        cached: fromCache,
        source: sourceName,
      });
    }

    // 4. Exit forms lead capture (manual_address, silver_callback, not_available_callback, planned_interest, api_error_callback)
    if (req.method === 'POST' && pathname === '/api/broadband/lead') {
      const body = await readJsonBody(req);
      const ip = getClientIp(req);
      const db = loadDb();

      const botCheck = await verifyBotProtection({ body, ip, settings: db.settings });
      if (!botCheck.ok) {
        return sendJson(res, 400, { error: 'Security check failed. Please refresh and try again.' });
      }

      const name = String(body.name || '').trim();
      const phone = String(body.phone || '').trim();
      if (!name || !phone) {
        return sendJson(res, 400, { error: 'Please provide your name and phone number.' });
      }

      const lead = {
        id: `lead_${crypto.randomBytes(5).toString('hex')}`,
        type: String(body.type || 'callback'),
        status: 'new',
        sourcePage: '/broadband',
        sourceLabel: `Broadband Availability Checker - ${String(body.type || 'callback').replace(/_/g, ' ')}`,
        postcode: String(body.postcode || '').trim().toUpperCase(),
        fullAddress: String(body.fullAddress || '').trim(),
        addressReferenceNumber: String(body.addressReferenceNumber || '').trim(),
        districtCode: String(body.districtCode || '').trim(),
        readyForServiceDate: body.readyForServiceDate || null,
        name,
        phone,
        email: String(body.email || '').trim(),
        company: String(body.company || '').trim(),
        notes: String(body.notes || '').trim(),
        ip,
        emailSent: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      updateDb((draft) => {
        draft.leads.unshift(lead);
        if (draft.leads.length > 2000) draft.leads.length = 2000;
        pushNotification(draft, {
          type: 'lead',
          title: `Broadband Callback (${lead.type.replace(/_/g, ' ')})`,
          message: `${lead.name} · ${lead.postcode || 'UK'}`,
          targetTab: 'leads',
          targetId: lead.id,
        });
      });

      const emailRes = await sendExitLeadEmail(lead, db.settings.salesEmail);
      updateDb((draft) => {
        const saved = draft.leads.find((l) => l.id === lead.id);
        if (saved) saved.emailSent = emailRes.ok;
      });

      return sendJson(res, 200, { ok: true, leadId: lead.id });
    }

    // 5. Step 8-10: Create order & initiate Stripe / PayPal / Sandbox Checkout
    if (req.method === 'POST' && pathname === '/api/broadband/checkout') {
      const body = await readJsonBody(req);
      const ip = getClientIp(req);
      const db = loadDb();

      const botCheck = await verifyBotProtection({ body, ip, settings: db.settings });
      if (!botCheck.ok) {
        return sendJson(res, 400, { error: 'Security check failed. Please refresh and try again.' });
      }

      if (!body.termsAccepted) {
        return sendJson(res, 400, { error: 'Please accept the Terms and Conditions to continue.' });
      }

      const customer = {
        fullName: String(body.customer?.fullName || '').trim(),
        phone: String(body.customer?.phone || '').trim(),
        email: String(body.customer?.email || '').trim(),
        businessName: String(body.customer?.businessName || '').trim(),
        installDate: String(body.customer?.installDate || '').trim(),
        notes: String(body.customer?.notes || '').trim(),
      };
      if (!customer.fullName || !customer.phone || !customer.email) {
        return sendJson(res, 400, { error: 'Full name, contact number, and email are required.' });
      }

      const address = {
        fullAddress: String(body.address?.fullAddress || '').trim(),
        postcode: formatPostcode(body.address?.postcode || ''),
        addressReferenceNumber: String(body.address?.addressReferenceNumber || '').trim(),
        districtCode: String(body.address?.districtCode || '').trim(),
        uprn: body.address?.uprn ? String(body.address.uprn).trim() : null,
        qualifier: String(body.address?.qualifier || 'Gold').trim(),
      };
      if (!address.fullAddress) {
        return sendJson(res, 400, { error: 'A verified installation address is required.' });
      }

      const term = Number(body.selection?.term);
      const tier = String(body.selection?.tier || '').trim();
      const pricingRow = db.pricing.find((r) => Number(r.term) === term && r.tier === tier);
      if (!pricingRow) {
        return sendJson(res, 400, { error: 'Invalid package or contract term selected.' });
      }

      // Server-side enforcement: derive installType & Openreach metadata from cached check
      const cacheKey = `${db.settings.supplierMode}:${address.districtCode}:${address.addressReferenceNumber}`;
      const cachedAvail = db.cache.availability[cacheKey]?.data || null;
      const checkedPkg = cachedAvail?.packages?.find((p) => p.tier === tier) || null;

      if (cachedAvail && Array.isArray(cachedAvail.availableTiers) && !cachedAvail.availableTiers.includes(tier)) {
        return sendJson(res, 400, { error: `Package ${tier} is not orderable at this address.` });
      }

      let installType = checkedPkg?.installType || (body.selection?.installType === 'Migrate' ? 'Migrate' : 'New install');
      if (tier === '1800/120') {
        installType = 'New install';
      }

      const currentProvider = String(body.selection?.currentProvider || '').trim();
      const customerWants =
        !currentProvider || /^none|^not sure/i.test(currentProvider)
          ? ''
          : String(body.selection?.customerWants || '').trim();

      const unmatchedEval = evaluateUnmatchedOrder({
        currentProvider,
        customerWants,
        technology: cachedAvail?.technology || (tier === 'SoGEA 80/20' ? 'SOGEA' : 'FTTP'),
        hasOnt: Boolean(cachedAvail?.hasOnt),
        hasWorkingAccessLine: Boolean(cachedAvail?.hasWorkingAccessLine),
        hasExistingSogeaLine: Boolean(cachedAvail?.hasExistingSogeaLine),
        installType,
      });

      const wifiRouter = Boolean(body.selection?.addons?.wifiRouter);
      const backup5g = Boolean(body.selection?.addons?.backup5g);

      const nrcExVat = installType === 'Migrate' ? Number(pricingRow.nrcMigrate) : Number(pricingRow.nrcNew);
      const mrcExVat = Number(pricingRow.mrc);
      const addonsOneOffExVat = wifiRouter
        ? Number(pricingRow.kitNrc ?? db.addons?.wifiRouter?.priceExVat ?? 75)
        : 0;
      const addonsMonthlyExVat = backup5g ? Number(db.addons?.backup5g?.priceExVat || 35) : 0;

      const monthlyExVat = Number((mrcExVat + addonsMonthlyExVat).toFixed(2));
      const oneOffExVat = Number((nrcExVat + addonsOneOffExVat).toFixed(2));
      const vatRate = Number(db.settings.vatRate ?? 0.2);

      const todaySubtotalExVat = Number((monthlyExVat + oneOffExVat).toFixed(2));
      const todayVat = Number((todaySubtotalExVat * vatRate).toFixed(2));
      const todayTotalIncVat = Number((todaySubtotalExVat + todayVat).toFixed(2));
      const monthlyVat = Number((monthlyExVat * vatRate).toFixed(2));
      const monthlyTotalIncVat = Number((monthlyExVat + monthlyVat).toFixed(2));

      const paymentProvider =
        body.paymentProvider === 'paypal'
          ? 'paypal'
          : body.paymentProvider === 'bacs'
          ? 'bacs'
          : 'stripe';
      if (paymentProvider === 'bacs' && db.settings.bacs?.enabled === false) {
        return sendJson(res, 400, { error: 'Direct BACS bank transfer is currently disabled.' });
      }

      let bacsMandate = null;
      const nowIso = new Date().toISOString();
      if (paymentProvider === 'bacs') {
        const accountHolderName = String(body.bacsDetails?.accountHolderName || '').trim();
        const sortDigits = String(body.bacsDetails?.sortCode || '').replace(/\D/g, '');
        const accountDigits = String(body.bacsDetails?.accountNumber || '').replace(/\D/g, '');
        const bankName = String(body.bacsDetails?.bankName || '').trim();
        const mandateAccepted = Boolean(body.bacsDetails?.mandateAccepted);
        if (!accountHolderName) {
          return sendJson(res, 400, { error: 'Bank account holder name is required for BACS.' });
        }
        if (sortDigits.length !== 6) {
          return sendJson(res, 400, { error: 'Please enter a valid 6-digit UK Sort Code (e.g. 20-00-00).' });
        }
        if (accountDigits.length !== 8) {
          return sendJson(res, 400, { error: 'Please enter a valid 8-digit UK Bank Account Number.' });
        }
        if (!mandateAccepted) {
          return sendJson(res, 400, { error: 'Please confirm BACS Direct Debit / bank payment authorisation.' });
        }
        bacsMandate = {
          accountHolderName,
          bankName,
          sortCode: `${sortDigits.slice(0, 2)}-${sortDigits.slice(2, 4)}-${sortDigits.slice(4, 6)}`,
          accountNumber: accountDigits,
          accountLast4: accountDigits.slice(-4),
          mandateAcceptedAt: nowIso,
        };
      }

      const cookies = parseCookies(req);
      const rawAwc = String(cookies.awc || body.awc || '').trim();
      const awinAwc = /^[A-Za-z0-9_.-]{8,200}$/.test(rawAwc) ? rawAwc : '';
      const orderRef = generateOrderRef();

      const order = {
        id: `ord_${crypto.randomBytes(6).toString('hex')}`,
        orderRef,
        status: 'pending_payment',
        paymentStatus: paymentProvider === 'bacs' ? 'awaiting_bacs' : 'pending',
        paymentProvider,
        ...(awinAwc ? { awinAwc } : {}),
        ...(bacsMandate ? { bacsMandate } : {}),
        customer,
        address,
        selection: {
          tier,
          term,
          installType,
          installOption: String(body.selection?.installOption || 'Standard'),
          currentProvider,
          customerWants,
          addons: { wifiRouter, backup5g },
        },
        checkContext: {
          technology: cachedAvail?.technology || (tier === 'SoGEA 80/20' ? 'SOGEA' : 'FTTP'),
          availabilityReference: cachedAvail?.availabilityReference || null,
          ontDetails: cachedAvail?.ontDetails || [],
          appointmentRequired: checkedPkg?.appointmentRequired || 'Required',
          allowedAppointmentTypes: checkedPkg?.allowedAppointmentTypes || ['Standard'],
          minimumActivationDate: checkedPkg?.minimumActivationDate || null,
          productsOrderable: cachedAvail?.productsOrderable || [],
          accessLines: cachedAvail?.accessLines || [],
          sogeaEstimate: cachedAvail?.sogeaEstimate || null,
          remainingChecks:
            cachedAvail?.remainingAvailabilityChecks?.remaining ?? db.eliteQuota?.remaining ?? null,
          unmatchedStatus: unmatchedEval.status,
          unmatchedDetail: unmatchedEval.detail,
        },
        pricing: {
          mrcExVat,
          addonsMonthlyExVat,
          nrcExVat,
          addonsOneOffExVat,
          monthlyExVat,
          oneOffExVat,
          todaySubtotalExVat,
          todayVat,
          todayTotalIncVat,
          monthlyVat,
          monthlyTotalIncVat,
          vatRate,
          supplierRef: pricingRow.supplierRef, // NEVER exposed to customer APIs
        },
        termsAccepted: true,
        termsAcceptedAt: nowIso,
        ip,
        emails: { salesSent: false, customerSent: false },
        adminNotes: '',
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      updateDb((draft) => {
        draft.orders.unshift(order);
        if (draft.orders.length > 5000) draft.orders.length = 5000;
      });

      const origin = getOrigin(req);
      const secrets = getSecretStatus();

      if (paymentProvider === 'bacs') {
        await finalizePaidOrder(orderRef, {
          awaitingBacs: true,
          paymentStatus: 'awaiting_bacs',
        });
        return sendJson(res, 200, {
          orderRef,
          checkoutUrl: `/broadband/confirmation?ref=${encodeURIComponent(orderRef)}`,
          mode: 'bacs',
        });
      }

      if (db.settings.paymentMode === 'live' && paymentProvider === 'stripe' && secrets.stripeConfigured) {
        try {
          const session = await createStripeCheckoutSession({ order, origin });
          updateDb((draft) => {
            const o = draft.orders.find((i) => i.orderRef === orderRef);
            if (o) o.stripeSessionId = session.id;
          });
          return sendJson(res, 200, { orderRef, checkoutUrl: session.url, mode: 'stripe' });
        } catch (err) {
          return sendJson(res, 502, { error: `Stripe checkout error: ${err.message}` });
        }
      }

      if (db.settings.paymentMode === 'live' && paymentProvider === 'paypal' && secrets.paypalConfigured) {
        try {
          const pp = await createPayPalSubscription({ order, origin });
          updateDb((draft) => {
            const o = draft.orders.find((i) => i.orderRef === orderRef);
            if (o) o.paypalSubscriptionId = pp.subscriptionId;
          });
          return sendJson(res, 200, { orderRef, checkoutUrl: pp.approveUrl, mode: 'paypal' });
        } catch (err) {
          return sendJson(res, 502, { error: `PayPal checkout error: ${err.message}` });
        }
      }

      // Sandbox / Test Hosted Checkout when live payment keys are not configured or Test mode is active
      return sendJson(res, 200, {
        orderRef,
        checkoutUrl: `/broadband/pay-sandbox?ref=${encodeURIComponent(orderRef)}&provider=${encodeURIComponent(paymentProvider)}`,
        mode: 'sandbox',
      });
    }

    // 6. Sandbox Hosted Checkout completion
    if (req.method === 'POST' && pathname === '/api/broadband/checkout/confirm-sandbox') {
      const body = await readJsonBody(req);
      const orderRef = String(body.orderRef || '').trim();
      const outcome = body.outcome === 'paid' ? 'paid' : 'failed';

      const db = loadDb();
      const existing = db.orders.find((o) => o.orderRef === orderRef);
      if (!existing) {
        return sendJson(res, 404, { error: 'Order not found' });
      }

      if (outcome === 'paid') {
        await finalizePaidOrder(orderRef, { paymentStatus: 'paid_sandbox' });
        return sendJson(res, 200, {
          ok: true,
          redirectUrl: `/broadband/confirmation?ref=${encodeURIComponent(orderRef)}`,
        });
      }

      updateDb((draft) => {
        const o = draft.orders.find((i) => i.orderRef === orderRef);
        if (o) {
          o.paymentStatus = 'failed';
          o.updatedAt = new Date().toISOString();
        }
        pushNotification(draft, {
          type: 'payment',
          title: `Payment Failed (${orderRef})`,
          message: `${existing.customer?.fullName || 'Customer'} sandbox payment failed`,
          targetTab: 'orders',
          targetId: orderRef,
        });
      });

      return sendJson(res, 200, {
        ok: false,
        redirectUrl: `/broadband?checkout=failed&order=${encodeURIComponent(orderRef)}`,
      });
    }

    // 7. PayPal Return URL handler
    if (req.method === 'GET' && pathname === '/api/broadband/paypal/return') {
      const orderRef = parsedUrl.searchParams.get('ref') || '';
      const subId = parsedUrl.searchParams.get('subscription_id') || '';
      try {
        const sub = await getPayPalSubscription(subId);
        if (sub.status === 'ACTIVE' || sub.status === 'APPROVED') {
          await finalizePaidOrder(orderRef, {
            paymentStatus: 'active_subscription',
            paypalSubscriptionId: subId,
          });
          res.statusCode = 302;
          res.setHeader('Location', `/broadband/confirmation?ref=${encodeURIComponent(orderRef)}`);
          return res.end();
        }
      } catch (err) {
        console.error('PayPal return verify error:', err);
      }
      res.statusCode = 302;
      res.setHeader('Location', `/broadband?checkout=failed&order=${encodeURIComponent(orderRef)}`);
      return res.end();
    }

    // 8. Get sanitized customer order (and verify Stripe session if returned)
    if (req.method === 'GET' && pathname === '/api/broadband/order') {
      const orderRef = parsedUrl.searchParams.get('ref') || '';
      const sessionId = parsedUrl.searchParams.get('session_id') || '';
      const db = loadDb();
      let order = db.orders.find((o) => o.orderRef === orderRef);
      if (!order) {
        return sendJson(res, 404, { error: 'Order not found' });
      }

      if (sessionId && order.paymentStatus === 'pending' && process.env.STRIPE_SECRET_KEY) {
        try {
          const session = await retrieveStripeSession(sessionId);
          if (session.payment_status === 'paid' || session.status === 'complete') {
            order = await finalizePaidOrder(orderRef, {
              paymentStatus: 'paid',
              stripeSessionId: session.id,
              stripeSubscriptionId: session.subscription || null,
              stripeCustomerId: session.customer || null,
            });
          }
        } catch (err) {
          console.error('Stripe session verification error:', err);
        }
      }

      return sendJson(res, 200, {
        order: sanitizeOrderForCustomer(order),
        awin: db.settings.awin,
        bacs:
          order.paymentProvider === 'bacs'
            ? {
                accountName: db.settings.bacs?.accountName || 'Optimus Networks Ltd',
                bankName: db.settings.bacs?.bankName || '',
                sortCode: db.settings.bacs?.sortCode || '',
                accountNumber: db.settings.bacs?.accountNumber || '',
                instructions: db.settings.bacs?.instructions || '',
              }
            : null,
      });
    }

    // 9. Stripe Webhook
    if (req.method === 'POST' && pathname === '/api/webhooks/stripe') {
      const raw = await readRawBody(req);
      const sig = req.headers['stripe-signature'];
      const secret = process.env.STRIPE_WEBHOOK_SECRET;
      if (secret && !verifyStripeWebhookSignature(raw, sig, secret)) {
        return sendJson(res, 400, { error: 'Invalid signature' });
      }
      const event = JSON.parse(raw || '{}');
      const normalizedType = String(event.type || '').replace(/^v1\./, '');
      let obj = event?.data?.object || null;

      // Support Stripe v2 thin-event destinations (payload_style: "thin")
      if (!obj && event?.related_object?.id && process.env.STRIPE_SECRET_KEY) {
        try {
          if (normalizedType === 'checkout.session.completed') {
            obj = await retrieveStripeSession(event.related_object.id);
          } else if (normalizedType === 'invoice.payment_failed') {
            obj = await retrieveStripeInvoice(event.related_object.id);
          }
        } catch (err) {
          console.error('Stripe thin-event lookup error:', err);
        }
      }
      obj = obj || {};

      const orderRef = obj.client_reference_id || obj.metadata?.orderRef || '';

      updateDb((draft) => {
        draft.webhookLogs.unshift({
          id: `wh_${crypto.randomBytes(5).toString('hex')}`,
          provider: 'stripe',
          eventType: event.type || 'unknown',
          orderRef,
          createdAt: new Date().toISOString(),
        });
        if (draft.webhookLogs.length > 500) draft.webhookLogs.length = 500;
      });

      if (
        (normalizedType === 'checkout.session.completed' ||
          normalizedType === 'checkout.session.async_payment_succeeded') &&
        orderRef &&
        (obj.payment_status === 'paid' || obj.status === 'complete' || !obj.payment_status)
      ) {
        await finalizePaidOrder(orderRef, {
          paymentStatus: 'paid',
          stripeSessionId: obj.id,
          stripeSubscriptionId: obj.subscription || null,
          stripeCustomerId: obj.customer || null,
        });
      } else if (normalizedType === 'checkout.session.async_payment_failed' && orderRef) {
        updateDb((draft) => {
          const o = draft.orders.find((i) => i.orderRef === orderRef);
          if (o) {
            o.paymentStatus = 'failed';
            o.updatedAt = new Date().toISOString();
          }
          pushNotification(draft, {
            type: 'payment',
            title: `Stripe Async Payment Failed (${orderRef})`,
            message: `${orderRef} asynchronous bank/BACS payment failed`,
            targetTab: 'orders',
            targetId: orderRef,
          });
        });
      } else if (normalizedType === 'invoice.payment_failed' && obj.subscription) {
        updateDb((draft) => {
          const o = draft.orders.find((i) => i.stripeSubscriptionId === obj.subscription);
          if (o) {
            o.paymentStatus = 'past_due';
            o.updatedAt = new Date().toISOString();
          }
        });
      }

      return sendJson(res, 200, { received: true });
    }

    // 10. PayPal Webhook
    if (req.method === 'POST' && pathname === '/api/webhooks/paypal') {
      const event = await readJsonBody(req);
      const subId = event?.resource?.id || event?.resource?.billing_agreement_id || '';
      const orderRef = event?.resource?.custom_id || '';

      updateDb((draft) => {
        draft.webhookLogs.unshift({
          id: `wh_${crypto.randomBytes(5).toString('hex')}`,
          provider: 'paypal',
          eventType: event.event_type || 'unknown',
          orderRef,
          createdAt: new Date().toISOString(),
        });
        if (draft.webhookLogs.length > 500) draft.webhookLogs.length = 500;
        if (event.event_type === 'BILLING.SUBSCRIPTION.PAYMENT.FAILED' && subId) {
          const o = draft.orders.find((i) => i.paypalSubscriptionId === subId);
          if (o) {
            o.paymentStatus = 'past_due';
            o.updatedAt = new Date().toISOString();
          }
        }
      });

      return sendJson(res, 200, { received: true });
    }

    // ================= ADMIN API =================

    if (req.method === 'POST' && pathname === '/api/admin/login') {
      const body = await readJsonBody(req);
      if (checkHoneypot(body)) {
        return sendJson(res, 400, { error: 'Security check failed. Please refresh and try again.' });
      }
      const admin = verifyAdminCredentials(body.email, body.password);
      if (!admin) {
        return sendJson(res, 401, { error: 'Invalid email or password' });
      }
      return sendJson(res, 200, { token: createAdminSessionToken(admin), admin });
    }

    if (pathname.startsWith('/api/admin/')) {
      if (!requireAdmin(req, res)) return;

      if (req.method === 'GET' && pathname === '/api/admin/overview') {
        const db = loadDb();
        const outboundIp = await getServerOutboundIp();
        const paidOrders = db.orders.filter(
          (o) => o.paymentStatus === 'paid' || o.paymentStatus === 'paid_sandbox' || o.paymentStatus === 'active_subscription'
        );
        const stats = {
          totalChecks: db.checks.length,
          availableChecks: db.checks.filter((c) => c.result === 'available').length,
          silverChecks: db.checks.filter((c) => c.result === 'silver_match').length,
          plannedChecks: db.checks.filter((c) => c.result === 'planned').length,
          notAvailableChecks: db.checks.filter((c) => c.result === 'not_available').length,
          totalLeads: db.leads.length,
          newLeads: db.leads.filter((l) => l.status === 'new').length,
          totalOrders: db.orders.length,
          paidOrders: paidOrders.length,
          failedPayments: db.orders.filter((o) => o.paymentStatus === 'failed' || o.paymentStatus === 'past_due').length,
          todayRevenueIncVat: Number(
            paidOrders.reduce((s, o) => s + Number(o.pricing?.todayTotalIncVat || 0), 0).toFixed(2)
          ),
          recurringMrcExVat: Number(
            paidOrders.reduce((s, o) => s + Number(o.pricing?.monthlyExVat || 0), 0).toFixed(2)
          ),
          cachedPostcodes: Object.keys(db.cache.addresses || {}).length,
          cachedAddresses: Object.keys(db.cache.availability || {}).length,
          deletedItems: (db.trash || []).length,
          unreadNotifications: (db.notifications || []).filter((n) => !n.read).length,
        };

        const sortLatestFirst = (list, dateKey = 'createdAt') =>
          [...(Array.isArray(list) ? list : [])].sort(
            (a, b) => new Date(b?.[dateKey] || 0).getTime() - new Date(a?.[dateKey] || 0).getTime()
          );

        const authCfg = getAdminAuthConfig();
        return sendJson(res, 200, {
          admin: { email: authCfg.email, name: authCfg.name },
          outboundIp,
          eliteQuota: db.eliteQuota,
          secretStatus: getSecretStatus(),
          stats,
          settings: db.settings,
          pricing: db.pricing,
          addons: db.addons,
          orders: sortLatestFirst(db.orders, 'createdAt'),
          leads: sortLatestFirst(db.leads, 'createdAt'),
          checks: sortLatestFirst(db.checks, 'createdAt').slice(0, 500),
          emailLogs: sortLatestFirst(db.emailLogs, 'createdAt').slice(0, 200),
          webhookLogs: sortLatestFirst(db.webhookLogs, 'createdAt').slice(0, 200),
          trash: sortLatestFirst(db.trash, 'deletedAt'),
          notifications: sortLatestFirst(
            (db.notifications || []).filter((n) => !n.read),
            'createdAt'
          ),
        });
      }

      // Mark all notifications read & remove them from active list
      if (req.method === 'POST' && pathname === '/api/admin/notifications/read-all') {
        updateDb((draft) => {
          draft.notifications = [];
        });
        return sendJson(res, 200, { ok: true });
      }

      // Mark a single notification as read & remove from active list
      if (req.method === 'POST' && pathname.startsWith('/api/admin/notifications/') && pathname.endsWith('/read')) {
        const notifId = decodeURIComponent(
          pathname.replace('/api/admin/notifications/', '').replace(/\/read$/, '')
        );
        const removed = updateDb((draft) => {
          draft.notifications = draft.notifications || [];
          const idx = draft.notifications.findIndex((n) => n.id === notifId);
          if (idx === -1) return false;
          draft.notifications.splice(idx, 1);
          return true;
        });
        if (!removed) return sendJson(res, 404, { error: 'Notification not found' });
        return sendJson(res, 200, { ok: true });
      }

      // Soft-delete an Order -> move to Trash
      if (req.method === 'DELETE' && pathname.startsWith('/api/admin/orders/')) {
        const orderRef = decodeURIComponent(pathname.replace('/api/admin/orders/', ''));
        const moved = updateDb((draft) => {
          const idx = draft.orders.findIndex((i) => i.orderRef === orderRef);
          if (idx === -1) return null;
          const [item] = draft.orders.splice(idx, 1);
          const trashEntry = {
            trashId: `tr_${crypto.randomBytes(6).toString('hex')}`,
            resourceType: 'order',
            itemId: item.orderRef,
            title: `${item.orderRef} — ${item.customer?.fullName || 'Order'}`,
            summary: `${item.selection?.tier || ''} (${item.selection?.term || ''}m) · ${item.address?.postcode || ''} · £${Number(item.pricing?.todayTotalIncVat || 0).toFixed(2)}`,
            deletedAt: new Date().toISOString(),
            data: item,
          };
          draft.trash = draft.trash || [];
          draft.trash.unshift(trashEntry);
          return trashEntry;
        });
        if (!moved) return sendJson(res, 404, { error: 'Order not found' });
        return sendJson(res, 200, { ok: true, trashed: moved });
      }

      // Soft-delete a Lead -> move to Trash
      if (req.method === 'DELETE' && pathname.startsWith('/api/admin/leads/')) {
        const leadId = decodeURIComponent(pathname.replace('/api/admin/leads/', ''));
        const moved = updateDb((draft) => {
          const idx = draft.leads.findIndex((i) => i.id === leadId);
          if (idx === -1) return null;
          const [item] = draft.leads.splice(idx, 1);
          const trashEntry = {
            trashId: `tr_${crypto.randomBytes(6).toString('hex')}`,
            resourceType: 'lead',
            itemId: item.id,
            title: `${item.name || 'Lead'} (${item.type || 'form'})`,
            summary: [item.phone, item.email, item.company, item.postcode].filter(Boolean).join(' · '),
            deletedAt: new Date().toISOString(),
            data: item,
          };
          draft.trash = draft.trash || [];
          draft.trash.unshift(trashEntry);
          return trashEntry;
        });
        if (!moved) return sendJson(res, 404, { error: 'Lead not found' });
        return sendJson(res, 200, { ok: true, trashed: moved });
      }

      // Soft-delete an Availability Check -> move to Trash
      if (req.method === 'DELETE' && pathname.startsWith('/api/admin/checks/')) {
        const checkId = decodeURIComponent(pathname.replace('/api/admin/checks/', ''));
        const moved = updateDb((draft) => {
          const idx = draft.checks.findIndex((i) => i.id === checkId);
          if (idx === -1) return null;
          const [item] = draft.checks.splice(idx, 1);
          const trashEntry = {
            trashId: `tr_${crypto.randomBytes(6).toString('hex')}`,
            resourceType: 'check',
            itemId: item.id,
            title: `${item.postcode || 'Unknown'} — ${item.result || 'check'}`,
            summary: item.fullAddress || item.addressReferenceNumber || 'Address lookup',
            deletedAt: new Date().toISOString(),
            data: item,
          };
          draft.trash = draft.trash || [];
          draft.trash.unshift(trashEntry);
          return trashEntry;
        });
        if (!moved) return sendJson(res, 404, { error: 'Check not found' });
        return sendJson(res, 200, { ok: true, trashed: moved });
      }

      // Soft-delete Email Log or Webhook Log -> move to Trash
      if (req.method === 'DELETE' && pathname.startsWith('/api/admin/logs/email/')) {
        const logId = decodeURIComponent(pathname.replace('/api/admin/logs/email/', ''));
        const moved = updateDb((draft) => {
          const idx = draft.emailLogs.findIndex((i) => i.id === logId);
          if (idx === -1) return null;
          const [item] = draft.emailLogs.splice(idx, 1);
          const trashEntry = {
            trashId: `tr_${crypto.randomBytes(6).toString('hex')}`,
            resourceType: 'email_log',
            itemId: item.id,
            title: item.subject || 'Email log',
            summary: `To: ${item.to || ''} · Status: ${item.statusCode || ''}`,
            deletedAt: new Date().toISOString(),
            data: item,
          };
          draft.trash = draft.trash || [];
          draft.trash.unshift(trashEntry);
          return trashEntry;
        });
        if (!moved) return sendJson(res, 404, { error: 'Email log not found' });
        return sendJson(res, 200, { ok: true, trashed: moved });
      }

      if (req.method === 'DELETE' && pathname.startsWith('/api/admin/logs/webhook/')) {
        const logId = decodeURIComponent(pathname.replace('/api/admin/logs/webhook/', ''));
        const moved = updateDb((draft) => {
          const idx = draft.webhookLogs.findIndex((i) => i.id === logId);
          if (idx === -1) return null;
          const [item] = draft.webhookLogs.splice(idx, 1);
          const trashEntry = {
            trashId: `tr_${crypto.randomBytes(6).toString('hex')}`,
            resourceType: 'webhook_log',
            itemId: item.id,
            title: `${String(item.provider || '').toUpperCase()} · ${item.eventType || 'webhook'}`,
            summary: `Order Ref: ${item.orderRef || 'N/A'}`,
            deletedAt: new Date().toISOString(),
            data: item,
          };
          draft.trash = draft.trash || [];
          draft.trash.unshift(trashEntry);
          return trashEntry;
        });
        if (!moved) return sendJson(res, 404, { error: 'Webhook log not found' });
        return sendJson(res, 200, { ok: true, trashed: moved });
      }

      // Restore item from Trash back to original collection
      if (req.method === 'POST' && pathname.startsWith('/api/admin/trash/') && pathname.endsWith('/restore')) {
        const trashId = decodeURIComponent(
          pathname.replace('/api/admin/trash/', '').replace(/\/restore$/, '')
        );
        const restored = updateDb((draft) => {
          draft.trash = draft.trash || [];
          const idx = draft.trash.findIndex((t) => t.trashId === trashId);
          if (idx === -1) return null;
          const [entry] = draft.trash.splice(idx, 1);
          const targetMap = {
            order: draft.orders,
            lead: draft.leads,
            check: draft.checks,
            email_log: draft.emailLogs,
            webhook_log: draft.webhookLogs,
          };
          const arr = targetMap[entry.resourceType];
          if (arr && entry.data) {
            arr.unshift(entry.data);
            arr.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
          }
          return entry;
        });
        if (!restored) return sendJson(res, 404, { error: 'Deleted item not found' });
        return sendJson(res, 200, { ok: true, restored });
      }

      // Empty entire Trash (or filtered by ?type=order|lead|check|email_log|webhook_log)
      if (req.method === 'DELETE' && pathname === '/api/admin/trash') {
        const filterType = parsedUrl.searchParams.get('type') || 'all';
        const removedCount = updateDb((draft) => {
          const list = draft.trash || [];
          if (filterType === 'all') {
            const count = list.length;
            draft.trash = [];
            return count;
          }
          const kept = list.filter((t) => t.resourceType !== filterType);
          const count = list.length - kept.length;
          draft.trash = kept;
          return count;
        });
        return sendJson(res, 200, { ok: true, deletedCount: removedCount });
      }

      // Permanently delete single item from Trash
      if (req.method === 'DELETE' && pathname.startsWith('/api/admin/trash/')) {
        const trashId = decodeURIComponent(pathname.replace('/api/admin/trash/', ''));
        const removed = updateDb((draft) => {
          draft.trash = draft.trash || [];
          const idx = draft.trash.findIndex((t) => t.trashId === trashId);
          if (idx === -1) return null;
          const [entry] = draft.trash.splice(idx, 1);
          return entry;
        });
        if (!removed) return sendJson(res, 404, { error: 'Deleted item not found' });
        return sendJson(res, 200, { ok: true, deleted: removed });
      }

      if (req.method === 'POST' && /^\/api\/admin\/orders\/[^/]+\/mark-bacs-paid$/.test(pathname)) {
        const orderRef = decodeURIComponent(
          pathname.replace('/api/admin/orders/', '').replace(/\/mark-bacs-paid$/, '')
        );
        const nowIso = new Date().toISOString();
        const updatedOrder = updateDb((draft) => {
          const o = draft.orders.find((i) => i.orderRef === orderRef);
          if (!o) return null;
          o.paymentStatus = 'paid';
          if (o.status === 'pending_payment') o.status = 'confirmed';
          o.bacsPaidAt = nowIso;
          o.updatedAt = nowIso;
          pushNotification(draft, {
            type: 'payment',
            title: `BACS Payment Received (${orderRef})`,
            message: `${o.customer?.fullName || 'Customer'} · £${Number(o.pricing?.todayTotalIncVat || 0).toFixed(2)} marked paid`,
            targetTab: 'orders',
            targetId: orderRef,
          });
          return JSON.parse(JSON.stringify(o));
        });
        if (!updatedOrder) return sendJson(res, 404, { error: 'Order not found' });
        const db = loadDb();
        const [, awinRes] = await Promise.all([
          sendBacsPaymentConfirmedEmail(updatedOrder).catch((err) =>
            console.error('BACS payment confirmation email error:', err)
          ),
          sendAwinS2sConversion(updatedOrder, db.settings.awin),
        ]);
        if (awinRes) {
          updateDb((draft) => {
            const o = draft.orders.find((i) => i.orderRef === orderRef);
            if (o) o.awinS2s = awinRes;
          });
        }
        return sendJson(res, 200, { order: loadDb().orders.find((i) => i.orderRef === orderRef) || updatedOrder });
      }

      if (req.method === 'PATCH' && pathname.startsWith('/api/admin/orders/')) {
        const rest = pathname.replace('/api/admin/orders/', '');
        const orderRef = decodeURIComponent(rest);
        const body = await readJsonBody(req);
        const updated = updateDb((draft) => {
          const o = draft.orders.find((i) => i.orderRef === orderRef);
          if (!o) return null;
          if (body.status) o.status = String(body.status);
          if (body.paymentStatus) o.paymentStatus = String(body.paymentStatus);
          if (typeof body.adminNotes === 'string') o.adminNotes = body.adminNotes;
          o.updatedAt = new Date().toISOString();
          return o;
        });
        if (!updated) return sendJson(res, 404, { error: 'Order not found' });
        return sendJson(res, 200, { order: updated });
      }

      if (req.method === 'POST' && pathname === '/api/admin/resend-email') {
        const body = await readJsonBody(req);
        const db = loadDb();
        const order = db.orders.find((o) => o.orderRef === body.orderRef);
        if (!order) return sendJson(res, 404, { error: 'Order not found' });
        const result =
          body.target === 'customer'
            ? await sendCustomerOrderEmail(order, db.settings.bacs)
            : await sendSalesOrderEmail(order, db.settings.salesEmail);
        return sendJson(res, 200, result);
      }

      if (req.method === 'PATCH' && pathname.startsWith('/api/admin/leads/')) {
        const leadId = decodeURIComponent(pathname.replace('/api/admin/leads/', ''));
        const body = await readJsonBody(req);
        const updated = updateDb((draft) => {
          const l = draft.leads.find((i) => i.id === leadId);
          if (!l) return null;
          if (body.status) l.status = String(body.status);
          if (typeof body.notes === 'string') l.notes = body.notes;
          l.updatedAt = new Date().toISOString();
          return l;
        });
        if (!updated) return sendJson(res, 404, { error: 'Lead not found' });
        return sendJson(res, 200, { lead: updated });
      }

      if (req.method === 'PUT' && pathname === '/api/admin/pricing') {
        const body = await readJsonBody(req);
        const updated = updateDb((draft) => {
          if (Array.isArray(body.pricing)) {
            draft.pricing = body.pricing.map((r) => ({
              id: r.id || `${r.term}-${r.tier}`,
              term: Number(r.term),
              tier: String(r.tier).trim(),
              supplierRef: String(r.supplierRef || '').trim(),
              mrc: Number(r.mrc),
              nrcNew: Number(r.nrcNew),
              nrcMigrate: Number(r.nrcMigrate),
              kitNrc: Number(r.kitNrc ?? draft.addons?.wifiRouter?.priceExVat ?? 75),
            }));
          }
          if (body.addons) {
            draft.addons = {
              wifiRouter: {
                ...draft.addons.wifiRouter,
                ...(body.addons.wifiRouter || {}),
                priceExVat: Number(body.addons.wifiRouter?.priceExVat ?? draft.addons.wifiRouter.priceExVat),
              },
              backup5g: {
                ...draft.addons.backup5g,
                ...(body.addons.backup5g || {}),
                priceExVat: Number(body.addons.backup5g?.priceExVat ?? draft.addons.backup5g.priceExVat),
              },
            };
          }
          if (body.vatRate !== undefined) {
            draft.settings.vatRate = Number(body.vatRate);
          }
          return { pricing: draft.pricing, addons: draft.addons, vatRate: draft.settings.vatRate };
        });
        return sendJson(res, 200, updated);
      }

      if (req.method === 'PUT' && pathname === '/api/admin/settings') {
        const body = await readJsonBody(req);
        const updated = updateDb((draft) => {
          draft.settings = {
            ...draft.settings,
            ...body,
            rateLimit: { ...draft.settings.rateLimit, ...(body.rateLimit || {}) },
            captcha: { ...draft.settings.captcha, ...(body.captcha || {}) },
            awin: { ...draft.settings.awin, ...(body.awin || {}) },
            bacs: { ...draft.settings.bacs, ...(body.bacs || {}) },
          };
          return draft.settings;
        });
        return sendJson(res, 200, { settings: updated });
      }

      if (req.method === 'POST' && pathname === '/api/admin/cache/clear') {
        updateDb((draft) => {
          draft.cache = { addresses: {}, availability: {} };
        });
        return sendJson(res, 200, { ok: true });
      }

      if (req.method === 'POST' && pathname === '/api/admin/test-supplier') {
        const body = await readJsonBody(req);
        const db = loadDb();
        const adapter = getSupplierAdapter(db.settings);
        const postcode = formatPostcode(body.postcode || 'CW12 2NX');
        const addresses = await adapter.lookupAddresses(postcode);
        return sendJson(res, 200, {
          ok: true,
          adapter: adapter.name,
          postcode,
          count: addresses.length,
          sample: addresses.slice(0, 5),
        });
      }

      if (req.method === 'POST' && pathname === '/api/admin/test-elite-datetime') {
        const db = loadDb();
        const elite = new EliteSupplierAdapter({
          baseUrl: db.settings.eliteBaseUrl,
          user: process.env.ELITE_API_USER,
          pass: process.env.ELITE_API_PASS,
        });
        const result = await elite.testDatetime();
        return sendJson(res, 200, {
          ok: true,
          endpoint: `${elite.origin}/api/v1/tools/datetime`,
          eliteApiVersion: '1.2.4',
          result,
        });
      }

      if (req.method === 'POST' && pathname === '/api/admin/secrets') {
        const body = await readJsonBody(req);
        const allowedKeys = [
          'ELITE_API_USER',
          'ELITE_API_PASS',
          'STRIPE_SECRET_KEY',
          'STRIPE_WEBHOOK_SECRET',
          'PAYPAL_CLIENT_ID',
          'PAYPAL_CLIENT_SECRET',
          'PAYPAL_ENV',
          'TURNSTILE_SECRET_KEY',
          'RECAPTCHA_SECRET_KEY',
        ];
        const secretsPath = path.join(__dirname, 'data', 'secrets.env');
        const current = {};
        if (fs.existsSync(secretsPath)) {
          for (const line of fs.readFileSync(secretsPath, 'utf8').split(/\r?\n/)) {
            const eq = line.indexOf('=');
            if (eq > 0 && !line.trim().startsWith('#')) {
              current[line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
            }
          }
        }
        for (const k of allowedKeys) {
          if (typeof body[k] === 'string' && body[k].trim()) {
            current[k] = body[k].trim();
            process.env[k] = body[k].trim();
          }
        }
        const out = Object.entries(current)
          .map(([k, v]) => `${k}=${v}`)
          .join('\n');
        fs.writeFileSync(secretsPath, out + '\n', { mode: 0o600 });
        return sendJson(res, 200, { ok: true, secretStatus: getSecretStatus() });
      }
    }

    return sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    console.error('API Error:', err);
    return sendJson(res, 500, { error: err.message || 'Internal server error' });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Optimus Lead & Broadband API server listening on 127.0.0.1:${PORT}`);
});
