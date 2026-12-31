import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  ClipboardCheck,
  Cpu,
  Database,
  GitBranch,
  Hash,
  Headphones,
  KeyRound,
  LayoutGrid,
  Lock,
  Plug,
  Shield,
  SlidersHorizontal,
  Terminal,
  TrendingUp,
} from 'lucide-react';
import { OPTIC_TICKER_LOGOS } from '../../data/opticVendors';

export const EASE_SMOOTH = [0.22, 1, 0.36, 1];

export const OPTIC_PRIMARY_BTN_CLASS =
  'flex items-center justify-center px-[13px] py-[9px] rounded-[10px] bg-[#0b5cd5] hover:bg-[#0a53c1] text-[#f9fafb] text-[14px] font-[500] leading-[18px] tracking-[-0.02em] whitespace-nowrap cursor-pointer transition-colors border-0';

export const OPTIC_PRIMARY_BTN_STYLE = {
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  boxShadow:
    '0px 4px 10px -2px rgba(0, 0, 0, 0.05), 0px 2px 2px -1px rgba(0, 0, 0, 0.1), 0px 0px 0px 1px rgba(73, 48, 235, 0.12)',
};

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

export function StatusDot({ state, pulse = false }) {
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
      {pulse &&
        (state === 'down' ||
          state === 'critical' ||
          state === 'warn' ||
          state === 'warning' ||
          state === 'up') && (
          <span className={`optic-dot-pulse absolute inset-0 rounded-full ${cls}`} />
        )}
      <span className={`relative w-[6px] h-[6px] rounded-full ${cls}`} />
    </span>
  );
}

export function HoverSwapPill({
  label,
  hoverLabel,
  onClick,
  mono = false,
  animateMount = false,
}) {
  const [hovered, setHovered] = useState(false);
  const Tag = onClick ? 'button' : 'div';
  const interactiveHover = Boolean(hoverLabel);
  return (
    <Tag
      {...(onClick
        ? {
            type: 'button',
            onClick,
            'aria-label': hoverLabel ? `${label}: ${hoverLabel}` : label,
          }
        : {})}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onTouchStart={() => interactiveHover && setHovered(true)}
      onTouchEnd={() => interactiveHover && setHovered(false)}
      onTouchCancel={() => interactiveHover && setHovered(false)}
      className={`relative inline-flex items-center justify-center overflow-hidden rounded-[50px] border-0 m-0 select-none ${
        mono ? 'px-[12px] py-[7px]' : 'px-4 py-1.5'
      } ${onClick ? 'cursor-pointer' : ''}`}
      style={{
        background: 'rgba(13, 13, 13, 0.4)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        boxShadow:
          hovered && interactiveHover
            ? '0 0 0 1px rgba(255, 255, 255, 0.2)'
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
          transform: hovered && interactiveHover ? 'translateY(-100%)' : 'none',
          opacity: hovered && interactiveHover ? 0 : 1,
        }}
      >
        {label}
      </span>
      {interactiveHover && (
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

export function BlurWordSpan({ children, delay, reduceMotion, className = '' }) {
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

export function CapabilityIcon({ name }) {
  const props = {
    size: 14,
    strokeWidth: 1.7,
    className: 'shrink-0 text-[#8C929A]',
    'aria-hidden': true,
  };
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

export function PointerCursorGraphic({ className = '' }) {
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

export function VendorLogoMarquee({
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
    const totalW = ordered.reduce(
      (sum, vendor) => sum + (vendor.h * 700) / vendor.vb + gap,
      0
    );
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
              const scaledH = exactHeight
                ? vendor.h
                : Math.max(13, Math.round(vendor.h * 0.78));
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
