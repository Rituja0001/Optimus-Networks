import React, { useEffect, useState } from 'react';
import { formatGBP, formatPackageTitle, formatTermLabel } from '../data/broadbandConfig';

export default function SandboxCheckoutPage({ onNavigate }) {
  const params = new URLSearchParams(window.location.search);
  const orderRef = params.get('ref') || '';
  const provider = params.get('provider') || 'stripe';

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderRef) {
      setError('Missing order reference.');
      setLoading(false);
      return;
    }
    fetch(`/api/broadband/order?ref=${encodeURIComponent(orderRef)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setOrder(data.order);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [orderRef]);

  const handleSimulate = async (outcome) => {
    setProcessing(true);
    setError('');
    try {
      const res = await fetch('/api/broadband/checkout/confirm-sandbox', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderRef, outcome }),
      });
      const data = await res.json();
      if (data.redirectUrl) {
        onNavigate(data.redirectUrl);
      }
    } catch (err) {
      setError(err.message);
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-[80vh] bg-[#fafafa] py-12 px-4">
      <div className="max-w-[540px] mx-auto bg-white border border-[#e8eaed] rounded-[16px] p-6 sm:p-8 shadow-xs">
        <div className="flex items-center justify-between border-b border-[#e8eaed] pb-4 mb-5">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-[500] uppercase tracking-[0.05em] mb-1">
              Test / Sandbox Checkout
            </span>
            <h1 className="text-[20px] font-[500] text-[#0a0a0a]">
              {provider === 'paypal' ? 'PayPal Hosted Checkout' : 'Stripe Hosted Checkout (Card / Apple Pay)'}
            </h1>
          </div>
          <span className="text-[13px] font-[500] text-[#0b5cd5]">{orderRef}</span>
        </div>

        {loading ? (
          <p className="text-[14px] text-[#4b5563] py-8 text-center">Loading checkout session...</p>
        ) : error ? (
          <div className="p-4 rounded-[8px] bg-red-50 border border-red-200 text-red-700 text-[14px]">
            {error}
          </div>
        ) : order ? (
          <>
            <div className="rounded-[12px] bg-[#f5f8fc] border border-[#e8eaed] p-4 space-y-2 text-[14px] mb-6">
              <div className="flex justify-between">
                <span className="text-[#4b5563]">Package</span>
                <span className="font-[500] text-[#0a0a0a]">
                  {formatPackageTitle(order.selection.tier)} ({formatTermLabel(order.selection.term)})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4b5563]">Setup + First Month (ex VAT)</span>
                <span>{formatGBP(order.pricing.todaySubtotalExVat)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4b5563]">VAT (20%)</span>
                <span>{formatGBP(order.pricing.todayVat)}</span>
              </div>
              <div className="border-t border-[#dbeafe] pt-2 flex justify-between text-[16px] font-[500] text-[#0a0a0a]">
                <span>Total due today (inc VAT)</span>
                <span className="text-[#0b5cd5]">{formatGBP(order.pricing.todayTotalIncVat)}</span>
              </div>
              <div className="text-[12px] text-[#6b7280] pt-1">
                Then {formatGBP(order.pricing.monthlyTotalIncVat)}/mo (inc VAT) collected monthly automatically.
              </div>
            </div>

            <p className="text-[13.5px] text-[#4b5563] mb-5 leading-[1.5]">
              Live {provider === 'paypal' ? 'PayPal' : 'Stripe'} credentials are not enabled yet (Test Mode is active in Admin). Use the buttons below to verify the complete success and failure/retry flows:
            </p>

            <div className="space-y-3">
              <button
                type="button"
                disabled={processing}
                onClick={() => handleSimulate('paid')}
                className="w-full h-[48px] rounded-[8px] bg-[#0b5cd5] hover:bg-[#0952c2] disabled:opacity-50 text-white font-[500] text-[15px] cursor-pointer transition-colors"
              >
                {processing ? 'Processing...' : 'Complete Payment (Simulate Success)'}
              </button>

              <button
                type="button"
                disabled={processing}
                onClick={() => handleSimulate('failed')}
                className="w-full h-[46px] rounded-[8px] border border-red-300 bg-white hover:bg-red-50 disabled:opacity-50 text-red-700 font-[500] text-[14px] cursor-pointer transition-colors"
              >
                Simulate Payment Failed / Cancelled (Keep Basket & Retry)
              </button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
