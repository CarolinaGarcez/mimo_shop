const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const POLAR_LIMIT = 89.999;
const VECTOR_EPSILON = 1e-12;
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

function normalizeDegrees(degrees) {
  return ((degrees % 360) + 360) % 360;
}

function parseUtcInstant(value) {
  const match = typeof value === 'string' && /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?Z$/.exec(value);
  if (!match) return null;
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return null;
  const parsed = new Date(timestamp);
  const [, year, month, day, hour, minute, second] = match;
  if (parsed.getUTCFullYear() !== Number(year) || parsed.getUTCMonth() + 1 !== Number(month)
    || parsed.getUTCDate() !== Number(day) || parsed.getUTCHours() !== Number(hour)
    || parsed.getUTCMinutes() !== Number(minute) || parsed.getUTCSeconds() !== Number(second)) return null;
  return { timestamp, date: parsed };
}

function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function norm(vector) {
  return Math.hypot(...vector);
}

function invalid(instantUtc, status, warning) {
  return { valid: false, instantUtc, status, warnings: warning ? [warning] : [] };
}

function zodiac(longitude) {
  const index = Math.floor(longitude / 30);
  const sign = SIGNS[index];
  return {
    sign: sign.name,
    signIndex: index,
    degreesInSign: longitude - index * 30,
    element: sign.element,
    modality: sign.modality,
  };
}

/** Build a geometric tropical ascendant calculator from the local Astronomy Engine API. */
export function createAscendantService(engine = globalThis.Astronomy) {
  if (typeof engine?.SiderealTime !== 'function' || typeof engine?.MakeTime !== 'function' || typeof engine?.e_tilt !== 'function') {
    throw new TypeError('Astronomy Engine sidereal-time and obliquity functions must be loaded before creating the ascendant service.');
  }

  function calculateAscendant({ instantUtc, latitude, longitude, timeKnown = true, timeResolutionSeconds = 0 } = {}) {
    if (timeKnown === false) return invalid(instantUtc, 'unknown-time', 'O ascendente depende do instante exato e não é calculado quando o horário de nascimento é desconhecido.');
    if (typeof latitude !== 'number' || !Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      return invalid(instantUtc, 'invalid-latitude', 'Latitude deve ser um número entre -90° e +90°; norte é positivo e sul é negativo.');
    }
    if (typeof longitude !== 'number' || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      return invalid(instantUtc, 'invalid-longitude', 'Longitude deve ser um número entre -180° e +180°; leste é positivo e oeste é negativo.');
    }
    if (typeof timeResolutionSeconds !== 'number' || !Number.isFinite(timeResolutionSeconds) || timeResolutionSeconds < 0 || timeResolutionSeconds > 3600) {
      return invalid(instantUtc, 'invalid-time-resolution', 'A resolução do horário deve estar entre 0 e 3600 segundos.');
    }
    const parsed = parseUtcInstant(instantUtc);
    if (!parsed) return invalid(instantUtc, 'invalid-utc-instant', 'Informe um instante ISO 8601 UTC válido, terminado em Z.');
    if (Math.abs(latitude) >= POLAR_LIMIT) {
      return invalid(instantUtc, 'polar-coordinate-degenerate', `Latitude igual ou superior a ${POLAR_LIMIT}° em módulo não permite definir com confiabilidade o meridiano local para esta operação.`);
    }

    let gastHours;
    let obliquityDegrees;
    try {
      const astroTime = engine.MakeTime(parsed.date);
      gastHours = engine.SiderealTime(astroTime);
      obliquityDegrees = engine.e_tilt(astroTime).tobl;
    } catch {
      return invalid(instantUtc, 'unsupported-astronomical-date', 'Astronomy Engine não conseguiu representar esta data.');
    }
    if (!Number.isFinite(gastHours) || !Number.isFinite(obliquityDegrees) || obliquityDegrees <= 0 || obliquityDegrees >= 90) {
      return invalid(instantUtc, 'invalid-astronomical-parameters', 'Tempo sideral ou obliquidade fora do domínio físico esperado.');
    }

    const thetaDegrees = normalizeDegrees(gastHours * 15 + longitude);
    const theta = thetaDegrees * DEG2RAD;
    const phi = latitude * DEG2RAD;
    const epsilon = obliquityDegrees * DEG2RAD;

    // Equatorial-of-date unit normals to the local horizon and ecliptic planes.
    const horizonNormal = [Math.cos(phi) * Math.cos(theta), Math.cos(phi) * Math.sin(theta), Math.sin(phi)];
    const eclipticNormal = [0, -Math.sin(epsilon), Math.cos(epsilon)];
    const intersection = cross(horizonNormal, eclipticNormal);
    const intersectionNorm = norm(intersection);
    if (!Number.isFinite(intersectionNorm) || intersectionNorm <= VECTOR_EPSILON) {
      return invalid(instantUtc, 'degenerate-horizon-ecliptic-intersection', 'O horizonte e a eclíptica são paralelos ou quase paralelos neste instante; não há interseção única confiável.');
    }
    const candidates = intersection.map((component) => component / intersectionNorm);
    const eastDirection = [-Math.sin(theta), Math.cos(theta), 0];
    const eastProjection = dot(candidates, eastDirection);
    if (Math.abs(eastProjection) <= VECTOR_EPSILON) {
      return invalid(instantUtc, 'ambiguous-eastern-intersection', 'A interseção está no limite norte/sul do horizonte e não define um cruzamento oriental único.');
    }
    const easternPoint = eastProjection > 0 ? candidates : candidates.map((component) => -component);

    // Invert the ecliptic-to-equatorial rotation about the date's x/equinox axis.
    const eclipticX = easternPoint[0];
    const eclipticY = easternPoint[1] * Math.cos(epsilon) + easternPoint[2] * Math.sin(epsilon);
    const eclipticLongitude = normalizeDegrees(Math.atan2(eclipticY, eclipticX) * RAD2DEG);
    if (!Number.isFinite(eclipticLongitude)) return invalid(instantUtc, 'calculation-error', 'A geometrical intersection did not yield a finite ecliptic longitude.');

    // The UI accepts HH:mm. Treat that value as minute-resolution: if the
    // interval represented by the displayed minute crosses a sign boundary,
    // do not present a single sign or its degree as certain.
    if (timeResolutionSeconds > 0) {
      const halfResolutionMs = timeResolutionSeconds * 500;
      const edgeSigns = [-halfResolutionMs, halfResolutionMs].map((delta) => {
        const edge = calculateAscendant({
          instantUtc: new Date(parsed.timestamp + delta).toISOString(),
          latitude,
          longitude,
        });
        return edge.valid ? edge.sign : null;
      });
      const possibleSigns = [...new Set(edgeSigns.filter(Boolean))];
      if (possibleSigns.length > 1) {
        const base = zodiac(eclipticLongitude);
        const orderedSigns = [edgeSigns[0], base.sign, edgeSigns[1]].filter((sign, index, values) => sign && values.indexOf(sign) === index);
        return {
          valid: false,
          status: 'uncertain-sign-boundary',
          reason: 'time-resolution-crosses-sign-boundary',
          body: 'ascendant',
          instantUtc: parsed.date.toISOString(),
          coordinate: 'eastern-intersection-geocentric-tropical-ecliptic-of-date',
          longitude: eclipticLongitude,
          sign: null,
          signIndex: null,
          degreesInSign: null,
          element: null,
          modality: null,
          possibleSigns: orderedSigns,
          timeResolutionSeconds,
          warnings: [`A resolução informada de ${timeResolutionSeconds} segundos atravessa uma divisa zodiacal do ascendente; nenhum signo ou grau único foi confirmado.`],
        };
      }
    }

    const warnings = [];
    if (Math.abs(latitude) > 66.56) warnings.push('Latitude dentro da região polar: os signos podem ascender por períodos muito curtos, retrogradar ou mudar abruptamente; valide com cuidado.');
    warnings.push('A geometria usa GAST e obliquidade verdadeira da data fornecidos por Astronomy Engine; não aplica refração atmosférica.');
    return {
      valid: true,
      status: 'valid',
      body: 'ascendant',
      instantUtc: parsed.date.toISOString(),
      coordinate: 'eastern-intersection-geocentric-tropical-ecliptic-of-date',
      longitude: eclipticLongitude,
      ...zodiac(eclipticLongitude),
      greenwichApparentSiderealTimeHours: gastHours,
      localApparentSiderealTimeDegrees: thetaDegrees,
      trueObliquityDegrees: obliquityDegrees,
      easternProjection: Math.abs(eastProjection),
      warnings,
    };
  }

  return Object.freeze({ calculateAscendant });
}
