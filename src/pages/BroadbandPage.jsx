import React, { useEffect, useMemo, useRef, useState } from 'react';
import BroadbandExitForm from '../components/BroadbandExitForm';
import HoneypotField from '../components/HoneypotField';
import TurnstileWidget from '../components/TurnstileWidget';
import {
  ADDON_ROUTER_IMAGE_URL,
  BROADBAND_FAQS,
  FEATURES_BENEFITS,
  PROVIDERS_LIST,
  ROUTER_IMAGE_URL,
  TIER_DESCRIPTIONS,
  UK_POSTCODE_REGEX,
  formatActivationShort,
  formatGBP,
  formatPackageTitle,
  formatTermLabel,
  normalizeTierFromQuery,
  parseTier,
} from '../data/broadbandConfig';

const DRAFT_STORAGE_KEY = 'optimus-broadband-checkout-draft';

const STEP_LABELS = ['Address', 'Availability', 'Package & Add-ons', 'Details & Payment'];

export default function BroadbandPage({ onNavigate, onOpenContactModal }) {
  const [config, setConfig] = useState(null);
  const [configError, setConfigError] = useState('');

  // Deep link & checkout retry query params
  const urlParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const preselectedTier = normalizeTierFromQuery(urlParams.get('package'));
  const preselectedTerm = Number(urlParams.get('term')) || null;
  const checkoutStatus = urlParams.get('checkout') || '';

  // Flow stage: 'idle' | 'finding_addresses' | 'pick_address' | 'checking_availability' | 'configure' | 'details' | 'exit'
  const [stage, setStage] = useState('idle');
  const [exitType, setExitType] = useState('');
  const [postcodeInput, setPostcodeInput] = useState('');
  const [postcodeError, setPostcodeError] = useState('');
  const [addressFilter, setAddressFilter] = useState('');
  const [addressError, setAddressError] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [checkElapsedSec, setCheckElapsedSec] = useState(0);

  const checkerTurnstileRef = useRef(null);
  const availabilityTurnstileRef = useRef(null);
  const checkoutTurnstileRef = useRef(null);

  // Step 2-5 API state
  const [checkedPostcode, setCheckedPostcode] = useState('');
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [failedCheckMeta, setFailedCheckMeta] = useState(null);

  // Step 6-7 Package & Add-on selection
  const [selectedTerm, setSelectedTerm] = useState(preselectedTerm || 1);
  const [selectedTier, setSelectedTier] = useState(preselectedTier || '550/75');
  const [wifiRouter, setWifiRouter] = useState(false);
  const [backup5g, setBackup5g] = useState(false);
  const [installOption, setInstallOption] = useState('Standard');
  const [currentProvider, setCurrentProvider] = useState('');
  const [customerWants, setCustomerWants] = useState('');

  // Step 8-10 Checkout details & payment
  const [customer, setCustomer] = useState({
    fullName: '',
    phone: '',
    email: '',
    businessName: '',
    installDate: '',
    notes: '',
  });
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [paymentProvider, setPaymentProvider] = useState('stripe');
  const [bacsDetails, setBacsDetails] = useState({
    accountHolderName: '',
    sortCode: '',
    accountNumber: '',
    bankName: '',
    mandateAccepted: false,
  });
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  // FAQ state
  const [openFaq, setOpenFaq] = useState(0);

  const flowRef = useRef(null);
  const postcodeRef = useRef(null);

  // Load config & pricing from backend (never hardcoded) and sync when window regains focus
  useEffect(() => {
    const loadConfig = (applyPreselect = false) => {
      fetch('/api/broadband/config', { cache: 'no-store' })
        .then((r) => r.json())
        .then((data) => {
          setConfig(data);
          if (applyPreselect) {
            if (preselectedTier) {
              const valid = (data.rows || []).some((r) => r.tier === preselectedTier);
              if (valid) setSelectedTier(preselectedTier);
            }
            if (preselectedTerm) {
              const validTerm = (data.rows || []).some((r) => Number(r.term) === preselectedTerm);
              if (validTerm) setSelectedTerm(preselectedTerm);
            }
          }
        })
        .catch(() => setConfigError('Unable to load broadband pricing right now.'));
    };

    loadConfig(true);
    const onFocus = () => loadConfig(false);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [preselectedTier, preselectedTerm]);

  // Restore basket if redirected back from cancelled/failed payment
  useEffect(() => {
    if (checkoutStatus === 'cancelled' || checkoutStatus === 'failed') {
      try {
        const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
        if (raw) {
          const draft = JSON.parse(raw);
          if (draft.checkedPostcode) setCheckedPostcode(draft.checkedPostcode);
          if (draft.selectedAddress) setSelectedAddress(draft.selectedAddress);
          if (draft.availability) setAvailability(draft.availability);
          if (draft.selectedTerm) setSelectedTerm(draft.selectedTerm);
          if (draft.selectedTier) setSelectedTier(draft.selectedTier);
          if (typeof draft.wifiRouter === 'boolean') setWifiRouter(draft.wifiRouter);
          if (typeof draft.backup5g === 'boolean') setBackup5g(draft.backup5g);
          if (draft.installOption) setInstallOption(draft.installOption);
          if (draft.currentProvider) setCurrentProvider(draft.currentProvider);
          if (draft.customerWants) setCustomerWants(draft.customerWants);
          if (draft.customer) setCustomer(draft.customer);
          if (draft.paymentProvider) setPaymentProvider(draft.paymentProvider);
          setStage('details');
          setCheckoutError(
            checkoutStatus === 'failed'
              ? 'Your payment could not be completed. Your basket has been saved — please check your details or try another payment method.'
              : 'Payment was cancelled. Your basket is still saved below whenever you are ready to retry.'
          );
          setTimeout(() => flowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
        }
      } catch {
        // ignore
      }
    }
  }, [checkoutStatus]);

  // Track elapsed seconds during live Openreach availability check
  useEffect(() => {
    if (stage !== 'checking_availability') {
      return undefined;
    }
    const start = Date.now();
    const timer = window.setInterval(() => {
      setCheckElapsedSec(Math.floor((Date.now() - start) / 1000));
    }, 500);
    return () => window.clearInterval(timer);
  }, [stage]);

  // Derived pricing calculations
  const pricingRows = useMemo(() => config?.rows || [], [config]);
  const allTerms = useMemo(
    () => Array.from(new Set(pricingRows.map((r) => Number(r.term)))).sort((a, b) => a - b),
    [pricingRows]
  );
  const terms = useMemo(() => {
    if (availability?.allowedTerms?.length) {
      return allTerms.filter((t) => availability.allowedTerms.includes(t));
    }
    return allTerms;
  }, [allTerms, availability]);

  const effectiveTerm = useMemo(() => {
    if (!allTerms.length) return Number(selectedTerm) || 1;
    return allTerms.includes(Number(selectedTerm)) ? Number(selectedTerm) : allTerms[0];
  }, [allTerms, selectedTerm]);

  const showcaseRowsForTerm = useMemo(
    () =>
      pricingRows.filter(
        (r) => Number(r.term) === effectiveTerm && r.tier !== 'SoGEA 80/20'
      ),
    [pricingRows, effectiveTerm]
  );

  const minFttpMrc = useMemo(() => {
    const prices = pricingRows
      .filter((r) => r.tier !== 'SoGEA 80/20' && Number(r.mrc) > 0)
      .map((r) => Number(r.mrc));
    return prices.length ? Math.min(...prices) : null;
  }, [pricingRows]);

  const heroPreviewRows = useMemo(() => {
    const featuredTiers = ['160/30', '550/75', '1000/115', '1800/120'];
    const filtered = showcaseRowsForTerm.filter((r) => featuredTiers.includes(r.tier));
    return filtered.length ? filtered : showcaseRowsForTerm.slice(0, 4);
  }, [showcaseRowsForTerm]);

  const rowsForTerm = useMemo(() => {
    const base = pricingRows.filter((r) => Number(r.term) === effectiveTerm);
    if (availability?.availableTiers?.length) {
      return base.filter((r) => availability.availableTiers.includes(r.tier));
    }
    return base;
  }, [pricingRows, effectiveTerm, availability]);

  const activeRow = useMemo(
    () => rowsForTerm.find((r) => r.tier === selectedTier) || rowsForTerm[0] || null,
    [rowsForTerm, selectedTier]
  );

  const activePkg = useMemo(() => {
    if (!availability?.packages?.length || !activeRow) return null;
    return availability.packages.find((p) => p.tier === activeRow.tier) || availability.packages[0] || null;
  }, [availability, activeRow]);

  const filteredAddresses = useMemo(() => {
    const q = addressFilter.trim().toLowerCase();
    if (!q) return addresses;
    return addresses.filter((a) => a.fullAddress.toLowerCase().includes(q));
  }, [addresses, addressFilter]);

  const isSogea =
    availability?.technology === 'SOGEA' || activeRow?.tier === 'SoGEA 80/20';
  const installType = activePkg?.installType || availability?.installType || 'New install';
  const appointmentRequired = activePkg?.appointmentRequired || 'Required';
  const minimumActivationDate = activePkg?.minimumActivationDate || null;
  const isMigrate = installType === 'Migrate';
  const vatRate = config?.vatRate ?? 0.2;

  const routerPriceExVat = Number(activeRow?.kitNrc ?? config?.addons?.wifiRouter?.priceExVat ?? 75);
  const backupPriceExVat = Number(config?.addons?.backup5g?.priceExVat ?? 35);

  const nrcExVat = activeRow ? (isMigrate ? Number(activeRow.nrcMigrate) : Number(activeRow.nrcNew)) : 0;
  const mrcExVat = activeRow ? Number(activeRow.mrc) : 0;
  const addonsMonthlyExVat = backup5g ? backupPriceExVat : 0;
  const addonsOneOffExVat = wifiRouter ? routerPriceExVat : 0;

  const monthlyExVat = Number((mrcExVat + addonsMonthlyExVat).toFixed(2));
  const oneOffExVat = Number((nrcExVat + addonsOneOffExVat).toFixed(2));
  const todaySubtotalExVat = Number((monthlyExVat + oneOffExVat).toFixed(2));
  const todayVat = Number((todaySubtotalExVat * vatRate).toFixed(2));
  const todayTotalIncVat = Number((todaySubtotalExVat + todayVat).toFixed(2));
  const monthlyVat = Number((monthlyExVat * vatRate).toFixed(2));
  const monthlyTotalIncVat = Number((monthlyExVat + monthlyVat).toFixed(2));

  const scrollToFlow = () => {
    setTimeout(() => {
      flowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const resetChecker = () => {
    setStage('idle');
    setExitType('');
    setPostcodeError('');
    setAddressFilter('');
    setAddresses([]);
    setSelectedAddress(null);
    setAvailability(null);
    setFailedCheckMeta(null);
    setCurrentProvider('');
    setCustomerWants('');
    setCheckoutError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => postcodeRef.current?.focus(), 350);
  };

  // Step 1 -> 2: Lookup postcode addresses
  const handlePostcodeSubmit = async (e) => {
    e.preventDefault();
    const trimmed = postcodeInput.trim();
    if (!UK_POSTCODE_REGEX.test(trimmed)) {
      setPostcodeError('Please enter a valid UK postcode, e.g. CW12 2NX.');
      return;
    }

    setPostcodeError('');
    setAddressError('');
    setCheckoutError('');
    setAddressFilter('');
    setStage('finding_addresses');
    scrollToFlow();

    try {
      const token = await checkerTurnstileRef.current?.ensureToken();
      const res = await fetch('/api/broadband/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postcode: trimmed, honeypot, captchaToken: token || '' }),
      });
      const data = await res.json();

      if (res.status === 429) {
        setStage('exit');
        setExitType('api_error_callback');
        setCheckedPostcode(trimmed.toUpperCase());
        return;
      }

      if (!res.ok) {
        setPostcodeError(data.error || 'Please check your postcode and try again.');
        setStage('idle');
        return;
      }

      setCheckedPostcode(data.postcode || trimmed.toUpperCase());

      if (data.apiError) {
        setExitType('api_error_callback');
        setStage('exit');
        return;
      }

      const list = data.addresses || [];
      setAddresses(list);
      if (list.length === 0) {
        setExitType('manual_address');
        setStage('exit');
      } else {
        setStage('pick_address');
      }
    } catch (err) {
      if (err?.message && /security|turnstile/i.test(err.message)) {
        setPostcodeError(err.message);
        setStage('idle');
      } else {
        setExitType('api_error_callback');
        setStage('exit');
      }
    } finally {
      checkerTurnstileRef.current?.reset();
    }
  };

  // Step 3 -> 4: Select address & check availability
  const handleAddressSelect = async (addr) => {
    if (stage === 'checking_availability') return;
    setAddressError('');
    setSelectedAddress(addr);
    setFailedCheckMeta(null);
    setCheckElapsedSec(0);
    setStage('checking_availability');

    try {
      const token = await availabilityTurnstileRef.current?.ensureToken();
      const res = await fetch('/api/broadband/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postcode: addr.postcode || checkedPostcode,
          addressReferenceNumber: addr.addressReferenceNumber,
          districtCode: addr.districtCode,
          uprn: addr.uprn || null,
          fullAddress: addr.fullAddress,
          qualifier: addr.qualifier,
          honeypot,
          captchaToken: token || '',
        }),
      });

      const data = await res.json();
      if (res.status === 400) {
        setAddressError(data.error || 'Security verification failed. Please select your address again.');
        setStage('pick_address');
        return;
      }
      if (res.status === 429 || data.outcome === 'error') {
        setFailedCheckMeta(
          data.failedCheck || data.hasOtherGoldEntries
            ? {
                hasOtherGoldEntries: Boolean(data.hasOtherGoldEntries),
                message: data.message || '',
              }
            : null
        );
        setExitType('api_error_callback');
        setStage('exit');
        return;
      }
      if (!res.ok) {
        setAddressError(data.error || 'Unable to check availability. Please try again.');
        setStage('pick_address');
        return;
      }
      if (data.outcome === 'silver') {
        setExitType('silver_callback');
        setStage('exit');
        return;
      }
      if (data.outcome === 'not_available') {
        setExitType('not_available_callback');
        setStage('exit');
        return;
      }
      if (data.outcome === 'planned') {
        setAvailability(data);
        setExitType('planned_interest');
        setStage('exit');
        return;
      }

      if (Array.isArray(data.allowedTerms) && data.allowedTerms.length > 0) {
        if (!data.allowedTerms.includes(Number(selectedTerm))) {
          setSelectedTerm(data.allowedTerms.includes(24) ? 24 : data.allowedTerms[0]);
        }
      }
      if (Array.isArray(data.availableTiers) && data.availableTiers.length > 0) {
        if (!data.availableTiers.includes(selectedTier)) {
          const fallback = data.availableTiers.includes('550/75')
            ? '550/75'
            : data.availableTiers[data.availableTiers.length - 1];
          setSelectedTier(fallback);
        }
      }

      setAvailability(data);
      setStage('configure');
      scrollToFlow();
    } catch {
      setFailedCheckMeta(null);
      setExitType('api_error_callback');
      setStage('exit');
    }
  };

  // Step 10: Submit order & redirect to payment
  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setCheckoutError('');

    const needsCustomerWants =
      currentProvider && !/^none|^not sure/i.test(currentProvider);
    if (!currentProvider) {
      setCheckoutError('Please select who provides broadband at this address today.');
      return;
    }
    if (needsCustomerWants && !customerWants) {
      setCheckoutError('Please tell us whether to take over your existing line or add a new line.');
      return;
    }

    if (!termsAccepted) {
      setCheckoutError('Please accept the Terms and Conditions to continue.');
      return;
    }

    if (paymentProvider === 'bacs') {
      const sortDigits = String(bacsDetails.sortCode || '').replace(/\D/g, '');
      const accountDigits = String(bacsDetails.accountNumber || '').replace(/\D/g, '');
      if (!bacsDetails.accountHolderName.trim()) {
        setCheckoutError('Please enter your UK bank account holder name.');
        return;
      }
      if (sortDigits.length !== 6) {
        setCheckoutError('Please enter a valid 6-digit UK Sort Code (e.g. 20-00-00).');
        return;
      }
      if (accountDigits.length !== 8) {
        setCheckoutError('Please enter a valid 8-digit UK Bank Account Number.');
        return;
      }
      if (!bacsDetails.mandateAccepted) {
        setCheckoutError('Please confirm the BACS Direct Debit / bank payment authorisation.');
        return;
      }
    }

    const draft = {
      checkedPostcode,
      selectedAddress,
      availability,
      selectedTerm: effectiveTerm,
      selectedTier,
      wifiRouter,
      backup5g,
      installOption,
      currentProvider,
      customerWants: needsCustomerWants ? customerWants : '',
      customer,
      paymentProvider,
    };
    try {
      window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore
    }

    setCheckoutSubmitting(true);
    try {
      const token = await checkoutTurnstileRef.current?.ensureToken();
      let awcBackup = '';
      try {
        awcBackup = window.sessionStorage.getItem('optimus-awin-awc') || '';
      } catch {
        awcBackup = '';
      }
      const res = await fetch('/api/broadband/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          address: selectedAddress,
          selection: {
            tier: activeRow?.tier || selectedTier,
            term: effectiveTerm,
            installType,
            installOption,
            currentProvider,
            customerWants: needsCustomerWants ? customerWants : '',
            addons: { wifiRouter, backup5g },
          },
          customer,
          termsAccepted: true,
          paymentProvider,
          ...(paymentProvider === 'bacs' ? { bacsDetails } : {}),
          ...(awcBackup ? { awc: awcBackup } : {}),
          honeypot,
          captchaToken: token || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not start checkout.');
      }

      if (data.checkoutUrl?.startsWith('/')) {
        onNavigate(data.checkoutUrl);
      } else if (data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
      }
    } catch (err) {
      checkoutTurnstileRef.current?.reset();
      setCheckoutError(err.message || 'Unable to connect to payment provider. Please retry.');
      setCheckoutSubmitting(false);
    }
  };

  const handleSelectShowcasePackage = (tier, term) => {
    setSelectedTier(tier);
    setSelectedTerm(term);
    if (stage === 'configure' || stage === 'details') {
      scrollToFlow();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => postcodeRef.current?.focus(), 350);
    }
  };

  const [fallbackMinInstallDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 10);
    return d.toISOString().split('T')[0];
  });

  const effectiveMinInstallDate = useMemo(() => {
    if (minimumActivationDate) {
      const d = new Date(minimumActivationDate);
      if (!Number.isNaN(d.getTime())) {
        return d.toISOString().split('T')[0];
      }
    }
    return fallbackMinInstallDate;
  }, [minimumActivationDate, fallbackMinInstallDate]);

  const stepIndex =
    stage === 'finding_addresses' || stage === 'pick_address'
      ? 1
      : stage === 'checking_availability'
      ? 2
      : stage === 'configure'
      ? 3
      : stage === 'details'
      ? 4
      : 0;

  return (
    <div className={`bg-white text-[#1f2328] ${stage === 'configure' ? 'pb-24 lg:pb-0' : ''}`}>
      {/* 1. HERO SECTION */}
      <section className="max-w-[1140px] mx-auto px-4 sm:px-6 pt-8 sm:pt-14 lg:pt-16 pb-10 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e7effb] text-[#0b5cd5] text-[11.5px] sm:text-[12px] font-[500] tracking-[0.06em] uppercase mb-4">
              24/7 SUPPORT · FULL FIBRE
            </span>

            <h1 className="text-[30px] sm:text-[44px] lg:text-[52px] tracking-[-0.035em] leading-[1.12em]">
              <span className="block font-[500] text-[#000000]">Ultrafast Broadband</span>
              <span className="block font-[400] text-[#4b5563]">for Small Businesses</span>
            </h1>

            <p className="mt-4 sm:mt-5 text-[15px] sm:text-[16px] text-[#4b5563] leading-[1.6em] max-w-[520px]">
              From cloud-based applications and video conferencing to online transactions and customer communications, businesses depend on stable full-fibre connectivity.
            </p>

            {/* Deep link banner when visitor arrives from a comparison site */}
            {(preselectedTier || preselectedTerm) && stage === 'idle' && (
              <div className="mt-5 w-full max-w-[540px] px-4 py-2.5 rounded-[10px] bg-[#e7effb] border border-[#bfdbfe] text-[13.5px] text-[#0b5cd5] font-[500] text-left">
                Pre-selected plan:{' '}
                <strong>
                  {formatPackageTitle(selectedTier)} ({formatTermLabel(effectiveTerm)})
                </strong>{' '}
                — enter your postcode below to check availability at your address.
              </div>
            )}

            {/* Inline Postcode Checker Box */}
            <form
              onSubmit={handlePostcodeSubmit}
              className="mt-6 w-full max-w-[540px] bg-[#f5f8fc] border border-[#e8eaed] rounded-[14px] p-3.5 sm:p-4 shadow-2xs"
            >
              <HoneypotField
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
              <label
                htmlFor="hero-postcode"
                className="block text-left text-[12px] sm:text-[12.5px] font-[500] text-[#0a0a0a] uppercase tracking-[0.04em] mb-2"
              >
                Check full fibre availability at your premises
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6b7280]"
                  >
                    <path
                      d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <circle cx="12" cy="9.5" r="2.5" stroke="currentColor" strokeWidth="2" />
                  </svg>
                  <input
                    id="hero-postcode"
                    ref={postcodeRef}
                    type="text"
                    maxLength={8}
                    value={postcodeInput}
                    onChange={(e) => {
                      setPostcodeInput(e.target.value.toUpperCase());
                      if (postcodeError) setPostcodeError('');
                    }}
                    placeholder="Enter postcode e.g. CW12 2NX"
                    autoComplete="postal-code"
                    className="w-full h-[48px] pl-10 pr-4 rounded-[8px] border border-[#d1d5db] bg-white text-[#0a0a0a] text-[15px] font-[500] tracking-[0.02em] placeholder:text-[#9ca3af] placeholder:font-[400] focus:outline-none focus:border-[#0b5cd5] focus:ring-1 focus:ring-[#0b5cd5]"
                  />
                </div>
                <button
                  type="submit"
                  className="h-[48px] px-5 rounded-[8px] bg-[#0b5cd5] hover:bg-[#0952c2] active:scale-[0.99] text-white font-[500] text-[15px] tracking-[-0.01em] whitespace-nowrap flex items-center justify-center gap-2 cursor-pointer transition-all shrink-0"
                >
                  <span>Check availability</span>
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M6 3.5L10.5 8 6 12.5"
                      stroke="#FFFFFF"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
              {postcodeError && (
                <p className="mt-2 text-left text-[13px] text-red-600 font-[500]">{postcodeError}</p>
              )}
              <TurnstileWidget
                ref={checkerTurnstileRef}
                provider={config?.captcha?.provider}
                siteKey={config?.captcha?.siteKey}
                className="mt-2 flex justify-start"
              />
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#6b7280]">
                <span>
                  {minFttpMrc
                    ? `From ${formatGBP(minFttpMrc)}/mo ex VAT · Monthly Rolling contracts`
                    : 'Monthly Rolling contracts · No long-term lock-in'}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById('packages-preview')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="text-[#0b5cd5] font-[500] hover:underline cursor-pointer"
                >
                  Compare packages ↓
                </button>
              </div>
            </form>
          </div>

          {/* Right Hero Visual Card (dynamically driven by live workbook pricing) */}
          <div className="lg:col-span-5">
            <div className="bg-[#fafafa] border border-[#e8eaed] rounded-[16px] p-5 sm:p-7">
              <div className="flex items-center justify-between gap-2 mb-4 sm:mb-5">
                <div>
                  <span className="text-[11.5px] font-[500] uppercase tracking-[0.06em] text-[#0b5cd5]">
                    Full Fibre FTTP
                  </span>
                  <h2 className="text-[20px] sm:text-[22px] font-[500] text-[#0a0a0a] tracking-[-0.02em]">
                    Up to 1800 Mbps
                  </h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[12px] font-[500] border border-emerald-200 whitespace-nowrap">
                  Unlimited Data
                </span>
              </div>

              <div className="space-y-2.5">
                {heroPreviewRows.length === 0 ? (
                  [1, 2, 3, 4].map((idx) => (
                    <div
                      key={idx}
                      className="h-[62px] rounded-[10px] bg-white border border-[#e8eaed] animate-pulse"
                    />
                  ))
                ) : (
                  heroPreviewRows.map((row) => {
                    const [downVal = '', upVal = ''] = String(row.tier || '').split('/');
                    return (
                      <div
                        key={row.id}
                        className="flex items-center justify-between gap-3 px-3.5 sm:px-4 py-3 rounded-[10px] bg-white border border-[#e8eaed]"
                      >
                        <div className="min-w-0">
                          <div className="text-[14px] font-[500] text-[#0a0a0a]">FTTP {row.tier}</div>
                          <div className="text-[12px] text-[#6b7280] truncate">
                            {downVal} Mbps Down · {upVal} Mbps Up
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-[15px] font-[500] text-[#0b5cd5]">
                            {formatGBP(row.mrc)}/mo
                          </div>
                          <div className="text-[11px] text-[#6b7280]">
                            ex VAT ({effectiveTerm === 1 ? 'Monthly Rolling' : `${effectiveTerm}m`})
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              <p className="mt-4 text-[12px] text-[#6b7280] text-center">
                All packages are sold subject to line check · UK engineer support 24/7
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE CHECKER & CHECKOUT JOURNEY */}
      {stage !== 'idle' && (
        <section
          ref={flowRef}
          id="checker-flow"
          className="py-8 sm:py-14 bg-[#f5f8fc] border-t border-b border-[#e8eaed] px-3.5 sm:px-6 scroll-mt-[72px]"
        >
          <div className="max-w-[960px] mx-auto">
            {/* Step Progress Header (Mobile + Desktop adaptive) */}
            {stage !== 'exit' && (
              <div className="bg-white border border-[#e8eaed] rounded-[14px] p-4 sm:px-6 sm:py-4 mb-5 sm:mb-6 shadow-2xs">
                {/* Mobile Compact Progress */}
                <div className="sm:hidden">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[13px] font-[500] text-[#0a0a0a]">
                      Step {stepIndex} of 4 · {STEP_LABELS[stepIndex - 1]}
                    </span>
                    <button
                      type="button"
                      onClick={resetChecker}
                      className="text-[12.5px] font-[500] text-[#0b5cd5] cursor-pointer"
                    >
                      Change postcode
                    </button>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#e7effb] overflow-hidden">
                    <div
                      className="h-full bg-[#0b5cd5] rounded-full transition-all duration-300"
                      style={{ width: `${(stepIndex / 4) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Desktop / Tablet Stepper */}
                <div className="hidden sm:flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 lg:gap-4 flex-1">
                    {STEP_LABELS.map((label, idx) => {
                      const num = idx + 1;
                      const active = stepIndex === num;
                      const done = stepIndex > num;
                      const canClickBack =
                        (num === 1 && stepIndex > 1) ||
                        (num === 3 && stage === 'details');
                      return (
                        <React.Fragment key={label}>
                          <button
                            type="button"
                            disabled={!canClickBack}
                            onClick={() => {
                              if (num === 1 && stepIndex > 1) setStage('pick_address');
                              if (num === 3 && stage === 'details') setStage('configure');
                            }}
                            className={`flex items-center gap-2 ${
                              canClickBack ? 'cursor-pointer hover:opacity-80' : 'cursor-default'
                            }`}
                          >
                            <span
                              className={`w-7 h-7 rounded-full text-[12px] font-[500] flex items-center justify-center shrink-0 transition-colors ${
                                active
                                  ? 'bg-[#0b5cd5] text-white'
                                  : done
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-[#e8eaed] text-[#4b5563]'
                              }`}
                            >
                              {done ? '✓' : num}
                            </span>
                            <span
                              className={`text-[13px] whitespace-nowrap ${
                                active
                                  ? 'font-[500] text-[#0a0a0a]'
                                  : done
                                  ? 'font-[500] text-[#1f2328]'
                                  : 'text-[#6b7280]'
                              }`}
                            >
                              {label}
                            </span>
                          </button>
                          {idx < STEP_LABELS.length - 1 && (
                            <div
                              className={`h-[2px] flex-1 max-w-[48px] rounded-full ${
                                done ? 'bg-emerald-500' : 'bg-[#e8eaed]'
                              }`}
                            />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={resetChecker}
                    className="text-[13px] font-[500] text-[#0b5cd5] hover:underline cursor-pointer shrink-0"
                  >
                    Change postcode
                  </button>
                </div>
              </div>
            )}

            {/* Loading: Finding addresses */}
            {stage === 'finding_addresses' && (
              <div className="bg-white border border-[#e8eaed] rounded-[16px] p-8 sm:p-12 text-center shadow-2xs">
                <div className="w-9 h-9 border-2 border-[#e7effb] border-t-[#0b5cd5] rounded-full animate-spin mx-auto mb-4" />
                <h3 className="text-[20px] font-[500] text-[#0a0a0a] mb-1">Finding addresses...</h3>
                <p className="text-[14px] text-[#4b5563]">
                  Checking Openreach records for <strong>{postcodeInput.toUpperCase()}</strong>
                </p>
              </div>
            )}

            {/* Step 3: Address List with Search Filter */}
            {stage === 'pick_address' && (
              <div className="bg-white border border-[#e8eaed] rounded-[16px] p-5 sm:p-8 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                  <div>
                    <h3 className="text-[20px] sm:text-[24px] font-[500] text-[#0a0a0a] tracking-[-0.025em]">
                      Select your address
                    </h3>
                    <p className="text-[14px] text-[#4b5563] mt-0.5">
                      {addresses.length} address{addresses.length === 1 ? '' : 'es'} found for{' '}
                      <strong className="text-[#0a0a0a]">{checkedPostcode}</strong>
                    </p>
                  </div>
                  {addresses.length > 3 && (
                    <div className="relative w-full sm:w-[270px]">
                      <input
                        type="text"
                        value={addressFilter}
                        onChange={(e) => setAddressFilter(e.target.value)}
                        placeholder="Filter by unit or street..."
                        aria-label="Filter addresses"
                        className="w-full h-[40px] pl-3.5 pr-8 rounded-[8px] border border-[#d1d5db] bg-[#fafafa] focus:bg-white text-[14px] focus:outline-none focus:border-[#0b5cd5]"
                      />
                      {addressFilter && (
                        <button
                          type="button"
                          onClick={() => setAddressFilter('')}
                          aria-label="Clear filter"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6b7280] text-[13px] cursor-pointer"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {addressError && (
                  <div className="mb-4 p-3 rounded-[8px] bg-red-50 border border-red-200 text-[13.5px] text-red-700 font-[500]">
                    {addressError}
                  </div>
                )}

                <TurnstileWidget
                  ref={availabilityTurnstileRef}
                  provider={config?.captcha?.provider}
                  siteKey={config?.captcha?.siteKey}
                  className="mb-3 flex justify-center"
                />

                <div className="border border-[#e8eaed] rounded-[12px] divide-y divide-[#e8eaed] max-h-[380px] overflow-y-auto">
                  {filteredAddresses.length === 0 ? (
                    <div className="p-6 text-center text-[14px] text-[#6b7280]">
                      No addresses match "{addressFilter}". Try clearing the filter or enter your address manually below.
                    </div>
                  ) : (
                    filteredAddresses.map((addr, idx) => (
                      <button
                        key={`${addr.addressReferenceNumber}-${idx}`}
                        type="button"
                        onClick={() => handleAddressSelect(addr)}
                        className="w-full text-left px-4 py-3.5 sm:py-4 hover:bg-[#f5f8fc] active:bg-[#e7effb]/60 flex items-center justify-between gap-3 transition-colors cursor-pointer min-h-[56px]"
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <span className="w-7 h-7 rounded-full bg-[#f5f8fc] border border-[#e8eaed] flex items-center justify-center shrink-0 mt-0.5 text-[#0b5cd5]">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                              <path
                                d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"
                                stroke="currentColor"
                                strokeWidth="2"
                              />
                              <circle cx="12" cy="9.5" r="2.5" stroke="currentColor" strokeWidth="2" />
                            </svg>
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-[14.5px] sm:text-[15px] font-[500] text-[#0a0a0a] leading-[1.4]">
                              {addr.fullAddress}
                            </div>
                          </div>
                        </div>
                        <span className="px-3 py-1.5 rounded-[6px] bg-[#f5f8fc] text-[13px] font-[500] text-[#0b5cd5] shrink-0 whitespace-nowrap">
                          Select →
                        </span>
                      </button>
                    ))
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-[#e8eaed] flex flex-col sm:flex-row items-center justify-between gap-2 text-[13.5px]">
                  <span className="text-[#4b5563]">Can&apos;t see your address?</span>
                  <button
                    type="button"
                    onClick={() => {
                      setFailedCheckMeta(null);
                      setExitType('manual_address');
                      setStage('exit');
                    }}
                    className="font-[500] text-[#0b5cd5] hover:underline cursor-pointer"
                  >
                    Request a manual check →
                  </button>
                </div>
              </div>
            )}

            {/* Loading: Checking availability */}
            {stage === 'checking_availability' && (
              <div className="bg-white border border-[#e8eaed] rounded-[16px] p-8 sm:p-12 text-center shadow-2xs">
                <div className="w-9 h-9 border-2 border-[#e7effb] border-t-[#0b5cd5] rounded-full animate-spin mx-auto mb-4" />
                <h3 className="text-[20px] font-[500] text-[#0a0a0a] mb-1">
                  {checkElapsedSec >= 5
                    ? 'Checking your address — this can take up to 30 seconds'
                    : 'Checking broadband availability...'}
                </h3>
                <p className="text-[14px] text-[#4b5563] max-w-[460px] mx-auto">
                  {selectedAddress?.fullAddress}
                </p>
                <p className="text-[12.5px] text-[#6b7280] mt-2">
                  {checkElapsedSec >= 5
                    ? `Querying live Openreach network records (${checkElapsedSec}s)`
                    : 'Running live Openreach line check'}
                </p>
              </div>
            )}

            {/* All Exit States (Never a dead end!) */}
            {stage === 'exit' && (
              <BroadbandExitForm
                type={exitType}
                postcode={checkedPostcode || postcodeInput.toUpperCase()}
                selectedAddress={selectedAddress}
                readyForServiceDate={availability?.readyForServiceDate}
                failedCheckMeta={failedCheckMeta}
                captchaConfig={config?.captcha}
                onReset={resetChecker}
                onBackToAddresses={
                  addresses.length > 1
                    ? () => {
                        setFailedCheckMeta(null);
                        setStage('pick_address');
                      }
                    : null
                }
              />
            )}

            {/* Step 5, 6, 7: Install Type + 5 Packages + Term Selector + Add-ons + Basket */}
            {stage === 'configure' && (
              <div className="space-y-5 sm:space-y-6">
                {configError && (
                  <div className="p-4 rounded-[10px] bg-red-50 border border-red-200 text-red-700 text-[14px]">
                    {configError}
                  </div>
                )}

                {/* Verified Address & Step 5 Install Type Banner */}
                <div className="bg-white border border-[#e8eaed] rounded-[16px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[12px] font-[500]">
                        {isSogea
                          ? '✓ Superfast Broadband Available (SoGEA)'
                          : '✓ Full Fibre Available'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setStage('pick_address')}
                        className="text-[12.5px] font-[500] text-[#0b5cd5] hover:underline cursor-pointer"
                      >
                        Change address
                      </button>
                    </div>
                    <div className="text-[15px] font-[500] text-[#0a0a0a] leading-[1.4]">
                      {selectedAddress?.fullAddress}
                    </div>
                    <div className="mt-1.5 text-[13.5px] sm:text-[14px] font-[500] text-[#0b5cd5]">
                      {isSogea
                        ? isMigrate
                          ? 'No engineer visit needed – existing copper line taken over remotely'
                          : 'An engineer visit is needed to fit a socket on a new line'
                        : appointmentRequired === 'Required'
                        ? activeRow?.tier === '1800/120' && availability?.hasOnt
                          ? 'An engineer visit is needed for 1800 Mbps (New install)'
                          : 'An engineer visit is needed'
                        : 'No engineer visit needed – your address already has a fibre box'}
                    </div>
                    {isSogea && availability?.sogeaEstimate?.summaryText && (
                      <div className="mt-1 text-[13px] font-[500] text-[#0a0a0a]">
                        {availability.sogeaEstimate.summaryText}
                        {availability.sogeaEstimate.uploadRange
                          ? ` (${availability.sogeaEstimate.uploadRange} upload)`
                          : ''}
                      </div>
                    )}
                    {minimumActivationDate && (
                      <div className="mt-1 text-[12.5px] text-[#4b5563]">
                        Earliest activation: from {formatActivationShort(minimumActivationDate)}
                      </div>
                    )}
                  </div>
                  <div className="px-4 py-2.5 rounded-[10px] bg-[#f5f8fc] border border-[#e8eaed] text-[13px] shrink-0 self-start sm:self-center">
                    <span className="text-[#6b7280] block text-[11px] uppercase tracking-[0.04em]">
                      Install type
                    </span>
                    <span className="font-[500] text-[#0a0a0a]">{installType}</span>
                  </div>
                </div>

                {preselectedTier &&
                  availability?.availableTiers?.length > 0 &&
                  !availability.availableTiers.includes(preselectedTier) && (
                    <div className="px-4 py-3 rounded-[12px] bg-amber-50 border border-amber-200 text-[13.5px] text-amber-900">
                      Note: <strong>{formatPackageTitle(preselectedTier)}</strong> is not available at this address. Showing the broadband packages available on your line below.
                    </div>
                  )}

                {/* Main Grid: Package Selection + Desktop Basket */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-8 space-y-5 sm:space-y-6">
                    {/* Term Selector */}
                    <div className="bg-white border border-[#e8eaed] rounded-[16px] p-4 sm:p-6 shadow-2xs">
                      <h3 className="text-[16px] font-[500] text-[#0a0a0a] mb-3">
                        {terms.length <= 1 ? '1. Contract term' : '1. Choose contract term'}
                      </h3>
                      {terms.length <= 1 ? (
                        <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-[10px] bg-[#f5f8fc] border border-[#0b5cd5]/30">
                          <div>
                            <div className="text-[14px] font-[500] text-[#0b5cd5]">
                              {formatTermLabel(effectiveTerm)}
                            </div>
                            <div className="text-[12.5px] text-[#4b5563]">
                              Flexible 30-day rolling business contract with no long-term lock-in
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-white border border-[#0b5cd5]/20 text-[12px] font-[500] text-[#0b5cd5]">
                            Selected
                          </span>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 rounded-[10px] bg-[#f5f8fc] border border-[#e8eaed]">
                          {terms.map((t) => {
                            const active = effectiveTerm === t;
                            const matchingRowsForTerm = pricingRows.filter(
                              (r) =>
                                Number(r.term) === t &&
                                (!availability?.availableTiers?.length ||
                                  availability.availableTiers.includes(r.tier))
                            );
                            const minNrc = matchingRowsForTerm.length
                              ? Math.min(
                                  ...matchingRowsForTerm.map((r) => {
                                    const pkg = availability?.packages?.find((p) => p.tier === r.tier);
                                    const pkgIsMigrate =
                                      (pkg?.installType || availability?.installType) === 'Migrate';
                                    return pkgIsMigrate ? Number(r.nrcMigrate) : Number(r.nrcNew);
                                  })
                                )
                              : 0;
                            return (
                              <button
                                key={t}
                                type="button"
                                onClick={() => setSelectedTerm(t)}
                                className={`py-2.5 px-2 min-h-[54px] rounded-[8px] text-center cursor-pointer transition-all flex flex-col items-center justify-center ${
                                  active
                                    ? 'bg-white shadow-xs border border-[#0b5cd5]/40'
                                    : 'hover:bg-white/70'
                                }`}
                              >
                                <div
                                  className={`text-[13.5px] sm:text-[14px] font-[500] ${
                                    active ? 'text-[#0b5cd5]' : 'text-[#0a0a0a]'
                                  }`}
                                >
                                  {formatTermLabel(t)}
                                </div>
                                <div
                                  className={`text-[11.5px] mt-0.5 ${
                                    minNrc === 0 ? 'text-emerald-600 font-[500]' : 'text-[#6b7280]'
                                  }`}
                                >
                                  {minNrc === 0 ? 'Free setup' : `${formatGBP(minNrc)} setup`}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Orderable Packages (FTTP or SoGEA 80/20) */}
                    <div className="bg-white border border-[#e8eaed] rounded-[16px] p-4 sm:p-6 shadow-2xs">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                        <h3 className="text-[16px] font-[500] text-[#0a0a0a]">
                          {isSogea ? '2. Superfast Broadband package' : '2. Choose your Full Fibre speed'}
                        </h3>
                        <span className="text-[12px] text-[#6b7280]">
                          All prices ex VAT · Subject to line check
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {rowsForTerm.map((row) => {
                          const selected = row.tier === activeRow?.tier;
                          const { down, up, isSogea: rowIsSogea } = parseTier(row.tier);
                          const pkg = availability?.packages?.find((p) => p.tier === row.tier);
                          const rowInstallType = pkg?.installType || installType;
                          const rowIsMigrate = rowInstallType === 'Migrate';
                          const setup = rowIsMigrate ? Number(row.nrcMigrate) : Number(row.nrcNew);
                          const isPopular = row.tier === '550/75';
                          return (
                            <button
                              key={row.id}
                              type="button"
                              onClick={() => setSelectedTier(row.tier)}
                              className={`w-full text-left p-4 rounded-[12px] border-[1.5px] flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 transition-all cursor-pointer ${
                                selected
                                  ? 'border-[#0b5cd5] bg-[#e7effb]/60 shadow-2xs'
                                  : 'border-[#e8eaed] bg-white hover:border-[#0b5cd5]/60'
                              }`}
                            >
                              <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
                                <span
                                  className={`mt-1 sm:mt-0 w-5 h-5 rounded-full border-[1.5px] flex items-center justify-center shrink-0 ${
                                    selected ? 'border-[#0b5cd5]' : 'border-[#c5cbd3]'
                                  }`}
                                >
                                  {selected && (
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#0b5cd5]" />
                                  )}
                                </span>

                                <div className="flex-1 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-[17px] font-[500] text-[#0a0a0a] tracking-[-0.02em]">
                                      {rowIsSogea ? 'SoGEA 80/20' : down}
                                    </span>
                                    <span className="text-[13px] font-[500] text-[#4b5563]">
                                      · ↑ {up} upload
                                    </span>
                                    {isPopular && (
                                      <span className="px-2 py-0.5 rounded-full bg-[#e7effb] text-[#0b5cd5] text-[11px] font-[500]">
                                        Popular
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[13px] text-[#4b5563] mt-0.5">
                                    {rowIsSogea && availability?.sogeaEstimate?.summaryText
                                      ? `${availability.sogeaEstimate.summaryText} · Subject to line check`
                                      : `${TIER_DESCRIPTIONS[row.tier] || 'Business Full Fibre FTTP'} · Subject to line check`}
                                  </div>
                                  {pkg?.minimumActivationDate && (
                                    <div className="text-[11.5px] text-[#6b7280] mt-0.5">
                                      Earliest activation: from {formatActivationShort(pkg.minimumActivationDate)} · {rowInstallType}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="flex sm:flex-col items-baseline sm:items-end justify-between pl-8 sm:pl-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#e8eaed]/70 shrink-0">
                                <div className="text-[18px] font-[500] text-[#0a0a0a]">
                                  {formatGBP(row.mrc)}
                                  <span className="text-[12.5px] font-[400] text-[#4b5563]">
                                    /mo ex VAT
                                  </span>
                                </div>
                                <div
                                  className={`text-[12.5px] ${
                                    setup === 0
                                      ? 'text-emerald-600 font-[500]'
                                      : 'text-[#4b5563]'
                                  }`}
                                >
                                  {setup === 0
                                    ? 'Free setup'
                                    : `${formatGBP(setup)} setup ex VAT (${rowInstallType})`}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Optional Add-ons */}
                    <div className="bg-white border border-[#e8eaed] rounded-[16px] p-4 sm:p-6 shadow-2xs">
                      <h3 className="text-[16px] font-[500] text-[#0a0a0a] mb-1">
                        3. Optional add-ons & preferences
                      </h3>
                      <p className="text-[13.5px] text-[#4b5563] mb-4">
                        Add pre-configured hardware or automatic 5G failover if required.
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-4">
                        <button
                          type="button"
                          onClick={() => setWifiRouter(!wifiRouter)}
                          className={`p-4 rounded-[12px] border-[1.5px] text-left flex flex-col gap-2 cursor-pointer transition-all ${
                            wifiRouter
                              ? 'border-[#0b5cd5] bg-[#e7effb]/60'
                              : 'border-[#e8eaed] bg-white hover:border-[#0b5cd5]/60'
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span className="font-[500] text-[15px] text-[#0a0a0a]">
                              WiFi 7 Router
                            </span>
                            <input
                              type="checkbox"
                              checked={wifiRouter}
                              readOnly
                              className="w-4 h-4 accent-[#0b5cd5]"
                            />
                          </div>
                          <div className="h-[88px] rounded-[8px] bg-[#f5f8fc] flex items-center justify-center p-2">
                            <img
                              src={ADDON_ROUTER_IMAGE_URL}
                              alt="WiFi 7 Router"
                              className="h-[72px] object-contain"
                            />
                          </div>
                          <p className="text-[13px] text-[#4b5563] leading-[1.45]">
                            Pre-configured by our engineers, so you're online the moment you plug it in.
                          </p>
                          <div className="text-[15px] font-[500] text-[#0a0a0a] mt-auto">
                            {formatGBP(routerPriceExVat)}{' '}
                            <span className="text-[12.5px] font-[400] text-[#4b5563]">
                              one-off ex VAT
                            </span>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setBackup5g(!backup5g)}
                          className={`p-4 rounded-[12px] border-[1.5px] text-left flex flex-col gap-2 cursor-pointer transition-all ${
                            backup5g
                              ? 'border-[#0b5cd5] bg-[#e7effb]/60'
                              : 'border-[#e8eaed] bg-white hover:border-[#0b5cd5]/60'
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span className="font-[500] text-[15px] text-[#0a0a0a]">
                              5G Backup
                            </span>
                            <input
                              type="checkbox"
                              checked={backup5g}
                              readOnly
                              className="w-4 h-4 accent-[#0b5cd5]"
                            />
                          </div>
                          <div className="h-[88px] rounded-[8px] bg-[#f5f8fc] flex items-center justify-center">
                            <span className="px-3 py-1.5 rounded-[8px] bg-[#e7effb] text-[#0b5cd5] font-[500] text-[18px]">
                              5G Failover
                            </span>
                          </div>
                          <p className="text-[13px] text-[#4b5563] leading-[1.45]">
                            Unlimited multi-network SIM across Three, Vodafone, O2 and EE.
                          </p>
                          <div className="text-[15px] font-[500] text-[#0a0a0a] mt-auto">
                            {formatGBP(backupPriceExVat)}
                            <span className="text-[12.5px] font-[400] text-[#4b5563]">
                              /mo ex VAT
                            </span>
                          </div>
                        </button>
                      </div>

                      <div className="pt-3 border-t border-[#e8eaed]">
                        <div className="max-w-[340px]">
                          <label className="block text-[13px] font-[500] text-[#0a0a0a] mb-1">
                            Install option
                          </label>
                          <select
                            value={installOption}
                            onChange={(e) => setInstallOption(e.target.value)}
                            className="w-full h-[44px] px-3 rounded-[8px] border border-[#d1d5db] bg-white text-[14px]"
                          >
                            <option value="Standard">Standard (Included)</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Step 7: Basket Summary Card */}
                  <div className="lg:col-span-4 lg:sticky lg:top-[88px]">
                    <div className="bg-white border border-[#e8eaed] rounded-[16px] p-5 sm:p-6 shadow-xs">
                      <h3 className="text-[18px] font-[500] text-[#0a0a0a] pb-3 border-b border-[#e8eaed] mb-4">
                        Your basket
                      </h3>
                      <div className="space-y-2.5 text-[14px]">
                        <div className="flex justify-between gap-2">
                          <span className="text-[#4b5563]">
                            {formatPackageTitle(activeRow?.tier)} ({formatTermLabel(effectiveTerm)})
                          </span>
                          <span className="font-[500] text-[#0a0a0a] shrink-0">
                            {formatGBP(mrcExVat)}/mo
                          </span>
                        </div>
                        {backup5g && (
                          <div className="flex justify-between gap-2">
                            <span className="text-[#4b5563]">5G Backup</span>
                            <span className="font-[500]">{formatGBP(addonsMonthlyExVat)}/mo</span>
                          </div>
                        )}
                        <div className="flex justify-between gap-2">
                          <span className="text-[#4b5563]">Setup ({installType})</span>
                          <span className="font-[500]">
                            {nrcExVat ? formatGBP(nrcExVat) : 'Free'}
                          </span>
                        </div>
                        {wifiRouter && (
                          <div className="flex justify-between gap-2">
                            <span className="text-[#4b5563]">WiFi 7 Router</span>
                            <span className="font-[500]">{formatGBP(addonsOneOffExVat)}</span>
                          </div>
                        )}
                        <div className="border-t border-[#e8eaed] pt-2.5 flex justify-between text-[13.5px]">
                          <span className="text-[#4b5563]">Today ex VAT (Setup + 1st mo)</span>
                          <span className="font-[500]">{formatGBP(todaySubtotalExVat)}</span>
                        </div>
                        <div className="flex justify-between text-[13.5px]">
                          <span className="text-[#4b5563]">VAT (20%)</span>
                          <span className="font-[500]">{formatGBP(todayVat)}</span>
                        </div>
                        <div className="border-t border-[#e8eaed] pt-2.5 flex justify-between items-baseline">
                          <span className="text-[15px] font-[500] text-[#0a0a0a]">
                            Total today (inc VAT)
                          </span>
                          <span className="text-[22px] font-[500] text-[#0b5cd5]">
                            {formatGBP(todayTotalIncVat)}
                          </span>
                        </div>
                        <div className="text-[12.5px] text-[#6b7280] bg-[#f5f8fc] p-2.5 rounded-[8px]">
                          Ongoing monthly: <strong>{formatGBP(monthlyExVat)}/mo ex VAT</strong> (
                          {formatGBP(monthlyTotalIncVat)}/mo inc VAT)
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setStage('details');
                          scrollToFlow();
                        }}
                        className="w-full h-[48px] mt-5 rounded-[8px] bg-[#0b5cd5] hover:bg-[#0952c2] text-white font-[500] text-[15px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
                      >
                        <span>Continue to details</span>
                        <span>→</span>
                      </button>

                      <p className="mt-3 text-[11.5px] text-[#6b7280] text-center">
                        All prices exclude VAT until checkout · Subject to line check
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 8, 9, 10: Customer Details + T&Cs + Stripe / PayPal */}
            {stage === 'details' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Mobile-first Order Summary Collapsible/Top Card */}
                <div className="lg:col-span-4 lg:order-2 bg-white border border-[#e8eaed] rounded-[16px] p-5 sm:p-6 shadow-2xs">
                  <h4 className="text-[16px] font-[500] text-[#0a0a0a] pb-3 border-b border-[#e8eaed] mb-3">
                    Order summary
                  </h4>
                  <div className="space-y-2 text-[13.5px]">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#4b5563]">Package</span>
                      <span className="font-[500]">{formatPackageTitle(activeRow?.tier)}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#4b5563]">Term</span>
                      <span className="font-[500]">{formatTermLabel(effectiveTerm)}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#4b5563]">Install type</span>
                      <span className="font-[500]">{installType}</span>
                    </div>
                    {minimumActivationDate && (
                      <div className="flex justify-between gap-2">
                        <span className="text-[#4b5563]">Earliest activation</span>
                        <span className="font-[500]">
                          From {formatActivationShort(minimumActivationDate)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between gap-2">
                      <span className="text-[#4b5563]">Monthly (ex VAT)</span>
                      <span className="font-[500]">{formatGBP(monthlyExVat)}/mo</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#4b5563]">One-off setup (ex VAT)</span>
                      <span className="font-[500]">{formatGBP(oneOffExVat)}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#4b5563]">VAT (20%)</span>
                      <span className="font-[500]">{formatGBP(todayVat)}</span>
                    </div>
                    <div className="border-t border-[#e8eaed] pt-2.5 flex justify-between text-[16px] font-[500]">
                      <span>Total today (inc VAT)</span>
                      <span className="text-[#0b5cd5]">{formatGBP(todayTotalIncVat)}</span>
                    </div>
                  </div>
                </div>

                <form
                  onSubmit={handleCheckoutSubmit}
                  className="lg:col-span-8 lg:order-1 bg-white border border-[#e8eaed] rounded-[16px] p-5 sm:p-8 space-y-5 shadow-2xs"
                >
                  <HoneypotField
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e8eaed] pb-4">
                    <div>
                      <h3 className="text-[20px] sm:text-[22px] font-[500] text-[#0a0a0a] tracking-[-0.02em]">
                        Your details & payment
                      </h3>
                      <p className="text-[13.5px] sm:text-[14px] text-[#4b5563]">
                        Confirm your installation address and complete checkout.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStage('configure')}
                      className="text-[13.5px] font-[500] text-[#0b5cd5] hover:underline cursor-pointer"
                    >
                      ← Edit package
                    </button>
                  </div>

                  {checkoutError && (
                    <div className="p-4 rounded-[10px] bg-red-50 border border-red-200 text-red-700 text-[14px]">
                      {checkoutError}
                    </div>
                  )}

                  {/* Exact address confirmation */}
                  <div className="p-4 rounded-[10px] bg-[#f5f8fc] border border-[#dbeafe]">
                    <div className="text-[11.5px] font-[500] text-[#0b5cd5] uppercase tracking-[0.04em] mb-1">
                      Installation address (verified)
                    </div>
                    <div className="text-[14.5px] sm:text-[15px] font-[500] text-[#0a0a0a]">
                      {selectedAddress?.fullAddress}
                    </div>
                    <div className="text-[12.5px] text-[#4b5563] mt-1">
                      {installType} ·{' '}
                      {isSogea
                        ? isMigrate
                          ? 'No engineer visit needed – copper line taken over remotely'
                          : 'An engineer visit is needed to fit a socket'
                        : appointmentRequired === 'Required'
                        ? 'An engineer visit is needed'
                        : 'No engineer visit needed – fibre box already fitted'}
                      {minimumActivationDate
                        ? ` · Earliest activation: from ${formatActivationShort(minimumActivationDate)}`
                        : ''}
                    </div>
                  </div>

                  {/* Section 4: Two Existing Broadband Questions (Customer Details Step) */}
                  <div className="p-4 sm:p-5 rounded-[12px] bg-[#fafafa] border border-[#e8eaed] space-y-4">
                    <div>
                      <label className="block text-[13.5px] font-[500] text-[#0a0a0a] mb-1.5">
                        Who provides broadband at this address today? *
                      </label>
                      <select
                        required
                        value={currentProvider}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCurrentProvider(val);
                          if (!val || /^none|^not sure/i.test(val)) {
                            setCustomerWants('');
                          }
                        }}
                        className="w-full h-[46px] px-3.5 rounded-[8px] border border-[#d1d5db] bg-white text-[15px] focus:outline-none focus:border-[#0b5cd5]"
                      >
                        <option value="">Select current provider</option>
                        {PROVIDERS_LIST.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                        <option value="None — there's no broadband here">
                          None — there&apos;s no broadband here
                        </option>
                        <option value="Not sure">Not sure</option>
                      </select>
                    </div>

                    {currentProvider && !/^none|^not sure/i.test(currentProvider) && (
                      <div>
                        <label className="block text-[13.5px] font-[500] text-[#0a0a0a] mb-2">
                          What would you like us to do? *
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setCustomerWants('Take over existing line')}
                            className={`p-3.5 rounded-[8px] border-[1.5px] text-left cursor-pointer transition-all ${
                              customerWants === 'Take over existing line'
                                ? 'border-[#0b5cd5] bg-[#e7effb]/60'
                                : 'border-[#d1d5db] bg-white hover:border-[#0b5cd5]/60'
                            }`}
                          >
                            <div className="text-[14px] font-[500] text-[#0a0a0a]">
                              Take over my existing line
                            </div>
                            <div className="text-[12.5px] text-[#4b5563]">
                              Switch it to Optimus
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setCustomerWants('New separate line')}
                            className={`p-3.5 rounded-[8px] border-[1.5px] text-left cursor-pointer transition-all ${
                              customerWants === 'New separate line'
                                ? 'border-[#0b5cd5] bg-[#e7effb]/60'
                                : 'border-[#d1d5db] bg-white hover:border-[#0b5cd5]/60'
                            }`}
                          >
                            <div className="text-[14px] font-[500] text-[#0a0a0a]">
                              Add a new, separate line
                            </div>
                            <div className="text-[12.5px] text-[#4b5563]">
                              Keep the existing one
                            </div>
                          </button>
                        </div>
                      </div>
                    )}

                    <p className="text-[12.5px] text-[#4b5563] leading-[1.45]">
                      Your setup fee is based on what the network check found at your address. If your answer doesn&apos;t match, we&apos;ll confirm with you before placing the order.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[13.5px] font-[500] text-[#0a0a0a] mb-1">
                        Full name *
                      </label>
                      <input
                        required
                        type="text"
                        autoComplete="name"
                        value={customer.fullName}
                        onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                        placeholder="Jane Smith"
                        className="w-full h-[46px] px-3.5 rounded-[8px] border border-[#d1d5db] text-[15px] focus:outline-none focus:border-[#0b5cd5]"
                      />
                    </div>
                    <div>
                      <label className="block text-[13.5px] font-[500] text-[#0a0a0a] mb-1">
                        Contact number *
                      </label>
                      <input
                        required
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={customer.phone}
                        onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                        placeholder="07123 456789"
                        className="w-full h-[46px] px-3.5 rounded-[8px] border border-[#d1d5db] text-[15px] focus:outline-none focus:border-[#0b5cd5]"
                      />
                    </div>
                    <div>
                      <label className="block text-[13.5px] font-[500] text-[#0a0a0a] mb-1">
                        Email address *
                      </label>
                      <input
                        required
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        value={customer.email}
                        onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                        placeholder="jane@company.co.uk"
                        className="w-full h-[46px] px-3.5 rounded-[8px] border border-[#d1d5db] text-[15px] focus:outline-none focus:border-[#0b5cd5]"
                      />
                    </div>
                    <div>
                      <label className="block text-[13.5px] font-[500] text-[#0a0a0a] mb-1">
                        Business name <span className="text-[#6b7280] font-[400]">(optional)</span>
                      </label>
                      <input
                        type="text"
                        autoComplete="organization"
                        value={customer.businessName}
                        onChange={(e) => setCustomer({ ...customer, businessName: e.target.value })}
                        placeholder="Acme Ltd"
                        className="w-full h-[46px] px-3.5 rounded-[8px] border border-[#d1d5db] text-[15px] focus:outline-none focus:border-[#0b5cd5]"
                      />
                    </div>
                    <div>
                      <label className="block text-[13.5px] font-[500] text-[#0a0a0a] mb-1">
                        Preferred install date
                      </label>
                      <input
                        type="date"
                        min={effectiveMinInstallDate}
                        value={customer.installDate}
                        onChange={(e) => setCustomer({ ...customer, installDate: e.target.value })}
                        className="w-full h-[46px] px-3.5 rounded-[8px] border border-[#d1d5db] text-[15px] focus:outline-none focus:border-[#0b5cd5]"
                      />
                    </div>
                    <div>
                      <label className="block text-[13.5px] font-[500] text-[#0a0a0a] mb-1">
                        Order notes <span className="text-[#6b7280] font-[400]">(optional)</span>
                      </label>
                      <input
                        type="text"
                        value={customer.notes}
                        onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
                        placeholder="Access instructions, etc."
                        className="w-full h-[46px] px-3.5 rounded-[8px] border border-[#d1d5db] text-[15px] focus:outline-none focus:border-[#0b5cd5]"
                      />
                    </div>
                  </div>

                  {/* Step 9: Terms & Conditions */}
                  <div className="p-4 rounded-[10px] bg-[#fafafa] border border-[#e8eaed]">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={termsAccepted}
                        onChange={(e) => setTermsAccepted(e.target.checked)}
                        className="mt-1 w-4 h-4 accent-[#0b5cd5] shrink-0"
                      />
                      <span className="text-[13.5px] text-[#1f2328] leading-[1.5]">
                        I accept Optimus Networks Ltd{' '}
                        <button
                          type="button"
                          onClick={() => setShowTermsModal(true)}
                          className="text-[#0b5cd5] font-[500] underline cursor-pointer"
                        >
                          Broadband Terms & Conditions
                        </button>
                        . I understand all packages are sold <strong>subject to line check</strong> and early cancellation charges apply during the minimum contract term.
                      </span>
                    </label>
                  </div>

                  {/* Step 10: Payment Provider Choice */}
                  <div>
                    <div className="text-[14px] font-[500] text-[#0a0a0a] mb-2.5">
                      Choose payment method
                    </div>
                    <div
                      className={`grid grid-cols-1 ${
                        config?.bacsEnabled !== false ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
                      } gap-3`}
                    >
                      <button
                        type="button"
                        onClick={() => setPaymentProvider('stripe')}
                        className={`p-4 rounded-[10px] border-[1.5px] text-left cursor-pointer transition-all ${
                          paymentProvider === 'stripe'
                            ? 'border-[#0b5cd5] bg-[#e7effb]/60'
                            : 'border-[#e8eaed] bg-white hover:border-[#0b5cd5]/60'
                        }`}
                      >
                        <div className="font-[500] text-[15px] text-[#0a0a0a]">
                          Card or Apple Pay
                        </div>
                        <div className="text-[12.5px] text-[#4b5563] mt-0.5">
                          Hosted Stripe Checkout · Monthly MRC auto-collected
                        </div>
                      </button>

                      {config?.bacsEnabled !== false && (
                        <button
                          type="button"
                          onClick={() => setPaymentProvider('bacs')}
                          className={`p-4 rounded-[10px] border-[1.5px] text-left cursor-pointer transition-all ${
                            paymentProvider === 'bacs'
                              ? 'border-[#0b5cd5] bg-[#e7effb]/60'
                              : 'border-[#e8eaed] bg-white hover:border-[#0b5cd5]/60'
                          }`}
                        >
                          <div className="font-[500] text-[15px] text-[#0a0a0a]">
                            Bank Transfer (BACS)
                          </div>
                          <div className="text-[12.5px] text-[#4b5563] mt-0.5">
                            Direct UK bank transfer · Instant order ref & bank details
                          </div>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setPaymentProvider('paypal')}
                        className={`p-4 rounded-[10px] border-[1.5px] text-left cursor-pointer transition-all ${
                          paymentProvider === 'paypal'
                            ? 'border-[#0b5cd5] bg-[#e7effb]/60'
                            : 'border-[#e8eaed] bg-white hover:border-[#0b5cd5]/60'
                        }`}
                      >
                        <div className="font-[500] text-[15px] text-[#0a0a0a]">PayPal</div>
                        <div className="text-[12.5px] text-[#4b5563] mt-0.5">
                          PayPal Checkout & Subscription billing
                        </div>
                      </button>
                    </div>
                    {paymentProvider === 'bacs' && (
                      <div className="mt-4 p-4 sm:p-5 rounded-[12px] bg-[#f5f8fc] border border-[#bfdbfe] space-y-3.5">
                        <div>
                          <div className="text-[14px] font-[500] text-[#0a0a0a]">
                            UK Bank Details (BACS / Direct Debit Mandate)
                          </div>
                          <p className="text-[12.5px] text-[#4b5563] mt-0.5">
                            Enter your business or personal UK bank account details below. Your order will stay pending until BACS verification/transfer clears.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[12px] font-[500] text-[#1f2328] mb-1">
                              Account Holder Name *
                            </label>
                            <input
                              type="text"
                              required={paymentProvider === 'bacs'}
                              placeholder="e.g. Acme Ltd"
                              value={bacsDetails.accountHolderName}
                              onChange={(e) =>
                                setBacsDetails({ ...bacsDetails, accountHolderName: e.target.value })
                              }
                              className="w-full h-[42px] px-3 rounded-[8px] border border-[#d1d5db] bg-white text-[14px] focus:outline-none focus:border-[#0b5cd5]"
                            />
                          </div>
                          <div>
                            <label className="block text-[12px] font-[500] text-[#1f2328] mb-1">
                              Bank / Building Society Name
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Barclays / HSBC / Lloyds"
                              value={bacsDetails.bankName}
                              onChange={(e) =>
                                setBacsDetails({ ...bacsDetails, bankName: e.target.value })
                              }
                              className="w-full h-[42px] px-3 rounded-[8px] border border-[#d1d5db] bg-white text-[14px] focus:outline-none focus:border-[#0b5cd5]"
                            />
                          </div>
                          <div>
                            <label className="block text-[12px] font-[500] text-[#1f2328] mb-1">
                              Sort Code *
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              required={paymentProvider === 'bacs'}
                              placeholder="20-00-00"
                              maxLength={8}
                              value={bacsDetails.sortCode}
                              onChange={(e) => {
                                const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                                const formatted =
                                  digits.length > 4
                                    ? `${digits.slice(0, 2)}-${digits.slice(2, 4)}-${digits.slice(4)}`
                                    : digits.length > 2
                                    ? `${digits.slice(0, 2)}-${digits.slice(2)}`
                                    : digits;
                                setBacsDetails({ ...bacsDetails, sortCode: formatted });
                              }}
                              className="w-full h-[42px] px-3 rounded-[8px] border border-[#d1d5db] bg-white text-[14px] focus:outline-none focus:border-[#0b5cd5]"
                            />
                          </div>
                          <div>
                            <label className="block text-[12px] font-[500] text-[#1f2328] mb-1">
                              Account Number *
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              required={paymentProvider === 'bacs'}
                              placeholder="8 digits e.g. 12345678"
                              maxLength={8}
                              value={bacsDetails.accountNumber}
                              onChange={(e) => {
                                const digits = e.target.value.replace(/\D/g, '').slice(0, 8);
                                setBacsDetails({ ...bacsDetails, accountNumber: digits });
                              }}
                              className="w-full h-[42px] px-3 rounded-[8px] border border-[#d1d5db] bg-white text-[14px] focus:outline-none focus:border-[#0b5cd5]"
                            />
                          </div>
                        </div>

                        <label className="flex items-start gap-2.5 text-[12.5px] text-[#1f2328] cursor-pointer pt-1">
                          <input
                            type="checkbox"
                            checked={bacsDetails.mandateAccepted}
                            onChange={(e) =>
                              setBacsDetails({ ...bacsDetails, mandateAccepted: e.target.checked })
                            }
                            className="mt-0.5 w-4 h-4 accent-[#0b5cd5] shrink-0"
                          />
                          <span>
                            I confirm I am an authorised signatory on this UK bank account and authorise Optimus Networks Ltd to process BACS / Direct Debit billing ({formatGBP(todayTotalIncVat)} initial payment, then {formatGBP(monthlyTotalIncVat)}/mo inc VAT).
                          </span>
                        </label>
                      </div>
                    )}
                  </div>

                  <TurnstileWidget
                    ref={checkoutTurnstileRef}
                    provider={config?.captcha?.provider}
                    siteKey={config?.captcha?.siteKey}
                    className="flex justify-center"
                  />

                  <button
                    type="submit"
                    disabled={checkoutSubmitting}
                    className="w-full h-[50px] rounded-[8px] bg-[#0b5cd5] hover:bg-[#0952c2] disabled:opacity-50 text-white font-[500] text-[15.5px] sm:text-[16px] cursor-pointer transition-colors"
                  >
                    {checkoutSubmitting
                      ? paymentProvider === 'bacs'
                        ? 'Creating order & BACS details...'
                        : 'Redirecting to secure checkout...'
                      : paymentProvider === 'bacs'
                      ? `Place Order & View BACS Details (${formatGBP(todayTotalIncVat)} inc VAT) →`
                      : `Pay ${formatGBP(todayTotalIncVat)} (inc VAT) & Place Order →`}
                  </button>
                </form>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Basket Bar during Step 3 */}
      {stage === 'configure' && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#e8eaed] px-4 py-3 shadow-[0_-8px_24px_rgba(10,10,10,0.08)]">
          <div className="max-w-[640px] mx-auto flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[12px] text-[#4b5563] truncate">
                {formatPackageTitle(activeRow?.tier)} · {formatTermLabel(effectiveTerm)}
              </div>
              <div className="text-[15px] font-[500] text-[#0a0a0a]">
                {formatGBP(todayTotalIncVat)}{' '}
                <span className="text-[12px] font-[400] text-[#4b5563]">
                  today ({formatGBP(monthlyExVat)}/mo ex VAT)
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setStage('details');
                scrollToFlow();
              }}
              className="h-[44px] px-4 rounded-[8px] bg-[#0b5cd5] text-white font-[500] text-[14px] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Continue →
            </button>
          </div>
        </div>
      )}

      {/* 3. WHY OPTIMUS STATEMENT */}
      <section className="py-12 sm:py-20 bg-[#fafafa] border-t border-b border-[#e8eaed] px-4 sm:px-6">
        <div className="max-w-[960px] mx-auto text-center">
          <span className="text-[13px] font-[500] text-[#0b5cd5] tracking-[0.08em] uppercase block mb-3">
            WHY OPTIMUS
          </span>
          <h2 className="text-[22px] sm:text-[32px] lg:text-[38px] font-[500] text-[#0a0a0a] leading-[1.3em] tracking-[-0.03em]">
            Optimus Networks provides reliable, high speed internet and{' '}
            <span className="text-[#0b5cd5] font-[500]">managed business WiFi</span> services tailored to modern businesses.
          </h2>
        </div>
      </section>

      {/* 4. PACKAGES PREVIEW CARDS */}
      <section id="packages-preview" className="py-12 sm:py-20 px-4 sm:px-6 bg-white">
        <div className="max-w-[1140px] mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <span className="text-[13px] font-[500] text-[#0b5cd5] tracking-[0.08em] uppercase block mb-2">
              FULL FIBRE PLANS
            </span>
            <h2 className="text-[26px] sm:text-[36px] font-[500] text-[#0a0a0a] tracking-[-0.03em] mb-3">
              Transparent business broadband pricing
            </h2>
            <p className="text-[15px] text-[#4b5563]">
              All prices are ex VAT and subject to line check. Monthly rolling contracts with flexible 30-day terms — check your postcode above.
            </p>

            {allTerms.length <= 1 ? (
              <div className="mt-5 inline-flex items-center px-4 py-2 rounded-[9px] bg-[#f5f8fc] border border-[#0b5cd5]/25 text-[13.5px] font-[500] text-[#0b5cd5]">
                {formatTermLabel(effectiveTerm)} · No long-term lock-in
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-2 sm:inline-grid sm:grid-cols-4 p-1 rounded-[10px] bg-[#f5f8fc] border border-[#e8eaed] gap-1 max-w-[480px] mx-auto w-full sm:w-auto">
                {allTerms.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSelectedTerm(t)}
                    className={`px-3 py-2 rounded-[7px] text-[13px] sm:text-[13.5px] font-[500] cursor-pointer transition-all whitespace-nowrap ${
                      effectiveTerm === t
                        ? 'bg-white text-[#0b5cd5] shadow-xs'
                        : 'text-[#4b5563] hover:text-[#0a0a0a]'
                    }`}
                  >
                    {formatTermLabel(t)}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {showcaseRowsForTerm.map((row) => {
              const { down, up } = parseTier(row.tier);
              const isPopular = row.tier === '550/75';
              return (
                <div
                  key={row.id}
                  className={`bg-white border rounded-[14px] p-5 sm:p-6 flex flex-col justify-between transition-colors ${
                    isPopular
                      ? 'border-[#0b5cd5] ring-1 ring-[#0b5cd5]/15'
                      : 'border-[#e8eaed] hover:border-[#0b5cd5]/50'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[12px] font-[500] text-[#0b5cd5] uppercase tracking-[0.05em]">
                        Full Fibre
                      </span>
                      {isPopular && (
                        <span className="px-2 py-0.5 rounded-full bg-[#e7effb] text-[#0b5cd5] text-[11px] font-[500]">
                          Popular
                        </span>
                      )}
                    </div>
                    <h3 className="text-[22px] sm:text-[24px] font-[500] text-[#0a0a0a] tracking-[-0.03em]">
                      {down}
                    </h3>
                    <div className="text-[13px] text-[#6b7280] mb-4">{up} upload</div>
                    <div className="text-[26px] font-[500] text-[#0a0a0a] tracking-[-0.03em]">
                      {formatGBP(row.mrc)}
                      <span className="text-[12.5px] font-[400] text-[#4b5563]">/mo ex VAT</span>
                    </div>
                    <div className="text-[12px] text-[#4b5563] font-[500] mt-1">
                      {Number(row.nrcNew) === 0 && Number(row.nrcMigrate) === 0 ? (
                        <span className="text-emerald-700 font-[500]">Free setup</span>
                      ) : Number(row.nrcNew) === Number(row.nrcMigrate) ? (
                        `${formatGBP(row.nrcNew)} setup ex VAT`
                      ) : (
                        `${formatGBP(row.nrcMigrate)} migrate · ${formatGBP(row.nrcNew)} new install ex VAT`
                      )}
                    </div>
                    <p className="text-[13px] text-[#4b5563] mt-3 leading-[1.5]">
                      {TIER_DESCRIPTIONS[row.tier]}
                    </p>
                  </div>
                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() => handleSelectShowcasePackage(row.tier, Number(row.term))}
                      className={`w-full h-[42px] rounded-[8px] font-[500] text-[13.5px] cursor-pointer transition-colors ${
                        isPopular
                          ? 'bg-[#0b5cd5] text-white hover:bg-[#0952c2]'
                          : 'border border-[#0b5cd5] text-[#0b5cd5] hover:bg-[#0b5cd5] hover:text-white'
                      }`}
                    >
                      Check availability
                    </button>
                    <div className="text-[11px] text-[#6b7280] text-center mt-2">
                      Subject to line check
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. FEATURES & BENEFITS GRID */}
      <section className="py-12 sm:py-20 bg-[#fafafa] border-t border-b border-[#e8eaed] px-4 sm:px-6">
        <div className="max-w-[1140px] mx-auto">
          <div className="max-w-2xl mx-auto text-center mb-10 sm:mb-12">
            <span className="text-[13px] font-[500] text-[#0b5cd5] tracking-[0.08em] uppercase block mb-2">
              FEATURES
            </span>
            <h2 className="text-[26px] sm:text-[36px] font-[500] text-[#0a0a0a] tracking-[-0.03em] mb-3">
              Features & Benefits
            </h2>
            <p className="text-[15px] sm:text-[16px] text-[#4b5563] leading-[1.6]">
              Everything needed to keep your office connected, from 24/7 engineering support to automatic 5G failover.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES_BENEFITS.map((feat) => (
              <div
                key={feat.title}
                className="bg-white border border-[#e8eaed] rounded-[14px] p-6 sm:p-7 flex flex-col items-start"
              >
                <img src={feat.icon} alt="" className="w-[32px] h-[32px] mb-4 object-contain" />
                <h3 className="text-[16px] font-[500] text-[#0a0a0a] mb-2">{feat.title}</h3>
                <p className="text-[14.5px] text-[#4b5563] leading-[1.6]">{feat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. SMART WIFI 7 ROUTER SPOTLIGHT */}
      <section className="py-12 sm:py-20 px-4 sm:px-6 bg-white">
        <div className="max-w-[1140px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 text-center lg:text-left">
            <span className="text-[13px] font-[500] text-[#0b5cd5] tracking-[0.08em] uppercase block mb-2">
              HARDWARE & SECURITY
            </span>
            <h2 className="text-[26px] sm:text-[38px] font-[500] text-[#0a0a0a] tracking-[-0.03em] leading-[1.15] mb-4">
              Smart WiFi 7 router to ensure you are safe and secure online.
            </h2>
            <p className="text-[15px] sm:text-[16px] text-[#4b5563] leading-[1.6] mb-6">
              Business broadband that is designed to be secure so you can connect{' '}
              {minFttpMrc ? `starting from ${formatGBP(minFttpMrc)}/month Ex VAT.` : 'at transparent monthly rates.'}
            </p>
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-3">
              <button
                type="button"
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  setTimeout(() => postcodeRef.current?.focus(), 350);
                }}
                className="h-[46px] px-5 rounded-[8px] bg-[#0b5cd5] hover:bg-[#0952c2] text-white font-[500] text-[15px] cursor-pointer transition-colors"
              >
                Check availability →
              </button>
              <button
                type="button"
                onClick={() => onOpenContactModal?.('contact')}
                className="h-[46px] px-5 rounded-[8px] border border-[#0b5cd5] text-[#0b5cd5] hover:bg-[#f5f8fc] font-[500] text-[15px] cursor-pointer transition-colors"
              >
                Speak to an engineer
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center">
            <div className="w-full max-w-[500px] bg-[#fafafa] border border-[#e8eaed] rounded-[16px] p-6 flex items-center justify-center">
              <img
                src={ROUTER_IMAGE_URL}
                alt="Optimus Smart WiFi 7 Router"
                className="w-full max-h-[320px] object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7. FAQS ACCORDION */}
      <section className="py-12 sm:py-20 bg-[#fafafa] border-t border-[#e8eaed] px-4 sm:px-6">
        <div className="max-w-[800px] mx-auto">
          <div className="text-center mb-8 sm:mb-10">
            <span className="text-[13px] font-[500] text-[#0b5cd5] tracking-[0.08em] uppercase block mb-2">
              FAQS
            </span>
            <h2 className="text-[26px] sm:text-[36px] font-[500] text-[#0a0a0a] tracking-[-0.03em]">
              Questions & Answers
            </h2>
          </div>

          <div className="border-t border-[#e8eaed]">
            {BROADBAND_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.question} className="border-b border-[#e8eaed]">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer min-h-[56px]"
                  >
                    <span
                      className={`text-[16px] sm:text-[17px] font-[500] tracking-[-0.015em] ${
                        isOpen ? 'text-[#0b5cd5]' : 'text-[#0a0a0a]'
                      }`}
                    >
                      {item.question}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-[18px] font-[500] ${
                        isOpen ? 'bg-[#0b5cd5] text-white' : 'bg-[#e7effb] text-[#0b5cd5]'
                      }`}
                    >
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="pb-6 pr-4 sm:pr-10 text-[14.5px] sm:text-[15px] text-[#4b5563] leading-[1.65] whitespace-pre-line">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Terms Modal for Checkout Step 9 */}
      {showTermsModal && (
        <div
          onClick={() => setShowTermsModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[16px] max-w-[580px] w-full p-6 sm:p-7 border border-[#e8eaed] shadow-2xl max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#e8eaed] pb-3 mb-4">
              <h3 className="text-[19px] font-[500] text-[#0a0a0a]">
                Broadband Terms & Conditions
              </h3>
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="w-8 h-8 rounded-full bg-[#f1f5f9] text-[#0a0a0a] cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3 text-[13.5px] text-[#4b5563] leading-[1.6]">
              <p>
                <strong>1. Subject to line check:</strong> All full-fibre broadband orders placed online are subject to final Openreach line check and physical survey confirmation. If a line cannot be provisioned, any upfront payment taken will be refunded in full.
              </p>
              <p>
                <strong>2. Contract term:</strong> Your service operates on a Monthly Rolling contract (1-month minimum term) starting from the service activation date, with 30 days notice thereafter.
              </p>
              <p>
                <strong>3. Billing & VAT:</strong> All advertised prices exclude UK VAT (20%). Setup fee plus first month (+ VAT) is payable at checkout via Stripe, PayPal, or BACS bank transfer.
              </p>
              <p>
                <strong>4. Full company terms:</strong> Provided by Optimus Networks Ltd (Company No. 10191532), Gawsworth Business Court, Shellow Lane, Congleton, Cheshire, CW12 2NX.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setTermsAccepted(true);
                setShowTermsModal(false);
              }}
              className="mt-5 w-full h-[44px] rounded-[8px] bg-[#0b5cd5] text-white font-[500] text-[14px] cursor-pointer"
            >
              Accept & Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
