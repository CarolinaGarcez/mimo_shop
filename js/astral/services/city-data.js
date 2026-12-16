export function normalizeCitySearchText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .trim();
}

export function searchCities(cities, query, limit = 20) {
  const normalizedQuery = normalizeCitySearchText(query);
  if (!normalizedQuery) return [];

  return cities
    .map((city) => {
      const mainName = normalizeCitySearchText(city.name);
      const alternateNames = (city.alternateNames ?? []).map(normalizeCitySearchText);
      const rank = mainName === normalizedQuery ? 0
        : mainName.startsWith(normalizedQuery) ? 1
          : alternateNames.some((name) => name === normalizedQuery) ? 2
            : alternateNames.some((name) => name.startsWith(normalizedQuery)) ? 3
              : [mainName, ...alternateNames].some((name) => name.includes(normalizedQuery)) ? 4 : 99;
      return { city, rank };
    })
    .filter(({ rank }) => rank < 99)
    .sort((a, b) => a.rank - b.rank || a.city.name.localeCompare(b.city.name) || a.city.id - b.city.id)
    .slice(0, limit)
    .map(({ city }) => city);
}

export function formatCitySuggestion(city) {
  const country = city.countryCode === 'BR' ? 'Brasil' : city.country;
  const locality = [city.admin1, country].filter(Boolean).join(', ');
  return locality ? `${city.name} — ${locality}` : city.name;
}

export function findLoadedCity(cities, id) {
  return cities.find((city) => String(city.id) === String(id)) ?? null;
}

export function validateCoordinates(latitude, longitude) {
  if (String(latitude ?? '').trim() === '' || String(longitude ?? '').trim() === '') return null;
  const lat = Number(latitude);
  const lon = Number(longitude);
  return Number.isFinite(lat) && lat >= -90 && lat <= 90 && Number.isFinite(lon) && lon >= -180 && lon <= 180
    ? { latitude: lat, longitude: lon }
    : null;
}

export function validateIanaTimeZone(timeZone, DateTimeFormat = Intl.DateTimeFormat) {
  try {
    new DateTimeFormat('en', { timeZone }).format(0);
    return true;
  } catch {
    return false;
  }
}

export function validateManualLocation({ latitude, longitude, timeZone }) {
  const coordinates = validateCoordinates(latitude, longitude);
  if (!coordinates) return { valid: false, error: 'Informe latitude entre -90 e 90 e longitude entre -180 e 180.' };
  if (!validateIanaTimeZone(String(timeZone ?? '').trim())) {
    return { valid: false, error: 'Informe um identificador de fuso horário IANA válido.' };
  }
  return { valid: true, ...coordinates, timeZone: String(timeZone).trim() };
}

export class CityDataService {
  #fetch;
  #basePath;
  #indexPromise;
  #countryPromises = new Map();

  constructor({ fetchImpl = globalThis.fetch?.bind(globalThis), basePath = '/data/astral/cities' } = {}) {
    if (typeof fetchImpl !== 'function') throw new TypeError('A Fetch API is required to load the local city catalog.');
    this.#fetch = fetchImpl;
    this.#basePath = basePath.replace(/\/$/, '');
  }

  async loadIndex() {
    if (!this.#indexPromise) {
      this.#indexPromise = this.#request(`${this.#basePath}/index.json`, 'Não foi possível carregar a lista de países.')
        .then((index) => {
          if (!Array.isArray(index.countries)) throw new Error('O índice local de países está inválido.');
          return index;
        })
        .catch((error) => {
          this.#indexPromise = undefined;
          throw error;
        });
    }
    return this.#indexPromise;
  }

  async loadCountry(countryCode) {
    const code = String(countryCode ?? '').toUpperCase();
    if (!/^[A-Z]{2}$/.test(code)) throw new Error('Código de país inválido.');
    if (!this.#countryPromises.has(code)) {
      const promise = this.loadIndex()
        .then((index) => index.countries.find((country) => country.code === code))
        .then((country) => {
          if (!country) throw new Error(`Não há cidades locais disponíveis para ${code}.`);
          return this.#request(`${this.#basePath}/${country.file.replace(/^\//, '')}`, `Não foi possível carregar as cidades de ${country.name}.`);
        })
        .then((data) => {
          if (data.countryCode !== code || !Array.isArray(data.cities)) throw new Error(`O catálogo local de ${code} está inválido.`);
          return data.cities;
        })
        .catch((error) => {
          this.#countryPromises.delete(code);
          throw error;
        });
      this.#countryPromises.set(code, promise);
    }
    return this.#countryPromises.get(code);
  }

  async #request(path, message) {
    try {
      const response = await this.#fetch(path);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      throw new Error(message, { cause: error });
    }
  }
}
