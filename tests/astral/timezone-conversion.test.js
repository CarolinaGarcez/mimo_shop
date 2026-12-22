import assert from 'node:assert/strict';
import { test } from 'node:test';
import moment from 'moment-timezone';
import { createTimeZoneConverter, TIME_ZONE_DATA_RANGE } from '../../src/js/astral/services/timezone-conversion.js';

const converter = createTimeZoneConverter(moment);

test('Brazilian summer time in 2018 uses the historical offset and reports DST', () => {
  // Observatório Nacional: DST began at midnight on 2018-11-04 in São Paulo.
  const result = converter.convertLocalDateTime({ date: '2018-12-15', time: '12:00', timeZone: 'America/Sao_Paulo' });
  assert.equal(result.status, 'valid');
  assert.equal(result.utc, '2018-12-15T14:00:00.000Z');
  assert.equal(result.offset, '-02:00');
  assert.equal(result.isDaylightSaving, true);
  assert.equal(result.tzdbVersion, '2026f');
});

test('Brazil after the 2019 decree uses standard UTC-03 with no DST', () => {
  // Decree 9.772/2019 ended summer time; the 2019/2020 cycle did not occur.
  const result = converter.convertLocalDateTime({ date: '2019-12-15', time: '12:00', timeZone: 'America/Sao_Paulo' });
  assert.equal(result.utc, '2019-12-15T15:00:00.000Z');
  assert.equal(result.offset, '-03:00');
  assert.equal(result.isDaylightSaving, false);
});

test('positive and negative offsets and fractional-hour offsets convert without device-zone dependence', () => {
  const nepal = converter.convertLocalDateTime({ date: '2024-01-01', time: '12:00', timeZone: 'Asia/Kathmandu' });
  assert.equal(nepal.utc, '2024-01-01T06:15:00.000Z');
  assert.equal(nepal.offset, '+05:45');

  const losAngeles = converter.convertLocalDateTime({ date: '2024-01-01', time: '12:00', timeZone: 'America/Los_Angeles' });
  assert.equal(losAngeles.utc, '2024-01-01T20:00:00.000Z');
  assert.equal(losAngeles.offset, '-08:00');
});

test('historical sub-minute IANA offsets retain their seconds and are flagged as pre-1970', () => {
  const result = converter.convertLocalDateTime({ date: '1900-01-01', time: '12:00', timeZone: 'Asia/Kathmandu' });
  assert.equal(result.utc, '1900-01-01T06:18:44.000Z');
  assert.equal(result.offset, '+05:41:16');
  assert.ok(result.warnings.length > 0);
});

test('conversion correctly crosses the previous or next UTC date and year', () => {
  const kiritimati = converter.convertLocalDateTime({ date: '2024-01-01', time: '00:30', timeZone: 'Pacific/Kiritimati' });
  assert.equal(kiritimati.utc, '2023-12-31T10:30:00.000Z');
  const losAngeles = converter.convertLocalDateTime({ date: '2024-01-01', time: '23:30', timeZone: 'America/Los_Angeles' });
  assert.equal(losAngeles.utc, '2024-01-02T07:30:00.000Z');
});

test('nonexistent spring-forward wall times are rejected without normalization', () => {
  const result = converter.convertLocalDateTime({ date: '2018-11-04', time: '00:30', timeZone: 'America/Sao_Paulo' });
  assert.equal(result.valid, false);
  assert.equal(result.status, 'nonexistent-local-time');
  assert.deepEqual(result.options, []);
});

test('duplicated fall-back wall times return both UTC possibilities', () => {
  // NIST documents that 01:00–01:59 repeats when US DST ends.
  const result = converter.convertLocalDateTime({ date: '2021-11-07', time: '01:30', timeZone: 'America/New_York' });
  assert.equal(result.valid, true);
  assert.equal(result.resolved, false);
  assert.equal(result.status, 'ambiguous-local-time');
  assert.deepEqual(result.options.map((option) => option.utc), ['2021-11-07T05:30:00.000Z', '2021-11-07T06:30:00.000Z']);
  assert.deepEqual(result.options.map((option) => option.offset), ['-04:00', '-05:00']);
});

test('invalid dates, leap days and unsupported dates have explicit outcomes', () => {
  assert.equal(converter.convertLocalDateTime({ date: '2023-02-29', time: '12:00', timeZone: 'UTC' }).status, 'invalid-local-date-time');
  assert.equal(converter.convertLocalDateTime({ date: '2024-02-29', time: '12:00', timeZone: 'UTC' }).utc, '2024-02-29T12:00:00.000Z');
  assert.equal(converter.convertLocalDateTime({ date: '2024-01-01', time: '24:00', timeZone: 'UTC' }).status, 'invalid-local-date-time');
  const outOfRange = converter.convertLocalDateTime({ date: '1800-01-01', time: '12:00', timeZone: 'UTC' });
  assert.equal(outOfRange.status, 'unsupported-date-range');
  assert.deepEqual(outOfRange.options, []);
  assert.deepEqual(TIME_ZONE_DATA_RANGE, { minYear: 1900, maxYear: 2400 });
});

test('historical dates warn that pre-1970 local records may be incomplete', () => {
  const result = converter.convertLocalDateTime({ date: '1960-01-01', time: '12:00', timeZone: 'America/Sao_Paulo' });
  assert.equal(result.status, 'valid');
  assert.ok(result.warnings.some((warning) => warning.includes('antes de 1970')));
});

test('unknown birth time returns real local-day UTC intervals, including 23- and 25-hour days', () => {
  const shortDay = converter.getUtcIntervalsForLocalDay('2018-11-04', 'America/Sao_Paulo');
  assert.equal(shortDay.startUtc, '2018-11-04T03:00:00.000Z');
  assert.equal(shortDay.endUtcExclusive, '2018-11-05T02:00:00.000Z');
  assert.equal(shortDay.durationHours, 23);

  const longDay = converter.getUtcIntervalsForLocalDay('2019-02-16', 'America/Sao_Paulo');
  assert.equal(longDay.startUtc, '2019-02-16T02:00:00.000Z');
  assert.equal(longDay.endUtcExclusive, '2019-02-17T03:00:00.000Z');
  assert.equal(longDay.durationHours, 25);
});

test('unknown time on a skipped civil date has no invented UTC interval', () => {
  const result = converter.getUtcIntervalsForLocalDay('2011-12-30', 'Pacific/Apia');
  assert.equal(result.status, 'nonexistent-local-day');
  assert.deepEqual(result.intervals, undefined);
});

test('bad time zones and malformed local input are rejected', () => {
  assert.equal(converter.convertLocalDateTime({ date: '2024-01-01', time: '12:00', timeZone: 'Mars/Olympus_Mons' }).status, 'invalid-time-zone');
  assert.equal(converter.getUtcIntervalsForLocalDay('not-a-date', 'UTC').status, 'invalid-local-date');
  assert.equal(converter.getUtcIntervalsForLocalDay('2024-01-01', 'No/Such_Zone').status, 'invalid-time-zone');
});

test('converter refuses to start without Moment Timezone instead of using system local time', () => {
  assert.throws(() => createTimeZoneConverter(null), /Moment Timezone must be loaded/);
});
