import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as Astronomy from 'astronomy-engine';
import { createCelestialPositionService } from '../../src/js/astral/services/celestial-positions.js';

const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const reference = JSON.parse(await readFile(resolve(root, 'tests/astral/fixtures/jpl-horizons-reference.json'), 'utf8'));
const positions = createCelestialPositionService(Astronomy);
const angularDifference = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const signNames = ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'];

test('50 independent geocentric solar/lunar longitudes agree with pinned NASA/JPL Horizons DE441 references', async (t) => {
  assert.equal(reference.points.length, 50);
  assert.equal(reference.points.filter((point) => point.body === 'sun').length, 25);
  assert.equal(reference.points.filter((point) => point.body === 'moon').length, 25);
  let maxDifference = 0;
  for (const point of reference.points) {
    await t.test(`${point.body} ${point.utc}`, () => {
      const result = point.body === 'sun'
        ? positions.getSunPosition(point.utc)
        : positions.getMoonPosition(point.utc);
      const differenceDegrees = angularDifference(result.longitude, point.jplLongitude);
      const referenceSign = signNames[Math.floor(point.jplLongitude / 30)];
      maxDifference = Math.max(maxDifference, differenceDegrees);
      assert.ok(differenceDegrees <= 0.05, `${point.body} ${point.utc}: ${differenceDegrees} degrees`);
      if (result.status === 'uncertain-sign-boundary') {
        assert.ok(result.possibleSigns.includes(referenceSign), `${point.body} ${point.utc}: JPL sign ${referenceSign} must remain among possible signs`);
      } else {
        assert.equal(result.valid, true);
        assert.equal(result.sign, referenceSign, `${point.body} ${point.utc}: sign classification disagrees with JPL`);
      }
    });
  }
  assert.ok(maxDifference <= 0.05);
});
