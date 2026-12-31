import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  Check,
  ClipboardCheck,
  Cpu,
  Database,
  GitBranch,
  Hash,
  Headphones,
  KeyRound,
  LayoutGrid,
  Lock,
  Menu,
  Plug,
  RefreshCw,
  Search,
  Shield,
  SlidersHorizontal,
  Terminal,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  OPTIC_CAPABILITY_ROW_1,
  OPTIC_CAPABILITY_ROW_2,
  OPTIC_CONFIG_VERSIONS,
  OPTIC_CORE_FEATURES,
  OPTIC_HOSTS,
  OPTIC_LIFECYCLE_ROWS,
  OPTIC_ONBOARDING_STEPS,
  OPTIC_ROADMAP_ITEMS,
  OPTIC_SUPPORTED_VENDORS,
  OPTIC_SYSLOG_ROWS,
} from '../data/opticData';
import { OPTIC_TICKER_LOGOS } from '../data/opticVendors';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

export function OpticMark({ size = 24 }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 166 166"
      fill="#0b5cd5"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M45.5 0h75v28h-75zm0 138h75v28h-75zM0 45.5h28v75H0zm138 0h28v75h-28z" />
    </svg>
  );
}

function StatusDot({ state, pulse = false }) {
  const colors = {
    up: 'bg-[#2ecc71]',
    ok: 'bg-[#2ecc71]',
    warn: 'bg-[#ffa502]',
    warning: 'bg-[#ffa502]',
    down: 'bg-[#ff7474]',
    critical: 'bg-[#ff7474]',
    Error: 'bg-[#ff7474]',
    Warning: 'bg-[#ffa502]',
    Info: 'bg-[#488ee8]',
    Notice: 'bg-white/40',
  };
  const cls = colors[state] || 'bg-white/40';
  return (
    <span className="relative inline-flex w-[7px] h-[7px] shrink-0 items-center justify-center">
      {pulse && (state === 'down' || state === 'critical' || state === 'warn' || state === 'warning' || state === 'up') && (
        <span className={`optic-dot-pulse absolute inset-0 rounded-full ${cls}`} />
      )}
      <span className={`relative w-[6px] h-[6px] rounded-full ${cls}`} />
    </span>
  );
}

function HoverSwapPill({ label, hoverLabel, onClick, mono = false, animateMount = false }) {
  const [hovered, setHovered] = useState(false);
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      {...(onClick ? { type: 'button', onClick, 'aria-label': hoverLabel ? `${label}: ${hoverLabel}` : label } : {})}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative inline-flex items-center justify-center overflow-hidden rounded-[50px] border-0 m-0 ${
        mono ? 'px-[12px] py-[7px]' : 'px-4 py-1.5'
      } ${onClick ? 'cursor-pointer' : ''}`}
      style={{
        background: 'rgba(13, 13, 13, 0.4)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        boxShadow:
          hovered && hoverLabel
            ? '0 0 0 1px rgba(255, 255, 255, 0.22)'
            : '0 0 0 1px rgba(255, 255, 255, 0.1)',
        transition: 'box-shadow 0.2s',
        animation: animateMount ? 'optic-badge-in 0.8s ease both' : undefined,
      }}
    >
      <span
        className={`block whitespace-nowrap ${
          mono
            ? 'optic-font-geist-mono text-[14px] font-[400] leading-[1.5] tracking-[-0.02em] text-white'
            : 'text-[12px] font-[400] tracking-[-0.02em] text-white/90'
        }`}
        style={{
          transition: 'transform 0.3s, opacity 0.3s',
          transform: hovered && hoverLabel ? 'translateY(-100%)' : 'none',
          opacity: hovered && hoverLabel ? 0 : 1,
        }}
      >
        {label}
      </span>
      {hoverLabel && (
        <span
          className="absolute inset-0 flex items-center justify-center text-[12px] font-[400] tracking-[-0.02em] text-[#ababab] whitespace-nowrap"
          style={{
            transition: 'transform 0.3s, opacity 0.3s',
            transform: hovered ? 'translateY(0)' : 'translateY(100%)',
            opacity: hovered ? 1 : 0,
          }}
        >
          {hoverLabel}
        </span>
      )}
    </Tag>
  );
}

function seededShuffleLogos(list, seed) {
  if (!seed) return list;
  const arr = [...list];
  let r = seed >>> 0;
  const nextRand = () => {
    r = (r + 0x6d2b79f5) >>> 0;
    let x = r;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextRand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function BlurWordSpan({ children, delay, reduceMotion, className = '' }) {
  if (reduceMotion) {
    return <span className={`inline-block ${className}`}>{children}</span>;
  }
  return (
    <motion.span
      initial={{ opacity: 0.001, filter: 'blur(10px)', y: 10 }}
      animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
      transition={{
        type: 'spring',
        stiffness: 400,
        damping: 100,
        mass: 1,
        delay,
      }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.span>
  );
}

function CapabilityIcon({ name }) {
  const props = { size: 14, strokeWidth: 1.7, className: 'shrink-0 text-[#8C929A]', 'aria-hidden': true };
  switch (name) {
    case 'term':
      return <Terminal {...props} />;
    case 'chart':
      return <BarChart3 {...props} />;
    case 'route':
      return <GitBranch {...props} />;
    case 'wave':
      return <Activity {...props} />;
    case 'db':
      return <Database {...props} />;
    case 'hash':
      return <Hash {...props} />;
    case 'shield':
      return <Shield {...props} />;
    case 'check':
      return <ClipboardCheck {...props} />;
    case 'sliders':
      return <SlidersHorizontal {...props} />;
    case 'lock':
      return <Lock {...props} />;
    case 'key':
      return <KeyRound {...props} />;
    case 'layout':
      return <LayoutGrid {...props} />;
    case 'plug':
      return <Plug {...props} />;
    case 'cpu':
      return <Cpu {...props} />;
    case 'activity':
      return <Activity {...props} />;
    case 'trend':
      return <TrendingUp {...props} />;
    default:
      return <Headphones {...props} />;
  }
}

function PointerCursorGraphic({ className = '' }) {
  return (
    <svg
      width="20"
      height="22"
      viewBox="0 0 20 22"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)] ${className}`}
    >
      <path
        d="M3 2l14 8.5-6.2 1.8L8.2 18.5 3 2z"
        fill="#d1d5db"
        stroke="#0a0a0c"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function VendorLogoMarquee({
  startIndex = 0,
  shuffleSeed = 0,
  gap = 32,
  speed = 20,
  fade = 20,
  exactHeight = false,
  fullOpacity = false,
  duration,
  maxWidthClass = 'max-w-[700px]',
}) {
  const ordered = useMemo(() => {
    if (shuffleSeed) {
      return seededShuffleLogos(OPTIC_TICKER_LOGOS, shuffleSeed);
    }
    const len = OPTIC_TICKER_LOGOS.length;
    const offset = ((startIndex % len) + len) % len;
    return [...OPTIC_TICKER_LOGOS.slice(offset), ...OPTIC_TICKER_LOGOS.slice(0, offset)];
  }, [startIndex, shuffleSeed]);

  const computedDuration = useMemo(() => {
    if (duration) return duration;
    const totalW = ordered.reduce((sum, vendor) => sum + (vendor.h * 700) / vendor.vb + gap, 0);
    return `${(totalW / Math.max(speed, 1)).toFixed(2)}s`;
  }, [ordered, gap, speed, duration]);

  return (
    <div
      className={`optic-marquee-wrap w-full ${maxWidthClass} h-[55px] mx-auto overflow-hidden flex items-center`}
      style={{
        WebkitMaskImage: `linear-gradient(to right, transparent 0px, black ${fade}px, black calc(100% - ${fade}px), transparent 100%)`,
        maskImage: `linear-gradient(to right, transparent 0px, black ${fade}px, black calc(100% - ${fade}px), transparent 100%)`,
      }}
    >
      <div
        className="lt-enterprise-track flex w-max items-center"
        style={{ animationDuration: computedDuration }}
      >
        {[0, 1].map((dup) => (
          <div
            key={dup}
            className="flex items-center shrink-0 text-white"
            style={{ gap: `${gap}px`, paddingRight: `${gap}px` }}
            aria-hidden={dup === 1 ? 'true' : undefined}
          >
            {ordered.map((vendor) => {
              const scaledH = exactHeight ? vendor.h : Math.max(13, Math.round(vendor.h * 0.78));
              const scaledW = Math.round((scaledH * 700) / vendor.vb);
              return (
                <svg
                  key={`${dup}-${vendor.name}`}
                  role={dup === 0 ? 'img' : undefined}
                  aria-label={dup === 0 ? vendor.name : undefined}
                  viewBox={`0 0 700 ${vendor.vb}`}
                  width={scaledW}
                  height={scaledH}
                  className={`shrink-0 block transition-opacity ${
                    fullOpacity ? 'opacity-100' : 'opacity-85 hover:opacity-100'
                  }`}
                >
                  <path d={vendor.d} fill="currentColor" fillRule="evenodd" />
                </svg>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function RoadmapModal({ onClose }) {
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const filters = [
    { key: 'all', label: 'All features' },
    { key: 'live', label: 'Deployed' },
    { key: 'progress', label: 'In progress' },
    { key: 'planned', label: 'Scheduled' },
  ];

  const badgeStyles = {
    live: { label: 'Deployed', fg: 'rgb(46, 204, 113)', bg: 'rgba(46, 204, 113, 0.12)' },
    progress: { label: 'In progress', fg: 'rgb(255, 165, 2)', bg: 'rgba(255, 165, 2, 0.12)' },
    planned: { label: 'Scheduled', fg: 'rgb(110, 162, 240)', bg: 'rgba(11, 92, 213, 0.2)' },
  };

  const items = useMemo(
    () =>
      filter === 'all'
        ? OPTIC_ROADMAP_ITEMS
        : OPTIC_ROADMAP_ITEMS.filter((i) => i.status === filter),
    [filter]
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Optic Product Roadmap"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.24, ease: EASE_SMOOTH }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[#0d0d0d] border border-white/10 rounded-[22px] w-full max-w-[740px] max-h-[85vh] flex flex-col shadow-[0_32px_90px_rgba(0,0,0,0.85)] overflow-hidden text-[#f5f5f8]"
      >
        <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-white/10 flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-white text-[12px] font-[500] mb-2">
              <StatusDot state="up" pulse />
              <span>Version 2.1 Roadmap</span>
            </div>
            <h3 className="text-[20px] sm:text-[22px] font-[500] tracking-[-0.025em] text-white">
              Platform delivery & upcoming capabilities
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close roadmap"
            className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white/80 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-5 sm:px-6 py-3 bg-white/[0.02] border-b border-white/10 flex flex-wrap gap-2">
          {filters.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={`px-3 py-1.5 rounded-full text-[12.5px] font-[500] border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0b5cd5] text-white border-[#0b5cd5]'
                    : 'bg-white/[0.04] text-[#ababab] border-white/10 hover:border-white/20 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="overflow-y-auto p-5 sm:p-6 space-y-3">
          {items.map((item) => {
            const st = badgeStyles[item.status] || badgeStyles.planned;
            return (
              <div
                key={item.title}
                className="p-4 rounded-[14px] border border-white/10 bg-white/[0.03] hover:border-white/20 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="text-[15.5px] font-[500] text-white">{item.title}</div>
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] text-[#ababab] font-[400] tabular-nums">{item.date}</span>
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[11.5px] font-[500]"
                      style={{ color: st.fg, backgroundColor: st.bg }}
                    >
                      {st.label}
                    </span>
                  </div>
                </div>
                <p className="text-[13.5px] text-[#ababab] leading-[1.55] font-[400]">{item.detail}</p>
              </div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}

function VendorsModal({ onClose, onScheduleDemo }) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return Object.entries(OPTIC_SUPPORTED_VENDORS)
      .map(([letter, items]) => [
        letter,
        q ? items.filter((item) => item.toLowerCase().includes(q)) : items,
      ])
      .filter(([, items]) => items.length > 0);
  }, [query]);

  const totalMatches = filteredGroups.reduce((acc, [, items]) => acc + items.length, 0);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-sm"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Supported technologies"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.24, ease: EASE_SMOOTH }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[#0D0D0D] border border-white/10 rounded-[24px] w-full max-w-[360px] max-h-[80vh] flex flex-col shadow-[0_30px_80px_rgba(0,0,0,0.5)] overflow-hidden text-[#F5F5F8] tracking-[-0.02em]"
      >
        <div className="px-[24px] pt-[24px] pb-[16px] border-b border-white/10 flex flex-col gap-[16px]">
          <h3 className="m-0 text-[22px] font-[400] leading-[1.3] text-center text-[#F5F5F8] tracking-[-0.02em]">
            Supported technologies
          </h3>
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a vendor, platform or device..."
            className="w-full h-[40px] px-[14px] rounded-[10px] border border-white/10 bg-white/[0.04] text-[14px] text-[#F5F5F8] placeholder:text-[#737373] focus:outline-none focus:border-[#0B5CD5]"
          />
        </div>

        <div className="overflow-y-auto overscroll-contain px-[24px] pt-[8px] pb-[24px]">
          {filteredGroups.map(([letter, items]) => (
            <div key={letter} className="pt-[16px]">
              <div className="text-[12px] font-[500] text-[#0B5CD5] mb-[8px]">{letter}</div>
              <div className="flex flex-col gap-[6px]">
                {items.map((vendor) => (
                  <div key={vendor} className="text-[13px] text-[#F5F5F8]/80 leading-[20px]">
                    {vendor}
                  </div>
                ))}
              </div>
            </div>
          ))}
          {totalMatches === 0 && (
            <div className="py-5 text-center space-y-3">
              <p className="text-[14px] text-[#ababab]">
                No matches. Ask us about your equipment when you book a demo.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onScheduleDemo('Optic Page - Vendors Modal Demo CTA (/optic)');
                }}
                className="inline-flex items-center justify-center px-[13px] py-[9px] rounded-[10px] bg-[#0b5cd5] hover:bg-[#0a53c1] text-[#f9fafb] text-[14px] font-[500] leading-[18px] tracking-[-0.02em] cursor-pointer border-0"
                style={{
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  boxShadow:
                    '0px 4px 10px -2px rgba(0, 0, 0, 0.05), 0px 2px 2px -1px rgba(0, 0, 0, 0.1), 0px 0px 0px 1px rgba(73, 48, 235, 0.12)',
                }}
              >
                Schedule a demo
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function HeroDashboardPreview() {
  const navItems = [
    { label: 'Dashboard', icon: '/optic/dash/icon-dashboard.svg', active: true },
    { label: 'Availability map', icon: '/optic/dash/icon-map.svg', active: false },
    { label: 'Config & Backups', icon: '/optic/dash/icon-config.svg', active: false },
    { label: 'Syslog', icon: '/optic/dash/icon-syslog.svg', active: false },
    { label: 'Vulnerabilities', icon: '/optic/dash/icon-vuln.svg', active: false },
    { label: 'Alerts', icon: '/optic/dash/icon-alerts.svg', active: false },
  ];

  const kpis = [
    { label: 'Availability (90 days)', value: '99.993%', delta: '+0.02%', white: true },
    { label: 'Latency (90 days)', value: '12 ms', delta: '-8%', white: false },
    { label: 'Jitter (90 days)', value: '1.8 ms', delta: '-5%', white: false },
  ];

  const topInterfaces = [
    { host: 'sw-core-01', iface: 'Gi1/0/1', spark: '/optic/dash/spark-1.svg' },
    { host: 'fw-ldn-01', iface: 'Ether1', spark: '/optic/dash/spark-2.svg' },
    { host: 'rtr-edge-02', iface: 'lan3', spark: '/optic/dash/spark-3.svg' },
  ];

  const alerts = [
    { label: 'Device down', severity: 'critical', color: '#ff7474' },
    { label: 'BGP session down', severity: 'critical', color: '#ff7474' },
    { label: 'Storage at warning level', severity: 'warning', color: '#ffa502' },
    { label: 'Device rebooted', severity: 'ok', color: '#2ecc71' },
  ];

  return (
    <>
      {/* Tablet & Mobile (<1200px): exact Framer dashboard image (matches uploaded jvlcne0ABTxg7RFwM1Ra0R1p47E.avif) */}
      <motion.div
        initial={{ opacity: 0.001, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 100, delay: 0.45 }}
        className="relative min-[1200px]:hidden w-full max-w-[370px] min-[810px]:max-w-[700px] aspect-[2.05742] mx-auto rounded-[12px] min-[810px]:rounded-[24px] overflow-hidden"
        style={{
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
        }}
      >
        <picture>
          <source srcSet="/optic/dash/dashboard-tablet.avif" type="image/avif" />
          <img
            src="/optic/dash/dashboard-tablet-2x.png"
            alt="Optic Dashboard preview"
            width={2048}
            height={995}
            className="w-full h-full block object-cover"
          />
        </picture>
      </motion.div>

      {/* Desktop (>=1200px): exact 860px x 454px Optic Dashboard */}
      <motion.div
        initial={{ opacity: 0.001, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 100, delay: 0.45 }}
        className="relative hidden min-[1200px]:block w-full max-w-[860px] mx-auto"
      >
        <div
          className="optic-dash-mask relative w-full h-[454px] rounded-[24px] overflow-hidden text-left"
          style={{
            backgroundColor: 'rgba(13, 13, 13, 0.5)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          {/* Top Bar: ONLY Dashboard active, all other tabs static / non-interactive */}
          <div className="flex h-[57px] px-[17px] items-center justify-between gap-3">
            <div className="flex items-center gap-[16px] overflow-x-auto no-scrollbar min-w-0">
              {navItems.map((item) => (
                <div
                  key={item.label}
                  aria-current={item.active ? 'true' : undefined}
                  className={`inline-flex items-center gap-[6px] shrink-0 whitespace-nowrap select-none text-[12px] font-[500] leading-[20px] tracking-[-0.02em] ${
                    item.active
                      ? 'px-[10px] py-[6px] rounded-[8px] text-white'
                      : 'px-[2px] py-[6px] text-white/55'
                  }`}
                  style={
                    item.active
                      ? {
                          backgroundColor: 'rgba(255, 255, 255, 0.08)',
                          border: '1px solid rgba(255, 255, 255, 0.06)',
                        }
                      : undefined
                  }
                >
                  <img
                    src={item.icon}
                    alt=""
                    width={14}
                    height={14}
                    aria-hidden="true"
                    className={`w-[14px] h-[14px] shrink-0 block object-contain ${
                      item.active ? 'opacity-100' : 'opacity-55'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>

            <img
              src="/optic/dash/icon-user.svg"
              alt=""
              width={16}
              height={16}
              aria-hidden="true"
              className="w-[16px] h-[16px] shrink-0 opacity-65 object-contain"
            />
          </div>

          {/* Main Content Grid (exact Framer 860px layout) */}
          <div className="px-[17px] pb-[22px] flex flex-col gap-[11px]">
            {/* Row 2: 3 Separate KPI Cards (266px x 101px, 14px gap) */}
            <div className="grid grid-cols-3 gap-[14px]">
              {kpis.map((kpi) => (
                <div
                  key={kpi.label}
                  className="relative h-[101px] rounded-[12px] p-[16px] flex flex-col justify-between"
                  style={{
                    backgroundColor: 'rgba(20, 20, 20, 0.5)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[12px] font-[500] leading-[16px] tracking-[-0.02em] text-white whitespace-nowrap">
                      {kpi.label}
                    </span>
                    <span
                      className="inline-flex items-center justify-center rounded-[500px] px-[4px] pt-[3px] pb-[2px] text-[8px] font-[500] leading-[8.95px] tabular-nums shrink-0 opacity-70"
                      style={{
                        backgroundColor: 'rgba(25, 255, 117, 0.1)',
                        color: 'rgb(26, 255, 117)',
                      }}
                    >
                      {kpi.delta}
                    </span>
                  </div>
                  <div
                    className={`text-[32px] font-[500] leading-[40.29px] tracking-[-0.02em] tabular-nums ${
                      kpi.white ? 'text-white' : 'text-[#f5f5f8]'
                    }`}
                  >
                    {kpi.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Row 3: Left (145px) | Center (503px) | Right (Alert history bare, ~157px) */}
            <div className="flex flex-row gap-[12px] items-stretch">
              {/* Left: Top interfaces with EXACT Framer stepped sparklines */}
              <div
                className="w-[145px] shrink-0 h-[263px] rounded-[12px] p-[14px] flex flex-col justify-between gap-2"
                style={{
                  backgroundColor: 'rgba(20, 20, 20, 0.5)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div className="text-[12px] font-[500] leading-[20px] tracking-[-0.02em] text-white">
                  Top interfaces
                </div>

                <div className="flex flex-col gap-[16px]">
                  {topInterfaces.map((item) => (
                    <div key={item.host} className="flex flex-col gap-[4px]">
                      <div className="flex items-center justify-between text-[11px] leading-[16px] tracking-[-0.02em] text-white/70">
                        <span className="truncate">{item.host}</span>
                        <span className="shrink-0 tabular-nums">{item.iface}</span>
                      </div>
                      <img
                        src={item.spark}
                        alt={`${item.host} ${item.iface} traffic`}
                        width={117}
                        height={34}
                        className="w-full h-[34px] block object-fill"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Center: Top interface with EXACT Framer stepped area chart SVG */}
              <div
                className="w-[503px] flex-none min-w-0 h-[263px] rounded-[12px] px-[14px] pt-[14px] pb-[18px] flex flex-col justify-between"
                style={{
                  backgroundColor: 'rgba(20, 20, 20, 0.5)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <div className="text-[12px] font-[500] leading-[20px] tracking-[-0.02em] text-white">
                  Top interface
                </div>

                <div className="flex items-stretch gap-[8px] mt-[8px] flex-1">
                  <div className="w-[26px] shrink-0 flex flex-col justify-between pb-[26px] text-[12px] font-[400] leading-[20px] tracking-[-0.02em] text-white/70 tabular-nums">
                    <span>30 M</span>
                    <span>20 M</span>
                    <span>10 M</span>
                    <span>0</span>
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <img
                      src="/optic/dash/chart-main.svg"
                      alt="Top interface throughput chart"
                      width={444}
                      height={165}
                      className="w-full h-[165px] block object-fill"
                    />
                    <div className="flex items-center justify-between text-[12px] font-[400] leading-[20px] tracking-[-0.02em] text-white/70 tabular-nums pt-[6px]">
                      <span>00:00</span>
                      <span>06:00</span>
                      <span>12:00</span>
                      <span>18:00</span>
                      <span>24:00</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Alert history (NO card box border/bg — matches Framer exactly) */}
              <div className="flex-1 min-w-0 h-[256px] pt-[12px] px-[4px] flex flex-col">
                <div className="text-[12px] font-[500] leading-[20px] tracking-[-0.02em] text-white mb-[14px]">
                  Alert history
                </div>

                <div className="flex flex-col gap-[14px]">
                  {alerts.map((a) => (
                    <div key={a.label} className="flex flex-col gap-[2px]">
                      <div className="text-[12px] font-[400] leading-[20px] tracking-[-0.02em] text-white/70 truncate">
                        {a.label}
                      </div>
                      <div className="inline-flex items-center gap-[6px] text-[12px] font-[400] leading-[20px] tracking-[-0.02em] text-white/70">
                        <span
                          className="w-[6px] h-[6px] rounded-full shrink-0"
                          style={{ backgroundColor: a.color }}
                        />
                        <span>{a.severity}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}

function ComingSoonBento({ onOpenRoadmap }) {
  return (
    <section
      id="roadmap"
      className="scroll-mt-[84px] relative z-[2] w-full bg-[#0a0a0a] shadow-[0_0_32px_48px_#0a0a0a] px-6 py-16 min-[810px]:px-16 min-[1200px]:p-16"
    >
      <div className="max-w-[1072px] mx-auto flex flex-col gap-[64px]">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: EASE_SMOOTH }}
          className="w-full mx-auto text-center flex flex-col items-center gap-[24px]"
        >
          <HoverSwapPill
            label="Coming soon"
            hoverLabel="View roadmap"
            mono
            onClick={onOpenRoadmap}
          />

          <h2 className="w-full max-w-[571px] m-0 text-[36px] min-[810px]:text-[52px] font-[400] tracking-[-0.04em] leading-[1.1em] text-[#f5f5f8] [text-wrap:balance]">
            What we have coming up in the next versions.
          </h2>
          <p className="w-full max-w-[440px] m-0 text-[16px] min-[810px]:text-[18px] font-[500] tracking-[-0.02em] leading-[1.5em] text-[#ababab] text-center">
            Network maps, flow data, vulnerability
            <br className="hidden min-[810px]:inline" />{' '}
            scanning and lifecycle tracking, all in Optic.
          </p>
        </motion.div>

        {/* Equal 2x2 Dark Bento Grid */}
        <div className="grid grid-cols-1 min-[1200px]:grid-cols-2 gap-6">
          {/* Card 1: Network Topology */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EASE_SMOOTH }}
            className="relative rounded-[24px] border border-white/[0.1] bg-[#0a0a0a] px-6 pt-8 pb-0 overflow-hidden h-[381px]"
          >
            <img
              src="/optic/bento-glow.webp"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundColor: 'rgba(13, 13, 13, 0.68)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
              }}
            />
            <div className="relative z-[2] text-center flex flex-col items-center gap-[12px]">
              <h3 className="text-[24px] font-[500] tracking-[-0.02em] leading-[1.2] text-[#f5f5f8]">
                Network Topology
              </h3>
              <p className="max-w-[318px] text-[16px] font-[500] tracking-[-0.02em] text-[#ababab] leading-[1.5em] [text-wrap:balance]">
                See every link and port, mapped automatically using LLDP and CDP.
              </p>
            </div>
            <div
              className="absolute bottom-[-44px] left-1/2 -translate-x-1/2 w-[310px] max-w-[calc(100%-24px)] min-[810px]:bottom-[-26px] min-[810px]:w-[504px] min-[810px]:max-w-none min-[1200px]:left-[70px] min-[1200px]:translate-x-0 aspect-[1.91445] z-[1] rounded-[16px] border border-white/[0.1] bg-[#141414]/50 overflow-hidden"
              style={{
                WebkitMaskImage: 'linear-gradient(180deg, #000 64.19%, rgba(0,0,0,0) 88.09%)',
                maskImage: 'linear-gradient(180deg, #000 64.19%, rgba(0,0,0,0) 88.09%)',
              }}
            >
              <img
                src="/optic/bento/topology.svg"
                alt="Network Topology LLDP and CDP links"
                width={501}
                height={261}
                className="hidden min-[810px]:block absolute top-0 left-0 w-[501px] h-[261px] object-cover max-w-none"
              />
              <img
                src="/optic/bento/flow-bars.svg"
                alt="Network Topology LLDP and CDP links"
                width={310}
                height={261}
                className="block min-[810px]:hidden absolute top-0 left-0 w-[310px] h-[261px] object-cover max-w-none"
              />
              {[
                {
                  label: 'rtr-edge-02',
                  cls: 'top-[38px] left-[13px] w-[90px] min-[810px]:top-[54px] min-[810px]:left-[25px]',
                },
                {
                  label: 'fw-ldn-01',
                  cls: 'top-[38px] left-[193px] w-[78px] min-[810px]:top-[48px] min-[810px]:left-[193px]',
                },
                {
                  label: 'sw-core-01',
                  cls: 'top-[100px] left-[56px] w-[88px] min-[810px]:top-[126px] min-[810px]:left-[152px]',
                },
                {
                  label: 'sw-access-04',
                  cls: 'top-[160px] left-[10px] w-[105px] min-[810px]:top-[174px] min-[810px]:left-[8px]',
                },
                {
                  label: 'sw-dist-02',
                  cls: 'top-[100px] left-[204px] w-[85px] min-[810px]:top-[100px] min-[810px]:left-[310px]',
                },
                {
                  label: 'ap-floor-03',
                  cls: 'hidden min-[810px]:flex top-[44px] left-[404px] w-[89px]',
                },
                {
                  label: 'srv-backup-01',
                  cls: 'top-[160px] left-[173px] w-[106px] min-[810px]:top-[188px] min-[810px]:left-[265px]',
                },
              ].map((node) => (
                <div
                  key={node.label}
                  className={`absolute flex items-center justify-center h-[24px] rounded-[8px] border border-white/[0.1] bg-[#1a1a1b] text-white text-[12px] font-[500] leading-[20px] tracking-[-0.02em] whitespace-nowrap select-none ${node.cls}`}
                >
                  {node.label}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Card 2: Flow Analytics */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.08, ease: EASE_SMOOTH }}
            className="relative rounded-[24px] border border-white/[0.1] bg-[#0a0a0a] px-6 pb-8 pt-0 flex flex-col justify-end overflow-hidden h-[381px]"
          >
            <img
              src="/optic/bento-glow.webp"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundColor: 'rgba(13, 13, 13, 0.68)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
              }}
            />
            <div
              className="absolute top-[-39px] left-1/2 -translate-x-1/2 w-[311px] max-w-[calc(100%-24px)] h-[271px] rounded-[16px] border border-white/[0.1] bg-[#141414]/50 backdrop-blur-[12px] px-[21px] pt-[78px] pb-[19px] flex flex-col gap-[14px] overflow-hidden z-[1]"
              style={{
                WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0) 12.83%, #000 40.62%)',
                maskImage: 'linear-gradient(180deg, rgba(0,0,0,0) 12.83%, #000 40.62%)',
              }}
            >
              <div className="text-[11px] font-[500] text-[#ababab]">Top talkers</div>
              {[
                { host: 'srv-backup-01', vol: '412 GB', w: '86%', icon: '/optic/bento/flow-laptop.svg' },
                { host: '10.0.20.14', vol: '268 GB', w: '56%', icon: '/optic/bento/flow-server.svg' },
                { host: '10.0.8.51', vol: '147 GB', w: '31%', icon: '/optic/bento/flow-server.svg' },
              ].map((t, i) => (
                <div key={t.host} className="flex items-center gap-3">
                  <img
                    src={t.icon}
                    alt=""
                    width={36}
                    height={36}
                    aria-hidden="true"
                    className="w-[36px] h-[36px] shrink-0 block object-contain"
                  />
                  <div className="flex-1 min-w-0 flex flex-col gap-[6px]">
                    <div className="flex justify-between text-[12px] leading-[20px] tracking-[-0.02em] tabular-nums">
                      <span className="text-white font-[500] truncate">{t.host}</span>
                      <span className="text-white/70 font-[400] shrink-0">{t.vol}</span>
                    </div>
                    <div
                      className="w-full h-[6px] rounded-[6px] overflow-hidden"
                      style={{ backgroundColor: 'rgba(255, 255, 255, 0.07)' }}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: t.w }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.8, delay: 0.15 + i * 0.12, ease: EASE_SMOOTH }}
                        className="h-full rounded-[6px]"
                        style={{ backgroundColor: 'rgba(72, 142, 232, 0.5)' }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="relative z-[2] text-center max-w-[360px] mx-auto">
              <h3 className="text-[24px] font-[500] tracking-[-0.02em] leading-[1.2] text-[#f5f5f8]">
                Flow Analytics
              </h3>
              <p className="mt-2.5 text-[16px] font-[500] tracking-[-0.02em] text-[#ababab] leading-[1.5em]">
                See your top talkers, and which hosts and ports are using your bandwidth.
              </p>
            </div>
          </motion.div>

          {/* Card 3: Vulnerability Scanning (Static exact 26 findings ring) */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.04, ease: EASE_SMOOTH }}
            className="relative rounded-[24px] border border-white/[0.1] bg-[#0a0a0a] px-6 pb-8 pt-0 flex flex-col justify-end overflow-hidden h-[381px]"
          >
            <img
              src="/optic/bento-glow.webp"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundColor: 'rgba(13, 13, 13, 0.68)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
              }}
            />
            <div
              className="absolute top-[-6px] left-1/2 -translate-x-1/2 w-[299px] max-w-[calc(100%-24px)] h-[241px] rounded-b-[16px] border border-white/[0.1] bg-[#141414]/50 backdrop-blur-[12px] p-4 flex items-center justify-center overflow-hidden z-[1]"
              style={{
                WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0) 3.37%, #000 29.66%)',
                maskImage: 'linear-gradient(180deg, rgba(0,0,0,0) 3.37%, #000 29.66%)',
              }}
            >
              <img
                src="/optic/bento/vuln-ring.svg"
                alt="26 vulnerability findings chart"
                width={150}
                height={150}
                className="w-[150px] h-[150px] object-contain"
              />
            </div>

            <div className="relative z-[2] text-center max-w-[360px] mx-auto">
              <h3 className="text-[24px] font-[500] tracking-[-0.02em] leading-[1.2] text-[#f5f5f8]">
                Vulnerability Scanning
              </h3>
              <p className="mt-2.5 text-[16px] font-[500] tracking-[-0.02em] text-[#ababab] leading-[1.5em]">
                Find CVEs and exposed services with approved, targeted scans.
              </p>
            </div>
          </motion.div>

          {/* Card 4: Lifecycle360 */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.12, ease: EASE_SMOOTH }}
            className="relative rounded-[24px] border border-white/[0.1] bg-[#0a0a0a] px-6 pt-8 pb-0 overflow-hidden h-[381px]"
          >
            <img
              src="/optic/bento-glow.webp"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover -scale-x-100"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundColor: 'rgba(13, 13, 13, 0.68)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
              }}
            />
            <div className="relative z-[2] text-center max-w-[380px] min-[810px]:max-w-[440px] mx-auto">
              <h3 className="text-[24px] font-[500] tracking-[-0.02em] leading-[1.2] text-[#f5f5f8]">
                Lifecycle<span className="font-[300]">360</span>
              </h3>
              <p className="mt-2.5 text-[16px] font-[500] tracking-[-0.02em] text-[#ababab] leading-[1.5em] [text-wrap:balance]">
                Track key dates for your estate hardware and licence before they become a risk.
              </p>
            </div>

            <div
              className="absolute bottom-[-54px] left-1/2 -translate-x-1/2 w-[407px] max-w-[calc(100%-32px)] h-[285px] rounded-[16px] border border-white/[0.1] bg-[#141414]/50 backdrop-blur-[12px] px-4 py-3 overflow-x-auto overflow-y-hidden z-[1]"
              style={{
                WebkitMaskImage: 'linear-gradient(180deg, #000 58%, rgba(0,0,0,0) 84%)',
                maskImage: 'linear-gradient(180deg, #000 58%, rgba(0,0,0,0) 84%)',
              }}
            >
              <table className="w-full text-left text-[11px] tabular-nums min-w-[340px]">
                <thead className="text-white border-b border-white/[0.1]">
                  <tr>
                    <th className="py-2 pr-2 font-[500]">Device</th>
                    <th className="py-2 px-2 font-[500]">Model</th>
                    <th className="py-2 px-2 font-[500]">Firmware</th>
                    <th className="py-2 px-2 font-[500]">EoL</th>
                    <th className="py-2 pl-2 font-[500]">EoS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.08]">
                  {OPTIC_LIFECYCLE_ROWS.map((r) => (
                    <tr key={r.device}>
                      <td className="py-2 pr-2 font-[500] text-[#f5f5f8] whitespace-nowrap">{r.device}</td>
                      <td className="py-2 px-2 text-[#c2c2c2] whitespace-nowrap">{r.model}</td>
                      <td className="py-2 px-2 text-[#c2c2c2] whitespace-nowrap">{r.firmware}</td>
                      <td className="py-2 px-2 text-[#c2c2c2] whitespace-nowrap">{r.eol}</td>
                      <td className="py-2 pl-2 text-[#c2c2c2] whitespace-nowrap">{r.eos}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>

        {/* Dual-Row Capability Pill Marquees (exact full-pill Framer specs, 60s, pause on hover) */}
        <div
          className="optic-marquee-wrap flex flex-col gap-[10px] overflow-hidden"
          style={{
            WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)',
            maskImage: 'linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)',
          }}
        >
          <div className="lt-enterprise-track flex w-max" style={{ animationDuration: '60s' }}>
            {[0, 1].map((dup) => (
              <div
                key={dup}
                className="flex items-center gap-[10px] pr-[10px] shrink-0"
                aria-hidden={dup === 1 ? 'true' : undefined}
              >
                {OPTIC_CAPABILITY_ROW_1.map((item) => (
                  <span
                    key={`${dup}-${item.label}`}
                    className="inline-flex items-center gap-[8px] h-[32px] px-[12px] rounded-full border border-white/[0.08] bg-white/[0.04] text-[13px] font-[400] tracking-[-0.01em] text-[#C2C2C2] whitespace-nowrap box-border"
                  >
                    <CapabilityIcon name={item.icon} />
                    <span>{item.label}</span>
                  </span>
                ))}
              </div>
            ))}
          </div>

          <div
            className="lt-enterprise-track flex w-max"
            style={{ animationDirection: 'reverse', animationDuration: '60s' }}
          >
            {[0, 1].map((dup) => (
              <div
                key={dup}
                className="flex items-center gap-[10px] pr-[10px] shrink-0"
                aria-hidden={dup === 1 ? 'true' : undefined}
              >
                {OPTIC_CAPABILITY_ROW_2.map((item) => (
                  <span
                    key={`${dup}-${item.label}`}
                    className="inline-flex items-center gap-[8px] h-[32px] px-[12px] rounded-full border border-white/[0.08] bg-white/[0.04] text-[13px] font-[400] tracking-[-0.01em] text-[#C2C2C2] whitespace-nowrap box-border"
                  >
                    <CapabilityIcon name={item.icon} />
                    <span>{item.label}</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function CoreFeaturesShowcase() {
  const [activeTab, setActiveTab] = useState('monitor');

  return (
    <section
      id="features"
      className="scroll-mt-[84px] w-full bg-black px-6 py-20 min-[810px]:px-8 min-[1200px]:p-20 overflow-x-clip"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55, ease: EASE_SMOOTH }}
        className="relative max-w-[1072px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center"
      >
        {/* Prominent diffused royal-blue glow cloud radiating from the gap between columns */}
        <div
          className="pointer-events-none hidden lg:block absolute left-[34%] top-1/2 -translate-y-1/2 w-[540px] h-[380px] opacity-45 blur-[115px]"
          style={{
            background:
              'radial-gradient(50% 50% at 50% 50%, #1d4ed8 0%, #2563eb 35%, transparent 78%)',
          }}
        />
        {/* Left Interactive Selector List (default first open, same hover/click effect on all 3) */}
        <div className="lg:col-span-6 space-y-2 max-w-[472px] w-full mx-auto lg:mx-0">
          {OPTIC_CORE_FEATURES.map((feat) => {
            const active = activeTab === feat.id;
            return (
              <button
                key={feat.id}
                type="button"
                onMouseEnter={() => setActiveTab(feat.id)}
                onFocus={() => setActiveTab(feat.id)}
                onClick={() => setActiveTab(feat.id)}
                className="relative w-full text-left px-7 py-7 sm:px-8 sm:py-8 rounded-[24px] cursor-pointer overflow-hidden border-0 bg-transparent transition-colors"
              >
                {active && (
                  <motion.span
                    layoutId="optic-feature-tab"
                    transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                    className="absolute inset-0 rounded-[24px] bg-white/[0.06]"
                  />
                )}
                <h3
                  className={`relative text-[22px] sm:text-[24px] font-[500] tracking-[-0.02em] leading-[1.35] mb-2 transition-colors ${
                    active ? 'text-white' : 'text-white/95'
                  }`}
                >
                  {feat.title}
                </h3>
                <p className="relative text-[15px] sm:text-[16px] font-[400] text-white/70 tracking-[-0.02em] leading-[1.5em]">
                  {feat.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Right Showcase Visual (exact Framer 32px radius, 452px height, 12px padding, 118px tiles) */}
        <div className="lg:col-span-6 relative w-full max-w-[472px] mx-auto lg:mr-0 lg:ml-auto">
          <img
            src="/optic/feat-glow.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -inset-12 w-[calc(100%+96px)] h-[calc(100%+96px)] max-w-none object-cover opacity-50"
            style={{
              WebkitMaskImage: 'radial-gradient(50% 50% at 50% 50%, #000 0%, rgba(0,0,0,0) 100%)',
              maskImage: 'radial-gradient(50% 50% at 50% 50%, #000 0%, rgba(0,0,0,0) 100%)',
            }}
          />

          <div
            className="relative rounded-[32px] p-[12px] min-h-[452px] flex flex-col justify-center overflow-hidden"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(18px)',
              WebkitBackdropFilter: 'blur(18px)',
            }}
          >
            <AnimatePresence mode="wait">
              {activeTab === 'monitor' && (
                <motion.div
                  key="monitor"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: EASE_SMOOTH }}
                  className="flex flex-col gap-[12px]"
                >
                  {/* Centered Summary Header (exact 44px height) */}
                  <div className="h-[44px] px-[14px] flex flex-wrap items-center justify-center gap-[12px] text-[12px] font-[500] tracking-[-0.02em] leading-[20px] text-white/70 tabular-nums">
                    <span>Total hosts</span>
                    <span className="inline-flex items-center gap-[6px]">
                      <StatusDot state="up" /> up 26
                    </span>
                    <span className="inline-flex items-center gap-[6px]">
                      <StatusDot state="warn" /> warn 2
                    </span>
                    <span className="inline-flex items-center gap-[6px]">
                      <StatusDot state="down" /> down 1
                    </span>
                  </div>

                  <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
                    {OPTIC_HOSTS.map((host) => {
                      const isHighlighted = host.name === 'ap-floor-03';
                      return (
                        <div
                          key={host.name}
                          className={`relative p-[14px] rounded-[20px] flex flex-col justify-between h-[118px] transition-all overflow-hidden ${
                            isHighlighted
                              ? 'bg-[#1b2b46]/70'
                              : 'bg-white/[0.04]'
                          }`}
                        >
                          {isHighlighted && (
                            <div
                              className="pointer-events-none absolute inset-0 opacity-80"
                              style={{
                                background:
                                  'radial-gradient(70% 85% at 50% 60%, rgba(11, 92, 213, 0.28), transparent)',
                              }}
                            />
                          )}
                          <div className="relative inline-flex items-center gap-[8px] h-[20px] text-[12px] font-[500] tracking-[-0.02em] text-white/70">
                            <StatusDot state={host.state} />
                            <span>{host.state}</span>
                          </div>
                          <div className="relative text-[12px] font-[500] leading-[20px] tracking-[-0.02em] text-white">
                            {host.name}
                          </div>

                          {isHighlighted && (
                            <PointerCursorGraphic className="optic-cursor-float absolute left-[52%] top-[52%] hidden sm:block" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {activeTab === 'backup' && (
                <motion.div
                  key="backup"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: EASE_SMOOTH }}
                  className="space-y-3"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex-1 h-[38px] px-3.5 rounded-full border border-white/[0.08] bg-white/[0.03] flex items-center gap-2 text-[11.5px] text-[#ababab] tabular-nums">
                      <RefreshCw size={12} className="shrink-0 opacity-75" />
                      <span className="truncate">Last sync today at 15:55:12 GMT</span>
                    </div>
                    <div className="w-[38px] h-[38px] rounded-full border border-white/[0.08] bg-white/[0.03] flex items-center justify-center text-[#ababab] shrink-0">
                      <Search size={13} />
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {OPTIC_CONFIG_VERSIONS.map((item) => (
                      <div
                        key={item.version}
                        className={`relative px-4 py-3 rounded-[14px] border flex items-center justify-between gap-3 transition-all ${
                          item.changed
                            ? 'bg-[#131926]/85 border-white/[0.15]'
                            : 'bg-white/[0.025] border-white/[0.07]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 ${
                              item.ok
                                ? 'border-white/[0.14] text-white/60'
                                : 'border-white/[0.2] text-white/75'
                            }`}
                          >
                            {item.ok ? <Check size={11} /> : <X size={11} />}
                          </span>
                          <span className="text-[12.5px] font-[500] text-white/90 truncate">
                            {item.version}{' '}
                            {item.tag && <span className="text-[#ababab] font-[400]">{item.tag}</span>}
                          </span>
                        </div>
                        <span className="text-[10.5px] sm:text-[11px] text-[#ababab] whitespace-nowrap tabular-nums">
                          {item.timestamp}
                        </span>

                        {item.changed && (
                          <div className="optic-cursor-float pointer-events-none hidden sm:flex items-center gap-1.5 absolute left-[30%] -bottom-5 z-10">
                            <PointerCursorGraphic />
                            <span className="px-3 py-1 rounded-full bg-[#1a1a1f] border border-white/[0.12] text-[11px] text-white/90 shadow-lg">
                              Change detected
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'syslog' && (
                <motion.div
                  key="syslog"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: EASE_SMOOTH }}
                  className="overflow-x-auto tabular-nums"
                >
                  <div className="min-w-[380px] space-y-2">
                    <div className="grid grid-cols-12 px-4 pb-1 text-[11px] text-[#ababab]">
                      <span className="col-span-3">Date</span>
                      <span className="col-span-3">Time</span>
                      <span className="col-span-4">Hostname</span>
                      <span className="col-span-2">Level</span>
                    </div>

                    <div className="space-y-1.5">
                      {OPTIC_SYSLOG_ROWS.map((row, idx) => (
                        <div
                          key={idx}
                          className={`grid grid-cols-12 items-center px-4 py-2.5 rounded-[12px] text-[11.5px] border ${
                            idx === 0
                              ? 'bg-white/[0.08] border-white/[0.1]'
                              : 'bg-white/[0.02] border-white/[0.04]'
                          }`}
                        >
                          <span className="col-span-3 text-[#ababab] whitespace-nowrap">{row.date}</span>
                          <span className="col-span-3 text-[#ababab] whitespace-nowrap">{row.time}</span>
                          <span className="col-span-4 font-[500] text-white/90 whitespace-nowrap">{row.host}</span>
                          <span className="col-span-2 inline-flex items-center gap-1.5 text-[#ababab] whitespace-nowrap">
                            <StatusDot state={row.level} />
                            <span>{row.level}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function OpticHeader({ onScheduleDemo, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);

  const productItems = [
    { label: 'Optic', href: '/optic' },
    { label: 'NetSec', href: '/enterprise' },
    { label: 'Broadband', href: '/broadband' },
  ];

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
      className="fixed top-0 inset-x-0 z-40 w-full px-6 py-4 min-[1200px]:px-16 min-[1200px]:py-6"
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      }}
    >
      <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-6">
        {/* Left: Exact Optic Logo Mark (24x16 wrapper + Geist Mono Optic + Geist by optimusnetworks™) */}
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
          <span
            className="optic-font-geist-mono text-[18px] min-[390px]:text-[20px] font-[400] tracking-[-0.03em] leading-[24px] text-white whitespace-pre"
          >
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

        {/* Right: ONLY two controls ("Menu" dropdown + "Schedule a demo" button) — Desktop >=1200px */}
        <div className="hidden min-[1200px]:flex items-center gap-[16px]">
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
                  {productItems.map((item) => (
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
            className="flex items-center justify-center px-[13px] py-[9px] rounded-[10px] bg-[#0b5cd5] hover:bg-[#0a53c1] text-[#f9fafb] text-[14px] font-[500] leading-[18px] tracking-[-0.02em] whitespace-nowrap cursor-pointer transition-colors border-0"
            style={{
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              boxShadow:
                '0px 4px 10px -2px rgba(0, 0, 0, 0.05), 0px 2px 2px -1px rgba(0, 0, 0, 0.1), 0px 0px 0px 1px rgba(73, 48, 235, 0.12)',
            }}
          >
            Schedule a demo
          </button>
        </div>

        {/* Mobile & Tablet Hamburger (<1200px — matches Framer tablet design) */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle Optic navigation menu"
          className="min-[1200px]:hidden w-[31px] h-[31px] rounded-[8px] flex items-center justify-center text-white cursor-pointer bg-transparent border-0"
        >
          {mobileOpen ? <X size={20} strokeWidth={1.8} /> : <Menu size={20} strokeWidth={1.8} />}
        </button>
      </div>

      {/* Smooth Mobile & Tablet Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: EASE_SMOOTH }}
            className="min-[1200px]:hidden overflow-hidden border-t border-white/[0.08] bg-black/95 backdrop-blur-md"
          >
            <div className="px-6 py-4 space-y-2">
              {productItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleProduct(e, item.href)}
                  className="block py-2 text-[14px] font-[400] tracking-[-0.02em] text-white no-underline hover:text-white/80"
                >
                  {item.label}
                </a>
              ))}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onScheduleDemo('Optic Mobile Header - Schedule a Demo (/optic)');
                  }}
                  className="w-full py-[9px] px-[13px] rounded-[10px] bg-[#0b5cd5] hover:bg-[#0a53c1] text-[#f9fafb] text-[14px] font-[500] leading-[18px] tracking-[-0.02em] cursor-pointer border-0"
                  style={{
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                    boxShadow:
                      '0px 4px 10px -2px rgba(0, 0, 0, 0.05), 0px 2px 2px -1px rgba(0, 0, 0, 0.1), 0px 0px 0px 1px rgba(73, 48, 235, 0.12)',
                  }}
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

export default function OpticPage({ onOpenModal, onNavigate }) {
  const [showRoadmapModal, setShowRoadmapModal] = useState(false);
  const [showVendorsModal, setShowVendorsModal] = useState(false);
  const reduceMotion = useReducedMotion();

  const h1Line1Words = ['Network', 'visibility', 'that', 'goes'];
  const h1Line2Primary = ['beyond'];
  const h1Line2Muted = ['uptime', 'and', 'availability.'];
  const subtitleWords =
    'See what’s happening across your network. Built by network engineers for small and mid-sized businesses.'.split(' ');

  useEffect(() => {
    const prevBodyBg = document.body.style.backgroundColor;
    const prevHtmlBg = document.documentElement.style.backgroundColor;
    document.body.style.backgroundColor = '#000000';
    document.documentElement.style.backgroundColor = '#000000';
    return () => {
      document.body.style.backgroundColor = prevBodyBg;
      document.documentElement.style.backgroundColor = prevHtmlBg;
    };
  }, []);

  const openOpticDemoModal = (sourceLabel) => {
    if (onOpenModal) {
      onOpenModal({ modal: 'optic-demo', sourceLabel });
    }
  };

  const stepImages = {
    1: '/optic/steps/step-1.svg',
    2: '/optic/steps/step-2.svg',
    3: '/optic/steps/step-3.svg',
  };

  return (
    <div className="optinet-cv relative bg-black text-[#f5f5f8] w-full overflow-x-clip">
      <OpticHeader onScheduleDemo={openOpticDemoModal} onNavigate={onNavigate} />

      {/* MAIN CURTAIN WRAPPER (slides smoothly upward over sticky Footer Reveal) */}
      <div className="relative z-10 bg-black">
        {/* [B] HERO SECTION */}
        <section
          id="hero"
          className="relative z-[2] w-full bg-[#0a0a0a] px-6 pt-[96px] pb-[12px] min-[810px]:px-8 min-[810px]:pt-[96px] min-[810px]:pb-0 min-[1200px]:px-16 min-[1200px]:pt-[160px] overflow-hidden"
        >
          <div className="relative max-w-[1072px] mx-auto flex flex-col gap-[64px]">
            <div className="w-full max-w-[1072px] mx-auto text-center flex flex-col items-center gap-[24px]">
              <HoverSwapPill
                label="Version 2.1"
                hoverLabel="View roadmap"
                mono
                animateMount={!reduceMotion}
                onClick={() => setShowRoadmapModal(true)}
              />

              <h1 className="w-full max-w-[837px] m-0 text-[36px] min-[810px]:text-[48px] font-[400] tracking-[-0.04em] leading-[1.1em] text-center text-[#f5f5f8] [text-wrap:balance]">
                {h1Line1Words.map((word, idx) => (
                  <React.Fragment key={`h1a-${word}`}>
                    <BlurWordSpan delay={0.5 + idx * 0.05} reduceMotion={reduceMotion}>
                      {word}
                    </BlurWordSpan>{' '}
                  </React.Fragment>
                ))}
                <br className="hidden min-[810px]:inline" />
                {h1Line2Primary.map((word, idx) => (
                  <React.Fragment key={`h1b-${word}`}>
                    <BlurWordSpan
                      delay={0.5 + (h1Line1Words.length + idx) * 0.05}
                      reduceMotion={reduceMotion}
                    >
                      {word}
                    </BlurWordSpan>{' '}
                  </React.Fragment>
                ))}
                <span className="text-[#9c9c9c]">
                  {h1Line2Muted.map((word, idx) => (
                    <React.Fragment key={`h1c-${word}`}>
                      <BlurWordSpan
                        delay={0.5 + (h1Line1Words.length + h1Line2Primary.length + idx) * 0.05}
                        reduceMotion={reduceMotion}
                      >
                        {word}
                      </BlurWordSpan>
                      {idx < h1Line2Muted.length - 1 ? ' ' : ''}
                    </React.Fragment>
                  ))}
                </span>
              </h1>

              <p className="w-full max-w-[515px] m-0 text-[16px] min-[810px]:text-[18px] font-[400] tracking-[-0.02em] leading-[1.5em] text-center text-[#ababab] min-[1200px]:text-[#c2c2c2] [text-wrap:balance] min-[1200px]:[text-wrap:wrap]">
                {subtitleWords.map((word, idx) => (
                  <React.Fragment key={`sub-${idx}-${word}`}>
                    <BlurWordSpan delay={0.7 + idx * 0.05} reduceMotion={reduceMotion}>
                      {word}
                    </BlurWordSpan>
                    {idx < subtitleWords.length - 1 ? ' ' : ''}
                  </React.Fragment>
                ))}
              </p>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => openOpticDemoModal('Optic Page - Hero Schedule a Demo (/optic)')}
                  className="flex items-center justify-center px-[13px] py-[9px] rounded-[10px] bg-[#0b5cd5] hover:bg-[#0a53c1] text-[#f9fafb] text-[14px] font-[500] leading-[18px] tracking-[-0.02em] whitespace-nowrap cursor-pointer transition-colors border-0"
                  style={{
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                    boxShadow:
                      '0px 4px 10px -2px rgba(0, 0, 0, 0.05), 0px 2px 2px -1px rgba(0, 0, 0, 0.1), 0px 0px 0px 1px rgba(73, 48, 235, 0.12)',
                  }}
                >
                  Schedule a demo
                </button>
              </div>
            </div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0.001 }}
              animate={{ opacity: 1 }}
              transition={{ type: 'spring', stiffness: 100, damping: 100, delay: 1 }}
              className="w-full flex flex-col items-center gap-[16px]"
            >
              <button
                type="button"
                onClick={() => setShowVendorsModal(true)}
                className="text-[12px] font-[400] tracking-[-0.02em] text-[#ababab] hover:text-white underline decoration-dotted decoration-white/30 underline-offset-4 cursor-pointer transition-colors bg-transparent border-0 p-0"
              >
                Over 1000 supported technologies
              </button>

              <VendorLogoMarquee
                shuffleSeed={7}
                gap={32}
                speed={20}
                fade={20}
                exactHeight
                fullOpacity
                maxWidthClass="max-w-[700px]"
              />
            </motion.div>

            <HeroDashboardPreview />
          </div>
        </section>

        {/* [C] + [D] COMING SOON BENTO + DUAL-ROW MARQUEE */}
        <ComingSoonBento onOpenRoadmap={() => setShowRoadmapModal(true)} />

        {/* [E] TESTIMONIAL SECTION */}
        <section
          id="testimonials"
          className="scroll-mt-[84px] w-full bg-black px-6 py-[80px] min-[810px]:px-[32px] min-[1200px]:p-[80px]"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EASE_SMOOTH }}
            className="max-w-[1072px] mx-auto flex flex-col items-center gap-[64px]"
          >
            <div className="w-full max-w-[673px] mx-auto text-center flex flex-col items-center gap-[32px]">
              <img
                src="/optic/stars.svg"
                alt="5 out of 5 stars"
                width={156}
                height={28}
                className="w-[156px] h-[28px] block"
              />
              <blockquote className="m-0 w-full max-w-[673px] text-[30px] min-[810px]:text-[48px] font-[400] tracking-[-0.04em] leading-[1.15em] text-white [text-wrap:balance] min-[810px]:[text-wrap:wrap]">
                Optic gave us eyes on glass and more. Completely reinstated confidence in our estate.
              </blockquote>
              <div className="max-w-[515px] text-[24px] font-[500] tracking-[-0.02em] leading-[1.5em] text-white/70">
                Alex Greenford
              </div>
            </div>

            <div className="w-full flex flex-col items-center gap-[16px]">
              <button
                type="button"
                onClick={() => setShowVendorsModal(true)}
                className="text-[16px] font-[400] leading-[1.5em] tracking-[-0.02em] text-[#ababab] hover:text-white underline decoration-dotted decoration-[#ababab]/50 underline-offset-4 cursor-pointer transition-colors bg-transparent border-0 p-0"
              >
                Multi-vendor by design
              </button>
              <VendorLogoMarquee
                shuffleSeed={42}
                gap={32}
                speed={20}
                fade={20}
                exactHeight
                fullOpacity
                maxWidthClass="max-w-[700px]"
              />
            </div>
          </motion.div>
        </section>

        {/* [F] CORE CAPABILITIES */}
        <CoreFeaturesShowcase />

        {/* [H] HOW IT WORKS / ONBOARDING */}
        <section
          id="how-it-works"
          className="scroll-mt-[84px] relative w-full bg-black px-6 py-20 min-[810px]:p-20 min-[1200px]:py-[95px] min-[1200px]:px-20 overflow-hidden"
        >
          <div className="relative max-w-[1072px] mx-auto flex flex-col gap-[64px]">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="max-w-[640px] mx-auto text-center flex flex-col items-center gap-[20px]"
            >
              <HoverSwapPill label="How it works" hoverLabel="Learn More" mono />
              <h2 className="m-0 text-[40px] min-[810px]:text-[50px] font-[400] tracking-[-0.03em] leading-[1.1em] text-white">
                Fast-track onboarding
              </h2>
              <p className="m-0 text-[16px] min-[810px]:text-[18px] font-[400] tracking-[-0.02em] leading-[1.5em] text-white/70">
                Three simple steps to start monitoring your network.
              </p>
            </motion.div>

            <div className="relative pt-[16px]">
              {/* Diffused blue glow behind middle card bleeding gently into cards 1 & 3 */}
              <img
                src="/optic/feat-glow.webp"
                alt=""
                aria-hidden="true"
                className="pointer-events-none hidden md:block absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 w-[780px] h-[440px] max-w-none object-cover opacity-80"
                style={{
                  WebkitMaskImage: 'radial-gradient(50% 50% at 50% 50%, #000 0%, rgba(0,0,0,0) 100%)',
                  maskImage: 'radial-gradient(50% 50% at 50% 50%, #000 0%, rgba(0,0,0,0) 100%)',
                }}
              />

              <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6">
                {OPTIC_ONBOARDING_STEPS.map((step, i) => (
                  <motion.div
                    key={step.num}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.55, delay: i * 0.1, ease: EASE_SMOOTH }}
                    className="relative rounded-[24px] border border-white/[0.08] bg-white/[0.03] backdrop-blur-[24px] py-[40px] px-[24px] flex flex-col justify-between gap-8"
                  >
                    <div
                      className="absolute -top-[16px] left-1/2 -translate-x-1/2 w-[48px] h-[32px] rounded-[80px] bg-[#171717] border border-white/[0.08] text-white text-[18px] font-[400] tracking-[-0.02em] leading-[1.5em] flex items-center justify-center tabular-nums"
                    >
                      {step.num}
                    </div>

                    <div
                      className="w-full aspect-[1.09055] flex items-center justify-center overflow-hidden"
                      style={{
                        WebkitMaskImage: 'radial-gradient(50% 50% at 50% 50%, #000 0%, rgba(0,0,0,0) 100%)',
                        maskImage: 'radial-gradient(50% 50% at 50% 50%, #000 0%, rgba(0,0,0,0) 100%)',
                      }}
                    >
                      <img
                        src={stepImages[step.num]}
                        alt={step.title}
                        width={728}
                        height={668}
                        className="w-full h-full object-contain opacity-95"
                      />
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-[22px] font-[500] tracking-[-0.02em] leading-[1.5em] text-white">
                        {step.title}
                      </h3>
                      <p className="text-[15px] min-[810px]:text-[16px] font-[400] tracking-[-0.02em] text-white/70 leading-[1.5em]">
                        {step.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* [H] STANDALONE FOOTER CURTAIN REVEAL (id="pricing" anchor scrolls cleanly to CTA without inventing cards) */}
      <footer
        id="pricing"
        className="sticky bottom-0 z-0 w-full h-[70vh] min-h-[480px] max-h-[680px] bg-black px-6 pb-7 pt-16 flex flex-col justify-between overflow-hidden"
      >
        <img
          src="/optic/footer-glow.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-bottom"
        />

        <div className="relative flex-1 flex flex-col items-center justify-center max-w-[687px] mx-auto text-center gap-[24px]">
          <OpticMark size={36} />

          <div className="flex flex-col items-center gap-[16px]">
            <h2 className="m-0 text-[30px] min-[810px]:text-[55px] font-[400] tracking-[-0.04em] leading-[1.1em] text-white">
              Beyond visibility.
            </h2>

            <p className="m-0 max-w-[360px] text-[16px] min-[810px]:text-[18px] font-[400] tracking-[-0.02em] leading-[1.5em] text-white/70">
              Book a demo and see how Optic would monitor your network.
            </p>
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => openOpticDemoModal('Optic Page - Bottom Schedule a Demo (/optic)')}
              className="flex items-center justify-center px-[13px] py-[9px] rounded-[10px] bg-[#0b5cd5] hover:bg-[#0a53c1] text-[#f9fafb] text-[14px] font-[500] leading-[18px] tracking-[-0.02em] whitespace-nowrap cursor-pointer transition-colors border-0"
              style={{
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                boxShadow:
                  '0px 4px 10px -2px rgba(0, 0, 0, 0.05), 0px 2px 2px -1px rgba(0, 0, 0, 0.1), 0px 0px 0px 1px rgba(73, 48, 235, 0.12)',
              }}
            >
              Schedule a demo
            </button>
          </div>
        </div>

        <div className="relative text-center text-[14px] font-[400] tracking-[-0.02em] leading-[1.5em] text-white/70 pt-8">
          © 2026 Optimus Networks
        </div>
      </footer>

      <AnimatePresence>
        {showRoadmapModal && <RoadmapModal onClose={() => setShowRoadmapModal(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {showVendorsModal && (
          <VendorsModal
            onClose={() => setShowVendorsModal(false)}
            onScheduleDemo={(src) => openOpticDemoModal(src)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
