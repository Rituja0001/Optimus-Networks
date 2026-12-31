import React from 'react';
import { motion } from 'framer-motion';

const NAV_ITEMS = [
  { label: 'Dashboard', icon: '/optic/dash/icon-dashboard.svg', active: true },
  { label: 'Availability map', icon: '/optic/dash/icon-map.svg', active: false },
  { label: 'Config & Backups', icon: '/optic/dash/icon-config.svg', active: false },
  { label: 'Syslog', icon: '/optic/dash/icon-syslog.svg', active: false },
  { label: 'Vulnerabilities', icon: '/optic/dash/icon-vuln.svg', active: false },
  { label: 'Alerts', icon: '/optic/dash/icon-alerts.svg', active: false },
];

const KPIS = [
  { label: 'Availability (90 days)', value: '99.993%', delta: '+0.02%', white: true },
  { label: 'Latency (90 days)', value: '12 ms', delta: '-8%', white: false },
  { label: 'Jitter (90 days)', value: '1.8 ms', delta: '-5%', white: false },
];

const TOP_INTERFACES = [
  { host: 'sw-core-01', iface: 'Gi1/0/1', spark: '/optic/dash/spark-1.svg' },
  { host: 'fw-ldn-01', iface: 'Ether1', spark: '/optic/dash/spark-2.svg' },
  { host: 'rtr-edge-02', iface: 'lan3', spark: '/optic/dash/spark-3.svg' },
];

const ALERTS = [
  { label: 'Device down', severity: 'critical', color: '#ff7474' },
  { label: 'BGP session down', severity: 'critical', color: '#ff7474' },
  { label: 'Storage at warning level', severity: 'warning', color: '#ffa502' },
  { label: 'Device rebooted', severity: 'ok', color: '#2ecc71' },
];

export default function OpticHeroDashboard({ reduceMotion = false }) {
  const mountMotion = reduceMotion
    ? {}
    : {
        initial: { opacity: 0.001 },
        animate: { opacity: 1 },
        transition: { type: 'spring', stiffness: 400, damping: 100, mass: 1, delay: 1.5 },
      };

  return (
    <>
      {/* Tablet & Mobile (<1024px): supplied Optic dashboard image */}
      <motion.div
        {...mountMotion}
        className="relative min-[1024px]:hidden -mx-4 w-[calc(100%+32px)] max-w-none min-[810px]:mx-auto min-[810px]:w-full min-[810px]:max-w-[700px] aspect-[2.05742] rounded-[12px] min-[810px]:rounded-[24px] overflow-hidden"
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

      {/* Desktop (>=1024px): interactive HTML/CSS 860px x 454px Optic Dashboard */}
      <motion.div
        {...mountMotion}
        className="relative hidden min-[1024px]:block w-full max-w-[860px] mx-auto"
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
          {/* Top Bar */}
          <div className="flex h-[48px] px-[16px] items-center justify-between gap-3">
            <div className="flex items-center gap-[4px] overflow-x-auto no-scrollbar min-w-0">
              {NAV_ITEMS.map((item) => (
                <div
                  key={item.label}
                  aria-current={item.active ? 'true' : undefined}
                  className={`inline-flex items-center justify-center h-[30px] px-[12px] gap-[8px] shrink-0 whitespace-nowrap select-none text-[12px] font-[500] leading-[20px] tracking-[-0.02em] ${
                    item.active ? 'rounded-[8px] text-white' : 'text-white opacity-50'
                  }`}
                  style={
                    item.active
                      ? { backgroundColor: 'rgba(255, 255, 255, 0.06)' }
                      : undefined
                  }
                >
                  <img
                    src={item.icon}
                    alt=""
                    width={14}
                    height={14}
                    aria-hidden="true"
                    className="w-[14px] h-[14px] shrink-0 block object-contain"
                  />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>

            <img
              src="/optic/dash/icon-user.svg"
              alt=""
              width={15}
              height={15}
              aria-hidden="true"
              className="w-[15px] h-[15px] shrink-0 opacity-65 object-contain"
            />
          </div>

          {/* Dashboard Body */}
          <div className="px-[17px] pb-[22px] flex flex-col gap-[11px]">
            <div className="grid grid-cols-3 gap-[14px]">
              {KPIS.map((kpi) => (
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

            <div className="flex flex-row gap-[12px] items-stretch">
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
                  {TOP_INTERFACES.map((item) => (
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
                        className="w-full h-[34px] block object-fill opacity-60"
                      />
                    </div>
                  ))}
                </div>
              </div>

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
                  <div className="w-[34px] shrink-0 flex flex-col justify-between pb-[26px] text-[12px] font-[400] leading-[20px] tracking-[-0.02em] text-white/70 tabular-nums whitespace-nowrap">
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
                      className="w-full h-[165px] block object-fill opacity-60"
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

              <div className="flex-1 min-w-0 h-[256px] pt-[12px] px-[4px] flex flex-col">
                <div className="text-[12px] font-[500] leading-[20px] tracking-[-0.02em] text-white mb-[14px]">
                  Alert history
                </div>
                <div className="flex flex-col gap-[14px]">
                  {ALERTS.map((a) => (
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
