const MINUTE_MS = 60_000;
const SUPPORTED_MIN_YEAR = 1900;
const SUPPORTED_MAX_YEAR = 2400;

function parseDate(date) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date ?? ''));
  if (!match) return null;
  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const value = new Date(0);
  value.setUTCHours(0, 0, 0, 0);
  value.setUTCFullYear(year, month - 1, day);
  if (value.getUTCFullYear() !== year || value.getUTCMonth() !== month - 1 || value.getUTCDate() !== day) return null;
  return { year, month, day, epochMs: value.getTime() };
}

function parseTime(time) {
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(String(time ?? ''));
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = Number(match[3] ?? 0);
  if (hour > 23 || minute > 59 || second > 59) return null;
  return { hour, minute, second, text: `${match[1]}:${match[2]}:${String(second).padStart(2, '0')}` };
}

function zoneFor(momentApi, timeZone) {
  if (!momentApi?.tz || typeof timeZone !== 'string') return null;
  return momentApi.tz.zone(timeZone) ?? null;
}

function unsupportedYear(year) {
  return year < SUPPORTED_MIN_YEAR || year > SUPPORTED_MAX_YEAR;
}

function baseResult(momentApi, date, timeZone) {
  return {
    date,
    timeZone,
    tzdbVersion: momentApi?.tz?.dataVersion ?? null,
    valid: false,
    resolved: false,
    status: 'invalid',
    options: [],
    warnings: [],
  };
}

function offsetDetails(westOffsetMinutes) {
  const eastSeconds = Math.round(-westOffsetMinutes * 60);
  const sign = eastSeconds < 0 ? '-' : '+';
  const absolute = Math.abs(eastSeconds);
  const hours = Math.floor(absolute / 3600);
  const minutes = Math.floor((absolute % 3600) / 60);
  const seconds = absolute % 60;
  const suffix = seconds ? `:${String(seconds).padStart(2, '0')}` : '';
  return {
    offsetSeconds: eastSeconds,
    offsetMinutes: eastSeconds / 60,
    offset: `${sign}${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}${suffix}`,
  };
}

function addHistoryWarning(result, year) {
  if (year < 1970) result.warnings.push('A TZDB registra histórias locais de forma desigual antes de 1970; confirme a hora civil em uma fonte local quando possível.');
}

function findCandidates(momentApi, zone, date, time) {
  const wallDateTimeMs = date.epochMs + time.hour * 3_600_000 + time.minute * MINUTE_MS + time.second * 1000;
  const offsets = [...new Set(zone.offsets)];
  const candidates = [];
  for (const westOffsetMinutes of offsets) {
    const utcMs = wallDateTimeMs + westOffsetMinutes * MINUTE_MS;
    if (!Number.isFinite(utcMs) || zone.utcOffset(utcMs) !== westOffsetMinutes) continue;
    const local = momentApi.utc(utcMs).tz(zone.name).format('YYYY-MM-DDTHH:mm:ss');
    if (local !== `${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}T${time.text}`) continue;
    if (candidates.some((candidate) => candidate.utcMs === utcMs)) continue;
    const zoned = momentApi.utc(utcMs).tz(zone.name);
    candidates.push({
      utcMs,
      utc: new Date(utcMs).toISOString(),
      ...offsetDetails(westOffsetMinutes),
      abbreviation: zone.abbr(utcMs),
      isDaylightSaving: zoned.isDST(),
    });
  }
  return candidates
    .sort((a, b) => a.utcMs - b.utcMs)
    .map(({ utcMs, ...candidate }) => candidate);
}

/** Create a converter using a Moment Timezone instance loaded from the local vendor bundle or npm. */
export function createTimeZoneConverter(momentApi = globalThis.moment) {
  if (!momentApi?.tz || typeof momentApi.utc !== 'function') {
    throw new TypeError('Moment Timezone must be loaded before creating the time zone converter.');
  }

  function convertLocalDateTime({ date: dateInput, time: timeInput, timeZone }) {
    const result = baseResult(momentApi, dateInput, timeZone);
    const date = parseDate(dateInput);
    const time = parseTime(timeInput);
    if (!date || !time) {
      result.status = 'invalid-local-date-time';
      result.warnings.push('Informe uma data civil válida em AAAA-MM-DD e um horário válido em HH:mm ou HH:mm:ss.');
      return result;
    }
    result.time = time.text;
    if (unsupportedYear(date.year)) {
      result.status = 'unsupported-date-range';
      result.warnings.push(`O intervalo suportado pelo conversor é ${SUPPORTED_MIN_YEAR}–${SUPPORTED_MAX_YEAR}. Nenhum offset foi estimado fora dele.`);
      return result;
    }
    const zone = zoneFor(momentApi, timeZone);
    if (!zone) {
      result.status = 'invalid-time-zone';
      result.warnings.push('O identificador não existe na base IANA incluída.');
      return result;
    }

    addHistoryWarning(result, date.year);
    result.options = findCandidates(momentApi, zone, date, time);
    if (result.options.length === 0) {
      result.status = 'nonexistent-local-time';
      result.warnings.push('Este horário civil não ocorreu nesse fuso por causa de uma transição histórica. Nenhum instante UTC foi criado.');
      return result;
    }
    result.valid = true;
    if (result.options.length > 1) {
      result.status = 'ambiguous-local-time';
      result.warnings.push('Este horário civil ocorreu mais de uma vez. Escolha uma das opções UTC; não há conversão única.');
      return result;
    }

    result.resolved = true;
    result.status = 'valid';
    Object.assign(result, result.options[0]);
    result.options = [result.options[0]];
    return result;
  }

  function getUtcIntervalsForLocalDay(dateInput, timeZone) {
    const result = baseResult(momentApi, dateInput, timeZone);
    const date = parseDate(dateInput);
    if (!date) {
      result.status = 'invalid-local-date';
      result.warnings.push('Informe uma data civil válida em AAAA-MM-DD.');
      return result;
    }
    if (unsupportedYear(date.year)) {
      result.status = 'unsupported-date-range';
      result.warnings.push(`O intervalo suportado pelo conversor é ${SUPPORTED_MIN_YEAR}–${SUPPORTED_MAX_YEAR}. Nenhum offset foi estimado fora dele.`);
      return result;
    }
    const zone = zoneFor(momentApi, timeZone);
    if (!zone) {
      result.status = 'invalid-time-zone';
      result.warnings.push('O identificador não existe na base IANA incluída.');
      return result;
    }

    addHistoryWarning(result, date.year);
    const nextDateMs = date.epochMs + 86_400_000;
    const intervals = [];
    let segmentStart = -Infinity;
    for (let index = 0; index < zone.offsets.length; index += 1) {
      const segmentEnd = zone.untils[index] ?? Infinity;
      const westOffsetMs = zone.offsets[index] * MINUTE_MS;
      const start = Math.max(date.epochMs + westOffsetMs, segmentStart);
      const end = Math.min(nextDateMs + westOffsetMs, segmentEnd);
      if (start < end) intervals.push({ startMs: start, endMs: end });
      segmentStart = segmentEnd;
    }

    intervals.sort((a, b) => a.startMs - b.startMs);
    const merged = [];
    for (const interval of intervals) {
      const previous = merged.at(-1);
      if (previous && interval.startMs <= previous.endMs) previous.endMs = Math.max(previous.endMs, interval.endMs);
      else merged.push({ ...interval });
    }
    if (merged.length === 0) {
      result.status = 'nonexistent-local-day';
      result.warnings.push('Essa data civil foi ignorada por uma mudança de calendário/fuso; não existem instantes UTC para ela nessa zona.');
      return result;
    }

    result.valid = true;
    result.resolved = true;
    result.status = merged.length > 1 ? 'discontinuous-local-day' : 'valid';
    if (merged.length > 1) result.warnings.push('O dia local corresponde a mais de um intervalo UTC descontínuo; use a lista de intervalos, não apenas o envelope total.');
    result.intervals = merged.map(({ startMs, endMs }) => ({
      startUtc: new Date(startMs).toISOString(),
      endUtcExclusive: new Date(endMs).toISOString(),
      durationSeconds: (endMs - startMs) / 1000,
    }));
    result.startUtc = result.intervals[0].startUtc;
    result.endUtcExclusive = result.intervals.at(-1).endUtcExclusive;
    result.durationSeconds = result.intervals.reduce((sum, interval) => sum + interval.durationSeconds, 0);
    result.durationHours = result.durationSeconds / 3600;
    return result;
  }

  return Object.freeze({ convertLocalDateTime, getUtcIntervalsForLocalDay });
}

export const TIME_ZONE_DATA_RANGE = Object.freeze({ minYear: SUPPORTED_MIN_YEAR, maxYear: SUPPORTED_MAX_YEAR });
