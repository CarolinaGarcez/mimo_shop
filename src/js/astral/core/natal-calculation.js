import { findLoadedCity, validateManualLocation } from '../services/city-data.js';

const INVALID_BODY_NAMES = ['sun', 'moon', 'ascendant'];

function unavailableBody(name, reason, warning) {
  return {
    body: name,
    valid: false,
    status: 'unavailable',
    reason,
    longitude: null,
    degreesInSign: null,
    sign: null,
    element: null,
    modality: null,
    possibleSigns: [],
    transitions: [],
    warnings: warning ? [warning] : [],
  };
}

function validationFailure(code, message, field) {
  return { code, message, ...(field ? { field } : {}) };
}

function isValidCivilDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [, year, month, day] = match.map(Number);
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function isValidCivilTime(value) {
  if (typeof value !== 'string') return false;
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
  if (!match) return false;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = Number(match[3] ?? 0);
  return hour <= 23 && minute <= 59 && second <= 59;
}

function invalidResponse(errors, location = null) {
  return {
    status: 'invalid',
    completeness: 'none',
    valid: false,
    location,
    time: { known: null, status: 'unavailable', utc: null, options: [] },
    sun: unavailableBody('sun', 'invalid-input'),
    moon: unavailableBody('moon', 'invalid-input'),
    ascendant: unavailableBody('ascendant', 'invalid-input'),
    uncertainties: [],
    errors,
    limitations: [],
  };
}

function createLocationRecord(source, location) {
  if (source === 'catalog') {
    return {
      source,
      cityId: location.id,
      city: location.name,
      region: location.admin1 || null,
      country: location.country,
      countryCode: location.countryCode,
      latitude: location.latitude,
      longitude: location.longitude,
      timeZone: location.timeZone,
    };
  }
  return {
    source,
    cityId: null,
    city: null,
    region: null,
    country: null,
    countryCode: null,
    latitude: location.latitude,
    longitude: location.longitude,
    timeZone: location.timeZone,
  };
}

function summarizeCandidateResults(bodyName, results, utcOptions) {
  const bodyResults = results.map((result) => result[bodyName]);
  const signs = [...new Set(bodyResults.flatMap((result) => result.valid ? [result.sign] : (result.possibleSigns ?? [])))];
  const allValid = bodyResults.every((result) => result.valid);
  const signCertain = allValid && signs.length === 1;
  const base = {
    body: bodyName,
    valid: false,
    status: 'uncertain',
    reason: 'ambiguous-local-time',
    longitude: null,
    degreesInSign: null,
    sign: signCertain ? signs[0] : null,
    element: signCertain ? bodyResults.find((result) => result.sign === signs[0])?.element ?? null : null,
    modality: signCertain ? bodyResults.find((result) => result.sign === signs[0])?.modality ?? null : null,
    possibleSigns: signs,
    transitions: [],
    warnings: ['O horário local possui mais de um instante UTC possível; as posições exatas dependem da opção escolhida.'],
    options: utcOptions.map((timeOption, index) => ({
      utc: timeOption.utc,
      offset: timeOption.offset,
      isDaylightSaving: timeOption.isDaylightSaving,
      ...(bodyResults[index].valid ? {
        longitude: bodyResults[index].longitude,
        degreesInSign: bodyResults[index].degreesInSign,
        sign: bodyResults[index].sign,
        element: bodyResults[index].element,
        modality: bodyResults[index].modality,
      } : { status: bodyResults[index].status, ...(bodyResults[index].possibleSigns?.length ? { possibleSigns: bodyResults[index].possibleSigns } : {}) }),
    })),
  };
  if (!allValid) base.warnings.push('Uma ou mais opções UTC não produziram resultado astronômico disponível.');
  return base;
}

function bodyFromDayRange(name, dayResult) {
  if (!dayResult.valid) return unavailableBody(name, dayResult.status, dayResult.warnings?.[0]);
  const possibleSigns = dayResult.possibleSigns ?? [];
  const sign = possibleSigns.length === 1 ? possibleSigns[0] : null;
  const signIndex = sign ? ({
    Áries: 0, Touro: 1, Gêmeos: 2, Câncer: 3, Leão: 4, Virgem: 5,
    Libra: 6, Escorpião: 7, Sagitário: 8, Capricórnio: 9, Aquário: 10, Peixes: 11,
  })[sign] : null;
  const elements = ['Fogo', 'Terra', 'Ar', 'Água'];
  const modalities = ['Cardinal', 'Fixa', 'Mutável'];
  return {
    body: name,
    valid: false,
    status: 'uncertain',
    reason: 'unknown-time',
    longitude: null,
    degreesInSign: null,
    sign,
    element: signIndex === null ? null : elements[signIndex % 4],
    modality: signIndex === null ? null : modalities[signIndex % 3],
    possibleSigns,
    transitions: dayResult.transitions ?? [],
    samplingIntervalMinutes: dayResult.samplingIntervalMinutes,
    warnings: [
      'O instante de nascimento é desconhecido; não existe uma longitude ou grau único para o dia.',
      ...(dayResult.warnings ?? []),
    ],
  };
}

export function createNatalCalculationService({ cityDataService, timeZoneConverter, celestialPositionService, ascendantService } = {}) {
  if (typeof cityDataService?.loadCountry !== 'function') throw new TypeError('A local city data service is required.');
  if (typeof timeZoneConverter?.convertLocalDateTime !== 'function' || typeof timeZoneConverter?.getUtcIntervalsForLocalDay !== 'function') {
    throw new TypeError('A historical time zone converter is required.');
  }
  if (typeof celestialPositionService?.getSunPosition !== 'function' || typeof celestialPositionService?.getMoonPosition !== 'function'
    || typeof celestialPositionService?.getPossibleSignsForLocalDay !== 'function') throw new TypeError('A celestial position service is required.');
  if (typeof ascendantService?.calculateAscendant !== 'function') throw new TypeError('An ascendant service is required.');

  async function resolveLocation(input) {
    const location = input?.location;
    if (location?.source === 'catalog') {
      const countryCode = String(location.countryCode ?? '').toUpperCase();
      if (!/^[A-Z]{2}$/.test(countryCode) || location.cityId === undefined || location.cityId === null || String(location.cityId).trim() === '') {
        return { error: validationFailure('INVALID_CITY_SELECTION', 'Selecione uma cidade válida do catálogo.', 'location') };
      }
      let cities;
      try {
        cities = await cityDataService.loadCountry(countryCode);
      } catch {
        return { error: validationFailure('CITY_CATALOG_UNAVAILABLE', 'Não foi possível carregar o catálogo local de cidades.', 'location') };
      }
      const city = findLoadedCity(cities, location.cityId);
      if (!city || city.countryCode !== countryCode) return { error: validationFailure('INVALID_CITY_SELECTION', 'A cidade selecionada não pertence ao catálogo local informado.', 'location') };
      if (!Number.isFinite(city.latitude) || !Number.isFinite(city.longitude) || typeof city.timeZone !== 'string') {
        return { error: validationFailure('INVALID_CITY_RECORD', 'O registro local da cidade não contém coordenadas e fuso válidos.', 'location') };
      }
      return { value: createLocationRecord('catalog', city) };
    }

    if (location?.source === 'manual') {
      const checked = validateManualLocation(location);
      if (!checked.valid) return { error: validationFailure('INVALID_MANUAL_LOCATION', checked.error, 'location') };
      return { value: createLocationRecord('manual', checked) };
    }
    return { error: validationFailure('LOCATION_REQUIRED', 'Informe uma cidade selecionada do catálogo ou coordenadas manuais válidas.', 'location') };
  }

  function calculateAtUtc(instantUtc, location) {
    const sun = celestialPositionService.getSunPosition(instantUtc);
    const moon = celestialPositionService.getMoonPosition(instantUtc);
    const ascendant = ascendantService.calculateAscendant({
      instantUtc,
      latitude: location.latitude,
      longitude: location.longitude,
      timeResolutionSeconds: 60,
    });
    return { sun, moon, ascendant };
  }

  async function calculate(input = {}) {
    const date = String(input.date ?? '');
    const timeUnknown = input.timeUnknown === true;
    const initialErrors = [];
    if (!isValidCivilDate(date)) {
      initialErrors.push(validationFailure('INVALID_DATE', 'Informe uma data de nascimento no formato AAAA-MM-DD.', 'date'));
    }
    if (!timeUnknown && !isValidCivilTime(input.time)) {
      initialErrors.push(validationFailure('INVALID_TIME', 'Informe um horário válido em HH:mm ou HH:mm:ss, ou marque a opção de horário desconhecido.', 'time'));
    }
    if (initialErrors.length) return invalidResponse(initialErrors);
    const locationResult = await resolveLocation(input);
    if (locationResult.error) return invalidResponse([locationResult.error]);
    const location = locationResult.value;

    const errors = [];
    const uncertainties = [];
    const limitations = [];
    const base = {
      status: 'unavailable',
      completeness: 'none',
      valid: false,
      location,
      time: { known: !timeUnknown, status: 'unavailable', utc: null, options: [], tzdbVersion: null },
      sun: unavailableBody('sun', 'not-calculated'),
      moon: unavailableBody('moon', 'not-calculated'),
      ascendant: unavailableBody('ascendant', 'not-calculated'),
      uncertainties,
      errors,
      limitations,
    };

    if (timeUnknown) {
      const day = timeZoneConverter.getUtcIntervalsForLocalDay(date, location.timeZone);
      base.time.status = day.status;
      base.time.tzdbVersion = day.tzdbVersion ?? null;
      if (!day.valid) {
        errors.push(validationFailure('LOCAL_DAY_UNAVAILABLE', 'Não foi possível resolver os instantes UTC deste dia local.', 'date'));
        base.sun = unavailableBody('sun', day.status, day.warnings?.[0]);
        base.moon = unavailableBody('moon', day.status, day.warnings?.[0]);
        limitations.push(...(day.warnings ?? []));
        base.status = 'unavailable';
        return base;
      }
      base.time.intervals = day.intervals;
      base.time.durationHours = day.durationHours;
      base.sun = bodyFromDayRange('sun', celestialPositionService.getPossibleSignsForLocalDay('sun', day));
      base.moon = bodyFromDayRange('moon', celestialPositionService.getPossibleSignsForLocalDay('moon', day));
      base.ascendant = unavailableBody('ascendant', 'unknown-time', 'O ascendente não é calculado sem um instante exato de nascimento.');
      uncertainties.push('Horário desconhecido: longitude exata do Sol e da Lua não é única; ascendente indisponível.');
      limitations.push(...(day.warnings ?? []));
      base.status = 'uncertain';
      base.completeness = 'partial';
      return base;
    }

    const converted = timeZoneConverter.convertLocalDateTime({ date, time: input.time, timeZone: location.timeZone });
    base.time.status = converted.status;
    base.time.tzdbVersion = converted.tzdbVersion ?? null;
    if (converted.status === 'ambiguous-local-time') {
      base.time.options = converted.options;
      const results = converted.options.map((option) => calculateAtUtc(option.utc, location));
      base.sun = summarizeCandidateResults('sun', results, converted.options);
      base.moon = summarizeCandidateResults('moon', results, converted.options);
      base.ascendant = summarizeCandidateResults('ascendant', results, converted.options);
      uncertainties.push('O horário local ocorreu mais de uma vez. Todas as posições UTC possíveis foram calculadas sem selecionar uma delas.');
      limitations.push(...(converted.warnings ?? []));
      base.status = 'uncertain';
      base.completeness = 'partial';
      return base;
    }
    if (!converted.valid) {
      errors.push(validationFailure('LOCAL_TIME_UNRESOLVED', 'A data e o horário local não puderam ser convertidos de forma válida para UTC.', 'time'));
      limitations.push(...(converted.warnings ?? []));
      base.status = 'invalid';
      return base;
    }

    base.time.utc = converted.utc;
    base.time.offset = converted.offset;
    base.time.offsetSeconds = converted.offsetSeconds;
    base.time.isDaylightSaving = converted.isDaylightSaving;
    const results = calculateAtUtc(converted.utc, location);
    base.sun = { ...results.sun, body: 'sun', possibleSigns: results.sun.valid ? [results.sun.sign] : (results.sun.possibleSigns ?? []), transitions: [] };
    base.moon = { ...results.moon, body: 'moon', possibleSigns: results.moon.valid ? [results.moon.sign] : (results.moon.possibleSigns ?? []), transitions: [] };
    base.ascendant = { ...results.ascendant, body: 'ascendant', possibleSigns: results.ascendant.valid ? [results.ascendant.sign] : (results.ascendant.possibleSigns ?? []), transitions: [] };
    limitations.push(...(converted.warnings ?? []));

    const validCount = [base.sun, base.moon, base.ascendant].filter((body) => body.valid).length;
    const unavailable = [base.sun, base.moon, base.ascendant].filter((body) => !body.valid);
    if (unavailable.length) {
      unavailable.forEach((body) => limitations.push(...(body.warnings ?? [])));
      base.status = validCount === 0 ? 'unavailable' : 'uncertain';
      base.completeness = validCount === 0 ? 'none' : 'partial';
      if ([base.sun, base.moon].some((body) => body.reason === 'near-sign-boundary')) {
        uncertainties.push('Sol ou Lua está perto de um limite entre signos; os signos vizinhos são apresentados como possibilidades sem escolher um deles.');
      }
      if (base.ascendant.reason === 'time-resolution-crosses-sign-boundary') {
        uncertainties.push('A resolução de um minuto do horário de nascimento atravessa uma divisa do ascendente; os signos possíveis são apresentados sem escolher um deles.');
      }
      if (validCount > 0 && !uncertainties.length) uncertainties.push('Um ou mais componentes astronômicos estão indisponíveis para estes dados.');
      return base;
    }

    if (converted.warnings?.length) {
      base.status = 'uncertain';
      base.completeness = 'complete';
      uncertainties.push('A conversão do fuso traz ressalvas históricas; os componentes foram calculados usando o UTC resolvido pela TZDB.');
    } else {
      base.status = 'valid';
      base.completeness = 'complete';
      base.valid = true;
    }
    return base;
  }

  async function calculateNatalChart(input = {}) {
    try {
      return await calculate(input);
    } catch {
      return {
        ...invalidResponse([validationFailure('CALCULATION_FAILURE', 'O cálculo não pôde ser concluído com segurança.')]),
        status: 'unavailable',
      };
    }
  }

  return Object.freeze({ calculateNatalChart });
}

export const NATAL_COMPONENTS = Object.freeze([...INVALID_BODY_NAMES]);
