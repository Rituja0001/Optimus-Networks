import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlignLeft,
  Archive,
  ArrowLeftRight,
  BarChart3,
  CalendarClock,
  ChevronDown,
  Cpu,
  Database,
  FileSearch,
  Globe,
  Hash,
  KeyRound,
  LayoutDashboard,
  Lock,
  Network,
  Plug,
  Plus,
  Route,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { OPTIC_ROADMAP_ITEMS, OPTIC_SUPPORTED_VENDORS } from '../../data/opticData';
import {
  EASE_SMOOTH,
  OPTIC_PRIMARY_BTN_CLASS,
  OPTIC_PRIMARY_BTN_STYLE,
} from './OpticPrimitives';

const ROADMAP_ICON_MAP = {
  'Syslog & telemetry': AlignLeft,
  'Monitoring & alerting': Activity,
  'Configuration backups': Archive,
  'Topology view': Network,
  'Flow analytics': ArrowLeftRight,
  'Vulnerability scanning': ShieldCheck,
  'Lifecycle portal': CalendarClock,
  Dashboards: BarChart3,
  'CMDB & source of truth': Database,
  'State & compliance': ShieldAlert,
  IPAM: Hash,
  'Secure access gateway': Lock,
  'Customer portal': LayoutDashboard,
  'Local AAA & RADIUS': KeyRound,
  'On-prem AI insights': Cpu,
  'MCP interface': Plug,
  'PCAP analysis': FileSearch,
  'Path assurance': Route,
  'Event correlation': Globe,
  'Adaptive baselines': TrendingUp,
};

export function RoadmapModal({ onClose }) {
  const [filter, setFilter] = useState('all');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [expandedTitle, setExpandedTitle] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (dropdownOpen) setDropdownOpen(false);
        else onClose();
      }
    };
    const onOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onOutside);
    };
  }, [onClose, dropdownOpen]);

  const filters = [
    { key: 'all', label: 'All features' },
    { key: 'live', label: 'Deployed' },
    { key: 'progress', label: 'In progress' },
    { key: 'planned', label: 'Scheduled' },
  ];

  const activeFilterLabel =
    filters.find((f) => f.key === filter)?.label || 'All features';

  const badgeStyles = {
    live: { label: 'Deployed', fg: '#2ecc71', bg: 'rgba(46, 204, 113, 0.14)' },
    progress: { label: 'In progress', fg: '#f59e0b', bg: 'rgba(245, 158, 11, 0.14)' },
    planned: { label: 'Scheduled', fg: '#6ea2f0', bg: 'rgba(11, 92, 213, 0.22)' },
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
        aria-label="Roadmap"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.24, ease: EASE_SMOOTH }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[#0d0d0d] border border-white/[0.1] rounded-[24px] w-full max-w-[600px] max-h-[82vh] flex flex-col shadow-[0_32px_90px_rgba(0,0,0,0.85)] overflow-hidden text-[#f5f5f8]"
      >
        <div className="px-5 sm:px-7 py-5 border-b border-white/[0.08] flex items-center justify-between gap-4">
          <h3 className="m-0 text-[24px] sm:text-[26px] font-[500] tracking-[-0.03em] text-white">
            Roadmap
          </h3>

          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={dropdownOpen}
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="inline-flex items-center justify-between gap-3 min-w-[138px] px-3.5 py-2 rounded-[8px] border border-white/[0.12] bg-white/[0.03] hover:bg-white/[0.06] text-[13.5px] font-[400] text-white cursor-pointer transition-colors"
            >
              <span>{activeFilterLabel}</span>
              <ChevronDown
                size={14}
                className={`text-white/70 transition-transform duration-150 ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  role="listbox"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15, ease: EASE_SMOOTH }}
                  className="absolute right-0 mt-1.5 w-full min-w-[148px] p-1 rounded-[10px] border border-white/[0.12] bg-[#141416] shadow-[0_14px_34px_rgba(0,0,0,0.65)] z-20"
                >
                  {filters.map((f) => {
                    const active = filter === f.key;
                    return (
                      <button
                        key={f.key}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          setFilter(f.key);
                          setExpandedTitle(null);
                          setDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-1.5 rounded-[7px] text-[13px] cursor-pointer transition-colors border-0 ${
                          active
                            ? 'bg-white/[0.1] text-white font-[500]'
                            : 'bg-transparent text-white/70 hover:bg-white/[0.05] hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="overflow-y-auto overscroll-contain px-5 sm:px-7 py-5 space-y-3 admin-sidebar-scroll">
          {items.map((item) => {
            const st = badgeStyles[item.status] || badgeStyles.planned;
            const Icon = ROADMAP_ICON_MAP[item.title] || Activity;
            const isOpen = expandedTitle === item.title;
            const datePrefix = item.status === 'live' ? 'Released' : 'Estimated';

            return (
              <div
                key={item.title}
                className="rounded-[16px] border border-white/[0.08] bg-white/[0.02] hover:border-white/[0.14] transition-colors overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedTitle(isOpen ? null : item.title)}
                  className="w-full px-4 py-3.5 sm:px-[18px] sm:py-[16px] flex items-center gap-4 text-left bg-transparent border-0 cursor-pointer"
                >
                  <span className="w-[46px] h-[46px] rounded-[12px] border border-white/[0.08] bg-white/[0.03] flex items-center justify-center shrink-0 text-white/75">
                    <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
                  </span>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[15.5px] sm:text-[16px] font-[500] tracking-[-0.02em] text-white leading-[1.3]">
                        {item.title}
                      </span>
                      <span
                        className="px-2 py-[2px] rounded-[6px] text-[11.5px] font-[500] leading-[1.2] whitespace-nowrap"
                        style={{ color: st.fg, backgroundColor: st.bg }}
                      >
                        {st.label}
                      </span>
                    </div>
                    <div className="mt-1 text-[13.5px] sm:text-[14px] font-[400] text-[#8f949c] tabular-nums leading-[1.3]">
                      {datePrefix}: {item.date}
                    </div>
                  </div>

                  <Plus
                    size={16}
                    strokeWidth={1.7}
                    className={`shrink-0 text-white/60 transition-transform duration-200 ${
                      isOpen ? 'rotate-45 text-white' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: EASE_SMOOTH }}
                      className="overflow-hidden"
                    >
                      <p className="m-0 px-4 sm:px-[18px] pb-4 pt-0 pl-[78px] sm:pl-[80px] text-[13.5px] text-[#ababab] leading-[1.55] font-[400]">
                        {item.detail}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}

export function VendorsModal({ onClose, onScheduleDemo }) {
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
                className={OPTIC_PRIMARY_BTN_CLASS}
                style={OPTIC_PRIMARY_BTN_STYLE}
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
