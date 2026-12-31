import React, { useEffect, useState } from 'react';
import { HOME_PARTNERS } from '../data/partnerLogos';
import { PartnerLogoSvg } from '../components/PartnerLogos';

const CAPABILITIES = [
  {
    kind: 'Tailscale',
    title: 'Identity-based access control',
    summary:
      'Policies apply to users and groups, so each team reaches only the systems relevant to it.',
    benefit: 'Least privilege across your network instead of one flat trust zone.',
  },
  {
    kind: 'Tailscale',
    title: 'Works with your identity provider',
    summary:
      'Connects to Microsoft Entra ID, Okta, or Google Workspace so access tracks the directory you already run.',
    benefit: 'Joiners, movers, and leavers become a directory change rather than a firewall ticket.',
  },
  {
    kind: 'Tailscale',
    title: 'Always-on WireGuard client',
    summary:
      'Devices establish direct, end-to-end encrypted peer-to-peer connections silently in the background.',
    benefit: 'Users open their laptop and get straight to work without manual VPN prompts.',
  },
  {
    kind: 'Tailscale',
    title: 'App Connectors for fixed-IP SaaS',
    summary:
      'Route selected SaaS domains through your own firewalls while keeping internal traffic direct.',
    benefit: 'SaaS platforms that enforce IP allowlists always see your trusted corporate address.',
  },
  {
    kind: 'Tailscale',
    title: 'Tailscale directly on servers',
    summary:
      'Install the client on Linux or cloud workloads so engineers reach each server directly, scoped per role and port.',
    benefit: 'WireGuard encryption straight to the server with no exposed inbound ports.',
  },
  {
    kind: 'Tailscale',
    title: 'Subnet routers & 4via6',
    summary:
      'Advertise private ranges from legacy servers, appliances, or cloud VPCs without installing software on every host.',
    benefit: 'Reach appliances cleanly and avoid clashes across overlapping 10.x / 192.168.x ranges.',
  },
  {
    kind: 'Optimus',
    title: 'Multi-cloud exit nodes in your tenancy',
    summary:
      'We deploy cloud-hosted Linux exit nodes across two availability zones inside your own cloud account.',
    benefit: 'Zero extra hardware at your branch offices while you keep full tenancy control.',
  },
  {
    kind: 'Optimus',
    title: 'IPsec into your existing firewalls',
    summary:
      'Virtual cloud routers (MikroTik CHR or cloud routers) terminate encrypted IPsec tunnels to your FortiGate or edge firewalls.',
    benefit: 'Your site-to-site links, supplier VPNs, and partner tunnels stay completely untouched.',
  },
  {
    kind: 'Optimus',
    title: 'Defined BGP path selection',
    summary:
      'BGP route preference between cloud routers and firewalls sets one primary path and one live standby.',
    benefit: 'Path choice is an enforced rule, not an accident of which node has been up longest.',
  },
  {
    kind: 'Optimus',
    title: 'Automatic, tested failover',
    summary:
      'If an availability zone or firewall goes offline, BGP switches paths automatically while users stay connected to Tailscale.',
    benefit: 'Users keep working with no reconnects, tested before cutover.',
  },
  {
    kind: 'Optimus',
    title: 'Architecture & access policy design',
    summary:
      'We map server clients vs subnet routers, prepare firewall BGP peering, and help shape role-based access policies.',
    benefit: 'Clear group access rules and a ready-made desktop profile template for onboarding.',
  },
  {
    kind: 'Optimus',
    title: 'Build, handover, or managed service',
    summary:
      'Hand over full day-to-day operation after stabilisation, or let Optimus monitor and support the setup for you.',
    benefit: 'One UK engineering partner across Tailscale and the networking around it.',
  },
];

const DELIVERY_PHASES = [
  {
    num: '01',
    title: 'Design & firewall review',
    duration: 'Typically 2 to 3 days',
    description:
      'Review existing firewalls, site-to-site tunnels, and supplier VPNs; agree exit-node placement, subnet routing, and BGP peering.',
  },
  {
    num: '02',
    title: 'Build & policy engineering',
    duration: 'Typically 3 to 4 days',
    description:
      'Deploy dual-zone exit nodes and virtual cloud routers in your tenancy, build IPsec + BGP tunnels, and configure identity-based ACLs.',
  },
  {
    num: '03',
    title: 'Failover testing & cutover',
    duration: 'Typically 2 to 3 days',
    description:
      'Prove BGP convergence and availability-zone/firewall loss scenarios live, then migrate user groups in a controlled cutover.',
  },
  {
    num: '04',
    title: 'Stabilisation & handover',
    duration: 'Typically 2 to 3 days',
    description:
      'A short period of close attention after go-live, followed by documented handover to your team or ongoing managed support.',
  },
];

const OPTIMUS_VALUE_ROWS = [
  {
    area: 'Existing firewalls & VPNs',
    typical: 'Tailscale sits alongside them; bridging between networks is left to your team',
    optimus: 'Integrated over IPsec and BGP with existing site and supplier VPNs untouched',
  },
  {
    area: 'Path selection',
    typical: 'Independent nodes can offer overlapping routes, leaving path choice to chance',
    optimus: 'One primary and one standby path set as an enforced rule via BGP',
  },
  {
    area: 'Resilience',
    typical: 'Depends on ad-hoc node placement and manual testing',
    optimus: 'Dual availability zones with automatic failover and zero user reconnects',
  },
  {
    area: 'Failover verification',
    typical: 'Edge cases often discovered after users go live',
    optimus: 'Zone loss, firewall failure, and BGP convergence proven prior to cutover',
  },
  {
    area: 'Firewall preparation',
    typical: 'Internal team investigates routing, NAT, and peering changes',
    optimus: 'Optimus reviews and prepares firewall BGP peering and policy rules',
  },
  {
    area: 'Access policies & onboarding',
    typical: 'ACLs written from scratch; devices onboarded individually',
    optimus: 'Role-based policies designed with you plus a ready-made desktop profile template',
  },
  {
    area: 'Servers & cloud workloads',
    typical: 'Agent vs subnet router placement decided case by case',
    optimus: 'Scoped placement across servers, subnet routers, and 4via6 overlapping ranges',
  },
  {
    area: 'Ongoing operations',
    typical: 'Run and supported entirely in-house',
    optimus: 'Choose documented handover to your team or 24/7 Optimus Managed Service',
  },
];

const VPN_COMPARE_ROWS = [
  {
    area: 'Access model',
    vpn: 'Broad network-level access once connected',
    tailscale: 'Least-privilege access scoped strictly to user and role',
  },
  {
    area: 'Who decides access',
    vpn: 'Static firewall rules and per-gateway profiles',
    tailscale: 'Identity directory groups via Tailscale ACL policies',
  },
  {
    area: 'Path into sites',
    vpn: 'Often pins users to a single headend concentrator',
    tailscale: 'Primary and standby multi-cloud paths governed by BGP',
  },
  {
    area: 'Failover experience',
    vpn: 'Dropped tunnels and manual user reconnection prompts',
    tailscale: 'Automatic routing failover with zero user reconnects',
  },
  {
    area: 'Site hardware footprint',
    vpn: 'Requires firewall CPU capacity and appliance refreshes',
    tailscale: 'No new site hardware; exit nodes run in your cloud tenancy',
  },
  {
    area: 'SaaS needing static IP',
    vpn: 'Backhaul all internet traffic or maintain brittle split-tunnels',
    tailscale: 'Domain-based App Connectors egress via your trusted IP',
  },
  {
    area: 'On-prem & cloud servers',
    vpn: 'Hairpin through central VPN gateway or juggle multiple profiles',
    tailscale: 'Direct WireGuard to server or subnet router, scoped by role',
  },
];

const DIRECT_PATHS = [
  {
    path: 'Exit node + Cloud router',
    bestFor: 'Existing branches, data centres, supplier & partner VPNs already terminating on firewalls',
    where: 'Two cloud availability zones in your tenancy',
  },
  {
    path: 'Tailscale on the server',
    bestFor: 'Linux/Windows/cloud hosts requiring per-server role access and end-to-end encryption',
    where: 'Directly on each server or workload',
  },
  {
    path: 'Subnet router (with 4via6)',
    bestFor: 'Appliances, legacy systems, managed hardware, or overlapping private IPv4 ranges',
    where: 'Inside your on-premises or cloud network',
  },
];

const GLOSSARY_ITEMS = [
  {
    term: 'Tailscale',
    def: 'A secure networking service built on WireGuard that connects users, devices, and servers directly using identity-based access policies.',
  },
  {
    term: 'Exit node',
    def: 'A Tailscale device (run as Linux instances in your cloud account) that routes onward traffic into your existing network.',
  },
  {
    term: 'App Connector',
    def: 'Routes selected SaaS domains back out through your own firewalls so external apps see a known, trusted IP address.',
  },
  {
    term: 'Access policy (ACL)',
    def: 'Rules stating which users and groups can reach which systems regardless of where they connect from.',
  },
  {
    term: 'IPsec',
    def: 'Encrypted site-to-site tunnels linking your cloud routers back to your existing perimeter firewalls.',
  },
  {
    term: 'BGP',
    def: 'Border Gateway Protocol, a dynamic routing protocol that prefers a primary path and moves to standby automatically on failure.',
  },
  {
    term: 'Subnet router',
    def: 'Advertises local physical or cloud IP ranges into your tailnet so devices without the client remain reachable.',
  },
  {
    term: '4via6',
    def: 'Tailscale subnet routing translation allowing separate sites or cloud networks with matching IP ranges (like 10.0.0.0/24) to work without clashes.',
  },
];

const FAQS = [
  {
    q: 'What is Tailscale?',
    a: 'Tailscale is a secure networking service built on WireGuard that connects users, devices, and servers directly based on identity rather than network IP ranges. Optimus is a Tailscale partner and integrates it with your existing firewalls and VPNs.',
  },
  {
    q: 'What does Optimus add over a standard Tailscale deployment?',
    a: 'A standalone setup adds Tailscale alongside your network. Optimus integrates it with your existing firewalls and VPNs over IPsec and BGP, defines primary and standby paths, prepares your firewalls, designs group access policies, places server clients and subnet routers, and proves failover before cutover.',
  },
  {
    q: 'Can Tailscale work alongside existing firewalls such as FortiGate without replacing them?',
    a: 'Yes. Your existing firewalls, site-to-site VPNs, and supplier or partner tunnels stay untouched. Tailscale acts as the client access layer in front, connecting via cloud routers over IPsec and BGP. Any firewall supporting IPsec and BGP integrates cleanly.',
  },
  {
    q: 'Do users need to reconnect during a failover?',
    a: 'No. Users stay connected to both cloud paths at once inside Tailscale. If the primary cloud availability zone or a site firewall fails, BGP moves traffic onto the standby path automatically with zero user reconnects.',
  },
  {
    q: 'Why use BGP with Tailscale exit nodes?',
    a: 'Without BGP path control, independent nodes advertising overlapping routes can send traffic down whichever node came up first. BGP enforces a deliberate primary path and clear failover rule.',
  },
  {
    q: 'When should we install Tailscale on servers vs using a subnet router?',
    a: 'Install Tailscale directly on servers and cloud workloads when you want encryption all the way to the host and per-server role access. Use a subnet router (on-premises VM or cloud instance) for appliances, legacy servers, or managed systems that cannot run software, including 4via6 support for overlapping 10.x ranges.',
  },
  {
    q: 'Is traffic encrypted all the way to the destination with a subnet router?',
    a: 'Tailscale encrypts traffic between the user device and the subnet router. From the router to destination hosts, traffic travels over your local network under its own controls. Where encryption all the way to a host is needed, run Tailscale on that server as well.',
  },
  {
    q: 'How does Tailscale handle SaaS tools that whitelist our office IP?',
    a: 'Using Tailscale App Connectors, wildcard SaaS domains can egress specifically through your corporate firewalls so those SaaS tools continue seeing your trusted static IP, while other traffic takes direct paths.',
  },
  {
    q: 'How long does deployment typically take?',
    a: 'A typical engagement completes in 1 to 2 weeks from kickoff to cutover, covering design & firewall review, dual-zone build, failover testing, controlled rollout, and post-go-live stabilisation.',
  },
  {
    q: 'Can Optimus run and support the platform after go-live?',
    a: 'Yes. You can choose a Build & Handover engagement where your team owns day-to-day operations, or Build & Managed Service where Optimus provides ongoing monitoring, changes, policy updates, and 24/7 UK engineering support.',
  },
  {
    q: 'What costs sit outside the Optimus integration fee?',
    a: 'Your Tailscale subscription licensing (supplied by Optimus as VAR or direct) and underlying cloud tenancy usage (lightweight Linux exit nodes, virtual routers, and data transfer in your own AWS/Azure/GCP account) are billed separately.',
  },
];

export default function TailscaleSecureAccessPage({ onOpenModal }) {
  const tailscalePartner = HOME_PARTNERS.find((p) => p.name === 'Tailscale');

  const [zoneDown, setZoneDown] = useState(false);
  const [fwADown, setFwADown] = useState(false);
  const [fwBDown, setFwBDown] = useState(false);
  const [capFilter, setCapFilter] = useState('All');
  const [compareTab, setCompareTab] = useState('optimus');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Tailscale Secure Access Integration | Optimus Networks';
    return () => {
      document.title = prevTitle;
    };
  }, []);

  const getFailoverStatus = () => {
    const anyFw = fwADown || fwBDown;
    const bothFw = fwADown && fwBDown;
    if (zoneDown) {
      if (bothFw) {
        return {
          chip: 'Both firewalls down',
          tone: 'bad',
          text: 'Zone A and both site firewalls are offline. Zone B stays reachable for users, and traffic resumes immediately once either firewall recovers.',
        };
      }
      if (anyFw) {
        return {
          chip: 'Failover active on Zone B',
          tone: 'warn',
          text: 'Zone A is offline and one site firewall is down, so BGP routes via Zone B to the surviving firewall with 0 user reconnects.',
        };
      }
      return {
        chip: 'Zone A offline · Zone B carrying traffic',
        tone: 'good',
        text: 'Primary cloud path lost. BGP switches traffic onto Zone B automatically. Users stayed connected to both paths with 0 reconnects.',
      };
    }
    if (bothFw) {
      return {
        chip: 'Both firewalls down',
        tone: 'bad',
        text: 'Zone A access layer remains healthy, while both site firewalls are offline. Restore either firewall to resume onward site routing.',
      };
    }
    if (anyFw) {
      return {
        chip: 'Site firewall rerouted via Zone A',
        tone: 'warn',
        text: 'One site firewall is offline. Zone A remains active and routes IPsec and BGP traffic to the healthy firewall while Zone B stays ready.',
      };
    }
    return {
      chip: 'Both paths healthy · Zone A primary',
      tone: 'good',
      text: 'Users connect to both multi-cloud paths simultaneously. Zone A carries active traffic while Zone B remains live on standby.',
    };
  };

  const failover = getFailoverStatus();
  const activeZone = zoneDown ? 'b' : 'a';

  const visibleCaps =
    capFilter === 'All' ? CAPABILITIES : CAPABILITIES.filter((c) => c.kind === capFilter);

  const isSegActive = (z, seg, fw) => {
    if (z === 'a' && zoneDown) return false;
    if (seg === 'fw' && ((fw === 'a' && fwADown) || (fw === 'b' && fwBDown))) return false;
    return z === activeZone;
  };

  const isSegDead = (z, seg, fw) => {
    if (z === 'a' && zoneDown) return true;
    if (seg === 'fw' && ((fw === 'a' && fwADown) || (fw === 'b' && fwBDown))) return true;
    return false;
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="optinet-cv bg-white text-[#1f2328] w-full">
      {/* 1. HERO SECTION */}
      <section className="w-full bg-white px-[20px] pt-[48px] pb-[56px] min-[810px]:px-[30px] min-[810px]:py-[72px] min-[1200px]:pt-[88px] min-[1200px]:pb-[84px] border-b border-[#e8eaed]">
        <div className="max-w-[1140px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            <div className="inline-flex flex-wrap items-center gap-2.5 sm:gap-3 px-3.5 py-1.5 rounded-full bg-[#f5f8fc] border border-[#dbeafe] mb-5 max-w-full">
              <span className="text-[11.5px] sm:text-[12px] font-[500] uppercase tracking-[0.07em] text-[#0b5cd5]">
                Tailscale Partner · Integration
              </span>
              {tailscalePartner && (
                <span className="sm:pl-3 sm:border-l border-[#bfdbfe] flex items-center">
                  <PartnerLogoSvg partner={tailscalePartner} width={92} height={17} />
                </span>
              )}
            </div>

            <h1 className="text-[32px] sm:text-[42px] lg:text-[50px] font-[500] tracking-[-0.035em] leading-[1.1em] text-[#081e45]">
              Secure access for every user.{' '}
              <span className="text-[#0b5cd5]">Add Tailscale without the rip-and-replace.</span>
            </h1>

            <p className="mt-5 text-[16px] sm:text-[18px] text-[#4b5563] font-[400] tracking-[-0.005em] leading-[1.6em] max-w-[600px]">
              Optimus Networks designs, builds, and supports Tailscale around the firewalls, site-to-site links, and supplier VPNs you already run, giving users role-based access in 1 to 2 weeks.
            </p>

            <div className="mt-7 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => onOpenModal('contact')}
                className="w-full sm:w-auto min-h-[46px] px-6 rounded-[6px] bg-[#0b5cd5] hover:bg-[#0952c2] text-white font-[500] text-[15px] tracking-[-0.01em] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <span>Talk to an engineer</span>
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M6 3.5L10.5 8 6 12.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('how-it-works')}
                className="w-full sm:w-auto min-h-[46px] px-6 rounded-[6px] border border-[#0b5cd5] bg-white hover:bg-[#f5f8fc] text-[#0b5cd5] font-[500] text-[15px] tracking-[-0.01em] inline-flex items-center justify-center cursor-pointer transition-colors"
              >
                See how it works
              </button>
            </div>

            {/* Section Anchor Nav Pills */}
            <div className="mt-7 flex flex-wrap gap-2 text-[13px] text-[#4b5563]">
              {[
                ['Capabilities', 'capabilities'],
                ['Interactive Failover', 'how-it-works'],
                ['Direct Server & Cloud', 'direct-access'],
                ['Compare', 'compare'],
                ['FAQ', 'faq'],
              ].map(([label, target]) => (
                <button
                  key={target}
                  type="button"
                  onClick={() => scrollToSection(target)}
                  className="px-3 py-1 rounded-full bg-[#fafafa] border border-[#e8eaed] hover:border-[#0b5cd5] hover:text-[#0b5cd5] transition-colors cursor-pointer"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Right Promise Card (What You Keep vs What You Gain) */}
          <div className="lg:col-span-5 w-full">
            <div className="bg-[#fafafa] border border-[#e8eaed] rounded-[16px] overflow-hidden">
              <div className="p-6 border-b border-[#e8eaed] bg-white">
                <p className="text-[12px] font-[500] uppercase tracking-[0.07em] text-[#6b7280] mb-3">
                  What you keep unchanged
                </p>
                <ul className="space-y-2.5 text-[15px] text-[#1f2328]">
                  {[
                    'Your existing FortiGate or perimeter firewalls',
                    'Your site-to-site IPsec and MPLS links',
                    'Your supplier and third-party partner VPNs',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-1 w-4 h-4 rounded-full bg-[#e8eaed] text-[#1f2328] text-[11px] flex items-center justify-center shrink-0">
                        ✓
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-6 bg-[#f5f8fc] border-b border-[#e8eaed]">
                <p className="text-[12px] font-[500] uppercase tracking-[0.07em] text-[#0b5cd5] mb-3">
                  What you gain
                </p>
                <ul className="space-y-2.5 text-[15px] text-[#081e45]">
                  {[
                    'Identity & role-based access via your IdP',
                    'Automatic multi-cloud BGP failover (0 reconnects)',
                    'Direct encrypted access to servers & subnet routers',
                    'Zero new hardware deployed at branch sites',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-1 w-4 h-4 rounded-full bg-[#0b5cd5] text-white text-[11px] flex items-center justify-center shrink-0">
                        +
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="px-6 py-4 bg-white grid grid-cols-2 gap-4 text-[13px]">
                <div>
                  <div className="text-[#6b7280]">Typical go-live</div>
                  <div className="font-[500] text-[#0a0a0a] mt-0.5">1 to 2 weeks</div>
                </div>
                <div>
                  <div className="text-[#6b7280]">Engagement options</div>
                  <div className="font-[500] text-[#0a0a0a] mt-0.5">Build or Managed Service</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MEET TAILSCALE + FIT */}
      <section className="w-full bg-[#fafafa] px-[20px] py-[56px] min-[810px]:px-[30px] min-[810px]:py-[80px] border-b border-[#e8eaed]">
        <div className="max-w-[1140px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-[13px] font-[500] uppercase tracking-[0.08em] text-[#0b5cd5] mb-2">
              Meet Tailscale + Optimus
            </p>
            <h2 className="text-[26px] sm:text-[34px] font-[500] tracking-[-0.03em] leading-[1.18] text-[#081e45] mb-4">
              Identity-based access, fitted neatly around your existing network.
            </h2>
            <p className="text-[15.5px] text-[#4b5563] leading-[1.65]">
              Tailscale connects users, devices, and servers directly using identity rather than flat IP ranges. As your Tailscale integration partner, Optimus links it to your firewalls through dual-zone cloud routers over IPsec and BGP, and directly to your servers and cloud environments where needed.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white border border-[#e8eaed] rounded-[14px] p-6">
              <div className="text-[13px] font-[500] uppercase tracking-[0.06em] text-[#0b5cd5] mb-3">
                Built for organisations that
              </div>
              <ul className="space-y-2.5 text-[14.5px] text-[#1f2328] leading-[1.5]">
                <li className="flex items-start gap-2">
                  <span className="text-[#0b5cd5]">✓</span>
                  <span>Operate existing firewalls with site-to-site or supplier/partner VPNs they cannot rip out</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#0b5cd5]">✓</span>
                  <span>Want least-privilege access tied to Entra ID, Okta, or Google groups</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#0b5cd5]">✓</span>
                  <span>Need predictable routing when VPNs land across multiple sites</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#0b5cd5]">✓</span>
                  <span>Run hybrid on-premises and cloud servers needing direct encrypted access</span>
                </li>
              </ul>
            </div>

            <div className="bg-white border border-[#e8eaed] rounded-[14px] p-6 flex flex-col justify-between">
              <div>
                <div className="text-[13px] font-[500] uppercase tracking-[0.06em] text-[#6b7280] mb-3">
                  Reference deployment metrics
                </div>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  {[
                    ['420+ users', 'Migrated alongside existing firewalls'],
                    ['9 working days', 'Kickoff to production cutover'],
                    ['0 reconnects', 'Users stay online on path failure'],
                    ['< 5 mins', 'To onboard a new laptop'],
                  ].map(([stat, desc]) => (
                    <div key={stat} className="p-3 rounded-[10px] bg-[#f5f8fc] border border-[#e8eaed]">
                      <div className="text-[20px] font-[500] text-[#081e45] tracking-[-0.02em]">
                        {stat}
                      </div>
                      <div className="text-[12px] text-[#4b5563] mt-0.5 leading-[1.35]">
                        {desc}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-[12px] text-[#6b7280] mt-4">
                Zero firewalls replaced · 9 role-based access groups · ~3 hrs per new VPN endpoint
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURES & BENEFITS */}
      <section
        id="capabilities"
        className="w-full bg-white px-[20px] py-[64px] min-[810px]:px-[30px] min-[810px]:py-[88px] border-b border-[#e8eaed]"
      >
        <div className="max-w-[1140px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-[680px]">
              <p className="text-[13px] font-[500] uppercase tracking-[0.08em] text-[#0b5cd5] mb-2">
                Technology + Integration
              </p>
              <h2 className="text-[28px] sm:text-[38px] font-[500] tracking-[-0.03em] leading-[1.15] text-[#081e45]">
                Tailscale brings the access model. Optimus engineers the resilience.
              </h2>
            </div>

            <div className="flex flex-wrap sm:inline-flex p-1 rounded-[10px] bg-[#f5f8fc] border border-[#e8eaed] gap-1 w-full sm:w-auto">
              {[
                ['All', 'All (12)'],
                ['Tailscale', 'Tailscale Capability'],
                ['Optimus', 'Optimus Integration'],
              ].map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setCapFilter(val)}
                  className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-[7px] text-[12.5px] sm:text-[13px] font-[500] cursor-pointer transition-colors text-center ${
                    capFilter === val
                      ? 'bg-white text-[#0b5cd5] shadow-xs'
                      : 'text-[#4b5563] hover:text-[#081e45]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#e8eaed] border border-[#e8eaed] rounded-[16px] overflow-hidden grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[1px]">
            {visibleCaps.map((item) => (
              <div key={item.title} className="bg-white p-6 sm:p-7 flex flex-col justify-between gap-4">
                <div>
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[11.5px] font-[500] mb-3 ${
                      item.kind === 'Tailscale'
                        ? 'bg-[#e7effb] text-[#0b5cd5]'
                        : 'bg-[#fafafa] text-[#081e45] border border-[#e8eaed]'
                    }`}
                  >
                    {item.kind === 'Tailscale' ? 'Tailscale capability' : 'Optimus integration'}
                  </span>
                  <h3 className="text-[19px] font-[500] tracking-[-0.015em] text-[#081e45] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-[14.5px] text-[#4b5563] leading-[1.6]">{item.summary}</p>
                </div>
                <div className="pt-3 border-t border-[#e8eaed] text-[13px] text-[#1f2328]">
                  <span className="text-[#0b5cd5] font-[500]">Outcome: </span>
                  {item.benefit}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE FAILOVER ARCHITECTURE DEMO */}
      <section
        id="how-it-works"
        className="w-full bg-[#0C1826] text-[#F2F6FA] px-[20px] py-[64px] min-[810px]:px-[30px] min-[810px]:py-[92px]"
      >
        <div className="max-w-[1140px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy & Interactive Fault Controls */}
            <div className="lg:col-span-5">
              <p className="text-[13px] font-[500] uppercase tracking-[0.08em] text-[#6EA1FF] mb-2">
                Bolts on · Stays up
              </p>
              <h2 className="text-[28px] sm:text-[38px] font-[500] tracking-[-0.03em] leading-[1.14] text-white mb-4">
                How dual-zone BGP failover keeps users online.
              </h2>
              <p className="text-[15.5px] text-[#9FB0C3] leading-[1.65] mb-6">
                Users connect to an exit node and cloud router in both availability zones at once. BGP sets Zone A as primary and Zone B as standby across encrypted IPsec tunnels to your firewalls. Test failures below:
              </p>

              {/* Fault Injection Controls */}
              <div className="p-4 sm:p-5 rounded-[14px] bg-[#132235] border border-[#22364C] space-y-3">
                <div className="text-[13px] font-[500] text-[#F2F6FA]">
                  Simulate an outage
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => setZoneDown((v) => !v)}
                    aria-pressed={zoneDown}
                    className={`h-[42px] px-4 rounded-[8px] text-[13.5px] font-[500] cursor-pointer transition-colors border text-left flex items-center justify-between ${
                      zoneDown
                        ? 'bg-[#FF8177]/15 border-[#FF8177] text-[#FF8177]'
                        : 'bg-[#0C1826] border-[#22364C] text-[#F2F6FA] hover:border-[#6EA1FF]'
                    }`}
                  >
                    <span>{zoneDown ? 'Restore Cloud Zone A' : 'Fail Cloud Zone A'}</span>
                    <span className="text-[11.5px] opacity-80">{zoneDown ? 'Offline' : 'Active'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFwADown((v) => !v)}
                    aria-pressed={fwADown}
                    className={`h-[42px] px-4 rounded-[8px] text-[13.5px] font-[500] cursor-pointer transition-colors border text-left flex items-center justify-between ${
                      fwADown
                        ? 'bg-[#FF8177]/15 border-[#FF8177] text-[#FF8177]'
                        : 'bg-[#0C1826] border-[#22364C] text-[#F2F6FA] hover:border-[#6EA1FF]'
                    }`}
                  >
                    <span>{fwADown ? 'Restore Firewall, Site A' : 'Fail Firewall, Site A'}</span>
                    <span className="text-[11.5px] opacity-80">{fwADown ? 'Offline' : 'Online'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFwBDown((v) => !v)}
                    aria-pressed={fwBDown}
                    className={`h-[42px] px-4 rounded-[8px] text-[13.5px] font-[500] cursor-pointer transition-colors border text-left flex items-center justify-between ${
                      fwBDown
                        ? 'bg-[#FF8177]/15 border-[#FF8177] text-[#FF8177]'
                        : 'bg-[#0C1826] border-[#22364C] text-[#F2F6FA] hover:border-[#6EA1FF]'
                    }`}
                  >
                    <span>{fwBDown ? 'Restore Firewall, Site B' : 'Fail Firewall, Site B'}</span>
                    <span className="text-[11.5px] opacity-80">{fwBDown ? 'Offline' : 'Online'}</span>
                  </button>
                </div>

                {/* Live Status Readout */}
                <div className="pt-3 border-t border-[#22364C]">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-[12px] font-[500] ${
                      failover.tone === 'bad'
                        ? 'bg-[#FF8177]/20 text-[#FF8177]'
                        : failover.tone === 'warn'
                        ? 'bg-amber-400/20 text-amber-300'
                        : 'bg-[#6EA1FF]/20 text-[#6EA1FF]'
                    }`}
                  >
                    {failover.chip}
                  </span>
                  <p className="mt-2.5 text-[14px] text-[#E8EEF5] leading-[1.55]" aria-live="polite">
                    {failover.text}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Interactive Architecture SVG */}
            <div className="lg:col-span-7 bg-[#132235] border border-[#22364C] rounded-[16px] p-4 sm:p-6">
              <svg
                viewBox="0 0 560 585"
                className="w-full h-auto max-w-[560px] mx-auto block"
                role="img"
                aria-label="Interactive dual-zone Tailscale, cloud router, IPsec and BGP failover architecture diagram"
              >
                {/* Zone A & Zone B boxes */}
                <rect
                  x="8"
                  y="114"
                  width="264"
                  height="214"
                  rx="10"
                  fill={zoneDown ? 'rgba(255,129,119,0.1)' : 'rgba(110,161,255,0.1)'}
                  stroke={zoneDown ? '#FF8177' : '#6EA1FF'}
                  strokeWidth="1.75"
                />
                <rect
                  x="288"
                  y="114"
                  width="264"
                  height="214"
                  rx="10"
                  fill={zoneDown ? 'rgba(110,161,255,0.12)' : 'rgba(255,255,255,0.02)'}
                  stroke={zoneDown ? '#6EA1FF' : '#4A6482'}
                  strokeWidth={zoneDown ? '1.75' : '1.25'}
                  strokeDasharray={zoneDown ? undefined : '5 4'}
                />
                <text x="24" y="140" fontSize="13.5" fontWeight="500" fill="#F2F6FA">
                  Cloud Zone A
                </text>
                <text
                  x="256"
                  y="140"
                  textAnchor="end"
                  fontSize="12.5"
                  fontWeight="500"
                  fill={zoneDown ? '#FF8177' : '#6EA1FF'}
                >
                  {zoneDown ? 'failed' : 'primary'}
                </text>
                <text x="304" y="140" fontSize="13.5" fontWeight="500" fill="#F2F6FA">
                  Cloud Zone B
                </text>
                <text
                  x="536"
                  y="140"
                  textAnchor="end"
                  fontSize="12.5"
                  fontWeight="500"
                  fill={zoneDown ? '#6EA1FF' : '#9FB0C3'}
                >
                  {zoneDown ? 'carrying traffic' : 'standby'}
                </text>

                {/* Firewall downstream links */}
                <path
                  d="M140 462V520"
                  fill="none"
                  stroke={fwADown ? '#FF8177' : '#4A6482'}
                  strokeWidth="1.5"
                  strokeDasharray={fwADown ? '2 6' : undefined}
                  opacity={fwADown ? 0.5 : 1}
                />
                <path
                  d="M420 462V520"
                  fill="none"
                  stroke={fwBDown ? '#FF8177' : '#4A6482'}
                  strokeWidth="1.5"
                  strokeDasharray={fwBDown ? '2 6' : undefined}
                  opacity={fwBDown ? 0.5 : 1}
                />

                {/* Routing paths */}
                {[
                  { d: 'M330 62V88H420V158', z: 'b', seg: 'user', fw: null },
                  { d: 'M420 218V246', z: 'b', seg: 'exit', fw: null },
                  { d: 'M420 306V402', z: 'b', seg: 'fw', fw: 'b' },
                  { d: 'M380 306L200 402', z: 'b', seg: 'fw', fw: 'a' },
                  { d: 'M230 62V88H140V158', z: 'a', seg: 'user', fw: null },
                  { d: 'M140 218V246', z: 'a', seg: 'exit', fw: null },
                  { d: 'M140 306V402', z: 'a', seg: 'fw', fw: 'a' },
                  { d: 'M180 306L380 402', z: 'a', seg: 'fw', fw: 'b' },
                ].map((seg, i) => {
                  const active = isSegActive(seg.z, seg.seg, seg.fw);
                  const dead = isSegDead(seg.z, seg.seg, seg.fw);
                  return (
                    <path
                      key={i}
                      d={seg.d}
                      fill="none"
                      stroke={dead ? '#FF8177' : active ? '#6EA1FF' : '#4A6482'}
                      strokeWidth={active ? '2.5' : '1.5'}
                      strokeDasharray={active ? '7 7' : '2 6'}
                      className={active && !dead ? 'ts-dash-flow' : undefined}
                      opacity={dead ? 0.45 : 1}
                    />
                  );
                })}

                {/* Users node */}
                <rect x="175" y="8" width="210" height="54" rx="8" fill="#0C1826" stroke="#6EA1FF" strokeWidth="1.4" />
                <text x="280" y="31" textAnchor="middle" fontSize="15" fontWeight="500" fill="#F2F6FA">
                  Users on Tailscale
                </text>
                <text x="280" y="50" textAnchor="middle" fontSize="12.5" fontWeight="400" fill="#6EA1FF">
                  connected to both paths · 0 reconnects
                </text>

                {/* Zone A Nodes */}
                <rect x="32" y="158" width="216" height="60" rx="8" fill={zoneDown ? 'rgba(255,129,119,0.12)' : '#0C1826'} stroke={zoneDown ? '#FF8177' : '#3A5572'} strokeWidth="1.25" />
                <text x="140" y="183" textAnchor="middle" fontSize="15" fontWeight="500" fill="#F2F6FA">
                  Tailscale exit node
                </text>
                <text x="140" y="202" textAnchor="middle" fontSize="12.5" fontWeight="400" fill="#9FB0C3">
                  Linux VM in your cloud
                </text>
                <rect x="32" y="246" width="216" height="60" rx="8" fill={zoneDown ? 'rgba(255,129,119,0.12)' : '#0C1826'} stroke={zoneDown ? '#FF8177' : '#3A5572'} strokeWidth="1.25" />
                <text x="140" y="271" textAnchor="middle" fontSize="15" fontWeight="500" fill="#F2F6FA">
                  Cloud router (CHR)
                </text>
                <text x="140" y="290" textAnchor="middle" fontSize="12.5" fontWeight="400" fill="#9FB0C3">
                  IPsec tunnels &amp; BGP
                </text>

                {/* Zone B Nodes */}
                <rect x="312" y="158" width="216" height="60" rx="8" fill="#0C1826" stroke={zoneDown ? '#6EA1FF' : '#3A5572'} strokeWidth="1.25" />
                <text x="420" y="183" textAnchor="middle" fontSize="15" fontWeight="500" fill="#F2F6FA">
                  Tailscale exit node
                </text>
                <text x="420" y="202" textAnchor="middle" fontSize="12.5" fontWeight="400" fill="#9FB0C3">
                  Linux VM in your cloud
                </text>
                <rect x="312" y="246" width="216" height="60" rx="8" fill="#0C1826" stroke={zoneDown ? '#6EA1FF' : '#3A5572'} strokeWidth="1.25" />
                <text x="420" y="271" textAnchor="middle" fontSize="15" fontWeight="500" fill="#F2F6FA">
                  Cloud router (CHR)
                </text>
                <text x="420" y="290" textAnchor="middle" fontSize="12.5" fontWeight="400" fill="#9FB0C3">
                  IPsec tunnels &amp; BGP
                </text>

                <text x="280" y="388" textAnchor="middle" fontSize="12.5" fontWeight="400" fill="#9FB0C3">
                  IPsec + BGP convergence
                </text>

                {/* Firewalls */}
                <rect x="32" y="402" width="216" height="60" rx="8" fill={fwADown ? 'rgba(255,129,119,0.12)' : '#0C1826'} stroke={fwADown ? '#FF8177' : '#3A5572'} strokeWidth="1.25" />
                <text x="140" y="427" textAnchor="middle" fontSize="15" fontWeight="500" fill="#F2F6FA">
                  Firewall, Site A
                </text>
                <text x="140" y="446" textAnchor="middle" fontSize="12.5" fontWeight="400" fill={fwADown ? '#FF8177' : '#9FB0C3'}>
                  {fwADown ? 'offline' : 'existing, unchanged'}
                </text>

                <rect x="312" y="402" width="216" height="60" rx="8" fill={fwBDown ? 'rgba(255,129,119,0.12)' : '#0C1826'} stroke={fwBDown ? '#FF8177' : '#3A5572'} strokeWidth="1.25" />
                <text x="420" y="427" textAnchor="middle" fontSize="15" fontWeight="500" fill="#F2F6FA">
                  Firewall, Site B
                </text>
                <text x="420" y="446" textAnchor="middle" fontSize="12.5" fontWeight="400" fill={fwBDown ? '#FF8177' : '#9FB0C3'}>
                  {fwBDown ? 'offline' : 'existing, unchanged'}
                </text>

                {/* Existing VPN estate */}
                <rect x="32" y="520" width="496" height="48" rx="8" fill="#0C1826" stroke="#3A5572" strokeWidth="1.25" />
                <text x="280" y="549" textAnchor="middle" fontSize="14.5" fontWeight="500" fill="#F2F6FA">
                  Existing VPNs to remote sites, suppliers &amp; partners
                </text>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* 5. DIRECT ACCESS TO ON-PREM & CLOUD */}
      <section
        id="direct-access"
        className="w-full bg-[#fafafa] px-[20px] py-[64px] min-[810px]:px-[30px] min-[810px]:py-[88px] border-b border-[#e8eaed]"
      >
        <div className="max-w-[1140px] mx-auto">
          <div className="max-w-[740px] mb-10">
            <p className="text-[13px] font-[500] uppercase tracking-[0.08em] text-[#0b5cd5] mb-2">
              Infrastructure Access
            </p>
            <h2 className="text-[28px] sm:text-[38px] font-[500] tracking-[-0.03em] leading-[1.15] text-[#081e45] mb-3">
              Direct access to your on-premises and cloud environments.
            </h2>
            <p className="text-[16px] text-[#4b5563] leading-[1.6]">
              Alongside the exit-node path into your firewall network, Tailscale connects users directly to data centres, offices, and cloud VPCs via server clients or subnet routers for machines that cannot run agents.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Three-Path Architecture Diagram */}
            <div className="lg:col-span-6 bg-white border border-[#e8eaed] rounded-[16px] p-5 sm:p-6">
              <svg
                viewBox="0 0 560 352"
                className="w-full h-auto max-w-[560px] mx-auto block"
                role="img"
                aria-label="Three encrypted Tailscale paths: via cloud exit node to firewalls, via subnet router to appliances, and direct to Tailscale-enabled servers"
              >
                <rect x="8" y="108" width="176" height="214" rx="10" fill="none" stroke="#D3DCE6" strokeWidth="1.25" />
                <rect x="192" y="108" width="176" height="214" rx="10" fill="#F5F8FC" stroke="#BFDBFE" strokeWidth="1.25" />
                <rect x="376" y="108" width="176" height="214" rx="10" fill="#F5F8FC" stroke="#BFDBFE" strokeWidth="1.25" />

                <text x="96" y="310" textAnchor="middle" fontSize="12.5" fontWeight="500" fill="#081e45">
                  Site &amp; Supplier VPNs
                </text>
                <text x="280" y="310" textAnchor="middle" fontSize="12.5" fontWeight="500" fill="#0b5cd5">
                  Subnet-routed network
                </text>
                <text x="464" y="310" textAnchor="middle" fontSize="12.5" fontWeight="500" fill="#0b5cd5">
                  Direct to the server
                </text>

                <path d="M96 206V234" stroke="#9CA3AF" strokeWidth="1.25" fill="none" />
                <path d="M280 206V234" stroke="#9CA3AF" strokeWidth="1.25" fill="none" />
                <path d="M464 206V234" stroke="#9CA3AF" strokeWidth="1.25" fill="none" />

                <path d="M240 62V86H96V146" stroke="#0b5cd5" strokeWidth="2.2" strokeDasharray="6 5" className="ts-dash-flow" fill="none" />
                <path d="M280 62V146" stroke="#0b5cd5" strokeWidth="2.2" strokeDasharray="6 5" className="ts-dash-flow" fill="none" />
                <path d="M320 62V86H464V146" stroke="#0b5cd5" strokeWidth="2.2" strokeDasharray="6 5" className="ts-dash-flow" fill="none" />

                <rect x="180" y="8" width="200" height="54" rx="8" fill="#FFFFFF" stroke="#0b5cd5" strokeWidth="1.5" />
                <text x="280" y="31" textAnchor="middle" fontSize="14.5" fontWeight="500" fill="#081e45">
                  Users on Tailscale
                </text>
                <text x="280" y="49" textAnchor="middle" fontSize="12" fontWeight="400" fill="#4b5563">
                  any location, any network
                </text>

                <rect x="16" y="146" width="160" height="60" rx="8" fill="#FFFFFF" stroke="#D3DCE6" strokeWidth="1.25" />
                <text x="96" y="171" textAnchor="middle" fontSize="13.5" fontWeight="500" fill="#081e45">
                  Exit node + router
                </text>
                <text x="96" y="190" textAnchor="middle" fontSize="11.5" fontWeight="400" fill="#4b5563">
                  in your cloud tenancy
                </text>
                <rect x="16" y="234" width="160" height="58" rx="8" fill="#FFFFFF" stroke="#D3DCE6" strokeWidth="1.25" />
                <text x="96" y="259" textAnchor="middle" fontSize="13.5" fontWeight="500" fill="#081e45">
                  Your firewalls
                </text>
                <text x="96" y="277" textAnchor="middle" fontSize="11.5" fontWeight="400" fill="#4b5563">
                  sites, suppliers, partners
                </text>

                <rect x="200" y="146" width="160" height="60" rx="8" fill="#FFFFFF" stroke="#0b5cd5" strokeWidth="1.6" />
                <text x="280" y="171" textAnchor="middle" fontSize="13.5" fontWeight="500" fill="#081e45">
                  Subnet router
                </text>
                <text x="280" y="190" textAnchor="middle" fontSize="11.5" fontWeight="400" fill="#4b5563">
                  on-prem or cloud VPC
                </text>
                <rect x="200" y="234" width="160" height="58" rx="8" fill="#FFFFFF" stroke="#D3DCE6" strokeWidth="1.25" />
                <text x="280" y="259" textAnchor="middle" fontSize="13.5" fontWeight="500" fill="#081e45">
                  Servers &amp; appliances
                </text>
                <text x="280" y="277" textAnchor="middle" fontSize="11.5" fontWeight="400" fill="#4b5563">
                  no client required (4via6)
                </text>

                <rect x="384" y="146" width="160" height="60" rx="8" fill="#FFFFFF" stroke="#0b5cd5" strokeWidth="1.6" />
                <text x="464" y="171" textAnchor="middle" fontSize="13.5" fontWeight="500" fill="#081e45">
                  Tailscale on server
                </text>
                <text x="464" y="190" textAnchor="middle" fontSize="11.5" fontWeight="400" fill="#4b5563">
                  on-prem or cloud
                </text>
                <rect x="384" y="234" width="160" height="58" rx="8" fill="#FFFFFF" stroke="#D3DCE6" strokeWidth="1.25" />
                <text x="464" y="259" textAnchor="middle" fontSize="13.5" fontWeight="500" fill="#081e45">
                  Apps &amp; services
                </text>
                <text x="464" y="277" textAnchor="middle" fontSize="11.5" fontWeight="400" fill="#4b5563">
                  end-to-end encrypted
                </text>

                <text x="280" y="343" textAnchor="middle" fontSize="11.5" fontWeight="400" fill="#6b7280">
                  Dashed lines show encrypted WireGuard tunnels from each user device
                </text>
              </svg>
            </div>

            {/* Destination Decision Table + Key Highlights */}
            <div className="lg:col-span-6 space-y-4">
              <div className="bg-white border border-[#e8eaed] rounded-[16px] overflow-hidden">
                <div className="px-5 py-4 border-b border-[#e8eaed] text-[15px] font-[500] text-[#081e45]">
                  Which path for which destination
                </div>
                <div className="divide-y divide-[#e8eaed]">
                  {DIRECT_PATHS.map((p) => (
                    <div key={p.path} className="p-5">
                      <div className="text-[15.5px] font-[500] text-[#0b5cd5] mb-1">{p.path}</div>
                      <p className="text-[14px] text-[#1f2328] leading-[1.55]">{p.bestFor}</p>
                      <div className="text-[12.5px] text-[#6b7280] mt-1.5">
                        Runs in: <span className="text-[#1f2328] font-[500]">{p.where}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-[#e8eaed] rounded-[14px] p-5 text-[13.5px] text-[#4b5563] leading-[1.6]">
                <span className="font-[500] text-[#081e45]">No inbound firewall holes &amp; clash-free IPs: </span>
                Clients and subnet routers dial outbound connections cleanly without exposing listening firewall ports. Where separate offices or cloud VPCs reuse identical <code className="px-1.5 py-0.5 rounded bg-[#f5f8fc] text-[#0b5cd5]">10.0.0.0/24</code> ranges, Tailscale <span className="font-[500] text-[#081e45]">4via6</span> maps each cleanly without overlap.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. COMPARISON TABLES */}
      <section
        id="compare"
        className="w-full bg-white px-[20px] py-[64px] min-[810px]:px-[30px] min-[810px]:py-[88px] border-b border-[#e8eaed]"
      >
        <div className="max-w-[1140px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="max-w-[680px]">
              <p className="text-[13px] font-[500] uppercase tracking-[0.08em] text-[#0b5cd5] mb-2">
                Why Optimus + Tailscale
              </p>
              <h2 className="text-[28px] sm:text-[38px] font-[500] tracking-[-0.03em] leading-[1.15] text-[#081e45]">
                Engineered integration vs DIY &amp; legacy VPNs.
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:inline-flex p-1 rounded-[10px] bg-[#f5f8fc] border border-[#e8eaed] gap-1 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setCompareTab('optimus')}
                className={`px-4 py-2.5 rounded-[7px] text-[13.5px] font-[500] cursor-pointer transition-colors text-center ${
                  compareTab === 'optimus'
                    ? 'bg-white text-[#0b5cd5] shadow-xs'
                    : 'text-[#4b5563] hover:text-[#081e45]'
                }`}
              >
                DIY Tailscale vs With Optimus
              </button>
              <button
                type="button"
                onClick={() => setCompareTab('vpn')}
                className={`px-4 py-2.5 rounded-[7px] text-[13.5px] font-[500] cursor-pointer transition-colors text-center ${
                  compareTab === 'vpn'
                    ? 'bg-white text-[#0b5cd5] shadow-xs'
                    : 'text-[#4b5563] hover:text-[#081e45]'
                }`}
              >
                Client VPN vs Tailscale On-Ramp
              </button>
            </div>
          </div>

          <div className="border border-[#e8eaed] rounded-[16px] overflow-hidden bg-white">
            {/* Mobile Stacked Cards */}
            <div className="sm:hidden divide-y divide-[#e8eaed]">
              {(compareTab === 'optimus' ? OPTIMUS_VALUE_ROWS : VPN_COMPARE_ROWS).map((row) => (
                <div key={row.area} className="p-4 space-y-2.5">
                  <div className="text-[15px] font-[500] text-[#081e45]">{row.area}</div>
                  <div className="p-3 rounded-[8px] bg-[#fafafa] border border-[#e8eaed]">
                    <div className="text-[11px] uppercase tracking-[0.05em] text-[#6b7280] mb-0.5">
                      {compareTab === 'optimus' ? 'Typical standalone deployment' : 'Traditional client VPN'}
                    </div>
                    <div className="text-[13.5px] text-[#4b5563] leading-[1.45]">
                      {compareTab === 'optimus' ? row.typical : row.vpn}
                    </div>
                  </div>
                  <div className="p-3 rounded-[8px] bg-[#f5f8fc] border border-[#dbeafe]">
                    <div className="text-[11px] uppercase tracking-[0.05em] text-[#0b5cd5] mb-0.5">
                      {compareTab === 'optimus' ? 'Tailscale integrated by Optimus' : 'Optimus Tailscale on-ramp'}
                    </div>
                    <div className="text-[13.5px] text-[#081e45] font-[500] leading-[1.45]">
                      {compareTab === 'optimus' ? row.optimus : row.tailscale}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Tablet & Desktop Table */}
            <div className="hidden sm:block overflow-x-auto">
              {compareTab === 'optimus' ? (
                <table className="w-full text-left text-[14.5px] border-collapse">
                  <thead className="bg-[#fafafa] border-b border-[#e8eaed] text-[13px] text-[#6b7280]">
                    <tr>
                      <th className="py-3.5 px-5 font-[500] w-[26%]">Area</th>
                      <th className="py-3.5 px-5 font-[500] w-[36%]">Typical standalone deployment</th>
                      <th className="py-3.5 px-5 font-[500] w-[38%] text-[#0b5cd5] bg-[#f5f8fc]">
                        Tailscale integrated by Optimus
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e8eaed]">
                    {OPTIMUS_VALUE_ROWS.map((row) => (
                      <tr key={row.area}>
                        <th scope="row" className="py-4 px-5 font-[500] text-[#081e45] align-top">
                          {row.area}
                        </th>
                        <td className="py-4 px-5 text-[#4b5563] align-top">{row.typical}</td>
                        <td className="py-4 px-5 text-[#081e45] bg-[#f5f8fc]/70 font-[500] align-top">
                          {row.optimus}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-left text-[14.5px] border-collapse">
                  <thead className="bg-[#fafafa] border-b border-[#e8eaed] text-[13px] text-[#6b7280]">
                    <tr>
                      <th className="py-3.5 px-5 font-[500] w-[26%]">Area</th>
                      <th className="py-3.5 px-5 font-[500] w-[36%]">Traditional client VPN</th>
                      <th className="py-3.5 px-5 font-[500] w-[38%] text-[#0b5cd5] bg-[#f5f8fc]">
                        Optimus Tailscale on-ramp
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e8eaed]">
                    {VPN_COMPARE_ROWS.map((row) => (
                      <tr key={row.area}>
                        <th scope="row" className="py-4 px-5 font-[500] text-[#081e45] align-top">
                          {row.area}
                        </th>
                        <td className="py-4 px-5 text-[#4b5563] align-top">{row.vpn}</td>
                        <td className="py-4 px-5 text-[#081e45] bg-[#f5f8fc]/70 font-[500] align-top">
                          {row.tailscale}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 7. DELIVERY PHASES + TWO WAYS TO ENGAGE */}
      <section className="w-full bg-[#fafafa] px-[20px] py-[64px] min-[810px]:px-[30px] min-[810px]:py-[88px] border-b border-[#e8eaed]">
        <div className="max-w-[1140px] mx-auto space-y-12">
          <div>
            <div className="max-w-[680px] mb-8">
              <p className="text-[13px] font-[500] uppercase tracking-[0.08em] text-[#0b5cd5] mb-2">
                Delivery Roadmap · Typically 1 to 2 Weeks
              </p>
              <h2 className="text-[28px] sm:text-[36px] font-[500] tracking-[-0.03em] leading-[1.15] text-[#081e45]">
                Four phases from today&apos;s firewalls to production Tailscale.
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {DELIVERY_PHASES.map((phase) => (
                <div
                  key={phase.num}
                  className="bg-white border border-[#e8eaed] border-t-2 border-t-[#0b5cd5] rounded-[12px] p-5 sm:p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-[13px] font-[500] text-[#0b5cd5] mb-2">{phase.num}</div>
                    <h3 className="text-[18px] font-[500] text-[#081e45] mb-2">{phase.title}</h3>
                    <p className="text-[14px] text-[#4b5563] leading-[1.6]">{phase.description}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#e8eaed] text-[12.5px] font-[500] text-[#6b7280]">
                    {phase.duration}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Two Engagement Models */}
          <div>
            <h3 className="text-[22px] sm:text-[26px] font-[500] text-[#081e45] tracking-[-0.02em] mb-5">
              Two ways to engage
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-white border border-[#e8eaed] rounded-[16px] p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#f5f8fc] border border-[#e8eaed] text-[#4b5563] text-[12px] font-[500] mb-3">
                    Project Delivery
                  </span>
                  <h4 className="text-[22px] font-[500] text-[#081e45] mb-2">Build &amp; Handover</h4>
                  <p className="text-[14.5px] text-[#4b5563] leading-[1.6] mb-5">
                    We design, deploy, prove failover, and hand over a fully documented platform for your internal IT team to run.
                  </p>
                  <ul className="space-y-2 text-[14px] text-[#1f2328] mb-6">
                    <li>✓ Firewall BGP peering &amp; architecture review</li>
                    <li>✓ Dual-zone cloud exit node &amp; router deployment</li>
                    <li>✓ Failover testing &amp; controlled user cutover</li>
                    <li>✓ Stabilisation window &amp; operational handover</li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenModal('contact')}
                  className="w-full sm:w-auto h-[44px] px-5 rounded-[6px] border border-[#0b5cd5] text-[#0b5cd5] hover:bg-[#f5f8fc] font-[500] text-[14px] cursor-pointer self-start transition-colors"
                >
                  Scope a Build engagement →
                </button>
              </div>

              <div className="bg-white border border-[#0b5cd5] rounded-[16px] p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#e7effb] text-[#0b5cd5] text-[12px] font-[500] mb-3">
                    Managed Option
                  </span>
                  <h4 className="text-[22px] font-[500] text-[#081e45] mb-2">
                    Build &amp; Managed Service
                  </h4>
                  <p className="text-[14.5px] text-[#4b5563] leading-[1.6] mb-5">
                    Everything in Build, backed by Optimus Networks running, monitoring, and supporting your Tailscale and firewall setup 24/7.
                  </p>
                  <ul className="space-y-2 text-[14px] text-[#1f2328] mb-6">
                    <li>✓ Complete Build, testing &amp; cutover deliverables</li>
                    <li>✓ 24/7/365 NOC monitoring of tunnels, exit nodes &amp; BGP</li>
                    <li>✓ Ongoing policy updates, new sites &amp; supplier VPNs</li>
                    <li>✓ UK engineering support &amp; Tailscale licensing</li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenModal('contact')}
                  className="w-full sm:w-auto h-[44px] px-5 rounded-[6px] bg-[#0b5cd5] hover:bg-[#0952c2] text-white font-[500] text-[14px] cursor-pointer self-start transition-colors"
                >
                  Discuss Managed Service →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. KEY ARCHITECTURAL TERMS */}
      <section className="w-full bg-white px-[20px] py-[64px] min-[810px]:px-[30px] min-[810px]:py-[80px] border-b border-[#e8eaed]">
        <div className="max-w-[1140px] mx-auto">
          <div className="max-w-[680px] mb-8">
            <p className="text-[13px] font-[500] uppercase tracking-[0.08em] text-[#0b5cd5] mb-2">
              Glossary
            </p>
            <h2 className="text-[26px] sm:text-[34px] font-[500] tracking-[-0.03em] text-[#081e45]">
              Key architectural terms
            </h2>
          </div>

          <div className="bg-[#e8eaed] border border-[#e8eaed] rounded-[16px] overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[1px]">
            {GLOSSARY_ITEMS.map((g) => (
              <div key={g.term} className="bg-white p-5 sm:p-6">
                <div className="text-[15.5px] font-[500] text-[#0b5cd5] mb-1.5">{g.term}</div>
                <p className="text-[13.5px] text-[#4b5563] leading-[1.6]">{g.def}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. BALANCED FAQ SECTION */}
      <section
        id="faq"
        className="w-full bg-[#fafafa] px-[20px] py-[64px] min-[810px]:px-[30px] min-[810px]:py-[88px] border-b border-[#e8eaed]"
      >
        <div className="max-w-[1140px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-[88px]">
            <p className="text-[13px] font-[500] uppercase tracking-[0.08em] text-[#0b5cd5] mb-2">
              Questions &amp; Answers
            </p>
            <h2 className="text-[28px] sm:text-[34px] font-[500] tracking-[-0.03em] leading-[1.15] text-[#081e45] mb-3">
              Technical &amp; commercial FAQs
            </h2>
            <p className="text-[15px] text-[#4b5563] leading-[1.6] mb-5">
              Straight answers on firewalls, BGP failover, subnet routing, timelines, and managed support.
            </p>
            <button
              type="button"
              onClick={() => onOpenModal('contact')}
              className="w-full sm:w-auto min-h-[44px] px-5 rounded-[6px] border border-[#0b5cd5] bg-white hover:bg-[#e7effb]/50 text-[#0b5cd5] font-[500] text-[14px] cursor-pointer transition-colors"
            >
              Ask an engineer →
            </button>
          </div>

          <div className="lg:col-span-8 bg-white border border-[#e8eaed] rounded-[16px] overflow-hidden divide-y divide-[#e8eaed]">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={isOpen ? 'bg-[#f5f8fc]/45 transition-colors' : 'bg-white transition-colors'}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 sm:px-7 py-5 flex items-center justify-between gap-4 text-left cursor-pointer min-h-[60px]"
                  >
                    <span
                      className={`text-[15.5px] sm:text-[17px] font-[500] tracking-[-0.015em] leading-[1.4] ${
                        isOpen ? 'text-[#0b5cd5]' : 'text-[#081e45]'
                      }`}
                    >
                      {item.q}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-[18px] font-[500] transition-colors ${
                        isOpen ? 'bg-[#0b5cd5] text-white' : 'bg-[#e7effb] text-[#0b5cd5]'
                      }`}
                    >
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-7 pb-6 pr-8 sm:pr-12">
                      <p className="text-[14.5px] sm:text-[15px] text-[#4b5563] leading-[1.65]">
                        {item.a}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. FINAL CTA + PARTNER DISCLAIMER */}
      <section className="w-full bg-white px-[20px] py-[64px] min-[810px]:px-[30px] min-[810px]:py-[84px]">
        <div className="max-w-[960px] mx-auto text-center">
          <p className="text-[13px] font-[500] uppercase tracking-[0.08em] text-[#0b5cd5] mb-3">
            Start Your On-Ramp
          </p>
          <h2 className="text-[28px] sm:text-[40px] font-[500] tracking-[-0.03em] leading-[1.15] text-[#081e45] mb-4">
            Ready to see what Tailscale looks like on your existing network?
          </h2>
          <p className="text-[16px] text-[#4b5563] max-w-[600px] mx-auto leading-[1.6] mb-7">
            Tell our engineers what firewalls, site links, and cloud environments you run today. We will map out the design, timeline, and licensing for your environment.
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onOpenModal('contact')}
              className="w-full sm:w-auto min-h-[48px] px-7 rounded-[6px] bg-[#0b5cd5] hover:bg-[#0952c2] text-white font-[500] text-[15px] cursor-pointer transition-colors"
            >
              Speak to a network engineer →
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('find-out-more')}
              className="w-full sm:w-auto min-h-[48px] px-7 rounded-[6px] border border-[#0b5cd5] bg-white hover:bg-[#f5f8fc] text-[#0b5cd5] font-[500] text-[15px] cursor-pointer transition-colors"
            >
              Request architecture call
            </button>
          </div>
          <p className="mt-10 text-[12px] text-[#6b7280] max-w-[680px] mx-auto leading-[1.6]">
            Optimus Networks designs, deploys, and supports secure network infrastructure for UK organisations and is a Tailscale partner. Tailscale is a trademark of Tailscale Inc.; FortiGate is a trademark of Fortinet, Inc.; MikroTik is a trademark of SIA Mikrotikls. All other names belong to their respective owners.
          </p>
        </div>
      </section>
    </div>
  );
}
