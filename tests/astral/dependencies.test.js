import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as Astronomy from 'astronomy-engine';
import moment from 'moment-timezone';

test('Astronomy Engine imports and calculates a finite solar longitude', () => {
  const position = Astronomy.SunPosition(new Date('2000-01-01T12:00:00Z'));
  assert.ok(Number.isFinite(position.elon));
  assert.ok(position.elon >= 0 && position.elon < 360);
  assert.ok(Math.abs(position.elon - 280.37) < 0.1);
});

test('Moment Timezone imports the full TZDB and resolves historical offsets', () => {
  assert.equal(moment.tz.dataVersion, '2026f');
  assert.ok(moment.tz.zone('America/New_York'));
  assert.equal(moment.tz('1900-01-01 12:00', 'America/New_York').utcOffset(), -300);
  assert.equal(moment.tz('2006-07-01 12:00', 'America/New_York').utcOffset(), -240);
  assert.equal(moment.tz('2007-01-01 12:00', 'America/New_York').utcOffset(), -300);
});
