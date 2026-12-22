const SIGNS = Object.freeze([
  { name: 'Áries', element: 'Fogo', modality: 'Cardinal' },
  { name: 'Touro', element: 'Terra', modality: 'Fixa' },
  { name: 'Gêmeos', element: 'Ar', modality: 'Mutável' },
  { name: 'Câncer', element: 'Água', modality: 'Cardinal' },
  { name: 'Leão', element: 'Fogo', modality: 'Fixa' },
  { name: 'Virgem', element: 'Terra', modality: 'Mutável' },
  { name: 'Libra', element: 'Ar', modality: 'Cardinal' },
  { name: 'Escorpião', element: 'Água', modality: 'Fixa' },
  { name: 'Sagitário', element: 'Fogo', modality: 'Mutável' },
  { name: 'Capricórnio', element: 'Terra', modality: 'Cardinal' },
  { name: 'Aquário', element: 'Ar', modality: 'Fixa' },
  { name: 'Peixes', element: 'Água', modality: 'Mutável' },
]);

const BODY_CONFIG = Object.freeze({
  sun: { sampleMinutes: 30, source: 'SunPosition' },
  moon: { sampleMinutes: 20, source: 'EclipticGeoMoon' },
});
// Largest angular difference observed against the pinned JPL Horizons audit set,
// with a small margin. This is a caution band, not a formal accuracy bound.
export const SIGN_BOUNDARY_CAUTION_DEGREES = 0.0011;

export function normalizeLongitude(longitude) {
  if (!Number.isFinite(longitude)) return null;
  return ((longitude % 360) + 360) % 360;
}

export function classifyZodiac(longitude) {
  const normalizedLongitude = normalizeLongitude(longitude);
  if (normalizedLongitude === null) return null;
  const signIndex = Math.floor(normalizedLongitude / 30);
  const sign = SIGNS[signIndex];
  return {
    sign: sign.name,
    signIndex,
    longitude: normalizedLongitude,
    degreesInSign: normalizedLongitude - signIndex * 30,
    element: sign.element,
    modality: sign.modality,
  };
}

function parseUtcInstant(instantUtc) {
  const match = typeof instantUtc === 'string' && /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?Z$/.exec(instantUtc);
  if (!match) return null;
  const [, yearText, monthText, dayText, hourText, minuteText, secondText] = match;
  const timestamp = Date.parse(instantUtc);
  if (!Number.isFinite(timestamp)) return null;
  const date = new Date(timestamp);
  if (date.getUTCFullYear() !== Number(yearText) || date.getUTCMonth() + 1 !== Number(monthText) || date.getUTCDate() !== Number(dayText)
    || date.getUTCHours() !== Number(hourText) || date.getUTCMinutes() !== Number(minuteText) || date.getUTCSeconds() !== Number(secondText)) return null;
  return timestamp;
}

function angleAt(engine, body, timestamp) {
  const date = new Date(timestamp);
  const coordinates = body === 'sun'
    ? engine.SunPosition(date)
    : engine.EclipticGeoMoon(date);
  return normalizeLongitude(body === 'sun' ? coordinates.elon : coordinates.lon);
}

function invalidResult(body, instantUtc, status, warning) {
  return { valid: false, body, instantUtc, status, warnings: warning ? [warning] : [] };
}

function calculate(engine, body, instantUtc) {
  const timestamp = parseUtcInstant(instantUtc);
  if (timestamp === null) return invalidResult(body, instantUtc, 'invalid-utc-instant', 'Informe um instante ISO 8601 válido em UTC, terminado em Z.');
  const longitude = angleAt(engine, body, timestamp);
  if (!Number.isFinite(longitude)) return invalidResult(body, instantUtc, 'calculation-error', 'A efeméride não retornou uma longitude finita.');
  const classification = classifyZodiac(longitude);
  const nearestBoundaryIndex = Math.round(longitude / 30);
  const boundaryLongitude = normalizeLongitude(nearestBoundaryIndex * 30);
  const boundaryDistance = Math.abs(((longitude - boundaryLongitude + 540) % 360) - 180);
  if (boundaryDistance <= SIGN_BOUNDARY_CAUTION_DEGREES) {
    const nextSignIndex = nearestBoundaryIndex % 12;
    const previousSignIndex = (nextSignIndex + 11) % 12;
    return {
      valid: false,
      body,
      instantUtc: new Date(timestamp).toISOString(),
      status: 'uncertain-sign-boundary',
      reason: 'near-sign-boundary',
      coordinate: 'geocentric-apparent-ecliptic-of-date',
      longitude,
      sign: null,
      signIndex: null,
      degreesInSign: null,
      element: null,
      modality: null,
      possibleSigns: [ZODIAC_SIGNS[previousSignIndex].name, ZODIAC_SIGNS[nextSignIndex].name],
      sourceFunction: BODY_CONFIG[body].source,
      warnings: [`A longitude está a ${boundaryDistance.toFixed(6)}° de um limite zodiacal; a comparação com referências independentes encontrou classificações diferentes nesta faixa. O signo fica incerto (faixa cautelar de ${SIGN_BOUNDARY_CAUTION_DEGREES}°).`],
    };
  }
  return {
    valid: true,
    body,
    instantUtc: new Date(timestamp).toISOString(),
    status: 'valid',
    coordinate: 'geocentric-apparent-ecliptic-of-date',
    longitude,
    ...classification,
    sourceFunction: BODY_CONFIG[body].source,
    warnings: [],
  };
}

function signedAngularDelta(from, to) {
  return ((to - from + 540) % 360) - 180;
}

function findBoundaryTime(engine, body, leftTime, rightTime, leftUnwrapped, boundary) {
  let left = leftTime;
  let right = rightTime;
  const leftLongitude = angleAt(engine, body, left);
  for (let iteration = 0; iteration < 48 && right - left > 250; iteration += 1) {
    const middle = Math.floor((left + right) / 2);
    const middleLongitude = angleAt(engine, body, middle);
    const middleUnwrapped = leftUnwrapped + signedAngularDelta(leftLongitude, middleLongitude);
    if ((middleUnwrapped < boundary) === (leftUnwrapped < boundary)) left = middle;
    else right = middle;
  }
  return Math.floor((left + right) / 2);
}

function analyzeInterval(engine, body, startUtc, endUtcExclusive, sampleMinutes) {
  const start = Date.parse(startUtc);
  const end = Date.parse(endUtcExclusive);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end) return null;
  const step = sampleMinutes * 60_000;
  const sampleTimes = [start];
  for (let time = start + step; time < end; time += step) sampleTimes.push(time);
  sampleTimes.push(end - 1);

  const samples = [];
  let previousUnwrapped = null;
  for (const timestamp of sampleTimes) {
    const longitude = angleAt(engine, body, timestamp);
    const unwrapped = previousUnwrapped === null ? longitude : previousUnwrapped + signedAngularDelta(samples.at(-1).longitude, longitude);
    samples.push({ timestamp, longitude, unwrapped });
    previousUnwrapped = unwrapped;
  }

  const transitions = [];
  const possibleSigns = new Set();
  for (let index = 0; index < samples.length; index += 1) {
    const sample = samples[index];
    possibleSigns.add(classifyZodiac(sample.longitude).sign);
    if (index === 0) continue;
    const previous = samples[index - 1];
    const low = Math.min(previous.unwrapped, sample.unwrapped);
    const high = Math.max(previous.unwrapped, sample.unwrapped);
    const firstBoundary = Math.floor(low / 30) + 1;
    const lastBoundary = Math.floor(high / 30);
    for (let boundaryIndex = firstBoundary; boundaryIndex <= lastBoundary; boundaryIndex += 1) {
      const boundary = boundaryIndex * 30;
      if (boundary <= low || boundary > high) continue;
      const transitionMs = findBoundaryTime(engine, body, previous.timestamp, sample.timestamp, previous.unwrapped, boundary);
      const before = classifyZodiac(angleAt(engine, body, Math.max(start, transitionMs - 1000))).sign;
      const after = classifyZodiac(angleAt(engine, body, Math.min(end - 1, transitionMs + 1000))).sign;
      if (before !== after) {
        possibleSigns.add(before);
        possibleSigns.add(after);
        transitions.push({
          from: before,
          to: after,
          boundaryLongitude: normalizeLongitude(boundary),
          approximateUtc: new Date(transitionMs).toISOString(),
          searchResolutionMilliseconds: 1000,
        });
      }
    }
  }
  return { possibleSigns: [...possibleSigns], transitions };
}

export function createCelestialPositionService(engine = globalThis.Astronomy) {
  if (typeof engine?.SunPosition !== 'function' || typeof engine?.EclipticGeoMoon !== 'function') {
    throw new TypeError('Astronomy Engine must be loaded before creating the celestial position service.');
  }

  function getSunPosition(instantUtc) {
    return calculate(engine, 'sun', instantUtc);
  }

  function getMoonPosition(instantUtc) {
    return calculate(engine, 'moon', instantUtc);
  }

  function getPossibleSignsForLocalDay(body, dayIntervals) {
    if (!BODY_CONFIG[body] || !dayIntervals?.valid || !Array.isArray(dayIntervals.intervals) || dayIntervals.intervals.length === 0) {
      return { valid: false, body, status: 'invalid-local-day-intervals', possibleSigns: [], transitions: [], warnings: ['Forneça os intervalos UTC válidos retornados pelo conversor de fuso.'] };
    }
    const possibleSigns = new Set();
    const transitions = [];
    for (const interval of dayIntervals.intervals) {
      const analyzed = analyzeInterval(engine, body, interval.startUtc, interval.endUtcExclusive, BODY_CONFIG[body].sampleMinutes);
      if (!analyzed) return { valid: false, body, status: 'invalid-local-day-intervals', possibleSigns: [], transitions: [], warnings: ['Um intervalo UTC do dia local é inválido.'] };
      analyzed.possibleSigns.forEach((sign) => possibleSigns.add(sign));
      transitions.push(...analyzed.transitions);
    }
    const signs = SIGNS.map(({ name }) => name).filter((name) => possibleSigns.has(name));
    return {
      valid: true,
      body,
      status: signs.length > 1 ? 'uncertain-sign-transition' : 'single-sign',
      possibleSigns: signs,
      transitions,
      samplingIntervalMinutes: BODY_CONFIG[body].sampleMinutes,
      warnings: signs.length > 1 ? ['O horário desconhecido abrange uma ou mais mudanças de signo; todos os signos possíveis são apresentados.'] : [],
    };
  }

  return Object.freeze({ getSunPosition, getMoonPosition, getPossibleSignsForLocalDay });
}

export const ZODIAC_SIGNS = SIGNS;
