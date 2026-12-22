import test from 'node:test';
import assert from 'node:assert/strict';
import * as Astronomy from 'astronomy-engine';
import moment from 'moment-timezone';
import { createAscendantService } from '../../src/js/astral/services/ascendant.js';
import { createTimeZoneConverter } from '../../src/js/astral/services/timezone-conversion.js';

const service = createAscendantService(Astronomy);
const converter = createTimeZoneConverter(moment);

test('visits all twelve tropical ascendant signs through the day at the equator', () => {
  const signs = new Set();
  for (let minute = 0; minute < 24 * 60; minute += 10) {
    const instantUtc = new Date(Date.UTC(2024, 2, 20, 0, minute)).toISOString();
    const result = service.calculateAscendant({ instantUtc, latitude: 0, longitude: 0 });
    assert.equal(result.valid, true);
    signs.add(result.sign);
  }
  assert.deepEqual([...signs].sort(), [
    'Aquário', 'Áries', 'Câncer', 'Capricórnio', 'Escorpião', 'Gêmeos',
    'Leão', 'Libra', 'Peixes', 'Sagitário', 'Touro', 'Virgem',
  ].sort());
});

test('handles north, south, equatorial and east/west geographic coordinates', () => {
  const common = { instantUtc: '2024-06-21T12:00:00Z' };
  const north = service.calculateAscendant({ ...common, latitude: 51.5074, longitude: -0.1278 });
  const south = service.calculateAscendant({ ...common, latitude: -23.5505, longitude: -46.6333 });
  const equator = service.calculateAscendant({ ...common, latitude: 0, longitude: 0 });
  const east = service.calculateAscendant({ ...common, latitude: 35, longitude: 151.2 });
  const west = service.calculateAscendant({ ...common, latitude: 40, longitude: -74 });
  for (const result of [north, south, equator, east, west]) assert.equal(result.valid, true);
  assert.equal(north.sign, 'Libra');
  assert.equal(south.sign, 'Leão');
  assert.equal(equator.sign, 'Libra');
  assert.equal(east.sign, 'Aquário');
  assert.equal(west.sign, 'Leão');
  assert.ok(north.easternProjection > 0);
  assert.notEqual(east.localApparentSiderealTimeDegrees, west.localApparentSiderealTimeDegrees);
});

test('matches the independent atan2 form of the published eastern-horizon equation', () => {
  const cases = [
    [51.5074, -0.1278, 180.03394593241504],
    [-23.5505, -46.6333, 122.32508262833369],
    [0, 0, 180.19174551205768],
    [35, 151.2, 317.719342723389],
    [40, -74, 121.53567446699924],
  ];
  for (const [latitude, longitude, expectedLongitude] of cases) {
    const result = service.calculateAscendant({ instantUtc: '2024-06-21T12:00:00Z', latitude, longitude });
    const theta = result.localApparentSiderealTimeDegrees * Math.PI / 180;
    const epsilon = result.trueObliquityDegrees * Math.PI / 180;
    const phi = latitude * Math.PI / 180;
    const formulaLongitude = (Math.atan2(Math.cos(theta), -Math.sin(theta) * Math.cos(epsilon) - Math.tan(phi) * Math.sin(epsilon)) * 180 / Math.PI + 360) % 360;
    assert.ok(Math.abs(result.longitude - formulaLongitude) < 1e-10);
    assert.ok(Math.abs(result.longitude - expectedLongitude) < 1e-8);
  }
});

test('ascendant sign changes with time for a fixed place', () => {
  const first = service.calculateAscendant({ instantUtc: '2024-06-21T12:00:00Z', latitude: 51.5074, longitude: -0.1278 });
  const later = service.calculateAscendant({ instantUtc: '2024-06-21T16:00:00Z', latitude: 51.5074, longitude: -0.1278 });
  assert.equal(first.sign, 'Libra');
  assert.equal(later.sign, 'Escorpião');
});

test('withholds a definite sign when the entered minute spans an ascendant ingress', () => {
  const result = service.calculateAscendant({
    instantUtc: '2024-01-08T04:51:00.000Z', latitude: 0, longitude: 0, timeResolutionSeconds: 60,
  });
  assert.equal(result.valid, false);
  assert.equal(result.status, 'uncertain-sign-boundary');
  assert.equal(result.reason, 'time-resolution-crosses-sign-boundary');
  assert.equal(result.sign, null);
  assert.equal(result.degreesInSign, null);
  assert.deepEqual(result.possibleSigns, ['Sagit\u00e1rio', 'Capric\u00f3rnio']);
  assert.ok(result.warnings.length);
});

test('handles extreme latitude explicitly and warns within the polar region', () => {
  for (const latitude of [-90, 90, 89.999, -89.999]) {
    assert.equal(service.calculateAscendant({ instantUtc: '2024-06-21T12:00:00Z', latitude, longitude: 0 }).status, 'polar-coordinate-degenerate');
  }
  const highLatitude = service.calculateAscendant({ instantUtc: '2024-06-21T12:00:00Z', latitude: 89.9, longitude: 30 });
  assert.equal(highLatitude.valid, true);
  assert.ok(highLatitude.warnings.some((warning) => warning.includes('região polar')));
});

test('historical Brazilian DST conversion feeds the UTC instant into the geometry', () => {
  const birth = converter.convertLocalDateTime({ date: '2018-11-04', time: '01:30', timeZone: 'America/Sao_Paulo' });
  assert.equal(birth.status, 'valid');
  assert.equal(birth.utc, '2018-11-04T03:30:00.000Z');
  const result = service.calculateAscendant({ instantUtc: birth.utc, latitude: -23.5505, longitude: -46.6333 });
  assert.equal(result.valid, true);
  const afterDst = converter.convertLocalDateTime({ date: '2019-11-04', time: '01:30', timeZone: 'America/Sao_Paulo' });
  assert.equal(afterDst.utc, '2019-11-04T04:30:00.000Z');
  assert.equal(service.calculateAscendant({ instantUtc: afterDst.utc, latitude: -23.5505, longitude: -46.6333 }).valid, true);
});

test('unknown birth time never produces an ascendant', () => {
  assert.equal(service.calculateAscendant({ instantUtc: '2024-06-21T12:00:00Z', latitude: 0, longitude: 0, timeKnown: false }).status, 'unknown-time');
});

test('rejects malformed UTC instants, dates and coordinate bounds', () => {
  assert.equal(service.calculateAscendant({ instantUtc: '2023-02-29T12:00:00Z', latitude: 0, longitude: 0 }).status, 'invalid-utc-instant');
  assert.equal(service.calculateAscendant({ instantUtc: '2024-01-01T12:00:00-03:00', latitude: 0, longitude: 0 }).status, 'invalid-utc-instant');
  assert.equal(service.calculateAscendant({ instantUtc: '2024-01-01T12:00:00Z', latitude: 90.1, longitude: 0 }).status, 'invalid-latitude');
  assert.equal(service.calculateAscendant({ instantUtc: '2024-01-01T12:00:00Z', latitude: 0, longitude: 180.1 }).status, 'invalid-longitude');
  assert.equal(service.calculateAscendant({ instantUtc: '2024-01-01T12:00:00Z', latitude: '0', longitude: 0 }).status, 'invalid-latitude');
  assert.equal(service.calculateAscendant({ instantUtc: '2024-01-01T12:00:00Z', latitude: 0, longitude: 0, timeResolutionSeconds: -1 }).status, 'invalid-time-resolution');
});

test('requires Astronomy Engine sidereal-time and obliquity functions', () => {
  assert.throws(() => createAscendantService({}), /Astronomy Engine sidereal-time and obliquity/);
});
