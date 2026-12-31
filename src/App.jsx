import React, { useState, useEffect, useRef } from 'react';
import TermsPage from './TermsPage';
import ArticlePage from './ArticlePage';
import BroadbandPage from './pages/BroadbandPage';
import BroadbandConfirmationPage from './pages/BroadbandConfirmationPage';
import SandboxCheckoutPage from './pages/SandboxCheckoutPage';
import AdminPage from './pages/AdminPage';
import EnterprisePage from './pages/EnterprisePage';
import TailscaleSecureAccessPage from './pages/TailscaleSecureAccessPage';
import OpticPage, { OpticMark } from './pages/OpticPage';
import NotFoundPage from './pages/NotFoundPage';
import HoneypotField from './components/HoneypotField';
import TurnstileWidget from './components/TurnstileWidget';
import BrandLogo from './components/BrandLogo';
import FestiveSnow from './components/FestiveSnow';
import HomePage from './pages/HomePage';

export default function App() {
  const [currentPath, setCurrentPath] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.location.pathname || '/';
    }
    return '/';
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // 'contact' | 'find-out-more' | 'optic-demo' | 'terms'
  const [modalSourceLabel, setModalSourceLabel] = useState('');
  const [formData, setFormData] = useState({ name: '', phone: '', company: '', email: '', honeypot: '' });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [siteCaptcha, setSiteCaptcha] = useState({ provider: 'none', siteKey: '' });
  const [siteAwin, setSiteAwin] = useState({ enabled: true, merchantId: '131537' });
  const modalTurnstileRef = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const awc = params.get('awc');
    if (awc && /^[A-Za-z0-9_.-]{8,200}$/.test(awc)) {
      try {
        window.sessionStorage.setItem('optimus-awin-awc', awc);
      } catch {
        // ignore
      }
      fetch(`/api/awin/click?awc=${encodeURIComponent(awc)}`, { credentials: 'include' }).catch(
        () => {}
      );
    }

    fetch('/api/site-config', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.captcha) setSiteCaptcha(d.captcha);
        if (d?.awin) setSiteAwin(d.awin);
      })
      .catch(() => {});
  }, []);

  // Load Awin MasterTag on public pages (never on /admin, /broadband/pay-sandbox, or /broadband/confirmation where Sale tag sets it first)
  useEffect(() => {
    const cleanPath = (currentPath || '/').replace(/\/+$/, '') || '/';
    const isSensitiveOrConf =
      cleanPath === '/admin' ||
      cleanPath === '/broadband/pay-sandbox' ||
      cleanPath === '/broadband/confirmation';
    if (!siteAwin?.enabled || !siteAwin?.merchantId || isSensitiveOrConf) {
      return undefined;
    }
    const id = 'awin-mastertag-script';
    if (document.getElementById(id)) return undefined;
    const s = document.createElement('script');
    s.id = id;
    s.src = `https://www.dwin1.com/${encodeURIComponent(siteAwin.merchantId)}.js`;
    s.type = 'text/javascript';
    s.defer = true;
    document.body.appendChild(s);
    return undefined;
  }, [siteAwin, currentPath]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (path, targetId = null) => {
    window.history.pushState({}, '', path);
    const cleanPath = path.split('?')[0].split('#')[0] || '/';
    setCurrentPath(cleanPath);
    if (cleanPath === '/') {
      if (targetId) {
        setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const closeModal = () => {
    setActiveModal(null);
    setModalSourceLabel('');
    setSubmitted(false);
    setSubmitting(false);
    setSubmitError('');
    setFormData({ name: '', phone: '', company: '', email: '', honeypot: '' });
  };

  const openModal = (modalInput) => {
    setSubmitted(false);
    setSubmitError('');
    if (modalInput && typeof modalInput === 'object') {
      setActiveModal(modalInput.modal || 'contact');
      setModalSourceLabel(modalInput.sourceLabel || '');
    } else {
      setActiveModal(modalInput);
      setModalSourceLabel('');
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };
    if (activeModal) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeModal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitting(true);

    const currentPagePath = window.location.pathname || '/';
    const leadType =
      activeModal === 'optic-demo'
        ? 'optic_demo'
        : activeModal === 'contact'
        ? 'contact_sales'
        : 'find_out_more';
    const baseLabel =
      activeModal === 'optic-demo'
        ? 'Optic - Schedule a Demo'
        : activeModal === 'contact'
        ? 'Contact sales'
        : 'Find out more';
    const formSource = modalSourceLabel || `${baseLabel} (${currentPagePath})`;
    const isOpticDemo = activeModal === 'optic-demo';
    const cleanName = isOpticDemo
      ? (formData.email.split('@')[0] || 'Optic Prospect')
      : formData.name;
    const subjectIdentifier = isOpticDemo ? formData.email : formData.company;
    const emailSubject = isOpticDemo
      ? `New Optic Demo Lead Received. - ${subjectIdentifier}`
      : `New Website Lead Received. - ${subjectIdentifier}`;

    const rowsHtml = isOpticDemo
      ? `
            <tr>
              <td style="padding: 10px 12px; border: 1px solid #e8eaed; background-color: #f8fafc; font-weight: 500; color: #334155; width: 140px;">Form Source</td>
              <td style="padding: 10px 12px; border: 1px solid #e8eaed; color: #0b5cd5; font-weight: 500;">${formSource}</td>
            </tr>
            <tr>
              <td style="padding: 10px 12px; border: 1px solid #e8eaed; background-color: #f8fafc; font-weight: 500; color: #334155;">Email</td>
              <td style="padding: 10px 12px; border: 1px solid #e8eaed; color: #0f172a;"><a href="mailto:${formData.email}" style="color: #0b5cd5; text-decoration: none; font-weight: 500;">${formData.email}</a></td>
            </tr>
      `
      : `
            <tr>
              <td style="padding: 10px 12px; border: 1px solid #e8eaed; background-color: #f8fafc; font-weight: 500; color: #334155; width: 140px;">Form Source</td>
              <td style="padding: 10px 12px; border: 1px solid #e8eaed; color: #0b5cd5; font-weight: 500;">${formSource}</td>
            </tr>
            <tr>
              <td style="padding: 10px 12px; border: 1px solid #e8eaed; background-color: #f8fafc; font-weight: 500; color: #334155;">Name</td>
              <td style="padding: 10px 12px; border: 1px solid #e8eaed; color: #0f172a; font-weight: 500;">${formData.name}</td>
            </tr>
            <tr>
              <td style="padding: 10px 12px; border: 1px solid #e8eaed; background-color: #f8fafc; font-weight: 500; color: #334155;">Phone number</td>
              <td style="padding: 10px 12px; border: 1px solid #e8eaed; color: #0f172a;"><a href="tel:${formData.phone}" style="color: #0b5cd5; text-decoration: none; font-weight: 500;">${formData.phone}</a></td>
            </tr>
            <tr>
              <td style="padding: 10px 12px; border: 1px solid #e8eaed; background-color: #f8fafc; font-weight: 500; color: #334155;">Company name</td>
              <td style="padding: 10px 12px; border: 1px solid #e8eaed; color: #0f172a;">${formData.company}</td>
            </tr>
            <tr>
              <td style="padding: 10px 12px; border: 1px solid #e8eaed; background-color: #f8fafc; font-weight: 500; color: #334155;">Email</td>
              <td style="padding: 10px 12px; border: 1px solid #e8eaed; color: #0f172a;">${formData.email ? `<a href="mailto:${formData.email}" style="color: #0b5cd5; text-decoration: none;">${formData.email}</a>` : '<em style="color: #94a3b8;">Not provided</em>'}</td>
            </tr>
      `;

    const payload = {
      sender: { name: 'Optimus Networks Website', email: 'salesteam@optimusnetworks.co.uk' },
      to: [
        { email: 'salesteam@optimusnetworks.co.uk', name: 'Optimus Team' },
      ],
      replyTo: formData.email ? { email: formData.email, name: cleanName } : undefined,
      subject: emailSubject,
      htmlContent: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e8eaed; border-radius: 12px; background-color: #ffffff;">
          <div style="border-bottom: 2px solid #0b5cd5; padding-bottom: 16px; margin-bottom: 20px;">
            <h2 style="margin: 0; color: #0b5cd5; font-size: 22px;">${isOpticDemo ? 'New Optic Demo Lead Received' : 'New Website Lead Received'}</h2>
            <p style="margin: 6px 0 0 0; color: #4b5563; font-size: 14px;">Form Source: <strong>${formSource}</strong></p>
            <p style="margin: 4px 0 0 0; color: #6b7280; font-size: 13px;">Page URL: ${currentPagePath}</p>
          </div>

          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            ${rowsHtml}
          </table>

          <div style="background-color: #f1f5f9; padding: 12px 16px; border-radius: 8px; font-size: 12px; color: #64748b; text-align: center;">
            Sent automatically from Optimus Networks website (${currentPagePath}).
          </div>
        </div>
      `,
    };

    try {
      const captchaToken = await modalTurnstileRef.current?.ensureToken();
      const response = await fetch('/api/send-lead', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...payload,
          honeypot: formData.honeypot,
          captchaToken: captchaToken || '',
          formMeta: {
            type: leadType,
            label: formSource,
            name: cleanName,
            phone: isOpticDemo ? '' : formData.phone,
            company: isOpticDemo ? '' : formData.company,
            email: formData.email,
            sourcePage: currentPagePath,
          },
        }),
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        setSubmitError(errData.error || 'Could not submit your request. Please call 0333 016 4050.');
        modalTurnstileRef.current?.reset();
        return;
      }
      setSubmitted(true);
      setTimeout(() => {
        closeModal();
      }, 2500);
    } catch (err) {
      console.error('Lead submission error:', err);
      modalTurnstileRef.current?.reset();
      setSubmitError(err?.message && /security|turnstile/i.test(err.message) ? err.message : 'Something went wrong. Please call 0333 016 4050.');
    } finally {
      setSubmitting(false);
    }
  };


  if (currentPath === '/admin') {
    return <AdminPage onNavigate={navigateTo} />;
  }

  const normalizedPath = currentPath.replace(/\/+$/, '') || '/';
  const isOpticPage = normalizedPath === '/optic';

  return (
    <div
      className={`min-h-screen selection:bg-[#0b5cd5] selection:text-white overflow-x-clip ${
        isOpticPage ? 'bg-black text-[#f5f5f8]' : 'bg-white text-[#1f2328]'
      }`}
    >
      {!isOpticPage && (
        <>
          <FestiveSnow />

          {/* 1. TOP ANNOUNCEMENT BANNER */}
          <div
            onClick={() => openModal('contact')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') openModal('contact');
            }}
            className="w-full bg-[#0b5cd5] text-white py-2.5 sm:py-3 px-3 sm:px-4 text-center relative flex items-center justify-center gap-1.5 z-20 select-none cursor-pointer hover:bg-[#0952c2] transition-colors"
          >
            <span className="text-[11.5px] sm:text-[15px] font-[500] tracking-[-0.02em] leading-[1.35em] sm:leading-[1.4em]">
              Speak to one of our engineers to get a free firewall assessment →
            </span>
          </div>

          {/* 2. NAVBAR */}
          <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#e8eaed]">
        <div className="max-w-[1140px] mx-auto px-4 sm:px-6 h-[60px] sm:h-[72px] flex items-center justify-between">
          {/* Logo */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('/');
            }}
            className="flex items-center text-[21px] sm:text-[25px] leading-none tracking-[-0.03em] select-none text-[#0b5cd5]"
          >
            <BrandLogo />
          </a>

          {/* Right Navigation Actions */}
          <div className="flex items-center gap-3 sm:gap-[24px]">
            {/* Support Link (Desktop & Tablet) */}
            <a
              href="tel:+443330164050"
              className="hidden sm:flex items-center gap-2 text-[15px] sm:text-[16px] font-[500] tracking-[-0.02em] leading-[1.4em] text-[#0a0a0a] hover:text-[#0b5cd5] transition-colors select-none"
            >
              <div className="relative w-[8px] h-[8px]">
                <span className="animate-pulse-ring absolute inset-0 rounded-full bg-[#22c55e]"></span>
                <span className="absolute inset-0 rounded-full bg-[#22c55e] shadow-[0_0_0_2px_rgba(255,255,255,0.9)]"></span>
              </div>
              <span>Support</span>
            </a>

            {/* Contact Sales Button */}
            <button
              onClick={() => openModal('contact')}
              className="min-h-[38px] sm:min-h-[44px] px-[10px] sm:px-[12px] gap-[6px] sm:gap-[8px] rounded-[4px] bg-[#0b5cd5] hover:bg-[#0952c2] text-white font-[500] text-[14px] sm:text-[16px] tracking-[-0.02em] whitespace-nowrap flex items-center justify-center cursor-pointer transition-colors shadow-xs active:scale-[0.99]"
            >
              <span>Contact Sales</span>
              <svg width="14" height="14" className="sm:w-4 sm:h-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M6 3.5L10.5 8 6 12.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>

            {/* Mobile Menu Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="sm:hidden w-[38px] h-[38px] flex flex-col items-center justify-center gap-1 rounded-[4px] border border-[#e8eaed] text-[#0a0a0a] hover:bg-slate-50 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              <span className={`w-4 h-[2px] bg-[#0a0a0a] transition-all duration-200 ${mobileMenuOpen ? 'rotate-45 translate-y-[6px]' : ''}`}></span>
              <span className={`w-4 h-[2px] bg-[#0a0a0a] transition-all duration-200 ${mobileMenuOpen ? 'opacity-0' : ''}`}></span>
              <span className={`w-4 h-[2px] bg-[#0a0a0a] transition-all duration-200 ${mobileMenuOpen ? '-rotate-45 -translate-y-[6px]' : ''}`}></span>
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation Menu */}
        {mobileMenuOpen && (
          <div className="sm:hidden border-t border-[#e8eaed] bg-white px-4 py-4 space-y-3 shadow-lg">
            <a
              href="tel:+443330164050"
              className="flex items-center gap-2.5 py-2 text-[15px] font-[500] text-[#0a0a0a] hover:text-[#0b5cd5]"
              onClick={() => setMobileMenuOpen(false)}
            >
              <div className="relative w-[8px] h-[8px]">
                <span className="animate-pulse-ring absolute inset-0 rounded-full bg-[#22c55e]"></span>
                <span className="absolute inset-0 rounded-full bg-[#22c55e]"></span>
              </div>
              <span>Support (0333 016 4050)</span>
            </a>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                navigateTo('/', 'solutions');
              }}
              className="w-full text-left py-2 text-[15px] font-[500] text-[#4b5563] hover:text-[#0b5cd5] block"
            >
              Services & Solutions
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                navigateTo('/', 'use-cases');
              }}
              className="w-full text-left py-2 text-[15px] font-[500] text-[#4b5563] hover:text-[#0b5cd5] block"
            >
              Case Studies
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                navigateTo('/', 'articles');
              }}
              className="w-full text-left py-2 text-[15px] font-[500] text-[#4b5563] hover:text-[#0b5cd5] block"
            >
              Articles
            </button>
            <a
              href="/enterprise"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                navigateTo('/enterprise');
              }}
              className="w-full text-left py-2 text-[15px] font-[500] text-[#4b5563] hover:text-[#0b5cd5] block"
            >
              Enterprise
            </a>
            <a
              href="/optic"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                navigateTo('/optic');
              }}
              className="w-full text-left py-2 text-[15px] font-[500] text-[#4b5563] hover:text-[#0b5cd5] block"
            >
              Optic
            </a>
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                navigateTo('/terms');
              }}
              className="w-full text-left py-2 text-[15px] font-[500] text-[#4b5563] hover:text-[#0b5cd5] block"
            >
              Terms & Conditions
            </a>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                openModal('contact');
              }}
              className="w-full text-left py-2 text-[15px] font-[500] text-[#0b5cd5] block"
            >
              Contact Sales →
            </button>
          </div>
        )}
          </header>
        </>
      )}

      {/* CONDITIONAL CONTENT: Routes + 404 Page */}
      {(() => {
        if (normalizedPath === '/enterprise') {
          return (
            <EnterprisePage
              onNavigate={navigateTo}
              onOpenModal={(modal) => openModal(modal)}
            />
          );
        }
        if (normalizedPath === '/optic') {
          return <OpticPage onOpenModal={(modal) => openModal(modal)} onNavigate={navigateTo} />;
        }
        if (normalizedPath === '/tailscale-secure-access') {
          return <TailscaleSecureAccessPage onOpenModal={(modal) => openModal(modal)} />;
        }
        if (normalizedPath === '/broadband' || normalizedPath === '/broadband-2') {
          return (
            <BroadbandPage
              onNavigate={navigateTo}
              onOpenContactModal={(modal) => openModal(modal)}
            />
          );
        }
        if (normalizedPath === '/broadband/confirmation') {
          return <BroadbandConfirmationPage onNavigate={navigateTo} />;
        }
        if (normalizedPath === '/broadband/pay-sandbox') {
          return <SandboxCheckoutPage onNavigate={navigateTo} />;
        }
        if (normalizedPath === '/terms') {
          return (
            <TermsPage
              onNavigateHome={() => navigateTo('/')}
              onOpenModal={(modal) => openModal(modal)}
            />
          );
        }
        if (normalizedPath.startsWith('/fresh-takes/')) {
          return (
            <ArticlePage
              slug={normalizedPath.replace('/fresh-takes/', '')}
              onNavigateHome={(target) => navigateTo('/', target)}
              onNavigate={navigateTo}
              onOpenModal={(modal) => openModal(modal)}
            />
          );
        }
        if (normalizedPath === '/') {
          return <HomePage onOpenModal={(modal) => openModal(modal)} />;
        }
        return (
          <NotFoundPage
            onNavigate={navigateTo}
            onOpenModal={(modal) => openModal(modal)}
          />
        );
      })()}

      {/* 9. FOOTER (hidden on standalone /optic page which has its own Curtain Reveal footer) */}
      {!isOpticPage && (
        <footer className="border-t border-[#e8eaed] bg-white py-6 sm:py-8">
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#4b5563] text-center sm:text-left">
            <p className="font-[500] tracking-[0.05em] text-[#0a0a0a]">OPTIMUS NETWORKS LTD</p>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              <a
                href="/enterprise"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('/enterprise');
                }}
                className="font-[500] hover:text-[#0b5cd5] transition-colors cursor-pointer whitespace-nowrap"
              >
                Enterprise
              </a>
              <a
                href="/optic"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('/optic');
                }}
                className="font-[500] hover:text-[#0b5cd5] transition-colors cursor-pointer whitespace-nowrap"
              >
                Optic
              </a>
              <a
                href="/tailscale-secure-access"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('/tailscale-secure-access');
                }}
                className="font-[500] hover:text-[#0b5cd5] transition-colors cursor-pointer whitespace-nowrap"
              >
                Tailscale Secure Access
              </a>
              <a
                href="/terms"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('/terms');
                }}
                className="font-[500] hover:text-[#0b5cd5] transition-colors cursor-pointer whitespace-nowrap"
              >
                Terms
              </a>
            </div>
          </div>
        </footer>
      )}

      {/* 10. INTERACTIVE MODALS */}
      {activeModal && (
        <div
          onClick={closeModal}
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
            activeModal === 'optic-demo'
              ? 'bg-black/65 backdrop-blur-[8px]'
              : 'bg-black/65 backdrop-blur-xs'
          }`}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeModal === 'optic-demo' ? 'Demo' : undefined}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-h-[90vh] overflow-y-auto relative border ${
              activeModal === 'optic-demo'
                ? 'optinet-cv max-w-[480px] pt-[40px] px-[32px] pb-[32px] rounded-[24px] bg-[#0D0D0D] border-white/[0.1] text-[#F5F5F8] shadow-[0_30px_80px_rgba(0,0,0,0.5)] flex flex-col items-center text-center'
                : 'max-w-[490px] p-6 sm:p-8 rounded-[20px] bg-white border-[#e8eaed] text-[#0a0a0a] shadow-2xl'
            }`}
          >
            {activeModal !== 'optic-demo' && (
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 sm:top-5 sm:right-5 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer bg-[#f1f5f9] hover:bg-[#e2e8f0] text-slate-700"
                aria-label="Close dialog"
              >
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M1.5 1.5L12.5 12.5M1.5 12.5L12.5 1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            )}

            {/* Optic Demo Modal (exact match to live Framer dark Demo popup) */}
            {activeModal === 'optic-demo' && (
              <div className="w-full flex flex-col items-center text-center tracking-[-0.02em]">
                <OpticMark size={32} />

                <h3 className="m-0 mt-[28px] text-[40px] font-[400] text-[#F5F5F8] leading-[1.1] tracking-[-0.04em]">
                  {submitted ? 'Thank you' : 'Demo'}
                </h3>

                <p className="m-0 mt-[12px] text-[16px] font-[400] text-[#ABABAB] leading-[1.5] tracking-[-0.02em] max-w-[340px]">
                  {submitted
                    ? "We've got your details and will be in touch shortly to arrange your demo."
                    : "Leave your email and we'll be in touch to arrange a demo of Optic."}
                </p>

                {!submitted && (
                  <form onSubmit={handleSubmit} className="w-full flex flex-col gap-[10px] mt-[28px]">
                    <HoneypotField
                      value={formData.honeypot}
                      onChange={(e) => setFormData({ ...formData, honeypot: e.target.value })}
                    />

                    <input
                      required
                      autoFocus
                      type="email"
                      name="email"
                      autoComplete="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Your email address"
                      aria-label="Your email address"
                      className="optic-demo-input w-full h-[48px] px-[16px] rounded-[10px] border border-white/[0.1] bg-white/[0.04] text-[#F5F5F8] placeholder:text-[#737373] text-[15px] tracking-[-0.02em] focus:outline-none focus:border-[#0B5CD5] transition-colors"
                    />

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full h-[48px] px-[24px] rounded-[10px] bg-[#0B5CD5] hover:bg-[#0952c2] text-white font-[500] text-[15px] tracking-[-0.02em] transition-colors cursor-pointer flex items-center justify-center border-0 disabled:opacity-60"
                    >
                      {submitting ? 'Sending…' : 'Request'}
                    </button>

                    <TurnstileWidget
                      ref={modalTurnstileRef}
                      provider={siteCaptcha?.provider}
                      siteKey={siteCaptcha?.siteKey}
                      theme="dark"
                      className="flex justify-center"
                    />

                    {submitError && (
                      <div className="w-full text-[13px] text-[#ff7474]">
                        {submitError}
                      </div>
                    )}
                  </form>
                )}
              </div>
            )}

            {/* Contact Sales and Find Out More Modals */}
            {(activeModal === 'contact' || activeModal === 'find-out-more') && (
              <div>
                <h3 className="text-[24px] sm:text-[26px] font-[500] text-[#0a0a0a] mb-2 sm:mb-2.5 leading-[1.2] tracking-[-0.025em]">
                  {activeModal === 'contact' ? 'Contact sales' : 'Find out more'}
                </h3>
                <p className="text-[14.5px] sm:text-[15px] font-[400] text-[#4b5563] mb-6 leading-[1.5]">
                  {activeModal === 'contact'
                    ? 'Leave your details and a member of our team will be in touch to talk through what you need.'
                    : 'Tell us a little about you and one of our engineers will be in touch to talk through your options.'}
                </p>

                {submitted ? (
                  <div className="py-8 text-center">
                    <div className="w-12 h-12 bg-blue-50 text-[#0b5cd5] rounded-full flex items-center justify-center mx-auto mb-3 text-2xl font-[500]">
                      ✓
                    </div>
                    <h4 className="text-[20px] font-[500] text-[#0a0a0a] mb-1">Thank you!</h4>
                    <p className="text-[14px] text-[#4b5563]">
                      We've received your details and will be in touch shortly.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    <HoneypotField
                      value={formData.honeypot}
                      onChange={e => setFormData({ ...formData, honeypot: e.target.value })}
                    />
                    <div className="space-y-4">
                      <div>
                        <label className="block text-[14px] font-[500] text-[#0a0a0a] mb-1.5">
                          Name
                        </label>
                        <input
                          required
                          type="text"
                          value={formData.name}
                          onChange={e => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Jane Smith"
                          className="w-full h-[46px] px-3.5 sm:px-4 rounded-[8px] border border-[#d1d5db] bg-white text-[#0a0a0a] placeholder:text-[#9ca3af] text-[15px] focus:outline-none focus:border-[#0b5cd5] focus:ring-1 focus:ring-[#0b5cd5] transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-[14px] font-[500] text-[#0a0a0a] mb-1.5">
                          Phone number
                        </label>
                        <input
                          required
                          type="tel"
                          value={formData.phone}
                          onChange={e => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="07123 456789"
                          className="w-full h-[46px] px-3.5 sm:px-4 rounded-[8px] border border-[#d1d5db] bg-white text-[#0a0a0a] placeholder:text-[#9ca3af] text-[15px] focus:outline-none focus:border-[#0b5cd5] focus:ring-1 focus:ring-[#0b5cd5] transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-[14px] font-[500] text-[#0a0a0a] mb-1.5">
                          Company name
                        </label>
                        <input
                          required
                          type="text"
                          value={formData.company}
                          onChange={e => setFormData({ ...formData, company: e.target.value })}
                          placeholder="Acme Ltd"
                          className="w-full h-[46px] px-3.5 sm:px-4 rounded-[8px] border border-[#d1d5db] bg-white text-[#0a0a0a] placeholder:text-[#9ca3af] text-[15px] focus:outline-none focus:border-[#0b5cd5] focus:ring-1 focus:ring-[#0b5cd5] transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-[14px] font-[500] text-[#0a0a0a] mb-1.5">
                          Email <span className="text-[#6b7280] font-[400]">(optional)</span>
                        </label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={e => setFormData({ ...formData, email: e.target.value })}
                          placeholder="jane@company.co.uk"
                          className="w-full h-[46px] px-3.5 sm:px-4 rounded-[8px] border border-[#d1d5db] bg-white text-[#0a0a0a] placeholder:text-[#9ca3af] text-[15px] focus:outline-none focus:border-[#0b5cd5] focus:ring-1 focus:ring-[#0b5cd5] transition-colors"
                        />
                      </div>
                    </div>

                    {submitError && (
                      <div className="mt-4 px-3.5 py-2.5 rounded-[8px] bg-red-50 border border-red-200 text-red-700 text-[13px]">
                        {submitError}
                      </div>
                    )}

                    <TurnstileWidget
                      ref={modalTurnstileRef}
                      provider={siteCaptcha?.provider}
                      siteKey={siteCaptcha?.siteKey}
                      className="mt-4 flex justify-center"
                    />

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full h-[48px] mt-6 rounded-[8px] bg-[#0b5cd5] hover:bg-[#0952c2] text-white font-[500] text-[15px] sm:text-[16px] tracking-[-0.01em] transition-colors cursor-pointer flex items-center justify-center shadow-xs active:scale-[0.99] disabled:opacity-60"
                    >
                      {submitting ? 'Sending...' : 'Get in touch'}
                    </button>

                    <p className="text-center text-[13px] sm:text-[13.5px] text-[#6b7280] font-[400] mt-4">
                      If you’d prefer call us on{" "}
                      <a
                        href="tel:03330164050"
                        className="text-[#0b5cd5] underline hover:text-[#0952c2] font-[500] transition-colors cursor-pointer"
                      >
                        03330164050
                      </a>
                    </p>
                  </form>
                )}
              </div>
            )}

            {/* Terms Modal */}
            {activeModal === 'terms' && (
              <div>
                <h3 className="text-[18px] sm:text-[20px] font-[500] text-[#0a0a0a] mb-3">Terms</h3>
                <div className="space-y-3 text-[12px] sm:text-[13px] text-slate-600 max-h-80 overflow-y-auto pr-2 leading-relaxed">
                  <p><strong>1. Application and entire agreement</strong><br />1.1 These Terms and Conditions apply to the provision of the goods & services detailed in our quotation by Optimus Networks Ltd (company registered in England and Wales under number 10191532).</p>
                  <p><strong>2. Services</strong><br />We warrant that we will use reasonable care and skill in our performance of the Services which will comply with the quotation.</p>
                  <p><strong>3. Payment & Fees</strong><br />Payment of Fees is due within 30 days of the date of invoice.</p>
                  <p><strong>4. Governing Law</strong><br />This Agreement shall be governed by and interpreted according to the law of England and Wales.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
