import {
  CityDataService,
  findLoadedCity,
  formatCitySuggestion,
  searchCities,
  validateCoordinates,
  validateIanaTimeZone,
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
  const countryNames = typeof Intl.DisplayNames === 'function'
    ? new Intl.DisplayNames(['pt-BR'], { type: 'region' })
    : null;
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
  const message = element('p', { id: 'astral-location-message', role: 'status', 'aria-live': 'polite' });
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
  const latitudeInput = element('input', { type: 'number', min: '-90', max: '90', step: 'any', name: 'birth-latitude', required: '', 'aria-describedby': 'astral-location-message' });
  const longitudeInput = element('input', { type: 'number', min: '-180', max: '180', step: 'any', name: 'birth-longitude', required: '', 'aria-describedby': 'astral-location-message' });
  const timeZoneInput = element('input', { type: 'text', name: 'birth-time-zone', placeholder: 'America/Sao_Paulo', required: '', 'aria-describedby': 'astral-location-message' });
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
    return { source: 'catalog', countryCode: selectedCity.countryCode, cityId: selectedCity.id };
  }

  async function loadCountryIndex() {
    countrySelect.disabled = true;
    root.setAttribute('aria-busy', 'true');
    message.textContent = 'Carregando a lista local de países…';
    try {
      countryIndex = await service.loadIndex();
      countrySelect.replaceChildren(element('option', { value: '' }, 'Selecione um país'));
      for (const country of countryIndex.countries) {
        const localizedName = countryNames?.of(country.code);
        countrySelect.append(element('option', { value: country.code }, localizedName && localizedName !== country.code ? localizedName : country.name));
      }
      countrySelect.disabled = false;
      message.textContent = '';
      retryButton.hidden = true;
    } catch (error) {
      message.textContent = error.message;
      retryButton.hidden = false;
    } finally {
      root.removeAttribute('aria-busy');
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
    countrySelect.disabled = true;
    clearSelection();
    loadedCities = [];
    citySelect.replaceChildren(element('option', { value: '' }, 'Carregando cidades…'));
    message.textContent = '';
    root.setAttribute('aria-busy', 'true');
    retryButton.hidden = true;
    if (!countrySelect.value) {
      citySelect.replaceChildren(element('option', { value: '' }, 'Busque e selecione uma cidade'));
      root.removeAttribute('aria-busy');
      countrySelect.disabled = !countryIndex;
      publishValue();
      return;
    }
    try {
      loadedCities = await service.loadCountry(countrySelect.value);
      citySelect.replaceChildren(element('option', { value: '' }, 'Busque e selecione uma cidade'));
      searchInput.dispatchEvent(new Event('input'));
    } catch (error) {
      citySelect.replaceChildren(element('option', { value: '' }, 'Não foi possível carregar cidades'));
      message.textContent = error.message;
      retryButton.hidden = false;
    } finally {
      root.removeAttribute('aria-busy');
      countrySelect.disabled = !countryIndex;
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
    if (manual) citySelect.removeAttribute('aria-invalid');
    message.textContent = '';
    publishValue();
  });

  for (const input of [latitudeInput, longitudeInput, timeZoneInput]) input.addEventListener('input', () => {
    const result = validateManualLocation({ latitude: latitudeInput.value, longitude: longitudeInput.value, timeZone: timeZoneInput.value });
    const coordinatesValid = Boolean(validateCoordinates(latitudeInput.value, longitudeInput.value));
    const timeZoneValid = validateIanaTimeZone(timeZoneInput.value.trim());
    latitudeInput.setAttribute('aria-invalid', String(manualToggle.checked && !coordinatesValid));
    longitudeInput.setAttribute('aria-invalid', String(manualToggle.checked && !coordinatesValid));
    timeZoneInput.setAttribute('aria-invalid', String(manualToggle.checked && !timeZoneValid));
    message.textContent = manualToggle.checked && !result.valid ? result.error : '';
    publishValue();
  });

  function getValidationMessage() {
    if (manualToggle.checked) {
      const result = validateManualLocation({ latitude: latitudeInput.value, longitude: longitudeInput.value, timeZone: timeZoneInput.value });
      const coordinatesValid = Boolean(validateCoordinates(latitudeInput.value, longitudeInput.value));
      const timeZoneValid = validateIanaTimeZone(timeZoneInput.value.trim());
      latitudeInput.setAttribute('aria-invalid', String(!coordinatesValid));
      longitudeInput.setAttribute('aria-invalid', String(!coordinatesValid));
      timeZoneInput.setAttribute('aria-invalid', String(!timeZoneValid));
      return result.valid ? '' : result.error;
    }
    for (const input of [latitudeInput, longitudeInput, timeZoneInput]) input.removeAttribute('aria-invalid');
    if (!countryIndex) return 'A lista de países ainda não foi carregada. Tente carregar novamente.';
    const validSelection = Boolean(selectedCity && findLoadedCity(loadedCities, selectedCity.id) === selectedCity);
    citySelect.setAttribute('aria-invalid', String(!validSelection));
    if (!validSelection) return 'Selecione uma cidade válida nas sugestões.';
    return '';
  }

  function reset() {
    countrySelect.value = '';
    searchInput.value = '';
    searchInput.disabled = false;
    clearSelection();
    loadedCities = [];
    citySelect.replaceChildren(element('option', { value: '' }, 'Busque e selecione uma cidade'));
    citySelect.disabled = false;
    citySelect.required = true;
    citySelect.removeAttribute('aria-invalid');
    countrySelect.required = true;
    manualToggle.checked = false;
    manualFields.hidden = true;
    latitudeInput.value = '';
    longitudeInput.value = '';
    timeZoneInput.value = '';
    message.textContent = '';
    retryButton.hidden = true;
    publishValue();
  }

  return {
    element: root,
    getValue,
    getValidationMessage,
    focus: () => (manualToggle.checked ? latitudeInput : countrySelect.value && countryIndex ? citySelect : countrySelect).focus(),
    reset,
    destroy: () => root.remove(),
  };
}
