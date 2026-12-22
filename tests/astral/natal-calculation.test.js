import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import moment from 'moment-timezone';
import * as Astronomy from 'astronomy-engine';
import { createNatalCalculationService } from '../../src/js/astral/core/natal-calculation.js';
import { createCelestialPositionService } from '../../src/js/astral/services/celestial-positions.js';
import { CityDataService } from '../../src/js/astral/services/city-data.js';
import { createTimeZoneConverter } from '../../src/js/astral/services/timezone-conversion.js';
import { createAscendantService } from '../../src/js/astral/services/ascendant.js';

const index = JSON.parse(await readFile(new URL('../../src/data/astral/cities/index.json', import.meta.url), 'utf8'));
const countries = new Map();
for (const code of ['BR', 'US', 'NP']) {
  const descriptor = index.countries.find((country) => country.code === code);
  if (descriptor) countries.set(code, JSON.parse(await readFile(new URL(`../../src/data/astral/cities/${descriptor.file}`, import.meta.url), 'utf8')));
}

const localFetch = async (url) => {
  if (url.endsWith('/index.json')) return { ok: true, json: async () => index };
  const code = url.match(/countries\/([A-Z]{2})\.json$/)?.[1];
  const catalog = code ? countries.get(code) : null;
  return catalog
    ? { ok: true, json: async () => catalog }
    : { ok: false, status: 404 };
};
const service = createNatalCalculationService({
  cityDataService: new CityDataService({ fetchImpl: localFetch }),
  timeZoneConverter: createTimeZoneConverter(moment),
  celestialPositionService: createCelestialPositionService(Astronomy),
  ascendantService: createAscendantService(Astronomy),
});

const selected = (countryCode, cityId) => ({ source: 'catalog', countryCode, cityId });

test('integrates the local Santos city, historical-zone conversion and three astronomical positions', async () => {
  const result = await service.calculateNatalChart({
    date: '2024-05-15', time: '10:30', location: selected('BR', 3449433),
  });
  assert.equal(result.status, 'valid');
  assert.equal(result.completeness, 'complete');
  assert.equal(result.location.city, 'Santos');
  assert.equal(result.time.utc, '2024-05-15T13:30:00.000Z');
  for (const body of [result.sun, result.moon, result.ascendant]) {
    assert.equal(body.valid, true);
    assert.ok(body.longitude >= 0 && body.longitude < 360);
    assert.equal(typeof body.sign, 'string');
    assert.equal(typeof body.degreesInSign, 'number');
    assert.equal(typeof body.element, 'string');
    assert.equal(typeof body.modality, 'string');
  }
});

test('marks a natal solar sign uncertain within the independently observed model-disagreement band', async () => {
  const result = await service.calculateNatalChart({
    date: '2024-03-20', time: '00:06', location: selected('BR', 3449433),
  });
  assert.equal(result.time.utc, '2024-03-20T03:06:00.000Z');
  assert.equal(result.status, 'uncertain');
  assert.equal(result.sun.status, 'uncertain-sign-boundary');
  assert.equal(result.sun.sign, null);
  assert.equal(result.sun.degreesInSign, null);
  assert.deepEqual(result.sun.possibleSigns, ['Peixes', 'Áries']);
  assert.ok(Number.isFinite(result.sun.longitude));
  assert.ok(result.uncertainties.some((message) => message.includes('perto de um limite')));
  assert.equal(result.moon.valid, true);
  assert.equal(result.ascendant.valid, true);
});

test('propagates an ascendant ingress within the entered minute without degrees or a fixed sign', async () => {
  const result = await service.calculateNatalChart({
    date: '2024-01-08', time: '04:51',
    location: { source: 'manual', latitude: 0, longitude: 0, timeZone: 'Etc/UTC' },
  });
  assert.equal(result.status, 'uncertain');
  assert.equal(result.ascendant.status, 'uncertain-sign-boundary');
  assert.equal(result.ascendant.reason, 'time-resolution-crosses-sign-boundary');
  assert.equal(result.ascendant.sign, null);
  assert.equal(result.ascendant.degreesInSign, null);
  assert.deepEqual(result.ascendant.possibleSigns, ['Sagit\u00e1rio', 'Capric\u00f3rnio']);
  assert.ok(result.uncertainties.some((message) => message.includes('resolução de um minuto')));
});

test('integrates an actual local city record across Brazil DST in 2018', async () => {
  const result = await service.calculateNatalChart({
    date: '2018-11-04', time: '01:30', location: selected('BR', 3449433),
  });
  assert.equal(result.status, 'valid');
  assert.equal(result.time.utc, '2018-11-04T03:30:00.000Z');
  assert.equal(result.time.isDaylightSaving, true);
  assert.equal(result.ascendant.valid, true);
});

test('integrates a different country and timezone using the US city catalog', async () => {
  const result = await service.calculateNatalChart({
    date: '2024-01-15', time: '08:00', location: selected('US', 5128581),
  });
  assert.equal(result.status, 'valid');
  assert.equal(result.location.city, 'New York City');
  assert.equal(result.location.timeZone, 'America/New_York');
  assert.equal(result.time.utc, '2024-01-15T13:00:00.000Z');
  assert.equal(result.time.offset, '-05:00');
});

test('manual location is validated and flows through a non-hour-offset IANA zone', async () => {
  const result = await service.calculateNatalChart({
    date: '2024-04-10', time: '12:00',
    location: { source: 'manual', latitude: 27.7172, longitude: 85.324, timeZone: 'Asia/Kathmandu' },
  });
  assert.equal(result.status, 'valid');
  assert.equal(result.time.utc, '2024-04-10T06:15:00.000Z');
  assert.equal(result.time.offset, '+05:45');
  assert.equal(result.location.source, 'manual');
});

test('unknown time calculates possible Sun and Moon signs over the local civil day and withholds Ascendant', async () => {
  const result = await service.calculateNatalChart({
    date: '2024-03-20', timeUnknown: true, location: selected('BR', 3449433),
  });
  assert.equal(result.status, 'uncertain');
  assert.equal(result.time.known, false);
  assert.equal(result.time.durationHours, 24);
  assert.ok(result.sun.possibleSigns.includes('Peixes'));
  assert.ok(result.sun.possibleSigns.includes('Áries'));
  assert.equal(result.sun.longitude, null);
  assert.equal(result.ascendant.status, 'unavailable');
  assert.equal(result.ascendant.reason, 'unknown-time');
  assert.ok(result.uncertainties.length > 0);
});

test('ambiguous fall-back local time returns both complete UTC calculation options', async () => {
  const result = await service.calculateNatalChart({
    date: '2021-11-07', time: '01:30', location: selected('US', 5128581),
  });
  assert.equal(result.status, 'uncertain');
  assert.equal(result.time.status, 'ambiguous-local-time');
  assert.deepEqual(result.time.options.map(({ utc }) => utc), [
    '2021-11-07T05:30:00.000Z', '2021-11-07T06:30:00.000Z',
  ]);
  for (const body of [result.sun, result.moon, result.ascendant]) {
    assert.equal(body.status, 'uncertain');
    assert.equal(body.longitude, null);
    assert.equal(body.options.length, 2);
    assert.ok(body.options.every((option) => Number.isFinite(option.longitude)));
  }
});

test('does not normalize nonexistent local times or return astronomical results', async () => {
  const result = await service.calculateNatalChart({
    date: '2018-11-04', time: '00:30', location: selected('BR', 3449433),
  });
  assert.equal(result.status, 'invalid');
  assert.equal(result.time.status, 'nonexistent-local-time');
  assert.equal(result.sun.status, 'unavailable');
  assert.equal(result.moon.status, 'unavailable');
  assert.equal(result.ascendant.status, 'unavailable');
  assert.equal(result.errors[0].code, 'LOCAL_TIME_UNRESOLVED');
});

test('returns structured validation errors for invalid date, city selection and manual coordinates', async () => {
  const invalidDate = await service.calculateNatalChart({ date: '2023-02-29', time: '12:00', location: selected('BR', 3449433) });
  assert.equal(invalidDate.status, 'invalid');
  assert.equal(invalidDate.errors[0].code, 'INVALID_DATE');
  const invalidTime = await service.calculateNatalChart({ date: '2024-01-01', time: '25:00', location: selected('BR', 3449433) });
  assert.equal(invalidTime.status, 'invalid');
  assert.equal(invalidTime.errors[0].code, 'INVALID_TIME');
  const invalidCity = await service.calculateNatalChart({ date: '2024-01-01', time: '12:00', location: selected('BR', 999999999) });
  assert.equal(invalidCity.status, 'invalid');
  assert.equal(invalidCity.errors[0].code, 'INVALID_CITY_SELECTION');
  const invalidManual = await service.calculateNatalChart({ date: '2024-01-01', time: '12:00', location: { source: 'manual', latitude: 91, longitude: 0, timeZone: 'UTC' } });
  assert.equal(invalidManual.status, 'invalid');
  assert.equal(invalidManual.errors[0].code, 'INVALID_MANUAL_LOCATION');
});

test('does not retain results across calls and produces deterministic repeated calculations', async () => {
  const input = { date: '2024-05-15', time: '10:30', location: selected('BR', 3449433) };
  const first = await service.calculateNatalChart(input);
  const second = await service.calculateNatalChart(input);
  assert.deepEqual(second, first);
  const other = await service.calculateNatalChart({ ...input, date: '2024-05-16' });
  assert.notEqual(other.time.utc, first.time.utc);
});

test('centralizes unexpected dependency failures without exposing exception details or logging birth data', async () => {
  const broken = createNatalCalculationService({
    cityDataService: { loadCountry: async () => countries.get('BR').cities },
    timeZoneConverter: createTimeZoneConverter(moment),
    celestialPositionService: {
      getSunPosition: () => { throw new Error('private test failure'); },
      getMoonPosition: () => { throw new Error('private test failure'); },
      getPossibleSignsForLocalDay: () => { throw new Error('private test failure'); },
    },
    ascendantService: createAscendantService(Astronomy),
  });
  const result = await broken.calculateNatalChart({ date: '2024-05-15', time: '10:30', location: selected('BR', 3449433) });
  assert.equal(result.status, 'unavailable');
  assert.equal(result.errors[0].code, 'CALCULATION_FAILURE');
  assert.equal(JSON.stringify(result).includes('private test failure'), false);
});
