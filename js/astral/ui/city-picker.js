import {
  CityDataService,
  findLoadedCity,
  formatCitySuggestion,
  searchCities,
  validateManualLocation,
} from '../services/city-data.js';

function element(tag, attributes = {}, text = '') {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.textContent = text;
  return node;
}

export async function createCityPicker(container, { service = new CityDataService(), onChange = () => {} } = {}) {
  const root = element('section', { class: 'astral-city-picker', 'aria-label': 'Local de nascimento' });
  const countryLabel = element('label', {}, 'País');
  const countrySelect = element('select', { required: '', name: 'birth-country' });
  countrySelect.append(element('option', { value: '' }, 'Selecione um país'));
  countryLabel.append(countrySelect);

  const searchLabel = element('label', {}, 'Cidade');
  const searchInput = element('input', { type: 'search', autocomplete: 'off', name: 'birth-city-search', placeholder: 'Digite o nome da cidade' });
  searchLabel.append(searchInput);

  const cityLabel = element('label', {}, 'Sugestões de cidades');
  const citySelect = element('select', { required: '', name: 'birth-city', size: '5', 'aria-describedby': 'astral-city-details' });
  citySelect.append(element('option', { value: '' }, 'Busque e selecione uma cidade'));
  cityLabel.append(citySelect);
  const details = element('p', { id: 'astral-city-details', 'aria-live': 'polite' });
  const message = element('p', { role: 'status', 'aria-live': 'polite' });
  const retryButton = element('button', { type: 'button' }, 'Tentar carregar novamente');
  retryButton.hidden = true;
  const attribution = element('p');
  attribution.append(document.createTextNode('Dados geográficos: '));
  const creditLink = element('a', { href: 'https://www.geonames.org/', rel: 'noopener noreferrer', target: '_blank' }, 'GeoNames');
  attribution.append(creditLink, document.createTextNode(' · CC BY 4.0'));

  const manualLabel = element('label');
  const manualToggle = element('input', { type: 'checkbox', name: 'birth-location-manual' });
  manualLabel.append(manualToggle, document.createTextNode(' Informar coordenadas manualmente'));
  const manualFields = element('fieldset');
  manualFields.append(element('legend', {}, 'Localização manual'));
  const latitudeInput = element('input', { type: 'number', min: '-90', max: '90', step: 'any', name: 'birth-latitude', required: '' });
  const longitudeInput = element('input', { type: 'number', min: '-180', max: '180', step: 'any', name: 'birth-longitude', required: '' });
  const timeZoneInput = element('input', { type: 'text', name: 'birth-time-zone', placeholder: 'America/Sao_Paulo', required: '' });
  for (const [labelText, input] of [['Latitude', latitudeInput], ['Longitude', longitudeInput], ['Fuso horário IANA', timeZoneInput]]) {
    const label = element('label', {}, labelText);
    label.append(input);
    manualFields.append(label);
  }
  manualFields.hidden = true;

  root.append(countryLabel, searchLabel, cityLabel, details, manualLabel, manualFields, message, retryButton, attribution);
  container.replaceChildren(root);

  let loadedCities = [];
  let selectedCity = null;
  let countryIndex = null;

  function clearSelection() {
    selectedCity = null;
    citySelect.value = '';
    details.textContent = '';
  }

  function publishValue() {
    onChange(getValue());
  }

  function getValue() {
    if (manualToggle.checked) {
      const result = validateManualLocation({ latitude: latitudeInput.value, longitude: longitudeInput.value, timeZone: timeZoneInput.value });
      return result.valid ? { ...result, source: 'manual' } : null;
    }
    if (!selectedCity || findLoadedCity(loadedCities, selectedCity.id) !== selectedCity) return null;
    return selectedCity;
  }

  async function loadCountryIndex() {
    try {
    countryIndex = await service.loadIndex();
    countrySelect.replaceChildren(element('option', { value: '' }, 'Selecione um país'));
    for (const country of countryIndex.countries) {
      countrySelect.append(element('option', { value: country.code }, country.code === 'BR' ? 'Brasil' : country.name));
    }
      retryButton.hidden = true;
    } catch (error) {
      message.textContent = error.message;
      retryButton.hidden = false;
    }
  }
  await loadCountryIndex();

  retryButton.addEventListener('click', async () => {
    retryButton.hidden = true;
    message.textContent = '';
    if (!countryIndex) {
      await loadCountryIndex();
      return;
    }
    countrySelect.dispatchEvent(new Event('change'));
  });

  countrySelect.addEventListener('change', async () => {
    clearSelection();
    loadedCities = [];
    citySelect.replaceChildren(element('option', { value: '' }, 'Carregando cidades…'));
    message.textContent = '';
    retryButton.hidden = true;
    if (!countrySelect.value) return;
    try {
      loadedCities = await service.loadCountry(countrySelect.value);
      citySelect.replaceChildren(element('option', { value: '' }, 'Busque e selecione uma cidade'));
      searchInput.dispatchEvent(new Event('input'));
    } catch (error) {
      citySelect.replaceChildren(element('option', { value: '' }, 'Não foi possível carregar cidades'));
      message.textContent = error.message;
      retryButton.hidden = false;
    }
    publishValue();
  });

  searchInput.addEventListener('input', () => {
    clearSelection();
    const matches = searchCities(loadedCities, searchInput.value, 30);
    citySelect.replaceChildren(element('option', { value: '' }, matches.length ? 'Selecione uma cidade' : 'Nenhuma sugestão encontrada'));
    for (const city of matches) citySelect.append(element('option', { value: String(city.id) }, formatCitySuggestion(city)));
    message.textContent = '';
    publishValue();
  });

  citySelect.addEventListener('change', () => {
    selectedCity = findLoadedCity(loadedCities, citySelect.value);
    details.textContent = selectedCity
      ? `Latitude: ${selectedCity.latitude.toFixed(2)} · Longitude: ${selectedCity.longitude.toFixed(2)} · Fuso: ${selectedCity.timeZone}`
      : '';
    publishValue();
  });

  manualToggle.addEventListener('change', () => {
    const manual = manualToggle.checked;
    manualFields.hidden = !manual;
    countrySelect.required = !manual;
    searchInput.disabled = manual;
    citySelect.required = !manual;
    citySelect.disabled = manual;
    message.textContent = '';
    publishValue();
  });

  for (const input of [latitudeInput, longitudeInput, timeZoneInput]) input.addEventListener('input', () => {
    const result = validateManualLocation({ latitude: latitudeInput.value, longitude: longitudeInput.value, timeZone: timeZoneInput.value });
    message.textContent = manualToggle.checked && !result.valid ? result.error : '';
    publishValue();
  });

  return { element: root, getValue, destroy: () => root.remove() };
}
