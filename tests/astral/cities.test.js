import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import moment from 'moment-timezone';
import {
  CityDataService,
  findLoadedCity,
  formatCitySuggestion,
  searchCities,
  validateCoordinates,
  validateIanaTimeZone,
  validateManualLocation,
} from '../../src/js/astral/services/city-data.js';

const index = JSON.parse(await readFile(new URL('../../src/data/astral/cities/index.json', import.meta.url), 'utf8'));
const brazil = JSON.parse(await readFile(new URL('../../src/data/astral/cities/countries/BR.json', import.meta.url), 'utf8'));
const unitedStates = JSON.parse(await readFile(new URL('../../src/data/astral/cities/countries/US.json', import.meta.url), 'utf8'));

test('official catalog contains Brazilian and international places with coordinates and IANA zones', () => {
  assert.ok(index.cityCount >= 1);
  const santos = findLoadedCity(brazil.cities, 3449433);
  assert.equal(santos?.name, 'Santos');
  assert.equal(santos?.admin1, 'São Paulo');
  assert.equal(santos?.countryCode, 'BR');
  assert.equal(santos?.latitude, -23.96083);
  assert.equal(santos?.longitude, -46.33361);
  assert.equal(santos?.timeZone, 'America/Sao_Paulo');
  assert.equal(formatCitySuggestion(santos), 'Santos — São Paulo, Brasil');
  assert.ok(searchCities(unitedStates.cities, 'New York').some((city) => city.countryCode === 'US'));
});

test('country index totals match the generated catalog and every included record is valid', async () => {
  assert.equal(index.countryCount, index.countries.length);
  assert.equal(index.cityCount, index.countries.reduce((sum, country) => sum + country.cityCount, 0));
  assert.equal(index.countries.find((country) => country.code === 'BR')?.cityCount, brazil.cities.length);
  let total = 0;
  for (const country of index.countries) {
    const data = JSON.parse(await readFile(new URL(`../../src/data/astral/cities/${country.file}`, import.meta.url), 'utf8'));
    assert.equal(data.countryCode, country.code);
    assert.equal(data.cities.length, country.cityCount);
    for (const city of data.cities) {
      assert.equal(city.countryCode, country.code);
      assert.ok(Number.isFinite(city.latitude) && city.latitude >= -90 && city.latitude <= 90);
      assert.ok(Number.isFinite(city.longitude) && city.longitude >= -180 && city.longitude <= 180);
      assert.ok(moment.tz.zone(city.timeZone), `unknown zone ${city.timeZone} for GeoNames id ${city.id}`);
    }
    total += data.cities.length;
  }
  assert.equal(total, index.cityCount);
});

test('search ignores case and accents and ranks the official city name ahead of aliases', () => {
  const accented = searchCities(brazil.cities, 'São Paulo', 10);
  const plain = searchCities(brazil.cities, 'sao paulo', 10);
  assert.equal(accented[0].name, 'São Paulo');
  assert.equal(plain[0].id, accented[0].id);
  assert.ok(searchCities(brazil.cities, 'SANTOS').some((city) => city.name === 'Santos'));
});

test('homonymous Brazilian cities remain separate and show their administrative region', () => {
  const suggestions = searchCities(brazil.cities, 'Santa Luzia', 20).filter((city) => city.name === 'Santa Luzia');
  assert.ok(suggestions.length > 1);
  assert.ok(new Set(suggestions.map((city) => formatCitySuggestion(city))).size > 1);
});

test('unknown city searches return no suggestion and cannot resolve a valid selection', () => {
  assert.deepEqual(searchCities(brazil.cities, 'Cidade Que Não Existe'), []);
  assert.equal(findLoadedCity(brazil.cities, 'not-a-geoname-id'), null);
});

test('manual coordinates and IANA time zones are validated', () => {
  assert.deepEqual(validateCoordinates('-90', '180'), { latitude: -90, longitude: 180 });
  assert.equal(validateCoordinates('', '0'), null);
  assert.equal(validateCoordinates('90.01', '0'), null);
  assert.equal(validateCoordinates('0', '-180.01'), null);
  assert.equal(validateIanaTimeZone('America/Sao_Paulo'), true);
  assert.equal(validateIanaTimeZone('Mars/Olympus_Mons'), false);
  assert.equal(validateManualLocation({ latitude: '-23.9', longitude: '-46.3', timeZone: 'America/Sao_Paulo' }).valid, true);
  assert.equal(validateManualLocation({ latitude: '91', longitude: '0', timeZone: 'UTC' }).valid, false);
});

test('country data loads on demand, caches success, and reports load failures', async () => {
  const paths = [];
  const service = new CityDataService({
    basePath: '/data/astral/cities',
    fetchImpl: async (url) => {
      paths.push(url);
      if (url.endsWith('/index.json')) return { ok: true, json: async () => ({ countries: [{ code: 'BR', name: 'Brazil', file: 'countries/BR.json' }] }) };
      if (url.endsWith('/countries/BR.json')) return { ok: true, json: async () => ({ countryCode: 'BR', cities: brazil.cities }) };
      return { ok: false, status: 503 };
    },
  });
  const first = await service.loadCountry('BR');
  const second = await service.loadCountry('BR');
  assert.equal(first, second);
  assert.deepEqual(paths, ['/data/astral/cities/index.json', '/data/astral/cities/countries/BR.json']);
  await assert.rejects(service.loadCountry('US'), /Não há cidades locais disponíveis/);

  const failing = new CityDataService({ fetchImpl: async () => ({ ok: false, status: 503 }) });
  await assert.rejects(failing.loadIndex(), /Não foi possível carregar a lista de países/);
});
