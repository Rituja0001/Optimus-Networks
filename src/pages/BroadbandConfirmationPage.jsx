import React, { useEffect, useState } from 'react';
import {
  formatActivationShort,
  formatGBP,
  formatPackageTitle,
  formatTermLabel,
} from '../data/broadbandConfig';

export default function BroadbandConfirmationPage({ onNavigate }) {
  const params = new URLSearchParams(window.location.search);
  const orderRef = params.get('ref') || '';
  const sessionId = params.get('session_id') || '';

  const [order, setOrder] = useState(null);
  const [awin, setAwin] = useState(null);
  const [bacs, setBacs] = useState(null);
  const [copiedField, setCopiedField] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const handleCopy = (label, value) => {
    if (!value) return;
    navigator.clipboard?.writeText(String(value)).then(() => {
      setCopiedField(label);
      setTimeout(() => setCopiedField(''), 1800);
    }).catch(() => {});
  };

  useEffect(() => {
    try {
      window.sessionStorage.removeItem('optimus-broadband-checkout-draft');
    } catch {
      // ignore
    }

    if (!orderRef) {
      setError('No order reference found in the URL.');
      setLoading(false);
      return;
    }

    const qs = new URLSearchParams({ ref: orderRef });
    if (sessionId) qs.set('session_id', sessionId);

    fetch(`/api/broadband/order?${qs.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setOrder(data.order);
        setAwin(data.awin || null);
        setBacs(data.bacs || null);
      })
      .catch((err) => setError(err.message || 'Could not load order confirmation.'))
      .finally(() => setLoading(false));
  }, [orderRef, sessionId]);

  // Fire Awin conversion tag + fallback pixel + MasterTag on confirmation page once paid/confirmed
  useEffect(() => {
    if (!order || !awin?.enabled || order.paymentStatus === 'awaiting_bacs') return;

    const amount = Number(order.pricing.todaySubtotalExVat || 0).toFixed(2);
    const parts = `DEFAULT:${amount}`;

    window.AWIN = window.AWIN || {};
    window.AWIN.Tracking = window.AWIN.Tracking || {};
    window.AWIN.Tracking.Sale = {
      amount,
      orderRef: order.orderRef,
      parts,
      voucher: '',
      currency: 'GBP',
      channel: 'aw',
      customerAcquisition: '',
    };

    if (awin.merchantId) {
      const pixel = new Image(0, 0);
      pixel.src = `https://www.awin1.com/sread.img?tt=ns&tv=2&merchant=${encodeURIComponent(
        awin.merchantId
      )}&amount=${encodeURIComponent(amount)}&cr=GBP&ref=${encodeURIComponent(
        order.orderRef
      )}&parts=${encodeURIComponent(parts)}&vc=&ch=aw&customeracquisition=`;

      const existing = document.getElementById('awin-mastertag-script');
      if (existing) existing.remove();
      const s = document.createElement('script');
      s.id = 'awin-mastertag-script';
      s.src = `https://www.dwin1.com/${encodeURIComponent(awin.merchantId)}.js`;
      s.type = 'text/javascript';
      s.defer = true;
      document.body.appendChild(s);
    }
  }, [order, awin]);

  const isSogea = order?.selection?.tier === 'SoGEA 80/20' || order?.technology === 'SOGEA';
  const isBacsAwaiting = order?.paymentProvider === 'bacs' && order?.paymentStatus === 'awaiting_bacs';
  const hasBacsNumbers = Boolean(bacs?.sortCode && bacs?.accountNumber);

  return (
    <div className="bg-[#fafafa] min-h-[75vh] py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-[780px] mx-auto">
        {loading ? (
          <div className="bg-white border border-[#e8eaed] rounded-[16px] p-10 text-center">
            <div className="w-8 h-8 border-2 border-[#e7effb] border-t-[#0b5cd5] rounded-full animate-spin mx-auto mb-3" />
            <p className="text-[15px] text-[#4b5563]">Confirming your order...</p>
          </div>
        ) : error ? (
          <div className="bg-white border border-[#e8eaed] rounded-[16px] p-8 text-center">
            <h1 className="text-[22px] font-[500] text-[#0a0a0a] mb-2">Order lookup issue</h1>
            <p className="text-[15px] text-[#4b5563] mb-6">{error}</p>
            <button
              type="button"
              onClick={() => onNavigate('/broadband')}
              className="px-5 h-[44px] rounded-[6px] bg-[#0b5cd5] text-white font-[500] text-[14px] cursor-pointer"
            >
              Return to Broadband Checker
            </button>
          </div>
        ) : order ? (
          <div className="space-y-6">
            {/* Header Card */}
            <div className="bg-white border border-[#e8eaed] rounded-[16px] p-6 sm:p-10 text-center shadow-xs">
              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 ${
                  isBacsAwaiting
                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                    : 'bg-[#e7effb] text-[#0b5cd5]'
                }`}
              >
                {isBacsAwaiting ? (
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
                    <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M5 12.5l4.5 4.5L19 7.5"
                      stroke="#0b5cd5"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </div>
              <span
                className={`inline-block px-3 py-1 rounded-full text-[12px] font-[500] uppercase tracking-[0.06em] mb-3 ${
                  isBacsAwaiting
                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                    : 'bg-[#e7effb] text-[#0b5cd5]'
                }`}
              >
                {isBacsAwaiting ? 'Payment Pending · Awaiting BACS Verification' : 'Order Confirmed'}
              </span>
              <h1 className="text-[28px] sm:text-[36px] font-[500] tracking-[-0.03em] text-[#0a0a0a] leading-[1.15] mb-3">
                {isBacsAwaiting
                  ? `Order received, ${order.customer.fullName.split(' ')[0]} — payment pending`
                  : `Thank you for your order, ${order.customer.fullName.split(' ')[0]}`}
              </h1>
              <p className="text-[15px] sm:text-[16px] text-[#4b5563] max-w-[540px] mx-auto leading-[1.6]">
                {isBacsAwaiting
                  ? `Your BACS details have been submitted and confirmation sent to `
                  : `We have sent a confirmation email to `}
                <strong>{order.customer.email}</strong>
                {isBacsAwaiting
                  ? `. Your order stays pending until BACS verification/transfer (${formatGBP(order.pricing.todayTotalIncVat)}) clears.`
                  : ` and notified our provisioning team.`}
              </p>

              <div className="mt-6 inline-flex flex-col sm:flex-row items-center gap-2 px-5 py-3 rounded-[10px] bg-[#f5f8fc] border border-[#dbeafe]">
                <span className="text-[13px] text-[#4b5563]">Order reference</span>
                <span className="text-[18px] font-[500] text-[#0b5cd5] tracking-[0.02em]">
                  {order.orderRef}
                </span>
              </div>
            </div>

            {isBacsAwaiting && (
              <div className="bg-white border border-[#bfdbfe] rounded-[16px] p-6 sm:p-8 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#e8eaed]">
                  <div>
                    <h2 className="text-[18px] font-[500] text-[#0a0a0a]">
                      BACS Bank Details & Payment Status
                    </h2>
                    <p className="text-[13px] text-[#4b5563] mt-0.5">
                      Use your order reference when transferring or awaiting Direct Debit verification.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[12px] font-[500]">
                    Awaiting BACS ({formatGBP(order.pricing.todayTotalIncVat)})
                  </span>
                </div>

                {order.bacsMandate && (
                  <div className="p-3.5 rounded-[10px] bg-[#fafafa] border border-[#e8eaed] text-[13.5px] text-[#1f2328] flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[#6b7280]">Submitted UK Account: </span>
                      <span className="font-[500]">{order.bacsMandate.accountHolderName}</span>
                      {order.bacsMandate.bankName ? ` (${order.bacsMandate.bankName})` : ''} · Sort Code{' '}
                      <span className="font-[500]">{order.bacsMandate.sortCodeMasked}</span> · Account{' '}
                      <span className="font-[500]">****{order.bacsMandate.accountLast4}</span>
                    </div>
                    <span className="text-[12px] text-emerald-700 font-[500]">Mandate Authorised</span>
                  </div>
                )}

                {hasBacsNumbers ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[14px]">
                    {[
                      ['Account Name', bacs.accountName || 'Optimus Networks Ltd'],
                      ...(bacs.bankName ? [['Bank Name', bacs.bankName]] : []),
                      ['Sort Code', bacs.sortCode],
                      ['Account Number', bacs.accountNumber],
                      ['Amount Due (inc VAT)', formatGBP(order.pricing.todayTotalIncVat)],
                      ['Payment Reference', order.orderRef],
                    ].map(([label, val]) => (
                      <div
                        key={label}
                        className="flex items-center justify-between gap-3 p-3.5 rounded-[10px] bg-[#f5f8fc] border border-[#e8eaed]"
                      >
                        <div className="min-w-0">
                          <div className="text-[11.5px] text-[#6b7280]">{label}</div>
                          <div className="font-[500] text-[#0a0a0a] truncate">{val}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(label, val)}
                          className="px-2.5 py-1 rounded border border-[#dbeafe] bg-white text-[11.5px] font-[500] text-[#0b5cd5] hover:bg-[#e7effb] cursor-pointer shrink-0"
                        >
                          {copiedField === label ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-[10px] bg-[#f5f8fc] border border-[#e8eaed] text-[14px] text-[#1f2328] leading-[1.6]">
                    Amount due: <strong>{formatGBP(order.pricing.todayTotalIncVat)} (inc VAT)</strong> · Payment reference:{' '}
                    <strong className="text-[#0b5cd5]">{order.orderRef}</strong>. Our billing team has your BACS bank details and will confirm collection/transfer instructions shortly, or call <strong>0333 016 4050</strong>.
                  </div>
                )}

                {bacs?.instructions && (
                  <p className="text-[13px] text-[#4b5563] leading-[1.55]">
                    {bacs.instructions}
                  </p>
                )}
              </div>
            )}

            {/* Order Details Card */}
            <div className="bg-white border border-[#e8eaed] rounded-[16px] p-6 sm:p-8 shadow-xs">
              <h2 className="text-[18px] font-[500] text-[#0a0a0a] mb-4 pb-3 border-b border-[#e8eaed]">
                Order Summary
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14px] mb-6">
                <div className="p-3.5 rounded-[10px] bg-[#fafafa] border border-[#e8eaed]">
                  <div className="text-[12px] text-[#6b7280] mb-1">Installation Address</div>
                  <div className="font-[500] text-[#0a0a0a] leading-[1.45]">{order.address.fullAddress}</div>
                </div>
                <div className="p-3.5 rounded-[10px] bg-[#fafafa] border border-[#e8eaed]">
                  <div className="text-[12px] text-[#6b7280] mb-1">Package & Term</div>
                  <div className="font-[500] text-[#0a0a0a]">
                    {formatPackageTitle(order.selection.tier)}
                  </div>
                  <div className="text-[#4b5563] text-[13px] mt-0.5">
                    {formatTermLabel(order.selection.term)} · {order.selection.installType}
                  </div>
                  {isSogea && order.sogeaEstimate?.summaryText && (
                    <div className="text-[#0b5cd5] text-[12.5px] font-[500] mt-1">
                      {order.sogeaEstimate.summaryText}
                    </div>
                  )}
                  {order.minimumActivationDate && (
                    <div className="text-[#4b5563] text-[12px] mt-0.5">
                      Earliest activation: from {formatActivationShort(order.minimumActivationDate)}
                    </div>
                  )}
                </div>
                <div className="p-3.5 rounded-[10px] bg-[#fafafa] border border-[#e8eaed]">
                  <div className="text-[12px] text-[#6b7280] mb-1">Customer Details</div>
                  <div className="font-[500] text-[#0a0a0a]">{order.customer.fullName}</div>
                  {order.customer.businessName && (
                    <div className="text-[#4b5563] text-[13px]">{order.customer.businessName}</div>
                  )}
                  <div className="text-[#4b5563] text-[13px]">{order.customer.phone}</div>
                </div>
                <div className="p-3.5 rounded-[10px] bg-[#fafafa] border border-[#e8eaed]">
                  <div className="text-[12px] text-[#6b7280] mb-1">Preferred Install Date & Add-ons</div>
                  <div className="font-[500] text-[#0a0a0a]">
                    {order.customer.installDate || 'Earliest available'}
                  </div>
                  <div className="text-[#4b5563] text-[13px] mt-0.5">
                    {[
                      order.selection.addons?.wifiRouter ? 'WiFi 7 Router' : null,
                      order.selection.addons?.backup5g ? '5G Backup' : null,
                    ]
                      .filter(Boolean)
                      .join(', ') || 'No add-ons'}
                  </div>
                </div>
              </div>

              <div className="rounded-[12px] bg-[#f5f8fc] border border-[#e8eaed] p-4 space-y-2 text-[14px]">
                <div className="flex justify-between">
                  <span className="text-[#4b5563]">
                    {isSogea ? 'Monthly broadband (SoGEA)' : 'Monthly broadband'} ({formatTermLabel(order.selection.term)})
                  </span>
                  <span className="font-[500]">{formatGBP(order.pricing.mrcExVat)}/mo ex VAT</span>
                </div>
                {order.selection.addons?.backup5g && (
                  <div className="flex justify-between">
                    <span className="text-[#4b5563]">5G Backup</span>
                    <span className="font-[500]">{formatGBP(order.pricing.addonsMonthlyExVat)}/mo ex VAT</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#4b5563]">Setup fee ({order.selection.installType})</span>
                  <span className="font-[500]">
                    {order.pricing.nrcExVat ? `${formatGBP(order.pricing.nrcExVat)} ex VAT` : 'Free'}
                  </span>
                </div>
                {order.selection.addons?.wifiRouter && (
                  <div className="flex justify-between">
                    <span className="text-[#4b5563]">WiFi 7 Router</span>
                    <span className="font-[500]">{formatGBP(order.pricing.addonsOneOffExVat)} ex VAT</span>
                  </div>
                )}
                <div className="border-t border-[#dbeafe] pt-2 flex justify-between">
                  <span className="text-[#4b5563]">Subtotal today (ex VAT)</span>
                  <span>{formatGBP(order.pricing.todaySubtotalExVat)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4b5563]">VAT (20%)</span>
                  <span>{formatGBP(order.pricing.todayVat)}</span>
                </div>
                <div className="flex justify-between text-[16px] font-[500] text-[#0a0a0a] pt-1">
                  <span>{isBacsAwaiting ? 'Due via BACS (inc VAT)' : 'Paid today (inc VAT)'}</span>
                  <span className="text-[#0b5cd5]">{formatGBP(order.pricing.todayTotalIncVat)}</span>
                </div>
              </div>
            </div>

            {/* What Happens Next */}
            <div className="bg-white border border-[#e8eaed] rounded-[16px] p-6 sm:p-8 shadow-xs">
              <h2 className="text-[18px] font-[500] text-[#0a0a0a] mb-4">What happens next</h2>
              <div className="space-y-4">
                {[
                  {
                    step: '1',
                    title: 'Line check & provisioning',
                    text: 'Our provisioning team reviews your order and submits the Openreach order (all packages are subject to line check).',
                  },
                  {
                    step: '2',
                    title: 'Installation date confirmation',
                    text:
                      order.selection.installType === 'Migrate'
                        ? isSogea
                          ? 'Because an existing working line is already at your address, we will take it over remotely without an engineer visit and email your switch-over date.'
                          : 'Because a fibre box is already at your address, no engineer visit is normally required. We will email your switch-over date.'
                        : 'We will confirm your Openreach engineer appointment and dispatch any pre-configured hardware ahead of go-live.',
                  },
                  {
                    step: '3',
                    title: 'Ongoing UK engineer support',
                    text: 'You have direct access to our 24/7 UK support team on 0333 016 4050 throughout installation and beyond.',
                  },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-3.5">
                    <div className="w-7 h-7 rounded-full bg-[#e7effb] text-[#0b5cd5] font-[500] text-[13px] flex items-center justify-center shrink-0 mt-0.5">
                      {item.step}
                    </div>
                    <div>
                      <div className="font-[500] text-[15px] text-[#0a0a0a]">{item.title}</div>
                      <div className="text-[14px] text-[#4b5563] leading-[1.55] mt-0.5">{item.text}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
