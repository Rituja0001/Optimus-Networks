import crypto from 'node:crypto';

export async function createStripeCheckoutSession({ order, origin }) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error('Stripe secret key not configured');
  }

  const vatMultiplier = 1 + (order.pricing.vatRate ?? 0.2);
  const monthlyIncVatPence = Math.round(order.pricing.monthlyExVat * vatMultiplier * 100);
  const oneOffIncVatPence = Math.round(order.pricing.oneOffExVat * vatMultiplier * 100);

  const params = new URLSearchParams();
  params.set('mode', 'subscription');
  params.set(
    'success_url',
    `${origin}/broadband/confirmation?ref=${encodeURIComponent(order.orderRef)}&session_id={CHECKOUT_SESSION_ID}`
  );
  params.set(
    'cancel_url',
    `${origin}/broadband?checkout=cancelled&order=${encodeURIComponent(order.orderRef)}`
  );
  params.set('customer_email', order.customer.email);
  params.set('client_reference_id', order.orderRef);
  params.set('metadata[orderRef]', order.orderRef);
  params.set('subscription_data[metadata][orderRef]', order.orderRef);
  params.set('subscription_data[metadata][term]', String(order.selection.term));
  params.set('subscription_data[metadata][tier]', order.selection.tier);

  let idx = 0;
  // Recurring monthly subscription item (first month billed immediately on Checkout)
  params.set(`line_items[${idx}][price_data][currency]`, 'gbp');
  params.set(`line_items[${idx}][price_data][unit_amount]`, String(monthlyIncVatPence));
  params.set(`line_items[${idx}][price_data][recurring][interval]`, 'month');
  const termText = Number(order.selection.term) === 1 ? 'Monthly Rolling' : `${order.selection.term} months`;
  const pkgName =
    order.selection.tier === 'SoGEA 80/20'
      ? `Optimus SoGEA 80/20 (${termText}, inc VAT)`
      : `Optimus Full Fibre ${order.selection.tier} Mbps (${termText}, inc VAT)`;
  params.set(
    `line_items[${idx}][price_data][product_data][name]`,
    pkgName
  );
  params.set(`line_items[${idx}][quantity]`, '1');
  idx += 1;

  // One-time setup fee (NRC + optional router, inc VAT) added to the first invoice
  if (oneOffIncVatPence > 0) {
    params.set(`line_items[${idx}][price_data][currency]`, 'gbp');
    params.set(`line_items[${idx}][price_data][unit_amount]`, String(oneOffIncVatPence));
    params.set(
      `line_items[${idx}][price_data][product_data][name]`,
      `Setup & Hardware (${order.selection.installType}, inc VAT)`
    );
    params.set(`line_items[${idx}][quantity]`, '1');
  }

  const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || `Stripe Checkout error (${res.status})`);
  }
  return data;
}

async function stripeGet(resourcePath) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) throw new Error('Stripe secret key not configured');
  const res = await fetch(`https://api.stripe.com${resourcePath}`, {
    headers: { Authorization: `Bearer ${secretKey}` },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || `Stripe lookup failed (${res.status})`);
  }
  return data;
}

export async function retrieveStripeSession(sessionId) {
  return stripeGet(`/v1/checkout/sessions/${encodeURIComponent(sessionId)}`);
}

export async function retrieveStripeInvoice(invoiceId) {
  return stripeGet(`/v1/invoices/${encodeURIComponent(invoiceId)}`);
}

export function verifyStripeWebhookSignature(rawBody, sigHeader, webhookSecret) {
  if (!webhookSecret || !sigHeader) return false;
  const parts = sigHeader.split(',').reduce((acc, kv) => {
    const [k, v] = kv.split('=');
    if (k && v) acc[k.trim()] = v.trim();
    return acc;
  }, {});
  const timestamp = parts.t;
  const v1 = parts.v1;
  if (!timestamp || !v1) return false;
  const signedPayload = `${timestamp}.${rawBody}`;
  const expected = crypto.createHmac('sha256', webhookSecret).update(signedPayload).digest('hex');
  const a = Buffer.from(v1);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function getPayPalBaseUrl() {
  return process.env.PAYPAL_ENV === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com';
}

async function getPayPalAccessToken() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error('PayPal credentials are not configured');
  }
  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  const res = await fetch(`${getPayPalBaseUrl()}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(data?.error_description || 'Failed to obtain PayPal access token');
  }
  return data.access_token;
}

export async function createPayPalSubscription({ order, origin }) {
  const token = await getPayPalAccessToken();
  const baseUrl = getPayPalBaseUrl();
  const vatMultiplier = 1 + (order.pricing.vatRate ?? 0.2);
  const monthlyIncVat = (order.pricing.monthlyExVat * vatMultiplier).toFixed(2);
  const oneOffIncVat = (order.pricing.oneOffExVat * vatMultiplier).toFixed(2);

  // 1. Create Product
  const prodRes = await fetch(`${baseUrl}/v1/catalogs/products`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name:
        order.selection.tier === 'SoGEA 80/20'
          ? 'Optimus SoGEA 80/20'
          : `Optimus Full Fibre ${order.selection.tier}`,
      type: 'SERVICE',
      category: 'TELECOMMUNICATIONS_SERVICES',
    }),
  });
  const prod = await prodRes.json();
  if (!prodRes.ok || !prod.id) {
    throw new Error(prod?.message || 'PayPal product creation failed');
  }

  // 2. Create Plan with setup_fee (inc VAT) + monthly recurring cycle (inc VAT)
  const planRes = await fetch(`${baseUrl}/v1/billing/plans`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      product_id: prod.id,
      name: `Optimus ${order.selection.tier} (${order.selection.term}m)`,
      status: 'ACTIVE',
      billing_cycles: [
        {
          frequency: { interval_unit: 'MONTH', interval_count: 1 },
          tenure_type: 'REGULAR',
          sequence: 1,
          total_cycles: Number(order.selection.term) === 1 ? 0 : Number(order.selection.term),
          pricing_scheme: {
            fixed_price: { value: monthlyIncVat, currency_code: 'GBP' },
          },
        },
      ],
      payment_preferences: {
        auto_bill_outstanding: true,
        setup_fee: { value: oneOffIncVat, currency_code: 'GBP' },
        setup_fee_failure_action: 'CANCEL',
        payment_failure_threshold: 3,
      },
    }),
  });
  const plan = await planRes.json();
  if (!planRes.ok || !plan.id) {
    throw new Error(plan?.message || 'PayPal plan creation failed');
  }

  // 3. Create Subscription
  const subRes = await fetch(`${baseUrl}/v1/billing/subscriptions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      plan_id: plan.id,
      custom_id: order.orderRef,
      subscriber: {
        name: { given_name: order.customer.fullName },
        email_address: order.customer.email,
      },
      application_context: {
        brand_name: 'Optimus Networks',
        locale: 'en-GB',
        shipping_preference: 'NO_SHIPPING',
        user_action: 'SUBSCRIBE_NOW',
        return_url: `${origin}/api/broadband/paypal/return?ref=${encodeURIComponent(order.orderRef)}`,
        cancel_url: `${origin}/broadband?checkout=cancelled&order=${encodeURIComponent(order.orderRef)}`,
      },
    }),
  });
  const sub = await subRes.json();
  if (!subRes.ok || !sub.id) {
    throw new Error(sub?.message || 'PayPal subscription creation failed');
  }
  const approveLink = (sub.links || []).find((l) => l.rel === 'approve')?.href;
  if (!approveLink) {
    throw new Error('PayPal approve link missing');
  }
  return { subscriptionId: sub.id, approveUrl: approveLink };
}

export async function getPayPalSubscription(subscriptionId) {
  const token = await getPayPalAccessToken();
  const res = await fetch(`${getPayPalBaseUrl()}/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message || 'Failed to verify PayPal subscription');
  }
  return data;
}
