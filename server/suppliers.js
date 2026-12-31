import https from 'node:https';
import http from 'node:http';
import tls from 'node:tls';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const INTERMEDIATE_CA_PATH = path.join(__dirname, 'certs', 'letsencrypt-intermediates.pem');
const SAMPLES_PATH = path.join(__dirname, 'elite-1.2.4-samples.json');
const ELITE_API_VERSION = '1.2.4';

export const FTTP_CODE_TO_TIER = {
  FTTP16030: '160/30',
  FTTP33050: '330/50',
  FTTP55075: '550/75',
  FTTP1000115: '1000/115',
  FTTP1800120: '1800/120',
};

export const TIER_ORDER = ['160/30', '330/50', '550/75', '1000/115', '1800/120'];

const CONTRACT_TERM_MAP = {
  OneMonth: 1,
  TwelveMonths: 12,
  TwentyFourMonths: 24,
  ThirtySixMonths: 36,
};

let eliteHttpsAgent = null;
let cachedSamples = null;

function getEliteHttpsAgent() {
  if (eliteHttpsAgent) return eliteHttpsAgent;
  const extraCerts = fs.existsSync(INTERMEDIATE_CA_PATH)
    ? fs
        .readFileSync(INTERMEDIATE_CA_PATH, 'utf8')
        .match(/-----BEGIN CERTIFICATE-----.*?-----END CERTIFICATE-----/gs) || []
    : [];
  eliteHttpsAgent = new https.Agent({
    ca: [...tls.rootCertificates, ...extraCerts],
    rejectUnauthorized: true,
    family: 4,
    keepAlive: true,
    keepAliveMsecs: 30000,
    maxSockets: 20,
  });
  return eliteHttpsAgent;
}

function loadSampleResponses() {
  if (cachedSamples) return cachedSamples;
  if (!fs.existsSync(SAMPLES_PATH)) return {};
  cachedSamples = JSON.parse(fs.readFileSync(SAMPLES_PATH, 'utf8'));
  return cachedSamples;
}

function normalizeEliteOrigin(baseUrl) {
  const raw = String(baseUrl || 'https://api.elite.net.uk').trim().replace(/\/+$/, '');
  return raw.replace(/\/api\/v[0-9.]+$/i, '');
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function eliteRequest(urlStr, headers, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const isHttps = u.protocol === 'https:';
    const lib = isHttps ? https : http;
    const req = lib.request(
      u,
      {
        method: 'GET',
        headers,
        agent: isHttps ? getEliteHttpsAgent() : undefined,
        timeout: timeoutMs,
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => {
          body += chunk;
        });
        res.on('end', () => {
          resolve({
            status: res.statusCode || 0,
            ok: (res.statusCode || 0) >= 200 && (res.statusCode || 0) < 300,
            headers: res.headers || {},
            text: body,
          });
        });
      }
    );
    req.on('timeout', () => {
      req.destroy(new Error(`Request timed out after ${timeoutMs}ms`));
    });
    req.on('error', reject);
    req.end();
  });
}

export function normalizePostcode(pc) {
  return (pc || '').toUpperCase().replace(/\s+/g, '').trim();
}

export function formatPostcode(pc) {
  const clean = normalizePostcode(pc);
  if (clean.length <= 3) return clean;
  return `${clean.slice(0, -3)} ${clean.slice(-3)}`;
}

function formatEliteAddressLine(raw) {
  if (!raw) return '';
  if (typeof raw.fullAddress === 'string' && raw.fullAddress.trim()) return raw.fullAddress.trim();
  const a = raw.address && typeof raw.address === 'object' ? raw.address : raw;
  const street = [
    a.thoroughfareNumber ?? a.buildingNumber,
    a.thoroughfareName || a.street || a.line1,
  ]
    .map((p) => (p === null || p === undefined ? '' : String(p).trim()))
    .filter(Boolean)
    .join(' ');

  const parts = [
    a.organisationName || a.organizationName || a.companyName,
    a.subPremises || a.subBuildingName || a.subBuilding,
    a.premisesName || a.buildingName,
    street,
    a.locality || a.dependentLocality || a.line2,
    a.postTown || a.town,
  ]
    .map((p) => (p === null || p === undefined ? '' : String(p).trim()))
    .filter(Boolean);

  return Array.from(new Set(parts)).join(', ');
}

export function parseEliteAddressList(data, fallbackPostcode = '') {
  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.addresses)
    ? data.addresses
    : Array.isArray(data?.data)
    ? data.data
    : Array.isArray(data?.results)
    ? data.results
    : [];

  return list
    .map((item) => {
      const refObj = item.addressReference && typeof item.addressReference === 'object'
        ? item.addressReference
        : item;
      const addrObj = item.address && typeof item.address === 'object' ? item.address : item;
      const rawQualifier = refObj.qualifier ?? item.qualifier ?? item.matchLevel ?? item.addressQualifier ?? null;
      const qualifier = rawQualifier ? String(rawQualifier).trim() : null;
      const addressReferenceNumber = String(
        refObj.addressReferenceNumber ?? item.addressReferenceNumber ?? item.addressKey ?? ''
      ).trim();
      const districtCode = String(refObj.districtCode ?? item.districtCode ?? item.district ?? '').trim();
      const uprn = refObj.uprn ?? item.uprn ?? null;
      const fullAddress = formatEliteAddressLine(item);
      const postcode = formatPostcode(addrObj.postCode || addrObj.postcode || item.postcode || fallbackPostcode);

      return {
        addressReferenceNumber,
        districtCode,
        uprn: uprn ? String(uprn) : null,
        qualifier,
        fullAddress,
        postcode,
      };
    })
    // Brief v2 Section 3: list only entries whose addressReference.qualifier is "Gold"
    .filter(
      (a) =>
        a.qualifier &&
        a.qualifier.toLowerCase() === 'gold' &&
        a.addressReferenceNumber &&
        a.districtCode &&
        a.fullAddress
    );
}

function extractContractTerms(product) {
  const options = Array.isArray(product?.productOptions) ? product.productOptions : [];
  const termOpt = options.find(
    (o) => o.code === 'ContractTerm' || /contract\s*term/i.test(String(o.name || ''))
  );
  if (!termOpt || !Array.isArray(termOpt.values)) {
    return [1, 12, 24, 36];
  }
  const mapped = termOpt.values
    .map((v) => CONTRACT_TERM_MAP[v?.name] ?? Number(v?.name))
    .filter((n) => [1, 12, 24, 36].includes(n));
  return mapped.length > 0 ? Array.from(new Set(mapped)).sort((a, b) => a - b) : [1, 12, 24, 36];
}

function extractAppointmentRequirement(product) {
  const reqs = Array.isArray(product?.requirements) ? product.requirements : [];
  const appt = reqs.find((r) => String(r.name || '').toLowerCase() === 'appointment');
  return appt?.value || 'Required';
}

function formatSpeedPair(bottomRaw, topRaw) {
  const cleanNum = (val) => String(val || '').replace(/Mbit\/s/i, '').trim();
  const b = cleanNum(bottomRaw);
  const t = cleanNum(topRaw);
  if (b && t) return b === t ? `${b} Mbit/s` : `${b}–${t} Mbit/s`;
  if (t) return `${t} Mbit/s`;
  if (b) return `${b} Mbit/s`;
  return null;
}

export function parseEliteAvailabilityResponse(rawData) {
  const availabilityReference = rawData?.availabilityReference || null;
  const remainingChecksRaw = rawData?.remainingAvailabilityChecks || null;
  const remainingAvailabilityChecks = remainingChecksRaw
    ? {
        remaining: Number(remainingChecksRaw.remaining),
        periodTotal: Number(remainingChecksRaw.periodTotal || 1000),
      }
    : null;

  const accessLines = (Array.isArray(rawData?.accessLines) ? rawData.accessLines : []).map((l) => ({
    accessLineId: l.accessLineId || null,
    serviceType: l.serviceType || 'Unknown',
    lineType: l.lineType || 'Unknown',
    last2Digits: l.last2Digits ?? null,
  }));

  const hasWorkingAccessLine = accessLines.some(
    (l) => String(l.lineType || '').toLowerCase() === 'workingline'
  );

  // Brief v2 Section 3: Any availabilityInformation.messages[] with severity Error or Critical -> treat as failed
  const infoMessages = Array.isArray(rawData?.availabilityInformation?.messages)
    ? rawData.availabilityInformation.messages
    : [];
  const errorMessages = infoMessages.filter((m) =>
    ['error', 'critical'].includes(String(m?.severity || '').toLowerCase())
  );

  if (errorMessages.length > 0) {
    return {
      outcome: 'error',
      failedCheck: true,
      technology: null,
      errorMessages: errorMessages.map((m) => ({
        severity: m.severity,
        category: m.category || 'General',
        description: m.description || 'Availability check returned an error.',
      })),
      availabilityReference,
      remainingAvailabilityChecks,
      accessLines,
      hasWorkingAccessLine,
      hasOnt: false,
      ontDetails: [],
      installType: null,
      packages: [],
      availableTiers: [],
      allowedTerms: [],
      productsOrderable: [],
      readyForServiceDate: null,
      sogeaEstimate: null,
      fttpLineDetails: rawData?.lineDetails?.fttp || null,
      unorderableGroups: [],
      otherTechnologies: [],
    };
  }

  const groups = Array.isArray(rawData?.broadbandGroups) ? rawData.broadbandGroups : [];

  // Log any group where products exist but every product has isOrderable === false
  const unorderableGroups = [];
  for (const g of groups) {
    const prods = Array.isArray(g?.products) ? g.products : [];
    if (prods.length > 0 && prods.every((p) => p.isOrderable !== true)) {
      unorderableGroups.push({
        broadbandType: g.broadbandType,
        isOrderableDescription:
          g.isOrderableDescription ||
          prods.map((p) => p.isOrderableDescription).filter(Boolean).join('; ') ||
          'All products isOrderable == false',
      });
    }
  }

  // Extract ONT details from top-level ontDetails or installationLines[].ontDetail
  const ontMap = new Map();
  for (const ont of Array.isArray(rawData?.ontDetails) ? rawData.ontDetails : []) {
    if (ont?.reference || ont?.serialNumber) {
      const key = `${ont.reference || ''}:${ont.serialNumber || ''}`;
      ontMap.set(key, {
        reference: ont.reference || null,
        serialNumber: ont.serialNumber || null,
        ports: Array.isArray(ont.ports) ? ont.ports : [],
      });
    }
  }

  const fttpGroup = groups.find((g) => String(g?.broadbandType || '').toUpperCase() === 'FTTP');
  const orderableFttpProducts = (fttpGroup?.products || []).filter((p) => p.isOrderable === true);

  if (ontMap.size === 0) {
    for (const p of orderableFttpProducts) {
      for (const il of p.installationLines || []) {
        if (il?.ontDetail && (il.ontDetail.reference || il.ontDetail.serialNumber)) {
          const key = `${il.ontDetail.reference || ''}:${il.ontDetail.serialNumber || ''}`;
          ontMap.set(key, {
            reference: il.ontDetail.reference || null,
            serialNumber: il.ontDetail.serialNumber || null,
            ports: Array.isArray(il.ontDetail.ports) ? il.ontDetail.ports : [],
          });
        }
      }
    }
  }

  const ontDetails = Array.from(ontMap.values());
  const hasOnt = ontDetails.length > 0;

  // 1. Check Full Fibre (FTTP) first
  const fttpPackages = [];
  for (const tier of TIER_ORDER) {
    const prod = orderableFttpProducts.find((p) => FTTP_CODE_TO_TIER[p.productCode] === tier);
    if (!prod) continue;
    const is1800 = tier === '1800/120';
    // Brief v2: Migrate pricing applies to 160/30 through 1000/115 only; 1800/120 is always a New install.
    const tierInstallType = is1800 ? 'New install' : hasOnt ? 'Migrate' : 'New install';
    const installationLineTypes = Array.from(
      new Set((prod.installationLines || []).map((il) => il.type).filter(Boolean))
    );
    fttpPackages.push({
      tier,
      technology: 'FTTP',
      productCode: prod.productCode,
      productName: prod.productName,
      installType: tierInstallType,
      contractTerms: extractContractTerms(prod),
      appointmentRequired: extractAppointmentRequirement(prod),
      allowedAppointmentTypes: Array.isArray(prod.allowedAppointmentTypes)
        ? prod.allowedAppointmentTypes
        : ['Standard'],
      minimumActivationDate: prod.minimumActivationDate || null,
      installationLineTypes,
    });
  }

  if (fttpPackages.length > 0) {
    const allowedTerms = Array.from(
      new Set(fttpPackages.flatMap((p) => p.contractTerms))
    ).sort((a, b) => a - b);
    const allOrderableFttpCodes = orderableFttpProducts.map((p) => p.productCode).filter(Boolean);

    return {
      outcome: 'available',
      failedCheck: false,
      technology: 'FTTP',
      packages: fttpPackages,
      availableTiers: fttpPackages.map((p) => p.tier),
      allowedTerms,
      productsOrderable: allOrderableFttpCodes,
      hasOnt,
      ontDetails,
      installType: fttpPackages[0].installType,
      readyForServiceDate: rawData?.lineDetails?.fttp?.readyDate || null,
      fttpLineDetails: rawData?.lineDetails?.fttp || null,
      sogeaEstimate: null,
      accessLines,
      hasWorkingAccessLine,
      availabilityReference,
      remainingAvailabilityChecks,
      unorderableGroups,
      otherTechnologies: [],
    };
  }

  // 2. Check SoGEA second (only when no orderable FTTP packages exist)
  const sogeaGroup = groups.find((g) => String(g?.broadbandType || '').toUpperCase() === 'SOGEA');
  const orderableSogeaProducts = (sogeaGroup?.products || []).filter((p) => p.isOrderable === true);
  const sogea8020 = orderableSogeaProducts.find((p) => p.productCode === 'SOGEA8020');

  if (sogea8020) {
    const installationLineTypes = Array.from(
      new Set((sogea8020.installationLines || []).map((il) => il.type).filter(Boolean))
    );
    const hasExistingLine = installationLineTypes.includes('ExistingLine');
    // Brief v2: SoGEA setup: ExistingLine -> Migrate, NewLine only -> New install. Fibre-box rule does not apply to SoGEA.
    const sogeaInstallType = hasExistingLine ? 'Migrate' : 'New install';

    const sogeaLine = rawData?.lineDetails?.sogea || {};
    const downloadRange = formatSpeedPair(
      sogeaLine.rangeADownstreamBottomSpeed,
      sogeaLine.rangeADownstreamTopSpeed
    );
    const uploadRange = formatSpeedPair(
      sogeaLine.rangeAUpstreamBottomSpeed,
      sogeaLine.rangeAUpstreamTopSpeed
    );

    const sogeaEstimate = {
      rag: sogeaLine.rag || null,
      downloadBottom: sogeaLine.rangeADownstreamBottomSpeed || null,
      downloadTop: sogeaLine.rangeADownstreamTopSpeed || null,
      uploadBottom: sogeaLine.rangeAUpstreamBottomSpeed || null,
      uploadTop: sogeaLine.rangeAUpstreamTopSpeed || null,
      downloadRange,
      uploadRange,
      mdfSiteName: sogeaLine.mdfSiteName || null,
      bandwidthMeasure: sogeaLine.bandwidthMeasure || null,
      summaryText: downloadRange
        ? `Estimated ${downloadRange} download at this address`
        : 'Speed estimate pending line check',
    };

    const sogeaPkg = {
      tier: 'SoGEA 80/20',
      technology: 'SOGEA',
      productCode: sogea8020.productCode,
      productName: sogea8020.productName,
      installType: sogeaInstallType,
      contractTerms: extractContractTerms(sogea8020),
      appointmentRequired: extractAppointmentRequirement(sogea8020),
      allowedAppointmentTypes: Array.isArray(sogea8020.allowedAppointmentTypes)
        ? sogea8020.allowedAppointmentTypes
        : ['Standard'],
      minimumActivationDate: sogea8020.minimumActivationDate || null,
      installationLineTypes,
    };

    return {
      outcome: 'available',
      failedCheck: false,
      technology: 'SOGEA',
      packages: [sogeaPkg],
      availableTiers: ['SoGEA 80/20'],
      allowedTerms: sogeaPkg.contractTerms,
      productsOrderable: orderableSogeaProducts.map((p) => p.productCode).filter(Boolean),
      hasOnt: false,
      ontDetails: [],
      hasExistingSogeaLine: hasExistingLine,
      installType: sogeaInstallType,
      readyForServiceDate: rawData?.lineDetails?.fttp?.readyDate || null,
      fttpLineDetails: rawData?.lineDetails?.fttp || null,
      sogeaEstimate,
      accessLines,
      hasWorkingAccessLine,
      availabilityReference,
      remainingAvailabilityChecks,
      unorderableGroups,
      otherTechnologies: [],
    };
  }

  // 3. FTTP Planned (readyDate present when no FTTP/SoGEA product is orderable)
  const readyDate = rawData?.lineDetails?.fttp?.readyDate || null;
  if (readyDate) {
    return {
      outcome: 'planned',
      failedCheck: false,
      technology: null,
      packages: [],
      availableTiers: [],
      allowedTerms: [],
      productsOrderable: [],
      hasOnt,
      ontDetails,
      installType: null,
      readyForServiceDate: readyDate,
      fttpLineDetails: rawData?.lineDetails?.fttp || null,
      sogeaEstimate: null,
      accessLines,
      hasWorkingAccessLine,
      availabilityReference,
      remainingAvailabilityChecks,
      unorderableGroups,
      otherTechnologies: groups.map((g) => g.broadbandType).filter(Boolean),
    };
  }

  // 4. Neither FTTP nor SoGEA -> callback form (log SOTAP/FTTC if present, never show to customer)
  const otherTechnologies = groups.map((g) => ({
    broadbandType: g.broadbandType,
    products: (g.products || []).map((p) => p.productCode).filter(Boolean),
    sotapSpeed: rawData?.lineDetails?.sotap?.speed || null,
    fttcTopSpeed: rawData?.lineDetails?.fttc?.rangeADownstreamTopSpeed || null,
  }));

  return {
    outcome: 'not_available',
    failedCheck: false,
    technology: null,
    packages: [],
    availableTiers: [],
    allowedTerms: [],
    productsOrderable: [],
    hasOnt,
    ontDetails,
    installType: null,
    readyForServiceDate: null,
    fttpLineDetails: rawData?.lineDetails?.fttp || null,
    sogeaEstimate: null,
    accessLines,
    hasWorkingAccessLine,
    availabilityReference,
    remainingAvailabilityChecks,
    unorderableGroups,
    otherTechnologies,
  };
}

export class EliteSupplierAdapter {
  constructor({ baseUrl, user, pass }) {
    this.name = 'elite';
    this.origin = normalizeEliteOrigin(baseUrl || 'https://api.elite.net.uk');
    this.user = user || '';
    this.pass = pass || '';
  }

  getHeaders() {
    const auth = Buffer.from(`${this.user}:${this.pass}`).toString('base64');
    return {
      Authorization: `Basic ${auth}`,
      Accept: 'application/json',
      'Elite-Api-Version': ELITE_API_VERSION,
    };
  }

  async testDatetime() {
    if (!this.user || !this.pass) {
      throw new Error('Elite API credentials are not configured on the server.');
    }
    const url = `${this.origin}/api/v1/tools/datetime`;
    const res = await eliteRequest(url, this.getHeaders(), 10000);
    if (!res.ok) {
      throw new Error(`Elite /tools/datetime failed (${res.status}): ${res.text.slice(0, 200)}`);
    }
    try {
      return JSON.parse(res.text);
    } catch {
      return { raw: res.text.trim() };
    }
  }

  async lookupAddresses(postcode) {
    if (!this.user || !this.pass) {
      throw new Error('Elite API credentials are not configured on the server.');
    }
    const clean = normalizePostcode(postcode);
    const url = `${this.origin}/api/v1/address/openreach?postcode=${encodeURIComponent(clean)}`;
    const res = await eliteRequest(url, this.getHeaders(), 15000);
    if (res.status === 404) {
      return [];
    }
    if (!res.ok) {
      throw new Error(`Elite address lookup failed (${res.status}): ${res.text.slice(0, 200)}`);
    }
    const data = JSON.parse(res.text);
    return parseEliteAddressList(data, postcode);
  }

  async checkAvailability({ districtCode, addressReferenceNumber, cli = '' }) {
    if (!this.user || !this.pass) {
      throw new Error('Elite API credentials are not configured on the server.');
    }
    const url =
      `${this.origin}/api/v1.2.4/broadband/availability` +
      `?cli=${encodeURIComponent(cli)}` +
      `&districtCode=${encodeURIComponent(districtCode)}` +
      `&addressReferenceNumber=${encodeURIComponent(addressReferenceNumber)}`;

    // Brief v2: allow 60-second timeout; retry once after 5 seconds on 500 or timeout
    let lastError = null;
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        const res = await eliteRequest(url, this.getHeaders(), 60000);
        if (res.status >= 500 && attempt === 1) {
          await sleep(5000);
          continue;
        }
        if (!res.ok) {
          throw new Error(`Elite availability lookup failed (${res.status}): ${res.text.slice(0, 250)}`);
        }
        const data = JSON.parse(res.text);
        return parseEliteAvailabilityResponse(data);
      } catch (err) {
        lastError = err;
        const isRetryable =
          /timed out|50\d|ECONNRESET|ETIMEDOUT|socket hang up/i.test(String(err.message || ''));
        if (attempt === 1 && isRetryable) {
          await sleep(5000);
          continue;
        }
        throw err;
      }
    }
    throw lastError || new Error('Elite availability lookup failed.');
  }
}

const SAMPLE_ADDRESS_DIRECTORY = [
  {
    postcode: 'CW122NX',
    sampleKey: 'the_oaks_CW122NX_A00030029784_MR',
    addressReference: {
      addressReferenceNumber: 'A00030029784',
      districtCode: 'MR',
      uprn: null,
      qualifier: 'Gold',
    },
    address: {
      organisationName: null,
      subPremises: null,
      premisesName: 'The Oaks',
      thoroughfareNumber: null,
      thoroughfareName: 'Shellow Lane',
      locality: 'Gawsworth',
      postTown: 'Macclesfield',
      postCode: 'CW12 2NX',
    },
  },
  {
    postcode: 'CW122NX',
    sampleKey: 'gawsworth_business_court_CW122NX_A01020504049_MR',
    addressReference: {
      addressReferenceNumber: 'A01020504049',
      districtCode: 'MR',
      uprn: null,
      qualifier: 'Gold',
    },
    address: {
      organisationName: 'Gawsworth Business Court',
      subPremises: null,
      premisesName: 'Shellow Farm',
      thoroughfareNumber: null,
      thoroughfareName: 'Shellow Lane',
      locality: 'Gawsworth',
      postTown: 'Congleton',
      postCode: 'CW12 2NX',
    },
  },
  {
    postcode: 'SN47GH',
    sampleKey: 'SN47GH_PickeringsHire_A15103908206_SS',
    addressReference: {
      addressReferenceNumber: 'A15103908206',
      districtCode: 'SS',
      uprn: null,
      qualifier: 'Gold',
    },
    address: {
      organisationName: 'Pickerings Hire Ltd',
      subPremises: null,
      premisesName: null,
      thoroughfareNumber: null,
      thoroughfareName: null,
      locality: null,
      postTown: 'Swindon',
      postCode: 'SN4 7GH',
    },
  },
  {
    postcode: 'CW95BS',
    sampleKey: 'CW95BS_EdwardMellor_10HighSt_A15098770287_MR',
    addressReference: {
      addressReferenceNumber: 'A15098770287',
      districtCode: 'MR',
      uprn: null,
      qualifier: 'Gold',
    },
    address: {
      organisationName: 'Edward Mellor',
      subPremises: null,
      premisesName: null,
      thoroughfareNumber: '10',
      thoroughfareName: 'High Street',
      locality: null,
      postTown: 'Northwich',
      postCode: 'CW9 5BS',
    },
  },
  {
    postcode: 'CV93LZ',
    sampleKey: 'CV93LZ_ElmsFarm_A00035581642_EM',
    addressReference: {
      addressReferenceNumber: 'A00035581642',
      districtCode: 'EM',
      uprn: null,
      qualifier: 'Gold',
    },
    address: {
      organisationName: null,
      subPremises: null,
      premisesName: 'Elms Farm',
      thoroughfareNumber: null,
      thoroughfareName: null,
      locality: null,
      postTown: 'Atherstone',
      postCode: 'CV9 3LZ',
    },
  },
  {
    postcode: 'M193AB',
    sampleKey: 'M193AB_EdwardMellor_918StockportRd_A00027052050_MR',
    addressReference: {
      addressReferenceNumber: 'A00027052050',
      districtCode: 'MR',
      uprn: null,
      qualifier: 'Gold',
    },
    address: {
      organisationName: 'Edward Mellor',
      subPremises: null,
      premisesName: null,
      thoroughfareNumber: '918',
      thoroughfareName: 'Stockport Road',
      locality: 'Levenshulme',
      postTown: 'Manchester',
      postCode: 'M19 3AB',
    },
  },
  {
    postcode: 'DE127JW',
    sampleKey: 'DE127JW_PickeringsHeadOffice_A15107400700_EM',
    addressReference: {
      addressReferenceNumber: 'A15107400700',
      districtCode: 'EM',
      uprn: null,
      qualifier: 'Gold',
    },
    address: {
      organisationName: 'Pickerings Hire Head Office',
      subPremises: null,
      premisesName: 'Ashby Road',
      thoroughfareNumber: null,
      thoroughfareName: null,
      locality: 'Measham',
      postTown: 'Swadlincote',
      postCode: 'DE12 7JW',
    },
  },
  {
    postcode: 'DE127JW',
    sampleKey: 'DE127JW_PickeringsPlant_Floor001Room_A15106033232_EM',
    addressReference: {
      addressReferenceNumber: 'A15106033232',
      districtCode: 'EM',
      uprn: null,
      qualifier: 'Gold',
    },
    address: {
      organisationName: 'Pickerings Plant Ltd',
      subPremises: 'Floor 001-Room Com',
      premisesName: null,
      thoroughfareNumber: null,
      thoroughfareName: null,
      locality: 'Measham',
      postTown: 'Swadlincote',
      postCode: 'DE12 7JW',
    },
  },
  {
    postcode: 'E182DY',
    sampleKey: 'E182DY_A00022691725_LN',
    addressReference: {
      addressReferenceNumber: 'A00022691725',
      districtCode: 'LN',
      uprn: null,
      qualifier: 'Gold',
    },
    address: {
      organisationName: null,
      subPremises: null,
      premisesName: null,
      thoroughfareNumber: '39',
      thoroughfareName: 'Malford Grove',
      locality: 'South Woodford',
      postTown: 'London',
      postCode: 'E18 2DY',
    },
  },
];

// Real Elite 1.2.4 captured dataset adapter (uses exact Dec 3-4, 2026 Openreach responses)
export class SampleEliteAdapter {
  constructor() {
    this.name = 'elite_sample_124';
  }

  async lookupAddresses(postcode) {
    const clean = normalizePostcode(postcode);
    const matching = SAMPLE_ADDRESS_DIRECTORY.filter((item) => item.postcode === clean);
    return parseEliteAddressList(matching, postcode);
  }

  async checkAvailability({ districtCode, addressReferenceNumber }) {
    const samples = loadSampleResponses();
    const entry = SAMPLE_ADDRESS_DIRECTORY.find(
      (item) =>
        item.addressReference.addressReferenceNumber === addressReferenceNumber &&
        item.addressReference.districtCode === districtCode
    );
    if (!entry || !samples[entry.sampleKey]?.response) {
      throw new Error(
        `No captured Elite 1.2.4 sample response for ${districtCode}/${addressReferenceNumber}`
      );
    }
    return parseEliteAvailabilityResponse(samples[entry.sampleKey].response);
  }
}

export function getSupplierAdapter(settings) {
  const mode = settings?.supplierMode || 'elite';
  if (mode === 'elite') {
    return new EliteSupplierAdapter({
      baseUrl: settings?.eliteBaseUrl || 'https://api.elite.net.uk',
      user: process.env.ELITE_API_USER,
      pass: process.env.ELITE_API_PASS,
    });
  }
  return new SampleEliteAdapter();
}
