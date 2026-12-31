import crypto from 'node:crypto';
import { updateDb } from './store.js';

function getBrevoKey() {
  return (
    process.env.BREVO_API_KEY ||
    process.env.VITE_BREVO_API_KEY ||
    ''
  );
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatTermLabel(term) {
  return Number(term) === 1 ? '1 month (Monthly Rolling)' : `${term} months`;
}

function formatGBP(n) {
  return `£${Number(n || 0).toFixed(2)}`;
}

export function formatActivationDate(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return String(isoStr);
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function formatPackageTitle(tier) {
  return tier === 'SoGEA 80/20' ? 'SoGEA 80/20 Superfast Broadband' : `Full Fibre ${tier}`;
}

async function sendViaBrevo({ to, replyTo, subject, htmlContent, textContent, kind, orderRef = null, leadId = null }) {
  const apiKey = getBrevoKey();
  const payload = {
    sender: { name: 'Optimus Networks', email: 'salesteam@optimusnetworks.co.uk' },
    to: Array.isArray(to) ? to : [to],
    ...(replyTo ? { replyTo } : {}),
    subject,
    htmlContent,
    ...(textContent ? { textContent } : {}),
  };

  let ok = false;
  let statusCode = 0;
  let responseData = null;

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    statusCode = res.status;
    responseData = await res.json().catch(() => ({}));
    ok = res.ok;
  } catch (err) {
    responseData = { error: err.message };
  }

  updateDb((db) => {
    db.emailLogs.unshift({
      id: `eml_${crypto.randomBytes(6).toString('hex')}`,
      kind,
      to: payload.to.map((r) => r.email).join(', '),
      subject,
      orderRef,
      leadId,
      ok,
      statusCode,
      response: responseData,
      createdAt: new Date().toISOString(),
    });
    if (db.emailLogs.length > 500) db.emailLogs.length = 500;
  });

  return { ok, statusCode, responseData };
}

export async function sendSalesOrderEmail(order, salesEmail = 'salesteam@optimusnetworks.co.uk') {
  const bizOrName = order.customer.businessName?.trim() || order.customer.fullName;
  const ctx = order.checkContext || {};
  const isUnmatched = ctx.unmatchedStatus === 'UNMATCHED';
  const isAwaitingBacs = order.paymentProvider === 'bacs' && order.paymentStatus === 'awaiting_bacs';
  const baseSubject = `New broadband order – ${bizOrName} – ${order.orderRef}`;
  const subject = isUnmatched
    ? `UNMATCHED – ${baseSubject}`
    : isAwaitingBacs
    ? `AWAITING BACS – ${baseSubject}`
    : baseSubject;

  const isSogea = order.selection.tier === 'SoGEA 80/20';
  const serviceType = isSogea ? 'SoGEA 80/20' : `FTTP ${order.selection.tier}`;

  const addonsList =
    [
      order.selection.addons?.wifiRouter ? 'WiFi 7 Router' : null,
      order.selection.addons?.backup5g ? '5G Backup' : null,
    ]
      .filter(Boolean)
      .join(', ') || 'None';

  const ontFormatted =
    Array.isArray(ctx.ontDetails) && ctx.ontDetails.length > 0
      ? ctx.ontDetails
          .map((o) => {
            const ports = (o.ports || [])
              .map((p) => `Port ${p.number}: ${p.status} (${p.maxSpeed}M)`)
              .join(', ');
            return `${o.reference || 'N/A'} / ${o.serialNumber || 'N/A'}${ports ? ` [${ports}]` : ''}`;
          })
          .join('; ')
      : 'None';

  const accessLinesFormatted =
    Array.isArray(ctx.accessLines) && ctx.accessLines.length > 0
      ? ctx.accessLines
          .map(
            (l) =>
              `${l.serviceType} (${l.lineType}${l.last2Digits ? `, ending ${l.last2Digits}` : ''}${
                l.accessLineId ? `, ${l.accessLineId}` : ''
              })`
          )
          .join('; ')
      : 'None';

  const sogeaSpeedText = ctx.sogeaEstimate
    ? `Download: ${ctx.sogeaEstimate.downloadRange || 'N/A'}, Upload: ${
        ctx.sogeaEstimate.uploadRange || 'N/A'
      }${ctx.sogeaEstimate.mdfSiteName ? ` (Exchange: ${ctx.sogeaEstimate.mdfSiteName})` : ''}`
    : null;

  const activationFormatted = ctx.minimumActivationDate
    ? `From ${formatActivationDate(ctx.minimumActivationDate)} (${ctx.minimumActivationDate})`
    : 'Not specified';

  const lines = [
    ['Order reference', order.orderRef],
    ['Customer full name', order.customer.fullName],
    ['Contact number', order.customer.phone],
    ['Customer email', order.customer.email],
    ['Business name', order.customer.businessName || 'Not provided'],
    ['Full address', order.address.fullAddress],
    ['addressReferenceNumber', order.address.addressReferenceNumber || 'N/A'],
    ['districtCode', order.address.districtCode || 'N/A'],
    ['availabilityReference', ctx.availabilityReference || 'N/A'],
    ['Service type', serviceType],
    ...(isSogea && sogeaSpeedText ? [['Speed estimate (SoGEA)', sogeaSpeedText]] : []),
    ['Contract term', formatTermLabel(order.selection.term)],
    ['Install type (from check)', order.selection.installType],
    ['ONT reference and serial', ontFormatted],
    ['Appointment required', ctx.appointmentRequired || 'N/A'],
    [
      'Allowed install types',
      Array.isArray(ctx.allowedAppointmentTypes) && ctx.allowedAppointmentTypes.length
        ? ctx.allowedAppointmentTypes.join(', ')
        : 'Standard',
    ],
    ['Earliest activation date', activationFormatted],
    [
      'Products orderable',
      Array.isArray(ctx.productsOrderable) && ctx.productsOrderable.length
        ? ctx.productsOrderable.join(', ')
        : 'N/A',
    ],
    ['Access lines found', accessLinesFormatted],
    ['Current provider (customer)', order.selection.currentProvider || 'Not specified'],
    ['Customer wants', order.selection.customerWants || ''],
    ['Unmatched info', ctx.unmatchedDetail || 'Matched'],
    ['Supplier REF', order.pricing.supplierRef],
    [
      'Remaining checks',
      ctx.remainingChecks !== null && ctx.remainingChecks !== undefined
        ? String(ctx.remainingChecks)
        : 'N/A',
    ],
    ['Install option chosen', order.selection.installOption || 'Standard'],
    ['Preferred install date', order.customer.installDate || 'Earliest available'],
    ['Add-ons', addonsList],
    ['Monthly total (ex VAT)', `${formatGBP(order.pricing.monthlyExVat)}/mo`],
    ['One-off setup total (ex VAT)', formatGBP(order.pricing.oneOffExVat)],
    [isAwaitingBacs ? 'Due via BACS (inc VAT)' : 'Paid today (inc VAT)', formatGBP(order.pricing.todayTotalIncVat)],
    ['Payment provider', `${order.paymentProvider} (${order.paymentStatus})`],
    ...(order.bacsMandate
      ? [
          ['BACS Account Holder', order.bacsMandate.accountHolderName],
          ...(order.bacsMandate.bankName ? [['BACS Bank Name', order.bacsMandate.bankName]] : []),
          ['BACS Sort Code', order.bacsMandate.sortCode],
          ['BACS Account Number', order.bacsMandate.accountNumber],
          ['BACS Mandate Signed', order.bacsMandate.mandateAcceptedAt],
        ]
      : []),
    ['T&Cs accepted', order.termsAcceptedAt || order.createdAt],
  ];

  const textContent = lines.map(([k, v]) => `${k}: ${v}`).join('\n');
  const tableRows = lines
    .map(([k, v]) => {
      const highlightUnmatched = k === 'Unmatched info' && isUnmatched;
      return `
        <tr>
          <td style="padding:9px 12px;border:1px solid #e8eaed;background:#f8fafc;font-weight:600;color:#334155;width:230px;">${escapeHtml(k)}</td>
          <td style="padding:9px 12px;border:1px solid #e8eaed;color:${
            highlightUnmatched ? '#b91c1c' : '#0f172a'
          };font-weight:${highlightUnmatched ? '700' : '400'};">${escapeHtml(v)}</td>
        </tr>`;
    })
    .join('');

  const htmlContent = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;max-width:680px;margin:0 auto;padding:24px;border:1px solid #e8eaed;border-radius:12px;background:#ffffff;">
      <div style="border-bottom:2px solid ${isUnmatched ? '#dc2626' : '#0b5cd5'};padding-bottom:14px;margin-bottom:18px;">
        <h2 style="margin:0;color:${isUnmatched ? '#dc2626' : '#0b5cd5'};font-size:20px;">${escapeHtml(subject)}</h2>
        <p style="margin:6px 0 0;color:#4b5563;font-size:13px;">${
          isAwaitingBacs
            ? 'Direct BACS Bank Transfer order — await payment confirmation in bank/admin before submitting to supplier.'
            : 'Automated order notification — place order with supplier referenced below.'
        }</p>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:13.5px;">${tableRows}</table>
    </div>`;

  return sendViaBrevo({
    to: [{ email: salesEmail, name: 'Optimus Sales Team' }],
    replyTo: { email: order.customer.email, name: order.customer.fullName },
    subject,
    htmlContent,
    textContent,
    kind: 'sales_order',
    orderRef: order.orderRef,
  });
}

export async function sendCustomerOrderEmail(order, bacsSettings = null) {
  const isBacsPending = order.paymentProvider === 'bacs' && order.paymentStatus === 'awaiting_bacs';
  const subject = isBacsPending
    ? `Your Optimus Networks order & BACS payment details (${order.orderRef})`
    : `Your Optimus Networks broadband order confirmation (${order.orderRef})`;
  const ctx = order.checkContext || {};
  const isSogea = order.selection.tier === 'SoGEA 80/20';
  const pkgLabel = formatPackageTitle(order.selection.tier);
  const activationDisplay = ctx.minimumActivationDate
    ? `From ${formatActivationDate(ctx.minimumActivationDate)}`
    : null;

  const addonsList =
    [
      order.selection.addons?.wifiRouter ? 'WiFi 7 Router' : null,
      order.selection.addons?.backup5g ? '5G Backup' : null,
    ]
      .filter(Boolean)
      .join(', ') || 'None';

  const hasBankNumbers = Boolean(bacsSettings?.sortCode && bacsSettings?.accountNumber);
  const bacsTextLines = isBacsPending
    ? [
        '',
        'BACS / Bank Transfer Details:',
        `Amount due: ${formatGBP(order.pricing.todayTotalIncVat)} (inc VAT)`,
        `Payment reference: ${order.orderRef}`,
        ...(order.bacsMandate
          ? [
              `Submitted account holder: ${order.bacsMandate.accountHolderName}`,
              `Submitted account ending: ****${order.bacsMandate.accountLast4}`,
            ]
          : []),
        ...(hasBankNumbers
          ? [
              `Pay to account name: ${bacsSettings.accountName || 'Optimus Networks Ltd'}`,
              ...(bacsSettings.bankName ? [`Bank name: ${bacsSettings.bankName}`] : []),
              `Sort code: ${bacsSettings.sortCode}`,
              `Account number: ${bacsSettings.accountNumber}`,
            ]
          : ['Our billing team has received your BACS mandate details and will confirm setup/collection shortly. Quote your order reference if calling 0333 016 4050.']),
        ...(bacsSettings?.instructions ? [bacsSettings.instructions] : []),
      ]
    : [];

  const textContent = [
    `Hi ${order.customer.fullName},`,
    '',
    `Thank you for your broadband order with Optimus Networks. Your order reference is ${order.orderRef}.`,
    '',
    `Installation address: ${order.address.fullAddress}`,
    `Package: ${pkgLabel}`,
    ...(isSogea && ctx.sogeaEstimate?.summaryText ? [`Estimated speed: ${ctx.sogeaEstimate.summaryText}`] : []),
    `Contract term: ${formatTermLabel(order.selection.term)}`,
    `Install type: ${order.selection.installType}`,
    ...(activationDisplay ? [`Earliest activation: ${activationDisplay}`] : []),
    `Add-ons: ${addonsList}`,
    `Preferred install date: ${order.customer.installDate || 'Earliest available'}`,
    `${isBacsPending ? 'Amount due via BACS (inc VAT)' : 'Paid today (inc VAT)'}: ${formatGBP(order.pricing.todayTotalIncVat)}`,
    `Monthly ongoing (ex VAT): ${formatGBP(order.pricing.monthlyExVat)}/mo (+ VAT)`,
    ...bacsTextLines,
    '',
    'What happens next:',
    isBacsPending
      ? 'Once your BACS transfer arrives, our provisioning team will confirm payment and schedule your Openreach installation.'
      : 'Our provisioning team will complete your line check, confirm your installation date by email/phone, and keep you updated at every stage.',
    'All packages are sold subject to line check.',
    '',
    'Optimus Networks Ltd · 0333 016 4050 · salesteam@optimusnetworks.co.uk',
  ].join('\n');

  const bacsHtmlSection = isBacsPending
    ? `
      <div style="margin:18px 0;padding:16px;border-radius:10px;background:#f5f8fc;border:1px solid #bfdbfe;">
        <h3 style="margin:0 0 10px;color:#0b5cd5;font-size:15px;">BACS Payment & Bank Details (Awaiting Verification)</h3>
        ${
          order.bacsMandate
            ? `<p style="margin:0 0 10px;color:#1f2328;font-size:13.5px;line-height:1.5;">Submitted bank account: <strong>${escapeHtml(order.bacsMandate.accountHolderName)}</strong> (ending <strong>****${escapeHtml(order.bacsMandate.accountLast4)}</strong>).</p>`
            : ''
        }
        ${
          hasBankNumbers
            ? `<table style="width:100%;border-collapse:collapse;font-size:13.5px;">
                <tr><td style="padding:6px 0;color:#4b5563;width:160px;">Pay To Account</td><td style="padding:6px 0;color:#0a0a0a;font-weight:500;">${escapeHtml(bacsSettings.accountName || 'Optimus Networks Ltd')}</td></tr>
                ${bacsSettings.bankName ? `<tr><td style="padding:6px 0;color:#4b5563;">Bank Name</td><td style="padding:6px 0;color:#0a0a0a;font-weight:500;">${escapeHtml(bacsSettings.bankName)}</td></tr>` : ''}
                <tr><td style="padding:6px 0;color:#4b5563;">Sort Code</td><td style="padding:6px 0;color:#0a0a0a;font-weight:500;">${escapeHtml(bacsSettings.sortCode)}</td></tr>
                <tr><td style="padding:6px 0;color:#4b5563;">Account Number</td><td style="padding:6px 0;color:#0a0a0a;font-weight:500;">${escapeHtml(bacsSettings.accountNumber)}</td></tr>
                <tr><td style="padding:6px 0;color:#4b5563;">Amount Due</td><td style="padding:6px 0;color:#0b5cd5;font-weight:500;">${escapeHtml(formatGBP(order.pricing.todayTotalIncVat))}</td></tr>
                <tr><td style="padding:6px 0;color:#4b5563;">Payment Reference</td><td style="padding:6px 0;color:#0b5cd5;font-weight:500;">${escapeHtml(order.orderRef)}</td></tr>
              </table>`
            : `<p style="margin:0;color:#1f2328;font-size:13.5px;line-height:1.5;">Amount due: <strong>${escapeHtml(formatGBP(order.pricing.todayTotalIncVat))}</strong> · Reference: <strong>${escapeHtml(order.orderRef)}</strong>. Our billing team is verifying your BACS mandate details and will confirm collection shortly.</p>`
        }
        ${bacsSettings?.instructions ? `<p style="margin:10px 0 0;color:#4b5563;font-size:12.5px;line-height:1.5;">${escapeHtml(bacsSettings.instructions)}</p>` : ''}
      </div>`
    : '';

  const htmlContent = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;max-width:620px;margin:0 auto;padding:24px;border:1px solid #e8eaed;border-radius:12px;background:#ffffff;">
      <div style="border-bottom:2px solid #0b5cd5;padding-bottom:14px;margin-bottom:18px;">
        <div style="font-size:20px;color:#0b5cd5;margin-bottom:4px;">Optimus<strong>Networks</strong></div>
        <h2 style="margin:0;color:#0a0a0a;font-size:20px;">${isBacsPending ? 'Order Received (Awaiting BACS)' : 'Order Confirmation'} — ${escapeHtml(order.orderRef)}</h2>
      </div>
      <p style="color:#1f2328;font-size:15px;line-height:1.6;">Hi ${escapeHtml(order.customer.fullName)},</p>
      <p style="color:#4b5563;font-size:14px;line-height:1.6;">${
        isBacsPending
          ? 'Thank you for your broadband order with Optimus Networks. Please complete your BACS bank transfer using the details below so we can begin provisioning.'
          : 'Thank you for ordering with Optimus Networks. Our team is now reviewing your order and will confirm your line check and installation schedule shortly.'
      }</p>
      ${bacsHtmlSection}
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin:16px 0;">
        <tr><td style="padding:9px 12px;border:1px solid #e8eaed;background:#f8fafc;font-weight:600;width:190px;">Order Reference</td><td style="padding:9px 12px;border:1px solid #e8eaed;font-weight:600;color:#0b5cd5;">${escapeHtml(order.orderRef)}</td></tr>
        <tr><td style="padding:9px 12px;border:1px solid #e8eaed;background:#f8fafc;font-weight:600;">Address</td><td style="padding:9px 12px;border:1px solid #e8eaed;">${escapeHtml(order.address.fullAddress)}</td></tr>
        <tr><td style="padding:9px 12px;border:1px solid #e8eaed;background:#f8fafc;font-weight:600;">Package</td><td style="padding:9px 12px;border:1px solid #e8eaed;">${escapeHtml(pkgLabel)} · ${escapeHtml(formatTermLabel(order.selection.term))}</td></tr>
        ${
          isSogea && ctx.sogeaEstimate?.summaryText
            ? `<tr><td style="padding:9px 12px;border:1px solid #e8eaed;background:#f8fafc;font-weight:600;">Speed Estimate</td><td style="padding:9px 12px;border:1px solid #e8eaed;">${escapeHtml(ctx.sogeaEstimate.summaryText)}</td></tr>`
            : ''
        }
        <tr><td style="padding:9px 12px;border:1px solid #e8eaed;background:#f8fafc;font-weight:600;">Install Type</td><td style="padding:9px 12px;border:1px solid #e8eaed;">${escapeHtml(order.selection.installType)}</td></tr>
        ${
          activationDisplay
            ? `<tr><td style="padding:9px 12px;border:1px solid #e8eaed;background:#f8fafc;font-weight:600;">Earliest Activation</td><td style="padding:9px 12px;border:1px solid #e8eaed;">${escapeHtml(activationDisplay)}</td></tr>`
            : ''
        }
        <tr><td style="padding:9px 12px;border:1px solid #e8eaed;background:#f8fafc;font-weight:600;">Add-ons</td><td style="padding:9px 12px;border:1px solid #e8eaed;">${escapeHtml(addonsList)}</td></tr>
        <tr><td style="padding:9px 12px;border:1px solid #e8eaed;background:#f8fafc;font-weight:600;">${isBacsPending ? 'Due via BACS (inc VAT)' : 'Paid Today (inc VAT)'}</td><td style="padding:9px 12px;border:1px solid #e8eaed;font-weight:600;">${escapeHtml(formatGBP(order.pricing.todayTotalIncVat))}</td></tr>
        <tr><td style="padding:9px 12px;border:1px solid #e8eaed;background:#f8fafc;font-weight:600;">Monthly Price (ex VAT)</td><td style="padding:9px 12px;border:1px solid #e8eaed;">${escapeHtml(formatGBP(order.pricing.monthlyExVat))}/mo</td></tr>
      </table>
      <p style="color:#6b7280;font-size:12px;">All packages are sold subject to line check. Need help? Call us on 0333 016 4050.</p>
    </div>`;

  return sendViaBrevo({
    to: [{ email: order.customer.email, name: order.customer.fullName }],
    subject,
    htmlContent,
    textContent,
    kind: 'customer_confirmation',
    orderRef: order.orderRef,
  });
}

export async function sendBacsPaymentConfirmedEmail(order) {
  const subject = `BACS payment received — order confirmed (${order.orderRef})`;
  const pkgLabel = formatPackageTitle(order.selection.tier);
  const textContent = [
    `Hi ${order.customer.fullName},`,
    '',
    `We have received your BACS bank transfer of ${formatGBP(order.pricing.todayTotalIncVat)} (inc VAT) for order ${order.orderRef}.`,
    `Package: ${pkgLabel} · ${formatTermLabel(order.selection.term)}`,
    `Address: ${order.address.fullAddress}`,
    '',
    'Your broadband order is now confirmed and our provisioning team is processing your Openreach installation.',
    '',
    'Optimus Networks Ltd · 0333 016 4050 · salesteam@optimusnetworks.co.uk',
  ].join('\n');

  const htmlContent = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;max-width:620px;margin:0 auto;padding:24px;border:1px solid #e8eaed;border-radius:12px;background:#ffffff;">
      <div style="border-bottom:2px solid #0b5cd5;padding-bottom:14px;margin-bottom:18px;">
        <div style="font-size:20px;color:#0b5cd5;margin-bottom:4px;">OptimusNetworks</div>
        <h2 style="margin:0;color:#0a0a0a;font-size:20px;">BACS Payment Received — ${escapeHtml(order.orderRef)}</h2>
      </div>
      <p style="color:#1f2328;font-size:15px;line-height:1.6;">Hi ${escapeHtml(order.customer.fullName)},</p>
      <p style="color:#4b5563;font-size:14px;line-height:1.6;">We have received your BACS bank transfer of <strong>${escapeHtml(formatGBP(order.pricing.todayTotalIncVat))}</strong> (inc VAT) for <strong>${escapeHtml(pkgLabel)}</strong> at ${escapeHtml(order.address.fullAddress)}.</p>
      <p style="color:#4b5563;font-size:14px;line-height:1.6;">Your order is now confirmed and our provisioning team will update you with your installation schedule shortly.</p>
      <p style="color:#6b7280;font-size:12px;">Need help? Call us on 0333 016 4050.</p>
    </div>`;

  return sendViaBrevo({
    to: [{ email: order.customer.email, name: order.customer.fullName }],
    subject,
    htmlContent,
    textContent,
    kind: 'bacs_payment_confirmed',
    orderRef: order.orderRef,
  });
}

export async function sendExitLeadEmail(lead, salesEmail = 'salesteam@optimusnetworks.co.uk') {
  const labels = {
    manual_address: 'Manual Address Inquiry (Address Not Found)',
    silver_callback: 'Silver Match Callback Request',
    not_available_callback: 'Broadband Not Available Callback Request',
    planned_interest: 'Full Fibre Planned — Register Interest',
    api_error_callback: 'Availability Check Error — Callback Request',
  };
  const title = labels[lead.type] || 'Broadband Checker Lead';
  const subject = `${title} – ${lead.company || lead.name} – ${lead.postcode || 'UK'}`;

  const rows = [
    ['Lead ID', lead.id],
    ['Form Source', `Broadband Availability Checker - ${title} (/broadband)`],
    ['Exit Type', title],
    ['Name', lead.name],
    ['Phone', lead.phone],
    ['Email', lead.email || 'Not provided'],
    ['Business Name', lead.company || 'Not provided'],
    ['Postcode', lead.postcode || 'Not provided'],
    ['Address', lead.fullAddress || 'Not provided'],
    ['addressReferenceNumber', lead.addressReferenceNumber || 'N/A'],
    ['districtCode', lead.districtCode || 'N/A'],
    ['Ready For Service Date', lead.readyForServiceDate || 'N/A'],
    ['Notes', lead.notes || 'None'],
  ];

  const textContent = rows.map(([k, v]) => `${k}: ${v}`).join('\n');
  const htmlRows = rows
    .map(
      ([k, v]) => `
        <tr>
          <td style="padding:9px 12px;border:1px solid #e8eaed;background:#f8fafc;font-weight:600;color:#334155;width:190px;">${escapeHtml(k)}</td>
          <td style="padding:9px 12px;border:1px solid #e8eaed;color:#0f172a;">${escapeHtml(v)}</td>
        </tr>`
    )
    .join('');

  const htmlContent = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;max-width:620px;margin:0 auto;padding:24px;border:1px solid #e8eaed;border-radius:12px;background:#ffffff;">
      <div style="border-bottom:2px solid #0b5cd5;padding-bottom:14px;margin-bottom:18px;">
        <h2 style="margin:0;color:#0b5cd5;font-size:20px;">${escapeHtml(title)}</h2>
        <p style="margin:6px 0 0;color:#4b5563;font-size:13px;">Captured from Optimus Networks Broadband Availability Checker.</p>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">${htmlRows}</table>
    </div>`;

  return sendViaBrevo({
    to: [{ email: salesEmail, name: 'Optimus Sales Team' }],
    replyTo: lead.email ? { email: lead.email, name: lead.name } : undefined,
    subject,
    htmlContent,
    textContent,
    kind: 'exit_lead',
    leadId: lead.id,
  });
}

export async function sendLowQuotaAlertEmail({ remaining, periodTotal }, salesEmail = 'salesteam@optimusnetworks.co.uk') {
  const subject = `ALERT: Elite API remaining availability checks low (${remaining}/${periodTotal})`;
  const textContent = [
    'Optimus Networks Website — Elite API Quota Alert',
    '',
    `Remaining availability checks: ${remaining} of ${periodTotal}.`,
    remaining < 20
      ? 'CRITICAL: Fewer than 20 checks remain. The website has automatically switched to showing the callback form instead of calling Elite.'
      : 'WARNING: Remaining checks have dropped below 100. Please review usage or contact Elite.',
  ].join('\n');

  const htmlContent = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #fecaca;border-radius:12px;background:#ffffff;">
      <h2 style="margin:0 0 12px;color:#dc2626;font-size:19px;">${escapeHtml(subject)}</h2>
      <p style="color:#1f2328;font-size:14px;line-height:1.6;">
        Remaining availability checks reported by Elite API: <strong>${remaining} / ${periodTotal}</strong>.
      </p>
      <p style="color:#4b5563;font-size:13.5px;line-height:1.6;">
        ${
          remaining < 20
            ? 'Because remaining checks are below 20, the live checker automatically shows the callback form instead of making new Elite API availability calls.'
            : 'Remaining checks have fallen below 100. Please verify period reset or quota with Elite.'
        }
      </p>
    </div>`;

  return sendViaBrevo({
    to: [{ email: salesEmail, name: 'Optimus Sales Team' }],
    subject,
    htmlContent,
    textContent,
    kind: 'quota_alert',
  });
}
