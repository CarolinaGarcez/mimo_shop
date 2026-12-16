import { CityDataService } from '../services/city-data.js';
import { createTimeZoneConverter } from '../services/timezone-conversion.js';
import { createCelestialPositionService } from '../services/celestial-positions.js';
import { createAscendantService } from '../services/ascendant.js';
import { createNatalCalculationService } from '../core/natal-calculation.js';
import { createAstralContentService } from '../services/sign-content.js';
import { createCityPicker } from './city-picker.js';

const form = document.querySelector('#natal-form');
const dateInput = document.querySelector('#birth-date');
const timeInput = document.querySelector('#birth-time');
const unknownTimeInput = document.querySelector('#time-unknown');
const calculateButton = document.querySelector('#calculate-button');
const resetButton = document.querySelector('#reset-button');
const errorSummary = document.querySelector('#form-errors');
const status = document.querySelector('#calculation-status');
const resultsSection = document.querySelector('#resultados');
const resultsTitle = document.querySelector('#titulo-resultados');
const resultsIntroduction = document.querySelector('#results-introduction');
const resultsContent = document.querySelector('#results-content');
const resultsPlaceholder = document.querySelector('#results-placeholder');
const newCalculationButton = document.querySelector('#new-calculation-button');
const MIN_YEAR = 1900;
const MAX_YEAR = 2400;
let calculating = false;
let latestCity = null;

const cityService = new CityDataService();
const engine = createNatalCalculationService({
  cityDataService: cityService,
  timeZoneConverter: createTimeZoneConverter(globalThis.moment),
  celestialPositionService: createCelestialPositionService(globalThis.Astronomy),
  ascendantService: createAscendantService(globalThis.Astronomy),
});
const contentService = createAstralContentService();

const cityPicker = await createCityPicker(document.querySelector('#city-picker'), {
  service: cityService,
  onChange(value) { latestCity = value; },
});

function node(tag, className, text) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text !== undefined && text !== null) item.textContent = String(text);
  return item;
}

function parseCivilDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    ? { year, month, day }
    : null;
}

function collectErrors() {
  const errors = [];
  const civilDate = parseCivilDate(dateInput.value);
  const today = new Date();
  const todayText = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  dateInput.removeAttribute('aria-invalid');
  timeInput.removeAttribute('aria-invalid');

  if (!dateInput.value) errors.push({ field: dateInput, message: 'Informe a data de nascimento.' });
  else if (!civilDate) errors.push({ field: dateInput, message: 'Informe uma data de calendário válida.' });
  else if (dateInput.value > todayText) errors.push({ field: dateInput, message: 'A data de nascimento não pode estar no futuro.' });
  else if (civilDate.year < MIN_YEAR || civilDate.year > MAX_YEAR) errors.push({ field: dateInput, message: `O ano precisa estar entre ${MIN_YEAR} e ${MAX_YEAR}.` });

  if (!unknownTimeInput.checked) {
    if (!timeInput.value) errors.push({ field: timeInput, message: 'Informe o horário ou marque que não sabe o horário.' });
    else if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(timeInput.value)) errors.push({ field: timeInput, message: 'Informe um horário válido no formato HH:mm.' });
  }

  const locationMessage = cityPicker.getValidationMessage();
  if (locationMessage) errors.push({ field: null, message: locationMessage, location: true });
  return errors;
}

function showErrors(errors) {
  errorSummary.replaceChildren();
  if (!errors.length) {
    errorSummary.hidden = true;
    return;
  }
  const heading = node('strong', '', 'Revise os dados:');
  const list = node('ul');
  for (const error of errors) {
    list.append(node('li', '', error.message));
    if (error.field) error.field.setAttribute('aria-invalid', 'true');
  }
  errorSummary.append(heading, list);
  errorSummary.hidden = false;
  const first = errors[0];
  if (first.field) first.field.focus();
  else if (first.location) cityPicker.focus();
  else errorSummary.focus();
}

function list(items) {
  const ul = node('ul');
  for (const value of items) ul.append(node('li', '', value));
  return ul;
}

const BODY_PRESENTATION = Object.freeze({
  sun: { interpretation: 'sun' },
  moon: { interpretation: 'moon' },
  ascendant: { interpretation: 'ascendant' },
});

function appendSignArtwork(parent, sign, { compact = false, label = '' } = {}) {
  if (!sign?.illustrationAsset?.path) return;
  const figure = node('figure', compact ? 'astral-possible-artwork' : 'astral-result-artwork');
  const image = node('img');
  image.src = sign.illustrationAsset.path;
  image.alt = label ? `${label}: ${sign.illustrationAsset.altText}` : sign.illustrationAsset.altText;
  image.width = sign.illustrationAsset.width;
  image.height = sign.illustrationAsset.height;
  image.loading = 'lazy';
  image.decoding = 'async';
  figure.append(image);
  parent.append(figure);
}

function appendSignDetails(parent, sign) {
  const details = node('details', 'astral-sign-details');
  details.append(node('summary', '', `Essência e símbolos de ${sign.name}`));
  const essence = node('section', 'astral-sign-detail-group');
  essence.append(node('h5', '', 'Essência do signo'), node('p', '', sign.essence));
  details.append(essence);
  const characteristics = node('section', 'astral-sign-detail-group');
  characteristics.append(node('h5', '', 'Características simbólicas'), list(sign.symbolicCharacteristics));
  details.append(characteristics);
  const potentials = node('section', 'astral-sign-detail-group');
  potentials.append(node('h5', '', 'Potencialidades'), list(sign.potentialities));
  details.append(potentials);
  const reflections = node('section', 'astral-sign-detail-group');
  reflections.append(node('h5', '', 'Pontos de reflexão'), list(sign.challenges));
  details.append(reflections);
  return details;
}

function appendBody(parent, bodyName, body, signsByName, positionAssets) {
  const presentation = BODY_PRESENTATION[bodyName];
  const card = node('article', 'astral-result-card');
  card.dataset.position = bodyName;
  card.dataset.shareSurface = `natal-${bodyName}`;
  const heading = node('header', 'astral-result-card-heading');
  const icon = bodyName === 'sun' ? positionAssets.sun : bodyName === 'moon' ? positionAssets.moon : null;
  if (icon?.path) {
    const iconImage = node('img', 'astral-position-icon');
    iconImage.src = icon.path;
    iconImage.alt = '';
    iconImage.width = 80;
    iconImage.height = 80;
    iconImage.loading = 'lazy';
    iconImage.decoding = 'async';
    heading.append(iconImage);
  } else {
    const glyph = node('span', 'astral-position-glyph', 'ASC');
    glyph.setAttribute('aria-hidden', 'true');
    heading.append(glyph);
  }
  const headingCopy = node('div', 'astral-result-card-heading-copy');
  headingCopy.append(node('p', 'astral-position-kicker', bodyName === 'sun' ? 'Sua essência' : bodyName === 'moon' ? 'Seu universo emocional' : 'Sua expressão'));
  headingCopy.append(node('h3', '', bodyName === 'sun' ? 'Seu Sol' : bodyName === 'moon' ? 'Sua Lua' : 'Seu Ascendente'));
  heading.append(headingCopy);
  card.append(heading);
  const rawState = body?.status ?? 'unavailable';
  const state = rawState === 'uncertain-sign-boundary' ? 'uncertain' : rawState;
  const stateText = state === 'valid' ? 'Calculado' : state === 'uncertain' ? 'Incerto' : 'Indisponível';
  const badge = node('span', 'astral-result-status', stateText);
  badge.dataset.state = state;
  const statusRow = node('div', 'astral-result-status-row');
  statusRow.append(badge);
  card.append(statusRow);

  if (state === 'valid' && body?.sign) {
    const sign = signsByName.get(body.sign);
    if (sign) {
      card.dataset.sign = sign.slug;
      const accent = sign.visualSettings?.palette ?? {};
      if (accent.primary) card.style.setProperty('--sign-accent', accent.primary);
      if (accent.secondary) card.style.setProperty('--sign-accent-secondary', accent.secondary);
      if (accent.tertiary) card.style.setProperty('--sign-accent-tertiary', accent.tertiary);
      appendSignArtwork(card, sign);
    }
    const signTitle = node('h4', 'astral-result-sign', sign ? `${sign.symbol} ${sign.name}` : body.sign);
    card.append(signTitle);
    const facets = node('div', 'astral-result-facets');
    if (body.element) facets.append(node('span', 'astral-result-facet', `Elemento · ${body.element}`));
    if (body.modality) facets.append(node('span', 'astral-result-facet', `Modalidade · ${body.modality}`));
    if (facets.childElementCount) card.append(facets);
    if (Number.isFinite(body.degreesInSign)) card.append(node('p', 'astral-result-detail', `${body.degreesInSign.toFixed(4)}° dentro de ${body.sign}`));
    if (sign) {
      card.append(node('h4', 'astral-result-subheading', 'O que essa posição simboliza'));
      card.append(node('p', 'astral-result-interpretation', sign.interpretations[presentation.interpretation]));
      card.append(node('blockquote', 'astral-result-phrase', `“${sign.phrase}”`));
      card.append(appendSignDetails(card, sign));
      const link = node('a', 'astral-result-sign-link', `Conheça o signo de ${sign.name}`);
      link.href = `/mimo-astral/signos/${sign.slug}/`;
      card.append(link);
    } else {
      card.append(node('p', 'astral-result-detail', 'A interpretação deste signo não está disponível no conteúdo local.'));
    }
  } else if (state === 'uncertain') {
    const reason = body?.reason === 'unknown-time'
      ? 'Sem o horário de nascimento, esta posição pode percorrer mais de um grau ou signo ao longo do dia local.'
      : body?.reason === 'ambiguous-local-time'
        ? 'O horário local ocorreu mais de uma vez; as possibilidades são exibidas separadamente e nenhuma foi escolhida.'
        : body?.reason === 'time-resolution-crosses-sign-boundary'
          ? 'O horário informado tem precisão de um minuto e esse intervalo atravessa uma divisa do ascendente. Os signos possíveis são mostrados sem confirmar grau.'
        : body?.reason === 'near-sign-boundary'
          ? 'A longitude está muito próxima da divisa entre dois signos e referências independentes podem classificá-la em lados diferentes.'
        : 'Os dados históricos trazem uma incerteza para esta posição.';
    card.append(node('p', 'astral-result-detail', reason));
    const uncertainSigns = [...new Set([...(body?.possibleSigns ?? []), ...(body?.options ?? []).map((option) => option.sign).filter(Boolean)])];
    if (body?.possibleSigns?.length) {
      card.append(node('p', 'astral-result-detail', body.possibleSigns.length > 1
        ? 'Signos possíveis — não confirmados:'
        : 'Signo possível — não confirmado:'));
      const possible = node('ul', 'astral-possible-signs');
      for (const name of body.possibleSigns) {
        const sign = signsByName.get(name);
        const item = node('li');
        if (sign) {
          const link = node('a', '', `${sign.symbol} ${sign.name} — conhecer o simbolismo`);
          link.href = `/mimo-astral/signos/${sign.slug}/`;
          item.append(link);
          appendSignArtwork(item, sign, { compact: true, label: 'Signo possível' });
        } else item.textContent = name;
        possible.append(item);
      }
      card.append(possible);
    }
    if (body?.options?.length) {
      card.append(node('p', 'astral-result-detail', 'Opções correspondentes aos instantes UTC possíveis:'));
      card.append(list(body.options.map((option) => `${option.utc}: ${option.sign ?? 'posição indisponível'}`)));
    }
    if (uncertainSigns.length && !body?.possibleSigns?.length) {
      const possible = node('div', 'astral-uncertain-possibilities');
      possible.append(node('h4', 'astral-result-subheading', 'Signos possíveis — não confirmados'));
      for (const name of uncertainSigns) {
        const sign = signsByName.get(name);
        if (!sign) continue;
        const option = node('article', 'astral-uncertain-option');
        option.append(node('p', 'astral-result-detail', `${sign.symbol} ${sign.name}`));
        appendSignArtwork(option, sign, { compact: true, label: 'Signo possível' });
        possible.append(option);
      }
      if (possible.childElementCount > 1) card.append(possible);
    }
  } else {
    card.append(node('p', 'astral-result-detail', body?.reason === 'unknown-time'
      ? 'O ascendente não é calculado sem um horário de nascimento conhecido.'
      : 'Esta posição não está disponível para os dados informados.'));
  }

  if (body?.warnings?.length) card.append(list(body.warnings));
  if (body?.reason && !body?.warnings?.length) card.append(node('p', 'astral-result-detail', `Motivo: ${body.reason}`));
  parent.append(card);
}

async function renderResult(result) {
  let signs = [];
  let products = [];
  let positionAssets = {};
  try { signs = await contentService.loadSigns(); } catch { /* Keep the astronomical result available if editorial data cannot load. */ }
  try { positionAssets = await contentService.loadPositionAssets(); } catch { /* Keep results readable if local decorative assets cannot load. */ }
  try { products = await contentService.loadCollectionProducts(); } catch { /* Product promotion must never block calculation results. */ }
  const signsByName = new Map(signs.map((sign) => [sign.name, sign]));
  resultsContent.replaceChildren();
  resultsTitle.textContent = 'O universo que existe em você';
  resultsIntroduction.textContent = 'Na tradição astrológica, o Sol, a Lua e o Ascendente representam diferentes dimensões simbólicas da nossa existência. Descubra o que essas estrelas podem inspirar em sua jornada.';
  resultsIntroduction.hidden = false;
  resultsTitle.previousElementSibling.textContent = 'Mimo Astral · seu mapa em símbolos';
  const summary = node('div', 'astral-result-summary');
  summary.append(node('h3', '', result.status === 'valid' ? 'Cálculo concluído' : result.status === 'uncertain' ? 'Resultado com incertezas' : 'Resultado indisponível'));
  if (result.location) {
    const countryName = result.location.countryCode === 'BR' ? 'Brasil' : result.location.country;
    const locationText = result.location.city
      ? [result.location.city, result.location.region, countryName].filter(Boolean).join(' — ')
      : `Coordenadas informadas: ${result.location.latitude}, ${result.location.longitude}`;
    summary.append(node('p', 'astral-result-location', locationText));
  }
  if (result.time?.utc) summary.append(node('p', '', `Instante UTC: ${result.time.utc} · Offset aplicado: ${result.time.offset} · Fuso: ${result.location?.timeZone ?? ''}${result.time.isDaylightSaving ? ' · horário de verão' : ''}`));
  if (result.time?.options?.length) summary.append(node('p', '', 'O horário local é ambíguo. As opções abaixo permanecem separadas; nenhuma foi escolhida automaticamente.'));
  if (Number.isFinite(result.time?.durationHours)) summary.append(node('p', '', `O dia local considerado teve ${result.time.durationHours} horas.`));
  resultsContent.append(summary);

  const grid = node('div', 'astral-result-grid');
  appendBody(grid, 'sun', result.sun, signsByName, positionAssets);
  appendBody(grid, 'moon', result.moon, signsByName, positionAssets);
  appendBody(grid, 'ascendant', result.ascendant, signsByName, positionAssets);
  resultsContent.append(grid);

  const notes = [...(result.uncertainties ?? []), ...(result.limitations ?? []), ...(result.errors ?? []).map((error) => error.message)];
  if (notes.length) {
    const section = node('section', 'astral-result-notes');
    section.append(node('h3', '', 'Incertezas e limitações'));
    section.append(list([...new Set(notes)]));
    resultsContent.append(section);
  }
  if (products.length) {
    const collection = node('section', 'astral-collection-callout');
    collection.append(node('p', 'astral-kicker', 'Continue explorando seu universo'));
    collection.append(node('h3', '', 'Leve um pouco dessa magia para o seu cotidiano.'));
    collection.append(node('p', '', 'Conheça a coleção Universo Místico da Mimo Digital.'));
    const productList = node('ul');
    for (const product of products) {
      const item = node('li');
      const link = node('a', '', product.name);
      link.href = `/produtos/${encodeURIComponent(product.id)}/`;
      item.append(link);
      if (product.shortDescription) item.append(node('p', '', product.shortDescription));
      productList.append(item);
    }
    collection.append(productList);
    resultsContent.append(collection);
  }
  resultsPlaceholder.hidden = true;
  resultsContent.hidden = false;
  newCalculationButton.hidden = false;
}

unknownTimeInput.addEventListener('change', () => {
  timeInput.disabled = unknownTimeInput.checked;
  timeInput.required = !unknownTimeInput.checked;
  timeInput.setAttribute('aria-disabled', String(unknownTimeInput.checked));
  if (unknownTimeInput.checked) {
    timeInput.value = '';
    timeInput.removeAttribute('aria-invalid');
  }
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (calculating) return;
  errorSummary.hidden = true;
  const errors = collectErrors();
  if (errors.length) {
    showErrors(errors);
    status.textContent = 'O cálculo não foi iniciado. Corrija os campos indicados.';
    return;
  }
  calculating = true;
  calculateButton.disabled = true;
  resetButton.disabled = true;
  calculateButton.textContent = 'Calculando…';
  status.textContent = 'Calculando posições celestes com as bibliotecas locais…';
  try {
    const result = await engine.calculateNatalChart({
      date: dateInput.value,
      time: unknownTimeInput.checked ? undefined : timeInput.value,
      timeUnknown: unknownTimeInput.checked,
      location: latestCity,
    });
    if (result.status === 'invalid') {
      const errors = (result.errors ?? []).map((error) => ({
        field: error.field === 'date' ? dateInput : error.field === 'time' ? timeInput : null,
        message: error.message,
        location: error.field === 'location',
      }));
      showErrors(errors.length ? errors : [{ field: null, message: 'Os dados informados não puderam ser convertidos para um instante de nascimento válido.' }]);
      status.textContent = 'O cálculo não foi iniciado. Corrija os dados indicados.';
      return;
    }
    await renderResult(result);
    status.textContent = result.status === 'valid' ? 'Cálculo concluído.' : result.status === 'uncertain' ? 'Cálculo concluído com incertezas indicadas nos resultados.' : 'Não foi possível obter todos os resultados.';
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    resultsTitle.focus({ preventScroll: true });
  } catch {
    status.textContent = 'O cálculo não foi concluído. Confira os dados e tente novamente.';
  } finally {
    calculating = false;
    calculateButton.disabled = false;
    resetButton.disabled = false;
    calculateButton.textContent = 'Revelar meu universo astral';
  }
});

function resetForm() {
  if (calculating) return;
  form.reset();
  timeInput.disabled = false;
  timeInput.required = true;
  timeInput.removeAttribute('aria-disabled');
  timeInput.removeAttribute('aria-invalid');
  dateInput.removeAttribute('aria-invalid');
  cityPicker.reset();
  latestCity = null;
  showErrors([]);
  status.textContent = '';
  resultsContent.replaceChildren();
  resultsContent.hidden = true;
  resultsPlaceholder.hidden = false;
  resultsTitle.textContent = 'Resultados';
  resultsTitle.previousElementSibling.textContent = 'Seu céu de nascimento';
  resultsIntroduction.hidden = true;
  resultsIntroduction.textContent = '';
  newCalculationButton.hidden = true;
  dateInput.focus();
}

resetButton.addEventListener('click', resetForm);
newCalculationButton.addEventListener('click', () => {
  document.querySelector('#calculadora').scrollIntoView({ behavior: 'smooth', block: 'start' });
  dateInput.focus({ preventScroll: true });
});
