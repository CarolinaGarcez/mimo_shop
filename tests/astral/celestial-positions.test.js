import test from 'node:test';
import assert from 'node:assert/strict';
import * as Astronomy from 'astronomy-engine';
import { classifyZodiac, createCelestialPositionService, normalizeLongitude, ZODIAC_SIGNS } from '../../src/js/astral/services/celestial-positions.js';

const service = createCelestialPositionService(Astronomy);

test('classifies all twelve tropical signs and their elements/modalities', () => {
  assert.deepEqual(ZODIAC_SIGNS.map(({ name }) => name), [
    'Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem',
    'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes',
  ]);
  for (let index = 0; index < 12; index += 1) {
    assert.equal(classifyZodiac(index * 30 + 15).signIndex, index);
  }
  assert.deepEqual(classifyZodiac(15), {
    sign: 'Áries', signIndex: 0, longitude: 15, degreesInSign: 15, element: 'Fogo', modality: 'Cardinal',
  });
});

test('uses half-open sign boundaries without rounding the longitude', () => {
  assert.equal(classifyZodiac(0).sign, 'Áries');
  assert.equal(classifyZodiac(29.999999999).sign, 'Áries');
  assert.equal(classifyZodiac(30).sign, 'Touro');
  assert.equal(classifyZodiac(359.999999999).sign, 'Peixes');
  assert.equal(classifyZodiac(360).sign, 'Áries');
});

test('normalizes negative and over-range angles into [0, 360)', () => {
  assert.equal(normalizeLongitude(-1), 359);
  assert.equal(normalizeLongitude(721), 1);
  assert.equal(normalizeLongitude(360), 0);
  assert.equal(normalizeLongitude(Number.NaN), null);
});

test('calculates apparent geocentric Sun longitude of date around the March 2024 ingress', () => {
  const result = service.getSunPosition('2024-03-20T03:06:00Z');
  assert.equal(result.valid, false);
  assert.equal(result.status, 'uncertain-sign-boundary');
  assert.equal(result.coordinate, 'geocentric-apparent-ecliptic-of-date');
  assert.equal(result.sign, null);
  assert.deepEqual(result.possibleSigns, ['Peixes', 'Áries']);
  assert.equal(result.degreesInSign, null);
  assert.ok(Math.abs(result.longitude - 359.9997093) < 0.0001);
});

test('withholds a definite solar sign when JPL and Astronomy Engine fall on opposite sides of an ingress', () => {
  const result = service.getSunPosition('2024-06-20T20:51:00Z');
  assert.equal(result.status, 'uncertain-sign-boundary');
  assert.deepEqual(result.possibleSigns, ['Gêmeos', 'Câncer']);
  assert.equal(result.sign, null);
  assert.equal(result.degreesInSign, null);
  assert.ok(result.warnings.some((warning) => warning.includes('referências independentes')));
});

test('calculates apparent geocentric Moon longitude of date', () => {
  const result = service.getMoonPosition('2024-03-20T03:06:00Z');
  assert.equal(result.valid, true);
  assert.equal(result.sign, 'Leão');
  assert.ok(Math.abs(result.longitude - 123.8151802) < 0.001);
});

test('finds Pisces-to-Aries crossing through longitude wrap in an unknown-time day', () => {
  const result = service.getPossibleSignsForLocalDay('sun', {
    valid: true,
    intervals: [{ startUtc: '2024-03-20T00:00:00Z', endUtcExclusive: '2024-03-21T00:00:00Z' }],
  });
  assert.equal(result.status, 'uncertain-sign-transition');
  assert.deepEqual(result.possibleSigns, ['Áries', 'Peixes']);
  assert.equal(result.transitions[0].boundaryLongitude, 0);
  assert.ok(Math.abs(Date.parse(result.transitions[0].approximateUtc) - Date.parse('2024-03-20T03:06:24Z')) < 1500);
});

test('detects solar ingress days without selecting an arbitrary noon', () => {
  const result = service.getPossibleSignsForLocalDay('sun', {
    valid: true,
    intervals: [{ startUtc: '2024-06-20T00:00:00Z', endUtcExclusive: '2024-06-21T00:00:00Z' }],
  });
  assert.equal(result.status, 'uncertain-sign-transition');
  assert.deepEqual(result.possibleSigns, ['Gêmeos', 'Câncer']);
});

test('detects lunar sign changes within a complete unknown-time day', () => {
  const result = service.getPossibleSignsForLocalDay('moon', {
    valid: true,
    intervals: [{ startUtc: '2024-01-03T00:00:00Z', endUtcExclusive: '2024-01-04T00:00:00Z' }],
  });
  assert.equal(result.status, 'uncertain-sign-transition');
  assert.deepEqual(result.possibleSigns, ['Virgem', 'Libra']);
  assert.equal(result.transitions[0].from, 'Virgem');
  assert.equal(result.transitions[0].to, 'Libra');
});

test('accepts leap day and rejects malformed or impossible UTC instants', () => {
  assert.equal(service.getSunPosition('2024-02-29T12:00:00Z').valid, true);
  for (const invalid of ['2023-02-29T12:00:00Z', '2024-13-01T12:00:00Z', '2024-01-01T24:00:00Z', '2024-01-01T12:00:00-03:00', 'not-a-date']) {
    assert.equal(service.getMoonPosition(invalid).status, 'invalid-utc-instant');
  }
});

test('rejects invalid body or invalid local-day interval data', () => {
  assert.equal(service.getPossibleSignsForLocalDay('ascendant', { valid: true, intervals: [] }).valid, false);
  assert.equal(service.getPossibleSignsForLocalDay('sun', { valid: false, intervals: [] }).status, 'invalid-local-day-intervals');
});

test('requires Astronomy Engine to be injected or loaded locally in the browser', () => {
  assert.throws(() => createCelestialPositionService({}), /Astronomy Engine must be loaded/);
});
