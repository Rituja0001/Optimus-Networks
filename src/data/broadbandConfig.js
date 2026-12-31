export const UK_POSTCODE_REGEX = /^[A-Za-z]{1,2}[0-9][A-Za-z0-9]?\s*[0-9][A-Za-z]{2}$/;

export const ROUTER_IMAGE_URL =
  'https://framerusercontent.com/images/OWVbR5m69gRl6MQe0KPbYODKhM.png?width=940&height=788';

export const ADDON_ROUTER_IMAGE_URL =
  'https://cdn.mikrotik.com/web-assets/rb_images/2671_lg.webp';

export const TIER_DESCRIPTIONS = {
  '160/30': 'Perfect for small offices and everyday cloud use',
  '330/50': 'Great for growing teams, VoIP and video calls',
  '550/75': 'Smooth for busy offices and multi-user cloud apps',
  '1000/115': 'Built for large teams and fast file transfers',
  '1800/120': 'Our fastest tier for heavy cloud and multi-site operations',
  'SoGEA 80/20': 'Superfast broadband over copper line (up to 80 Mbit/s down, 20 up)',
};

export const PROVIDERS_LIST = [
  'BT',
  'Sky',
  'TalkTalk',
  'Plusnet',
  'Vodafone',
  'EE',
  'Zen',
  'Virgin Media',
  'Hyperoptic',
  'Other',
];

export const FEATURES_BENEFITS = [
  {
    title: '24/7 Human Support',
    description:
      'Direct access to UK-based network engineers around the clock—no scripted call centres when your business needs help.',
    icon: 'https://framerusercontent.com/images/EwKhmahQfywiOxWp8jI2con9k.svg?width=48&height=48',
  },
  {
    title: 'WiFi 7 Router',
    description:
      'Pre-configured by our engineers before dispatch so your office is online and secure the moment you plug it in.',
    icon: 'https://framerusercontent.com/images/NrzGzxSmMulv36Vz7HdpATmsUY.svg?width=48&height=48',
  },
  {
    title: 'Ultrafast Speeds',
    description:
      'Pure full fibre (FTTP) directly to your premises with speeds from 160 Mbps up to 1800 Mbps and zero data caps.',
    icon: 'https://framerusercontent.com/images/ZhWwIw7P1WK02OV8yhezQDJat0M.svg?width=48&height=48',
  },
  {
    title: 'Block Unwanted Websites',
    description:
      'Built-in DNS and content filtering options keep staff protected from malicious domains and unwanted traffic.',
    icon: 'https://framerusercontent.com/images/lv7zwWUMhBsfZ6rxt29aeGPM.svg?width=48&height=48',
  },
  {
    title: 'Monthly Rolling Contracts',
    description:
      'Flexible 1-month rolling contracts with no long-term lock-in, tailored for growing businesses.',
    icon: 'https://framerusercontent.com/images/8SQRhBQYqdH1Fb4tq76kBd3DX8.svg?width=48&height=48',
  },
  {
    title: '5G Backup Options',
    description:
      'Automatic multi-network 5G failover across Three, Vodafone, O2 and EE so your office stays connected.',
    icon: 'https://framerusercontent.com/images/Ba0nd1xyqPfM0aAWqk1DwMlKffw.svg?width=48&height=48',
  },
  {
    title: 'Service Requests',
    description:
      'Static IP allocations, router policy changes, and line faults raised and managed end-to-end by our team.',
    icon: 'https://framerusercontent.com/images/FN48wBIZbOranuWrElfCVQE.svg?width=48&height=48',
  },
  {
    title: 'Dedicated TAM',
    description:
      'A named Technical Account Manager who understands your estate and coordinates Openreach works around you.',
    icon: 'https://framerusercontent.com/images/jCEII6EcwxLQzkhH3lbWeUhg8c.svg?width=48&height=48',
  },
  {
    title: 'Reporting and Reviews',
    description:
      'Clear visibility on line uptime, throughput, and support tickets with proactive capacity reviews.',
    icon: 'https://framerusercontent.com/images/jo7UO3mFvIa7pUJAYNCdffdAUM.svg?width=48&height=48',
  },
];

export const BROADBAND_FAQS = [
  {
    question: 'What exactly is full fibre broadband?',
    answer:
      "Full fibre, also known as FTTP (fibre to the premises), runs a fibre-optic cable all the way from the exchange into your building. With no copper anywhere on the line, it's faster, more reliable and far less affected by distance or bad weather than older connections.",
  },
  {
    question: 'Will my connection be full fibre all the way?',
    answer:
      'Our full fibre plans run directly into your premises over Openreach FTTP infrastructure. Availability depends on your exact address—pop your postcode into our availability checker above and we will confirm instantly what is available.',
  },
  {
    question: 'Do I need an engineer visit if we already have a fibre box?',
    answer:
      'If our address check detects an existing Openreach ONT (fibre box) at your premises, we can usually migrate your line without an engineer visit and apply the migrate setup fee.',
  },
  {
    question: 'Is there a limit on how much data we can use?',
    answer:
      'No. All of our business broadband plans come with unlimited usage and no data caps.',
  },
  {
    question: 'How is full fibre (FTTP) different from ADSL and FTTC?',
    answer:
      'ADSL uses copper telephone lines the whole way, typically topping out around 24 Mbps.\nFTTC (fibre to the cabinet) runs fibre to your street cabinet, then copper for the last stretch, giving speeds up to around 80 Mbps.\nFTTP (full fibre) runs fibre directly into your premises, delivering speeds up to 1800 Mbps with far faster uploads and consistent performance.',
  },
];

export function formatGBP(amount) {
  return `£${Number(amount || 0).toFixed(2)}`;
}

export function formatTermLabel(term) {
  const num = Number(term);
  if (num === 1) return 'Monthly Rolling';
  return `${num} months`;
}

export function parseTier(tier) {
  const s = String(tier || '');
  if (/^sogea/i.test(s)) {
    return {
      down: '80 Mbps',
      up: '20 Mbps',
      slug: 'sogea-80-20',
      isSogea: true,
    };
  }
  const [downRaw = '', upRaw = ''] = s.split('/');
  return {
    down: downRaw ? `${downRaw} Mbps` : tier,
    up: upRaw ? `${upRaw} Mbps` : '',
    slug: s.replace('/', '-'),
    isSogea: false,
  };
}

export function formatPackageTitle(tier) {
  if (/^sogea/i.test(String(tier || ''))) return 'SoGEA 80/20';
  return `Full Fibre ${tier}`;
}

export function formatActivationShort(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return String(isoStr);
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
}

export function normalizeTierFromQuery(param) {
  if (!param) return '';
  const s = String(param).trim();
  if (/^sogea[-_\s]?80[-_/]?20$/i.test(s)) {
    return 'SoGEA 80/20';
  }
  return s.replace('-', '/');
}
