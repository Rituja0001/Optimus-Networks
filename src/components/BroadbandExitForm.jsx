import React, { useRef, useState } from 'react';
import HoneypotField from './HoneypotField';
import TurnstileWidget from './TurnstileWidget';

const EXIT_META = {
  manual_address: {
    badge: 'Address not listed',
    title: "We couldn't find your address",
    subtitle:
      'Enter your full address and contact details below. Our team will run a manual Openreach check and come straight back to you.',
    cta: 'Submit address check request',
    showManualAddress: true,
  },
  silver_callback: {
    badge: 'Manual check required',
    title: 'We need to check this address by hand',
    subtitle:
      'This address is a Silver Openreach match, so it cannot be ordered online automatically. Leave your details and our team will verify it for you.',
    cta: 'Request callback',
    showManualAddress: false,
  },
  not_available_callback: {
    badge: 'Broadband unavailable',
    title: "We can't offer broadband at this address yet",
    subtitle:
      'Neither full fibre nor SoGEA superfast broadband is orderable at this exact address yet, though leased line or wireless alternatives may be possible. Leave your details for a callback.',
    cta: 'Request callback',
    showManualAddress: false,
  },
  planned_interest: {
    badge: 'Coming soon',
    title: 'Full fibre is coming — register interest',
    subtitle:
      'Full fibre is planned for your premises. Register your interest below and we will notify you the moment it becomes orderable.',
    cta: 'Register interest',
    showManualAddress: false,
  },
  api_error_callback: {
    badge: 'Availability check issue',
    title: 'Sorry, try again shortly',
    subtitle:
      "We couldn't complete the live availability check right now. Leave your details and an engineer will check your line and call you back.",
    cta: 'Request callback',
    showManualAddress: false,
  },
};

export default function BroadbandExitForm({
  type,
  postcode,
  selectedAddress,
  readyForServiceDate,
  failedCheckMeta,
  captchaConfig,
  onReset,
  onBackToAddresses,
}) {
  const meta = EXIT_META[type] || EXIT_META.api_error_callback;
  const turnstileRef = useRef(null);

  const [form, setForm] = useState({
    line1: '',
    line2: '',
    town: '',
    postcode: postcode || selectedAddress?.postcode || '',
    name: '',
    phone: '',
    email: '',
    company: '',
    notes: '',
    honeypot: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const computedAddress = meta.showManualAddress
      ? [form.line1, form.line2, form.town, form.postcode].filter(Boolean).join(', ')
      : selectedAddress?.fullAddress || '';

    try {
      const captchaToken = await turnstileRef.current?.ensureToken();
      const res = await fetch('/api/broadband/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          postcode: form.postcode || postcode,
          fullAddress: computedAddress,
          addressReferenceNumber: selectedAddress?.addressReferenceNumber || '',
          districtCode: selectedAddress?.districtCode || '',
          readyForServiceDate: readyForServiceDate || null,
          name: form.name,
          phone: form.phone,
          email: form.email,
          company: form.company,
          notes: form.notes,
          honeypot: form.honeypot,
          captchaToken: captchaToken || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit your request.');
      }
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please call 0333 016 4050.');
    } finally {
      turnstileRef.current?.reset();
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-white border border-[#e8eaed] rounded-[16px] p-6 sm:p-8 text-center max-w-[640px] mx-auto shadow-xs">
        <div className="w-12 h-12 rounded-full bg-[#e7effb] text-[#0b5cd5] flex items-center justify-center mx-auto mb-4 text-[22px] font-[500]">
          ✓
        </div>
        <h3 className="text-[22px] sm:text-[24px] font-[500] text-[#0a0a0a] tracking-[-0.02em] mb-2">
          Thank you — we've sent this to our sales team
        </h3>
        <p className="text-[15px] text-[#4b5563] leading-[1.6] mb-6">
          A member of the Optimus Networks team will review your address and contact you shortly. If it's urgent, call us on{' '}
          <a href="tel:03330164050" className="text-[#0b5cd5] font-[500] underline">
            0333 016 4050
          </a>
          .
        </p>
        <button
          type="button"
          onClick={onReset}
          className="px-5 h-[44px] rounded-[6px] border border-[#0b5cd5] text-[#0b5cd5] hover:bg-[#f5f8fc] font-[500] text-[14px] cursor-pointer transition-colors"
        >
          Check another postcode
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#e8eaed] rounded-[16px] p-6 sm:p-8 max-w-[680px] mx-auto shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#e7effb] text-[#0b5cd5] text-[12px] font-[500] tracking-[0.04em] uppercase">
          {meta.badge}
        </span>
        <button
          type="button"
          onClick={onReset}
          className="text-[13px] font-[500] text-[#0b5cd5] hover:underline cursor-pointer"
        >
          ← Try another postcode
        </button>
      </div>

      <h3 className="text-[22px] sm:text-[26px] font-[500] text-[#0a0a0a] tracking-[-0.025em] leading-[1.2] mb-2">
        {meta.title}
      </h3>
      <p className="text-[15px] text-[#4b5563] leading-[1.6] mb-5">
        {failedCheckMeta?.message || meta.subtitle}
      </p>

      {failedCheckMeta?.hasOtherGoldEntries && onBackToAddresses && (
        <div className="mb-5 p-4 rounded-[10px] bg-[#e7effb] border border-[#bfdbfe] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-[13.5px] text-[#1e3a8a] leading-[1.5]">
            Other address entries were found for <strong>{postcode}</strong> (such as a Head Office or main building entry). Try selecting another entry first:
          </div>
          <button
            type="button"
            onClick={onBackToAddresses}
            className="px-4 h-[38px] rounded-[6px] bg-[#0b5cd5] hover:bg-[#0952c2] text-white text-[13px] font-[500] whitespace-nowrap shrink-0 cursor-pointer"
          >
            ← Choose another address
          </button>
        </div>
      )}

      {readyForServiceDate && (
        <div className="mb-5 px-4 py-3 rounded-[10px] bg-[#f5f8fc] border border-[#dbeafe] text-[14px] text-[#1e3a8a]">
          Estimated Ready for Service date: <strong>{readyForServiceDate}</strong>
        </div>
      )}

      {selectedAddress?.fullAddress && !meta.showManualAddress && (
        <div className="mb-5 px-4 py-3 rounded-[10px] bg-[#f5f8fc] border border-[#e8eaed] text-[14px] text-[#1f2328]">
          <span className="text-[#4b5563] block text-[12px] mb-0.5">Selected address</span>
          <span className="font-[500]">{selectedAddress.fullAddress}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <HoneypotField
          value={form.honeypot}
          onChange={(e) => setForm({ ...form, honeypot: e.target.value })}
        />

        {meta.showManualAddress && (
          <div className="p-4 rounded-[12px] bg-[#fafafa] border border-[#e8eaed] space-y-3">
            <div className="text-[13px] font-[500] text-[#0a0a0a] uppercase tracking-[0.04em]">
              Manual address details
            </div>
            <div>
              <label className="block text-[13px] font-[500] text-[#0a0a0a] mb-1">
                Building number & street *
              </label>
              <input
                required
                type="text"
                value={form.line1}
                onChange={(e) => setForm({ ...form, line1: e.target.value })}
                placeholder="Unit 4, Gawsworth Business Court"
                className="w-full h-[44px] px-3.5 rounded-[8px] border border-[#d1d5db] bg-white text-[15px] focus:outline-none focus:border-[#0b5cd5]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[13px] font-[500] text-[#0a0a0a] mb-1">
                  Address line 2
                </label>
                <input
                  type="text"
                  value={form.line2}
                  onChange={(e) => setForm({ ...form, line2: e.target.value })}
                  placeholder="Shellow Lane"
                  className="w-full h-[44px] px-3.5 rounded-[8px] border border-[#d1d5db] bg-white text-[15px] focus:outline-none focus:border-[#0b5cd5]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-[500] text-[#0a0a0a] mb-1">Town / City</label>
                <input
                  type="text"
                  value={form.town}
                  onChange={(e) => setForm({ ...form, town: e.target.value })}
                  placeholder="Congleton"
                  className="w-full h-[44px] px-3.5 rounded-[8px] border border-[#d1d5db] bg-white text-[15px] focus:outline-none focus:border-[#0b5cd5]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-[500] text-[#0a0a0a] mb-1">Postcode *</label>
                <input
                  required
                  type="text"
                  value={form.postcode}
                  onChange={(e) => setForm({ ...form, postcode: e.target.value.toUpperCase() })}
                  placeholder="CW12 2NX"
                  className="w-full h-[44px] px-3.5 rounded-[8px] border border-[#d1d5db] bg-white text-[15px] focus:outline-none focus:border-[#0b5cd5]"
                />
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[13px] font-[500] text-[#0a0a0a] mb-1">Full name *</label>
            <input
              required
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Jane Smith"
              className="w-full h-[44px] px-3.5 rounded-[8px] border border-[#d1d5db] bg-white text-[15px] focus:outline-none focus:border-[#0b5cd5]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-[500] text-[#0a0a0a] mb-1">Contact number *</label>
            <input
              required
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="07123 456789"
              className="w-full h-[44px] px-3.5 rounded-[8px] border border-[#d1d5db] bg-white text-[15px] focus:outline-none focus:border-[#0b5cd5]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-[500] text-[#0a0a0a] mb-1">Email *</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="jane@company.co.uk"
              className="w-full h-[44px] px-3.5 rounded-[8px] border border-[#d1d5db] bg-white text-[15px] focus:outline-none focus:border-[#0b5cd5]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-[500] text-[#0a0a0a] mb-1">
              Business name <span className="text-[#6b7280] font-[400]">(optional)</span>
            </label>
            <input
              type="text"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              placeholder="Acme Ltd"
              className="w-full h-[44px] px-3.5 rounded-[8px] border border-[#d1d5db] bg-white text-[15px] focus:outline-none focus:border-[#0b5cd5]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-[500] text-[#0a0a0a] mb-1">
            Notes <span className="text-[#6b7280] font-[400]">(optional)</span>
          </label>
          <textarea
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Preferred callback time or requirements..."
            className="w-full p-3 rounded-[8px] border border-[#d1d5db] bg-white text-[15px] focus:outline-none focus:border-[#0b5cd5]"
          />
        </div>

        {error && (
          <div className="p-3 rounded-[8px] bg-red-50 border border-red-200 text-[13.5px] text-red-700">
            {error}
          </div>
        )}

        <TurnstileWidget
          ref={turnstileRef}
          provider={captchaConfig?.provider}
          siteKey={captchaConfig?.siteKey}
          className="flex justify-center"
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full h-[48px] rounded-[6px] bg-[#0b5cd5] hover:bg-[#0952c2] disabled:opacity-50 text-white font-[500] text-[15px] cursor-pointer transition-colors"
        >
          {submitting ? 'Sending...' : meta.cta}
        </button>
      </form>
    </div>
  );
}
