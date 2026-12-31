export const OPTIC_CORE_FEATURES = [
  {
    id: 'monitor',
    title: 'Monitor & Alerting',
    description:
      'See which hosts are up, down or in warning at a glance, and get alerted when that changes.',
  },
  {
    id: 'backup',
    title: 'Configuration Backup',
    description:
      'Scheduled backups with version history and change alerts, and restore in a single touch.',
  },
  {
    id: 'syslog',
    title: 'Syslog Repository',
    description:
      'Vendor-neutral log search and analytics, so engineers can filter and correlate events fast.',
  },
];

export const OPTIC_AUTOMATION_FEATURES = [
  {
    id: 'diagnostics',
    title: 'Triggered Diagnostic Workflows',
    description:
      'Run non-disruptive checks when an alert fires, with the results attached to the alert.',
  },
  {
    id: 'browser',
    title: 'Disposable Web Browser',
    description:
      'Sandboxed SSH, HTTPS, RDP and VNC from the browser, with no saved credentials or history.',
  },
  {
    id: 'compliance',
    title: 'State Compliance',
    description:
      'Check BGP peers, routes and next hops against an approved baseline after every change.',
  },
];

export const OPTIC_HOSTS = [
  { name: 'fw-london-01', role: 'Perimeter Firewall', state: 'up', latency: '4 ms' },
  { name: 'sw-core-01', role: 'Core Distribution', state: 'up', latency: '2 ms' },
  { name: 'ap-floor-03', role: 'Floor 3 Access Point', state: 'down', latency: 'Timeout' },
  { name: 'rtr-edge-02', role: 'Edge WAN Router', state: 'up', latency: '11 ms' },
  { name: 'srv-backup-01', role: 'Replication Host', state: 'up', latency: '3 ms' },
  { name: 'sw-access-04', role: 'Access Switch 04', state: 'warn', latency: '48 ms' },
];

export const OPTIC_CONFIG_VERSIONS = [
  { version: 'Version 22', tag: '(Latest)', timestamp: '16 Dec 2026 · 15:55:12', ok: true },
  { version: 'Version 21', tag: '', timestamp: '15 Dec 2026 · 15:55:08', ok: false, changed: true },
  { version: 'Version 20', tag: '', timestamp: '14 Dec 2026 · 15:55:10', ok: true },
  { version: 'Version 19', tag: '', timestamp: '13 Dec 2026 · 15:55:09', ok: true },
  { version: 'Version 18', tag: '', timestamp: '12 Dec 2026 · 15:55:11', ok: true },
];

export const OPTIC_SYSLOG_ROWS = [
  { date: '2026-12-16', time: '06:33:52', host: 'fw-london-01', level: 'Error' },
  { date: '2026-12-16', time: '06:32:43', host: 'sw-core-01', level: 'Warning' },
  { date: '2026-12-16', time: '06:32:10', host: 'rtr-edge-02', level: 'Notice' },
  { date: '2026-12-16', time: '06:32:08', host: 'ap-floor-03', level: 'Info' },
  { date: '2026-12-16', time: '06:32:08', host: 'sw-access-04', level: 'Notice' },
  { date: '2026-12-16', time: '06:32:06', host: 'fw-london-01', level: 'Info' },
  { date: '2026-12-16', time: '06:32:04', host: 'rtr-edge-02', level: 'Notice' },
];

export const OPTIC_LIFECYCLE_ROWS = [
  { device: 'fw-ldn-01', model: 'FW-100', firmware: '7.0.12', eol: '03/2027', eos: '03/2029' },
  { device: 'sw-core-01', model: 'SW-48X', firmware: '17.9.4', eol: '06/2030', eos: '06/2032' },
  { device: 'sw-access-04', model: 'SW-48P', firmware: '15.2.7', eol: '01/2027', eos: '09/2027' },
  { device: 'rtr-edge-02', model: 'RT-210', firmware: '21.4.3', eol: '11/2029', eos: '11/2031' },
  { device: 'ap-floor-03', model: 'AP-65', firmware: '8.10.1', eol: '08/2028', eos: '08/2030' },
  { device: 'sw-dist-02', model: 'SW-24X', firmware: '17.6.5', eol: '06/2029', eos: '06/2031' },
  { device: 'fw-man-01', model: 'FW-60', firmware: '7.2.8', eol: '09/2029', eos: '09/2031' },
  { device: 'sw-access-07', model: 'SW-48P', firmware: '15.2.7', eol: '01/2027', eos: '09/2027' },
  { device: 'rtr-edge-03', model: 'RT-210', firmware: '21.4.3', eol: '11/2029', eos: '11/2031' },
];

export const OPTIC_CAPABILITY_ROW_1 = [
  { label: 'Triggered Diagnostic Workflows', icon: 'term' },
  { label: 'Custom Dashboards', icon: 'chart' },
  { label: 'Network Path Assurance', icon: 'route' },
  { label: 'PCAP Analysis', icon: 'wave' },
  { label: 'CMDB / Source of Truth', icon: 'db' },
  { label: 'IPAM', icon: 'hash' },
  { label: 'Security CVE & Software Alerts', icon: 'shield' },
  { label: 'Device & System State Compliance', icon: 'check' },
  { label: 'Platform Hardening Recommendations', icon: 'sliders' },
];

export const OPTIC_CAPABILITY_ROW_2 = [
  { label: 'Secure Admin Jump Box', icon: 'lock' },
  { label: 'Local AAA & RADIUS', icon: 'key' },
  { label: 'Client Portal', icon: 'layout' },
  { label: 'Agent Access (MCP)', icon: 'plug' },
  { label: 'Local AI & Usage Controls', icon: 'cpu' },
  { label: 'Anomaly Detection & Correlation', icon: 'activity' },
  { label: 'Adaptive Behavioural Baselines', icon: 'trend' },
  { label: 'Human-in-the-Loop Support (Optimus HiTouch)', icon: 'headset' },
];

export const OPTIC_VENDOR_NAMES = [
  'Cisco',
  'Fortinet',
  'Palo Alto Networks',
  'Juniper Networks',
  'F5',
  'Arista',
  'Ruckus Networks',
  'HPE Aruba Networking',
  'Check Point',
  'MikroTik',
  'Extreme Networks',
  'VMware',
  'Ubiquiti',
  'Tailscale',
  'Starlink',
];

export const OPTIC_ROADMAP_ITEMS = [
  { title: 'Syslog & telemetry', date: 'Jun 8, 2026', status: 'live', detail: 'Centralised syslog and telemetry collection with a live tail, search filtered by host, facility and severity, and rule-based alerts on matching messages.' },
  { title: 'Monitoring & alerting', date: 'Apr 20, 2026', status: 'live', detail: 'SNMP polling and auto-discovery build the device inventory. Availability, threshold and state alerts are routed through notification rules with escalation paths.' },
  { title: 'Configuration backups', date: 'Aug 17, 2026', status: 'live', detail: 'Scheduled configuration pulls with full version history, line-by-line diffs between revisions, and a notification whenever a running config changes.' },
  { title: 'Topology view', date: 'Feb 15, 2027', status: 'progress', detail: 'Device relationships and LLDP/CDP neighbour data held in a topology database and drawn as a live layer 2 and layer 3 network map.' },
  { title: 'Flow analytics', date: 'Mar 22, 2027', status: 'progress', detail: 'NetFlow, IPFIX and sFlow collection with top talkers per interface, conversation breakdowns and baseline traffic profiles.' },
  { title: 'Vulnerability scanning', date: 'Apr 26, 2027', status: 'progress', detail: 'Approved, targeted scans for known vulnerabilities and exposed services, scoped by site, subnet or device group.' },
  { title: 'Lifecycle portal', date: 'May 24, 2027', status: 'progress', detail: 'EoL and EoS dates, firmware versions and a security advisory matrix for every device in the estate.' },
  { title: 'Dashboards', date: 'Jun 21, 2027', status: 'planned', detail: 'Grafana-based dashboards for trends and capacity, generated per site, device group or service, including dashboards created on request through MCP.' },
  { title: 'CMDB & source of truth', date: 'Jul 19, 2027', status: 'planned', detail: 'An authoritative inventory populated from discovery, holding device records, attributes and the relationships between them.' },
  { title: 'State & compliance', date: 'Aug 23, 2027', status: 'planned', detail: 'Scheduled state checks and compliance scoring against golden baselines, pre/post change snapshots, config drift detection and change impact validation.' },
  { title: 'IPAM', date: 'Sep 20, 2027', status: 'planned', detail: 'IP address, prefix and subnet management alongside VLAN and VRF allocation.' },
  { title: 'Secure access gateway', date: 'Oct 18, 2027', status: 'planned', detail: 'Brokered SSH, HTTPS, RDP and VNC access to managed devices with per-asset permissions and full session auditing.' },
  { title: 'Customer portal', date: 'Nov 15, 2027', status: 'planned', detail: 'A central portal with customer-facing dashboards, views and reports, controlled by role-based access.' },
  { title: 'Local AAA & RADIUS', date: 'Jan 17, 2028', status: 'planned', detail: 'Local fallback authentication for network devices, with RADIUS and AD/LDAP integration.' },
  { title: 'On-prem AI insights', date: 'Feb 21, 2028', status: 'planned', detail: 'A locally hosted LLM that explains incidents using correlated evidence, recommends next steps and answers natural-language questions about the network.' },
  { title: 'MCP interface', date: 'Mar 20, 2028', status: 'planned', detail: 'A secured Model Context Protocol server so AI assistants can onboard devices, run queries and manage monitoring, configuration, dashboards and baselines.' },
  { title: 'PCAP analysis', date: 'Apr 17, 2028', status: 'planned', detail: 'Upload approved packet captures for protocol decoding and packet statistics, with AI-assisted interpretation of the results.' },
  { title: 'Path assurance', date: 'May 22, 2028', status: 'planned', detail: 'Reachability, traceroute, latency, jitter and application checks across network paths, plus BGP and BFD session validation.' },
  { title: 'Event correlation', date: 'Jun 19, 2028', status: 'planned', detail: 'Continuous background analysis of syslog, telemetry, config changes and compliance findings to detect anomalies, correlate related events and raise likely root causes.' },
  { title: 'Adaptive baselines', date: 'Jul 24, 2028', status: 'planned', detail: 'Learns normal behaviour per device and interface, builds dynamic operational profiles and flags deviations and emerging trends as the network changes.' },
];

export const OPTIC_SUPPORTED_VENDORS = {
  3: ['3Com'],
  A: [
    'A10 Networks', 'Aaron FM Rebroadcaster', 'ABB UPS', 'Acano OS', 'Accedian AEN', 'Adtran ALM', 'Adtran AOS',
    'ADVA AOS', 'ADVA FSP150CC', 'ADVA FSP150CP', 'ADVA FSP3000 R7', 'ADVA OptiSwitch', 'ADVA OSA', 'Advantech',
    'Aerohive HiveOS', 'Airconsole Server', 'AIX', 'AKCP SensorProbe', 'ALAXALA', 'Albentia AOS9', 'Alcatel OmniPCX',
    'Alcatel-Lucent Enterprise Stellar Wireless OS (AWOS)', 'Alcatel-Lucent OS', 'Alcoma', 'ALGCOM DC UPS',
    'ALGCOM PDU', 'ALGCOM SM', 'Allied Telesis Wireless (TQ)', 'Alliedware', 'Alliedware Plus', 'Allworx VoIP',
    'Alpha Comp@s', 'Alpha CXC HP Controller', 'Alpha CXRC Controller', 'Alpha FXM', 'Alpha Power', 'AlphaCom',
    'Alpine OptoElectronics TDCM-EDFA platform', 'Alta Labs', 'Alta Labs AP', 'AlteonOS', 'Alvarion Breeze', 'Anue',
    'AnyOS', 'APC cPDU', 'APC Environmental Monitoring Unit', 'APC ePDU', 'APC InRow', 'APC Management Module',
    'APC MGE UPS', 'Apex Lynx', 'Apex Plus', 'Apple AirPort', 'Apple OS X', 'Aprisa', 'ApsoluteOS', 'ArbOS',
    'Areca RAID Subsystem', 'Arista EOS', 'Arista MOS', 'Array Networks', 'Arris Apex', 'Arris CMTS',
    'Arris D5 Universal EdgeQAM', 'ARRIS DOCSIS', 'Arris Satellite Receiver', 'Aruba Clearpass', 'Aruba Instant',
    'ArubaOS', 'ArubaOS-CX', 'Ascom', 'Asentria SiteBoss', 'ASRock Rack BMC', 'AsusWRT Merlin', 'Aten PDU',
    'Audiocodes', 'Automatic Transfer Switch', 'Avaya Scopia', 'AvediaPlayer Receivers', 'AvediaStream Encoder',
    'Aviat WTM', 'Avocent', 'Avtech Environment Sensor', 'AXIS Audio Appliances', 'AXIS Network Camera',
    'AXIS Network Document Server',
  ],
  B: [
    'Baicells CPE', 'Barco Clickshare', 'Barracuda Email Security Gateway', 'Barracuda Load Balancer',
    'Barracuda NG Firewall', 'Barracuda Web Application Firewall', 'BATS AATS', 'BDCOM(tm) Software',
    'BDT FlexStor II', 'BDT MultiStak', 'BeagleBoard', 'Benu', 'Bintec Be.IP Plus', 'Bintec Smart Router',
    'Bison Router', 'Bitstream Hyperion', 'BKE', 'BKtel', 'Blade Network Technologies',
    'BladeShelter PDU by PowerTek', 'Blue Coat PacketShaper', 'Blue Coat SSL Visibility', 'Bluecat Networks',
    'BlueCoat ProxySG', 'Bosch IP Camera', 'Broadcom BCM963xx', 'Brocade FabricOS', 'Brocade IronWare',
    'Brocade NOS', 'Brocade ServerIron', 'Brother Printer', 'BTI SA-800', 'Buffalo',
  ],
  C: [
    'C&C Power Commander plus', 'Calix AXOS', 'Calix B6 System', 'Calix EXA', 'Calix Legacy', 'Cambium',
    'Cambium CMM', 'Cambium CMM4', 'Cambium cnMatrix', 'Cambium cnPilot', 'Cambium cnPilot Router',
    'Cambium cnWave60', 'Cambium epmp', 'Cambium PTP 250', 'Cambium PTP 300/500', 'Cambium PTP 600',
    'Cambium PTP 650', 'Cambium PTP 670', 'Cambium PTP 800', 'Canon Printer', 'Carel pCOWeb', 'cdata',
    'Ceragon CeraOS', 'CET TSI Controller', 'Chatsworth PDU', 'Check Point GAiA', 'CheckPoint SecurePlatform',
    'Christie Projector', 'Ciena Reconfigurable Line System', 'Ciena SAOS', 'Ciena Service Delivery Switch',
    'Ciena Waveserver', 'Ciena Z-Series', 'cirpack', 'Cisco ACE', 'Cisco ACS', 'Cisco APIC', 'Cisco ASA',
    'Cisco AsyncOS', 'Cisco BroadWorks', 'Cisco Catalyst 1900', 'Cisco CatOS', 'Cisco EPC', 'Cisco FTD',
    'Cisco FX-OS', 'Cisco Identity Services Engine', 'Cisco Integrated Management Controller',
    'Cisco Intrusion Prevention System', 'Cisco IOS', 'Cisco IOS-XE', 'Cisco IOS-XR', 'Cisco ME1200',
    'Cisco Nexus 3550 Series', 'Cisco NX-OS', 'Cisco ONS', 'Cisco PIX-OS', 'Cisco SAN-OS',
    'Cisco Satellite Receiver', 'Cisco SCE', 'Cisco Services Ready Platform', 'Cisco Small Business',
    'Cisco Unified Communications Manager', 'Cisco Voice Gateway', 'Cisco WAAS', 'Cisco Wireless Access Point',
    'Cisco WLC', 'Citrix Netscaler', 'Comet System Web Sensor', 'Comtrol Industrial Switch',
    'Connection Technology Systems', 'Conteg PDU', 'Controlbox TH-332B', 'CoreOS', 'Corero CMS', 'Coriant TNMS',
    'CradlePoint WiPipe', 'CTC Union', 'Cumulus Linux', 'CXR Networks TS', 'Cyberoam UTM', 'Cyberpower',
  ],
  D: [
    'D-Link Access Point', 'D-Link Switch', 'Dahua NVR', 'Dantel Webmon', 'Dantherm', 'Dasan NOS', 'Datacom',
    'DB7001 - FM Radio Re-Broadcast Receiver', 'DCS', 'dd-wrt', 'DDN Storage', 'Deliberant OS', 'Dell DRAC',
    'Dell EMC Networking OS10 Enterprise', 'Dell Enterprise SONiC', 'Dell EqualLogic', 'Dell FluidFS', 'Dell Laser',
    'Dell Networking OS', 'Dell OpenManage Enterprise Modular', 'Dell PowerConnect', 'Dell PowerVault',
    'Dell Rack PDU', 'Dell Remote Console', 'Dell Storage', 'Dell UPS', 'Delta Orion Controller', 'Delta UPS',
    'Develop Printer', 'DHCPatriot', 'Didactum', 'Digipower', 'Digital China Networks', 'Digital Loggers',
    'DKT Comega', 'DmOS', 'DPS Telecom NetGuardian', 'DragonflyBSD', 'Dragonwave Harmony Enhanced',
    'Dragonwave Horizon Compact', 'Dragonwave Horizon Compact Plus', 'Dragonwave Horizon Duo',
    'Dragonwave Horizon Quantum', 'DrayTek', 'DVB Modulator & Ampiflier', 'DVB-T Transmitter',
    'DXM Operating System',
  ],
  E: [
    'E3 Meter', 'E3 Meter DataConcentrator', 'Eagle-I', 'East', 'Eaton ATS', 'Eaton Matrix', 'Eaton MGE PDU',
    'Eaton PDU', 'Eaton SC200 Controller', 'Eaton SC300 Controller', 'Eaton UPS', 'Ecreso FM Transmitter',
    'EDFA', 'Edgecore', 'EdgeOS', 'EdgeSwitch', 'EDS', 'EfficientIP SOLIDserver', 'Ekinops Optical',
    'Eltek Valere', 'Eltek Valere eNexus', 'Eltek WebPower', 'Eltex', 'Eltex OLT', 'EMC Data Domain',
    'EMC Flare OS', 'EMC Isilon OneFS', 'Emerson Energy System', 'Emerson Netsure', 'endace OSm', 'Endian',
    'EndRun', 'EnGenius Access Point', 'EnGenius Switch', 'enLogic PDU', 'Enterasys', 'EonStor GS DS-3016',
    'Epson Printer', 'Epson Projector', 'Epson Scanner', 'Ericsson 6600 series', 'Ericsson IPOS',
    'Ericsson LG iPECS UCP', 'Ericsson MINI-LINK', 'Ericsson Traffic Node', 'EricssonLG IPECS ES', 'ESP-Home',
    'Etherwan Managed Switch', 'EUROstor RAID Subsystem', 'Exagrid', 'Exalt ExtendAir', 'Exeltech XFERSW',
    'Exinda', 'Extreme Networks XOS', 'ExtremeWiNG',
  ],
  F: [
    'F5 BIG-IP', 'F5 VELOS', 'FiberHome OLT', 'Fibrolan', 'FlexiEdge', 'Force10 FTOS', 'Fortinet FortiAnalyzer',
    'Fortinet FortiGate', 'Fortinet FortiMail', 'Fortinet FortiManager', 'Fortinet FortiSwitch',
    'Fortinet FortiWeb', 'Foundry IronWare', 'FreeBSD', 'Fujitsu Eternus', 'Fujitsu PRIMERGY', 'FS.com Switch',
  ],
  G: ['Garmin', 'Gateprotect', 'Gamatronic', 'Generic Linux', 'Generic SNMP Device', 'Generex CS121', 'Gude PDU'],
  H: [
    'H3C Comware', 'Hirschmann HiOS', 'Hitachi NAS', 'HPE ArubaOS', 'HPE Comware', 'HPE iLO', 'HPE MSA',
    'HPE OneView', 'HPE ProCurve', 'HPE StoreOnce', 'Huawei VRP', 'HW group Poseidon',
  ],
  I: ['IBM AIX', 'IBM IMM', 'IBM Spectrum', 'Infoblox NIOS', 'Intracom', 'IOS XR', 'Ipfire', 'Ixos'],
  J: ['Janitza UMG', 'Juniper Junos OS', 'Juniper Junos Evolved', 'Juniper ScreenOS'],
  K: ['Kemp LoadMaster', 'Kentix', 'Kerio Control', 'Konica Minolta', 'Kyocera Printer'],
  L: ['Lancom LCOS', 'Lantronix', 'Lenovo XClarity', 'Liebert UPS', 'Linksys', 'Linux', 'LSI Storage'],
  M: [
    'McAfee', 'Mellanox Onyx', 'Meraki Cloud', 'Microchip SyncServer', 'Microsoft Windows', 'MikroTik RouterOS',
    'MikroTik SwOS', 'Mitel', 'Moxa', 'MRV OptiDriver',
  ],
  N: [
    'NEC Univerge', 'Neptune', 'NetApp', 'NetBotz Environment Sensor', 'NetBSD', 'NetElastic Flex BNG',
    'Netgear ProSafe', 'NetMan Plus', 'NetModule', 'Netonix', 'NetScaler SD-WAN', 'Network Management Unit',
    'Nexans', 'Nimble OS', 'Nokia 1830 PSS', 'NOKIA ISAM', 'Nokia SR Linux', 'Nokia SR OS (TiMOS)',
    'Nokia Wavence', 'Novell Netware', 'NRG Printer', 'NTI', 'Nutanix AOS', 'nVent SpectraCool', 'NVT Phybridge',
  ],
  O: [
    'OKI Printer', 'Omnitron iConverter', 'OneAccess', 'Open Access Netspire', 'Open-E', 'OpenBSD', 'Opengear',
    'Opengear Lighthouse', 'OpenIndiana', 'OpenSystems', 'OpenWrt', 'OPNsense', 'Oracle ILOM', 'Orolia SecureSync',
    'Orvaldi UPS', 'Overture Hatteras DSLAM',
  ],
  P: [
    'Packet Power Enterprise Gateway', 'Packetflux SiteMonitor', 'Packetflux SiteMonitor Base 3', 'Packetlight',
    'Panasonic KX-NS Series', 'PanDacom', 'Panduit PDU', 'PanOS', 'Papouch QUIDO', 'Papouch TME',
    'Paradyne (by Zhone)', 'Patton SmartNode', 'PBI Digital Decoder', 'PBN', 'PBN P2P CP100 Series Platform',
    'Pegasus', 'Pepwave', 'Perle', 'pfSense', 'Pica8 OS', 'PIKTIME OBA', 'Ping only', 'PK700', 'PLANET',
    'Planet Media Converter Chassis', 'Polycom Videoconferencing System', 'Positron Access Solutions GAM',
    'Powercode BMU', 'PowerWalker UPS', 'PowerWalker VFI', 'Prime Infrastructure', 'Prisma SD-WAN',
    'Procera Networks', 'PROFline SFD FM Receiver', 'Proxim', 'proxmox pve', 'Pulse Secure', 'Pure Storage',
  ],
  Q: ['QNAP TurboNAS', 'QTECH', 'Quanta', 'QuantaStor', 'Quantum'],
  R: [
    'R&S NC LANCOM Unified Firewall', 'RAD RICi', 'Radlan', 'RADWIN', 'Raisecom ROAP', 'Raisecom ROS',
    'Rajant Breadcrumb', 'Raritan EMX', 'Raritan KVM', 'Raritan PDU', 'RAy', 'RAy3', 'RDP EcoSDN', 'RecoveryOS',
    'Red Lion Sixnet', 'Redback Networks SmartEdge', 'Redlion N-Tron', 'Ribbon GSX', 'Ribbon SBC',
    'Ribbon/ECI Apollo', 'Ricoh Printer', 'Riedel MediorNet', 'Rittal CMC', 'Rittal CMC III PU',
    'Rittal IT Chiller', 'Rittal LCP', 'Rittal LCP DX Chiller', 'Riverbed', 'RNX UPDU', 'Rohde & Schwarz',
    'Rubrik', 'Ruckus Wireless HotZone', 'Ruckus Wireless SmartZone', 'Ruckus Wireless Unleashed',
    'Ruckus Wireless ZoneDirector', 'Ruijie Networks',
  ],
  S: [
    'SAF CFM', 'SAF Integra B', 'SAF Integra E', 'SAF Integra W', 'SAF Integra X', 'SAF Tehnika', 'Sagem ADR IONOS',
    'Samlex Inverter', 'Samsung Printer', 'Sangoma Vega', 'Savin Printer', 'Schleifenbauer PDU5',
    'Schleifenbauer SPDM', 'Schneider Modicon', 'Schneider PowerLogic', 'SCS KS', 'SEH', 'Sensatronics EM1',
    'Sensatronics ITTM', 'ServersCheck', 'ServerTech Sentry3', 'ServerTech Sentry4', 'Sharp Printer',
    'SIAE Alfoplus 80HD', 'Siemens Ruggedcom Switches (ROS)', 'Siemens SCALANCE', 'Siklu MultiHaul Terragraph',
    'Siklu Wireless', 'Silver Peak VXOA', 'Sinetica UPS', 'Skyhigh Secure Web Gateway', 'SM-OS', 'SmartByte',
    'SmartOptics DCP-M Series', 'SmartOptics M-Series', 'SmartOptics T-Series', 'snr', 'SNR OLT', 'snr-erd',
    'Socomec Net Vision', 'Socomec PDU', 'Socomec UPS', 'Software Appliance', 'Solid Optics EDFAMUX', 'SonicWALL',
    'Sophos UTM Firewall', 'Sophos XG', 'Stormshield NS-BSD', 'Stulz GMBH Klimatechnik', 'Sub10 Systems',
    'Sun OpenSolaris', 'Sun Solaris', 'SuperCap Energy', 'Supermicro BMC', 'Supermicro Switch', 'Supervyse OpenBMC',
    'Symbol AP', 'SyncServer', 'Synology DSM',
  ],
  T: [
    'Tachyon', 'Tailyn', 'Tait Infra93 Series', 'Tait TN Admin OS', 'Tandberg Magnum', 'technicolor TG MediaAcces',
    'Tegile IntelliFlash', 'Telco Systems BiNOS', 'Telco Systems BiNOX', 'Teldat', 'TelePresence Codec',
    'TelePresence Conductor', 'Teleste Luminato', 'Teltonika OTD Series', 'Teltonika RutOS',
    'Teltonika RutOS RUTM Series', 'Teltonika RutOS RUTX Series', 'Teltonika WitchOS', 'TeraCom',
    'Teradici PCoIP', 'Terra', 'Thomson DOCSIS Cable Modem', 'Thomson Speedtouch', 'TM2000A', 'Tomato',
    'TopVision', 'Toshiba Printer', 'Toshiba RemotEye4', 'Toshiba RemotEye5', 'TP-Link JetStream',
    'TP-Link Switch', 'Transition', 'Tranzeo', 'TRENDnet Switch', 'Tripp Lite PowerAlert',
    'TrippLite console server', 'TrueNAS', 'TrueNAS-SCALE', 'TSC Printer', 'Tycon Systems TPDIN',
  ],
  U: [
    'Ubiquiti AirFiber', 'Ubiquiti AirFiber 60', 'Ubiquiti AirFiber LTU', 'Ubiquiti AirOS', 'Ubiquiti Edgepower',
    'Ubiquiti UniFi', 'Ubiquoss PON', 'Ucopia', 'UFiber', 'UHP Networks VSAT Terminal', 'ULAF+', 'UniPing',
    'UTAX Printer',
  ],
  V: [
    'V-Solution', 'Vanguard ApplicationsWare', 'Venturi Wireless', 'Versa Operating System',
    'Vertiv Avocent MergePoint Unity', 'Vertiv PDU', 'Video Communication Server', 'Viprinux', 'Viptela',
    'Vivotek Camera', 'VMware ESXi', 'VMware SD-WAN', 'VMware vCenter', 'Volius', 'Voltronic ATS', 'Voswall',
    'VS Device', 'Vubiq Networks', 'Vutlan', 'Vyatta', 'VyOS',
  ],
  W: [
    'Watchguard Fireware', 'Waystream iBOS', 'Web-Thermo-Hygrometer', 'WebPower', 'WebPower-smart2',
    'West Mountain RMCU', 'Westermo WeOS', 'WIS Bridge', 'Wiseway UPS adapter', 'WISI Tangram', 'WTI CONSOLE',
    'WTI MPC', 'WTI POWER',
  ],
  X: ['Xerox Printer', 'Xirrus ArrayOS'],
  Z: [
    'ZebraNet', 'Zhone MXK', 'Zmtel Greenpacket', 'ZscalerOS', 'ZTE ZXA10', 'ZTE ZXR10', 'ZXDSL', 'ZyXEL AC',
    'ZyXEL DSLAM', 'ZyXEL Ethernet Switch', 'ZyXEL IES MSAN', 'ZyXEL IES-5000 DSLAM', 'ZyXEL NWA',
    'ZyXEL Prestige', 'ZyXEL USG', 'ZyXEL ZyWALL', 'Zyxel Zyxelwlc',
  ],
};

export const OPTIC_ONBOARDING_STEPS = [
  {
    num: 1,
    title: 'Build the server',
    description:
      'Single VM on your own hypervisor, placed on a segregated network behind your firewall.',
  },
  {
    num: 2,
    title: 'Enable access',
    description:
      'SNMP, SSH and syslog are permitted between the appliance and the devices you choose.',
  },
  {
    num: 3,
    title: 'Deploy Optic',
    description:
      'We install the monitoring stack and Optic goes and discovers the devices it can reach.',
  },
];
