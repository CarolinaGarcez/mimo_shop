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

function normalizeSearch(value) {
  return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').trim();
}

export async function createCityPicker(container, { service = new CityDataService(), onChange = () => {} } = {}) {
  const root = element('section', { class: 'astral-city-picker', 'aria-label': 'Local de nascimento' });
  const countryLabel = element('label', {}, 'País');
  const countrySearch = element('input', { type: 'search', autocomplete: 'off', placeholder: 'Digite para pesquisar países', role: 'combobox', 'aria-autocomplete': 'list', 'aria-controls': 'astral-country-options', 'aria-expanded': 'false', 'aria-describedby': 'astral-location-message' });
  const countryOptions = element('ul', { class: 'astral-country-options', id: 'astral-country-options', role: 'listbox', hidden: '' });
  const countryField = element('div', { class: 'astral-country-field' });
  const countrySelect = element('select', { required: '', class: 'astral-country-native' });
  const countryNames = typeof Intl.DisplayNames === 'function'
    ? new Intl.DisplayNames(['pt-BR'], { type: 'region' })
    : null;
  countrySelect.append(element('option', { value: '' }, 'Selecione um país'));
  countryLabel.append(countrySearch, countrySelect);
  countryField.append(countryLabel, countryOptions);

  const searchLabel = element('label', {}, 'Cidade');
  const searchInput = element('input', { type: 'search', autocomplete: 'off', placeholder: 'Digite e selecione uma cidade', disabled: '' });
  searchLabel.append(searchInput);

  const suggestions = element('ul', { class: 'astral-city-suggestions', id: 'astral-city-suggestions', role: 'listbox', hidden: '' });
  searchInput.setAttribute('role', 'combobox');
  searchInput.setAttribute('aria-autocomplete', 'list');
  searchInput.setAttribute('aria-controls', 'astral-city-suggestions');
  searchInput.setAttribute('aria-expanded', 'false');
  searchInput.setAttribute('aria-describedby', 'astral-city-details astral-location-message');
  const details = element('p', { id: 'astral-city-details', 'aria-live': 'polite' });
  const message = element('p', { id: 'astral-location-message', role: 'status', 'aria-live': 'polite' });
  const retryButton = element('button', { type: 'button' }, 'Tentar carregar novamente');
  retryButton.hidden = true;
  const attribution = element('p');
  attribution.append(document.createTextNode('Dados geográficos: '));
  const creditLink = element('a', { href: 'https://www.geonames.org/', rel: 'noopener noreferrer', target: '_blank' }, 'GeoNames');
  attribution.append(creditLink, document.createTextNode(' · CC BY 4.0'));

  const manualLabel = element('label');
  const manualToggle = element('input', { type: 'checkbox' });
  manualLabel.append(manualToggle, document.createTextNode(' Informar coordenadas manualmente'));
  const manualFields = element('fieldset');
  manualFields.append(element('legend', {}, 'Localização manual'));
  const latitudeInput = element('input', { type: 'number', min: '-90', max: '90', step: 'any', required: '', 'aria-describedby': 'astral-location-message' });
  const longitudeInput = element('input', { type: 'number', min: '-180', max: '180', step: 'any', required: '', 'aria-describedby': 'astral-location-message' });
  const timeZoneInput = element('input', { type: 'text', placeholder: 'America/Sao_Paulo', required: '', 'aria-describedby': 'astral-location-message' });
  for (const [labelText, input] of [['Latitude', latitudeInput], ['Longitude', longitudeInput], ['Fuso horário IANA', timeZoneInput]]) {
    const label = element('label', {}, labelText);
    label.append(input);
    manualFields.append(label);
  }
  manualFields.hidden = true;

  const advancedFields = container.closest('#calculadora')?.querySelector('#advanced-location-fields');
  if (advancedFields) advancedFields.replaceChildren(manualLabel, manualFields);
  else root.append(manualLabel, manualFields);
  root.append(countryField, searchLabel, suggestions, details, message, retryButton, attribution);
  container.replaceChildren(root);

  let loadedCities = [];
  let selectedCity = null;
  let countryIndex = null;
  let visibleCountries = [];
  let activeCountry = -1;
  let selectingCountryPointer = false;
  let visibleMatches = [];
  let activeSuggestion = -1;
  const documentEvents = new AbortController();

  function closeCountryOptions() {
    countryOptions.hidden = true;
    countrySearch.setAttribute('aria-expanded', 'false');
    countrySearch.removeAttribute('aria-activedescendant');
    activeCountry = -1;
    [...countryOptions.children].forEach((item) => item.setAttribute('aria-selected', 'false'));
  }

  function closeSuggestions() {
    suggestions.hidden = true;
    searchInput.setAttribute('aria-expanded', 'false');
    searchInput.removeAttribute('aria-activedescendant');
    activeSuggestion = -1;
  }

  function closeAllSuggestions() {
    closeCountryOptions();
    closeSuggestions();
  }

  countryOptions.addEventListener('pointerdown', () => { selectingCountryPointer = true; });
  countryOptions.addEventListener('pointerup', () => setTimeout(() => { selectingCountryPointer = false; }, 0));

  function renderCountries(query = '', open = false) {
    const needle = normalizeSearch(query);
    const options = [...countrySelect.options].slice(1).filter((option) => !needle || normalizeSearch(option.textContent).includes(needle)).slice(0, 12);
    visibleCountries = options;
    countryOptions.replaceChildren();
    for (const [index, option] of options.entries()) {
      const item = element('li', { role: 'option', id: `astral-country-option-${index}`, 'aria-selected': 'false' }, option.textContent);
      item.addEventListener('pointerdown', (event) => { if (event.pointerType === 'mouse') event.preventDefault(); });
      item.addEventListener('click', () => chooseCountry(option));
      countryOptions.append(item);
    }
    countryOptions.hidden = !open || !options.length;
    countrySearch.setAttribute('aria-expanded', String(open && options.length > 0));
    countrySearch.removeAttribute('aria-activedescendant');
    activeCountry = -1;
  }

  function chooseCountry(option) {
    selectingCountryPointer = false;
    countrySelect.value = option.value;
    countrySearch.value = option.textContent;
    closeCountryOptions();
    countrySelect.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function renderSuggestions(matches) {
    visibleMatches = matches;
    activeSuggestion = -1;
    searchInput.removeAttribute('aria-activedescendant');
    suggestions.replaceChildren();
    if (!searchInput.value.trim()) {
      closeSuggestions();
      return;
    }
    for (const [index, city] of matches.entries()) {
      const option = element('li', { id: `astral-city-option-${index}`, role: 'option', 'aria-selected': 'false', tabindex: '-1' }, formatCitySuggestion(city));
      option.addEventListener('click', () => selectCity(index));
      suggestions.append(option);
    }
    suggestions.hidden = matches.length === 0;
    searchInput.setAttribute('aria-expanded', String(matches.length > 0));
    searchInput.removeAttribute('aria-activedescendant');
  }

  function selectCity(index) {
    const city = visibleMatches[index];
    if (!city) return;
    selectedCity = city;
    searchInput.value = formatCitySuggestion(city);
    details.textContent = `Latitude: ${city.latitude.toFixed(2)} · Longitude: ${city.longitude.toFixed(2)} · Fuso: ${city.timeZone}`;
    searchInput.removeAttribute('aria-invalid');
    countrySearch.removeAttribute('aria-invalid');
    closeSuggestions();
    publishValue();
  }

  function moveActiveSuggestion(delta) {
    if (!visibleMatches.length) return;
    activeSuggestion = Math.max(0, Math.min(visibleMatches.length - 1, activeSuggestion + delta));
    for (const [index, option] of [...suggestions.children].entries()) {
      const active = index === activeSuggestion;
      option.setAttribute('aria-selected', String(active));
      if (active) {
        searchInput.setAttribute('aria-activedescendant', option.id);
        option.scrollIntoView({ block: 'nearest' });
      }
    }
  }

  function clearSelection() {
    selectedCity = null;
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
      countrySearch.disabled = false;
      countrySearch.placeholder = 'Pesquise o país';
      renderCountries();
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

  countrySearch.addEventListener('input', () => {
    const selectedOption = [...countrySelect.options].find((option) => option.value === countrySelect.value);
    if (selectedOption && normalizeSearch(countrySearch.value) !== normalizeSearch(selectedOption.textContent)) {
      countrySelect.value = '';
      clearSelection();
      loadedCities = [];
      searchInput.value = '';
      details.textContent = '';
      searchInput.disabled = true;
      closeSuggestions();
      publishValue();
    }
    renderCountries(countrySearch.value, true);
  });
  countrySearch.addEventListener('focus', () => renderCountries(countrySearch.value, true));
  countryField.addEventListener('focusout', (event) => {
    if (!countryField.contains(event.relatedTarget) && !selectingCountryPointer) closeCountryOptions();
  });
  searchLabel.addEventListener('focusout', (event) => {
    if (!searchLabel.contains(event.relatedTarget) && !suggestions.contains(event.relatedTarget)) closeSuggestions();
  });
  countrySearch.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { closeCountryOptions(); return; }
    if (!countryOptions.hidden && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      activeCountry = Math.max(0, Math.min(visibleCountries.length - 1, activeCountry + (event.key === 'ArrowDown' ? 1 : -1)));
      [...countryOptions.children].forEach((item, index) => {
        const active = index === activeCountry;
        item.setAttribute('aria-selected', String(active));
        if (active) { countrySearch.setAttribute('aria-activedescendant', item.id); item.scrollIntoView({ block: 'nearest' }); }
      });
    } else if (event.key === 'Enter' && !countryOptions.hidden && visibleCountries.length) {
      event.preventDefault();
      chooseCountry(visibleCountries[activeCountry >= 0 ? activeCountry : 0]);
    }
  });
  document.addEventListener('pointerdown', (event) => {
    if (!countryField.contains(event.target)) closeCountryOptions();
    if (!searchLabel.contains(event.target) && !suggestions.contains(event.target)) closeSuggestions();
  }, { capture: true, signal: documentEvents.signal });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeAllSuggestions();
  }, { signal: documentEvents.signal });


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
    closeCountryOptions();
    countrySelect.disabled = true;
    countrySearch.disabled = true;
    searchInput.disabled = true;
    clearSelection();
    loadedCities = [];
    renderSuggestions([]);
    searchInput.value = '';
    message.textContent = '';
    root.setAttribute('aria-busy', 'true');
    retryButton.hidden = true;
    if (!countrySelect.value) {
      countrySearch.value = '';
      root.removeAttribute('aria-busy');
      countrySelect.disabled = !countryIndex;
      countrySearch.disabled = manualToggle.checked;
      searchInput.disabled = manualToggle.checked || !countrySelect.value;
      publishValue();
      return;
    }
    try {
      loadedCities = await service.loadCountry(countrySelect.value);
      renderSuggestions(searchCities(loadedCities, searchInput.value, 8));
    } catch (error) {
      closeSuggestions();
      message.textContent = error.message;
      retryButton.hidden = false;
    } finally {
      root.removeAttribute('aria-busy');
      countrySelect.disabled = !countryIndex;
      countrySearch.disabled = manualToggle.checked;
      searchInput.disabled = manualToggle.checked || !countrySelect.value;
    }
    publishValue();
  });

  searchInput.addEventListener('input', () => {
    clearSelection();
    const matches = searchCities(loadedCities, searchInput.value, 30);
    renderSuggestions(matches.slice(0, 8));
    message.textContent = '';
    publishValue();
  });

  searchInput.addEventListener('keyup', (event) => {
    if (event.key === 'Escape') closeSuggestions();
  });
  searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeSuggestions();
      return;
    }
    if (event.key === 'ArrowDown' && !suggestions.hidden) {
      event.preventDefault();
      moveActiveSuggestion(1);
    } else if (event.key === 'ArrowUp' && !suggestions.hidden) {
      event.preventDefault();
      moveActiveSuggestion(-1);
    } else if (event.key === 'Enter' && !suggestions.hidden && activeSuggestion >= 0) {
      event.preventDefault();
      selectCity(activeSuggestion);
    }
  });

  manualToggle.addEventListener('change', () => {
    const manual = manualToggle.checked;
    manualFields.hidden = !manual;
    countrySelect.required = !manual;
    countrySearch.disabled = manual;
    searchInput.disabled = manual;
    searchInput.required = !manual;
    searchInput.disabled = manual || !countrySelect.value;
    if (manual) { searchInput.removeAttribute('aria-invalid'); countrySearch.removeAttribute('aria-invalid'); }
    if (manual) closeAllSuggestions();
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
    countrySearch.setAttribute('aria-invalid', String(!countrySelect.value));
    searchInput.setAttribute('aria-invalid', String(!validSelection));
    if (!validSelection) return 'Selecione uma cidade válida nas sugestões.';
    return '';
  }

  function reset() {
    countrySelect.value = '';
    countrySearch.value = '';
    searchInput.value = '';
    searchInput.disabled = true;
    clearSelection();
    countrySearch.removeAttribute('aria-invalid');
    loadedCities = [];
    closeSuggestions();
    searchInput.required = true;
    searchInput.removeAttribute('aria-invalid');
    countrySelect.required = true;
    countrySearch.disabled = false;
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
    focus: () => (manualToggle.checked ? latitudeInput : countrySelect.value && countryIndex ? searchInput : countrySelect).focus(),
    expandAdvanced: () => {
      const disclosure = document.querySelector('.astral-advanced-location');
      if (disclosure) disclosure.open = true;
      manualToggle.checked = true;
      manualToggle.dispatchEvent(new Event('change'));
      latitudeInput.focus();
    },
    reset,
    destroy: () => { documentEvents.abort(); root.remove(); },
  };
}
