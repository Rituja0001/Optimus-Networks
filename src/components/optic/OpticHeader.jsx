import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import {
  EASE_SMOOTH,
  OPTIC_PRIMARY_BTN_CLASS,
  OPTIC_PRIMARY_BTN_STYLE,
} from './OpticPrimitives';

const PRODUCT_ITEMS = [
  { label: 'Optic', href: '/optic' },
  { label: 'NetSec', href: '/enterprise' },
  { label: 'Broadband', href: '/broadband' },
];

export default function OpticHeader({ onScheduleDemo, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('touchstart', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('touchstart', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const handleProduct = (e, href) => {
    e.preventDefault();
    setMenuOpen(false);
    setMobileOpen(false);
    if (href === '/optic') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (onNavigate) onNavigate(href);
    else window.location.assign(href);
  };

  return (
    <header
      className="fixed top-0 inset-x-0 z-40 w-full px-6 py-4 min-[1024px]:px-16 min-[1024px]:py-6"
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
    >
      <div className="max-w-[1200px] mx-auto h-[32px] min-[1024px]:h-auto flex items-center justify-between gap-6">
        <a
          href="/optic"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-0 select-none whitespace-nowrap no-underline"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={24}
            height={16}
            viewBox="0 0 249 166"
            fill="#0b5cd5"
            aria-hidden="true"
            className="shrink-0 block"
          >
            <path d="M45.5 0h75v28h-75zm0 138h75v28h-75zM0 45.5h28v75H0zm138 0h28v75h-28z" />
          </svg>
          <span className="optic-font-geist-mono text-[18px] min-[390px]:text-[20px] font-[400] tracking-[-0.03em] leading-[24px] text-white whitespace-pre">
            {'Optic '}
          </span>
          <span
            className="optic-font-geist text-[12px] min-[390px]:text-[14px] font-[300] tracking-[-0.03em] leading-[24px] whitespace-pre"
            style={{ color: 'rgba(255, 255, 255, 0.25)' }}
          >
            by optimus
          </span>
          <span
            className="optic-font-geist text-[12px] min-[390px]:text-[14px] font-[500] tracking-[-0.03em] leading-[24px] whitespace-pre"
            style={{ color: 'rgba(255, 255, 255, 0.25)' }}
          >
            networks
          </span>
          <span
            className="optic-font-geist text-[11px] font-[300] tracking-[0px] leading-[20px] self-start whitespace-pre"
            style={{ color: '#ffffff40' }}
          >
            ™
          </span>
        </a>

        {/* Desktop controls (>=1024px) */}
        <div className="hidden min-[1024px]:flex items-center gap-[16px]">
          <div ref={menuRef} className="relative inline-flex" style={{ letterSpacing: '-0.02em' }}>
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className={`flex items-center gap-[8px] px-[14px] py-[8px] rounded-[8px] border-0 text-white text-[14px] font-[400] leading-[1.4em] tracking-[-0.02em] whitespace-nowrap cursor-pointer transition-[background] duration-200 ${
                menuOpen ? 'bg-white/[0.05]' : 'bg-transparent hover:bg-white/[0.05]'
              }`}
            >
              <span>Menu</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 256 256"
                fill="currentColor"
                aria-hidden="true"
                className="opacity-80 transition-transform duration-200"
                style={{ transform: menuOpen ? 'rotate(180deg)' : 'none' }}
              >
                <path d="M213.66 101.66l-80 80a8 8 0 0 1-11.32 0l-80-80a8 8 0 0 1 11.32-11.32L128 164.69l74.34-74.35a8 8 0 0 1 11.32 11.32Z" />
              </svg>
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, x: '-50%', y: -6 }}
                  animate={{ opacity: 1, x: '-50%', y: 0 }}
                  exit={{ opacity: 0, x: '-50%', y: -6 }}
                  transition={{ duration: 0.18, ease: EASE_SMOOTH }}
                  className="absolute top-[calc(100%+12px)] left-1/2 min-w-[200px] p-[8px] rounded-[14px] flex flex-col gap-[2px] z-[100]"
                  style={{
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    background: 'rgba(13, 13, 13, 0.96)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    boxShadow: '0 12px 32px rgba(0, 0, 0, 0.5)',
                  }}
                >
                  {PRODUCT_ITEMS.map((item) => (
                    <a
                      key={item.label}
                      role="menuitem"
                      href={item.href}
                      onClick={(e) => handleProduct(e, item.href)}
                      className="block px-[14px] py-[10px] rounded-[8px] text-white text-[14px] font-[400] leading-[1.4em] tracking-[-0.02em] no-underline whitespace-nowrap bg-transparent hover:bg-white/[0.05] transition-[background] duration-150"
                    >
                      {item.label}
                    </a>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => onScheduleDemo('Optic Header - Schedule a Demo (/optic)')}
            className={OPTIC_PRIMARY_BTN_CLASS}
            style={OPTIC_PRIMARY_BTN_STYLE}
          >
            Schedule a demo
          </button>
        </div>

        {/* Tablet & Phone Hamburger (<1024px) */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle Optic navigation menu"
          aria-expanded={mobileOpen}
          className="min-[1024px]:hidden w-[31px] h-[31px] rounded-[8px] flex items-center justify-center text-white cursor-pointer bg-transparent border-0"
        >
          {mobileOpen ? <X size={20} strokeWidth={1.8} /> : <Menu size={20} strokeWidth={1.8} />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: EASE_SMOOTH }}
            className="min-[1024px]:hidden overflow-hidden bg-black/80 backdrop-blur-md"
          >
            <div className="px-6 pt-6 pb-6 flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                {PRODUCT_ITEMS.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={(e) => handleProduct(e, item.href)}
                    className="block py-2 text-[14px] font-[400] tracking-[-0.02em] text-white no-underline hover:text-white/80"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onScheduleDemo('Optic Mobile Header - Schedule a Demo (/optic)');
                  }}
                  className={`w-full ${OPTIC_PRIMARY_BTN_CLASS}`}
                  style={OPTIC_PRIMARY_BTN_STYLE}
                >
                  Schedule a demo
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
