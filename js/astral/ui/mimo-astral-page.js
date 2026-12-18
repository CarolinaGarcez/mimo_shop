import { CityDataService } from '../services/city-data.js';
import { createTimeZoneConverter } from '../services/timezone-conversion.js';
import { createCelestialPositionService } from '../services/celestial-positions.js';
import { createAscendantService } from '../services/ascendant.js';
import { createNatalCalculationService } from '../core/natal-calculation.js';
import { createAstralContentService } from '../services/sign-content.js';
import { createCityPicker } from './city-picker.js';
import { renderShareArt, SHARE_ART_FORMATS } from './share-art-canvas.js';

const form = document.querySelector('#natal-form');
const dateInput = document.querySelector('#birth-date');
const timeInput = document.querySelector('#birth-time');
const unknownTimeInput = document.querySelector('#time-unknown');
const calculateButton = document.querySelector('#calculate-button');
const resetButton = document.querySelector('#reset-button');
const errorSummary = document.querySelector('#form-errors');
const status = document.querySelector('#calculation-status');
const resultsSection = document.querySelector('#resultados');
let resultsTitle = document.querySelector('#titulo-resultados');
const resultsIntroduction = document.querySelector('#results-introduction');
const resultsContent = document.querySelector('#results-content');
const resultsPlaceholder = document.querySelector('#results-placeholder');
const newCalculationButton = document.querySelector('#new-calculation-button');
const startButton = document.querySelector('#start-astral-button');
const calculatorSection = document.querySelector('#calculadora');
const introSection = document.querySelector('#apresentacao');
const grimoireSection = document.querySelector('#grimorio');
const stepIndicator = document.querySelector('#astral-step-indicator');
const grimoireContent = document.querySelector('#grimoire-content');
const chapterLabel = document.querySelector('#grimoire-chapter-label');
let pageNumber = null;
const grimoireAnnouncement = document.querySelector('#grimoire-announcement');
const turningPage = document.querySelector('#grimoire-turning-page');
const turningPageFront = turningPage.querySelector('.astral-page-turn-front');
const turningPageBack = turningPage.querySelector('.astral-page-turn-back');
const previousChapterButton = document.querySelector('#previous-chapter-button');
const nextChapterButton = document.querySelector('#next-chapter-button');
const chapterNavigation = document.querySelector('.astral-chapter-navigation');
const openGrimoireButton = document.querySelector('#open-grimoire-button');
const shareResultButton = document.querySelector('#share-result-button');
const shareArtDialog = document.querySelector('#share-art-dialog');
const shareArtCanvas = document.querySelector('#share-art-canvas');
const shareArtTheme = document.querySelector('#share-art-theme');
const shareArtCaption = document.querySelector('#share-art-caption');
const shareArtStatus = document.querySelector('#share-art-status');
const shareArtDownload = document.querySelector('#share-art-download');
const shareArtNative = document.querySelector('#share-art-native');
const shareArtCopy = document.querySelector('#share-art-copy');
const shareArtBack = document.querySelector('#share-art-back');
const closeShareArt = document.querySelector('#close-share-art');
let activeStage = 'intro';
const stageStack = ['intro'];
let latestResult = null;
let latestShareBlob = null;
let shareRenderRevision = 0;
let grimoireChapters = [];
let activeChapter = 0;
let turningChapter = false;
let turnTimeout = 0;
let touchStart = null;
const stageCopy = { intro: 'Etapa 1 de 4 · O Portal', calculator: 'Etapa 2 de 4 · Sua Origem', results: 'Etapa 3 de 4 · A Revelação', grimoire: 'Etapa 4 de 4 · Seu Grimório Astral' };
const effectsToggle = document.querySelector('#astral-effects-toggle');
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const touchQuery = window.matchMedia('(pointer: coarse)');
const decorativeLayer = document.createElement('div');
decorativeLayer.className = 'astral-decorative-layer';
decorativeLayer.setAttribute('aria-hidden', 'true');
const cursorStar = document.createElement('img');
cursorStar.className = 'astral-cursor-star';
cursorStar.src = '/assets/astral/ornaments/star.webp';
cursorStar.alt = '';
cursorStar.width = 24;
cursorStar.height = 24;
decorativeLayer.append(cursorStar);
for (let index = 0; index < 34; index += 1) {
  const star = document.createElement('span');
  star.className = 'astral-background-star';
  star.style.setProperty('--star-x', `${(index * 37 + 11) % 100}%`);
  star.style.setProperty('--star-y', `${(index * 61 + 7) % 100}%`);
  star.style.setProperty('--star-size', `${index % 5 === 0 ? 3 : index % 3 === 0 ? 2 : 1}px`);
  star.style.setProperty('--star-delay', `${(index % 9) * -0.7}s`);
  decorativeLayer.append(star);
}
document.body.append(decorativeLayer);
let effectsEnabled = localStorage.getItem('mimo-astral-effects') !== 'off' && !reducedMotionQuery.matches;
const particles = [];
let lastParticleAt = 0;
function setEffectsEnabled(enabled) {
  effectsEnabled = enabled && !reducedMotionQuery.matches;
  document.body.classList.toggle('astral-effects-off', !effectsEnabled);
  effectsToggle.setAttribute('aria-pressed', String(effectsEnabled));
  effectsToggle.textContent = effectsEnabled ? 'Desativar efeitos' : 'Ativar efeitos';
  if (!effectsEnabled) {
    particles.forEach((particle) => particle.remove());
    particles.length = 0;
    cursorStar.style.opacity = '0';
  }
}
setEffectsEnabled(effectsEnabled);
effectsToggle.addEventListener('click', () => {
  const next = !effectsEnabled;
  localStorage.setItem('mimo-astral-effects', next ? 'on' : 'off');
  setEffectsEnabled(next);
});
reducedMotionQuery.addEventListener('change', () => setEffectsEnabled(!reducedMotionQuery.matches && localStorage.getItem('mimo-astral-effects') !== 'off'));
window.addEventListener('pointermove', (event) => {
  if (!effectsEnabled || touchQuery.matches || document.hidden || event.pointerType === 'touch') return;
  cursorStar.style.transform = `translate3d(${event.clientX + 10}px, ${event.clientY + 8}px, 0)`;
  cursorStar.style.opacity = '0.9';
  const now = performance.now();
  if (now - lastParticleAt < 45 || particles.length >= (matchMedia('(max-width: 760px)').matches ? 5 : 12)) return;
  lastParticleAt = now;
  const particle = document.createElement('span');
  particle.className = 'astral-cursor-particle';
  particle.style.left = `${event.clientX}px`;
  particle.style.top = `${event.clientY}px`;
  decorativeLayer.append(particle);
  particles.push(particle);
  particle.addEventListener('animationend', () => {
    particle.remove();
    const position = particles.indexOf(particle);
    if (position !== -1) particles.splice(position, 1);
  }, { once: true });
}, { passive: true });
document.addEventListener('visibilitychange', () => {
  document.body.classList.toggle('astral-tab-inactive', document.hidden);
  if (document.hidden) {
    particles.forEach((particle) => particle.remove());
    particles.length = 0;
    cursorStar.style.opacity = '0';
  }
});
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

function decorateButton(button, iconName) {
  if (!button || button.querySelector('.astral-button-icon')) return;
  const icon = node('img', 'astral-button-icon');
  icon.src = `/assets/astral/icons/${iconName}.webp`;
  icon.alt = '';
  icon.width = 22;
  icon.height = 22;
  icon.decoding = 'async';
  button.prepend(icon);
}

decorateButton(calculateButton, 'calendar');
decorateButton(newCalculationButton, 'new-calculation');
decorateButton(shareResultButton, 'share');
for (const input of document.querySelectorAll('.astral-city-picker input[type="search"]')) {
  const label = input.closest('label');
  if (!label || label.querySelector('.astral-field-icon')) continue;
  const icon = node('img', 'astral-field-icon');
  icon.src = '/assets/astral/icons/location.webp';
  icon.alt = '';
  icon.width = 24;
  icon.height = 24;
  icon.decoding = 'async';
  label.prepend(icon);
}

function updateStageHeading(stage) {
  const stageHeadings = [['intro', 'titulo-principal'], ['calculator', 'titulo-calculadora'], ['results', 'titulo-resultados'], ['grimoire', 'titulo-grimorio']];
  for (const [name, id] of stageHeadings) {
    const current = document.getElementById(id);
    const tagName = name === stage ? 'H1' : 'H2';
    if (!current || current.tagName === tagName) continue;
    const replacement = document.createElement(tagName.toLowerCase());
    for (const attribute of current.attributes) replacement.setAttribute(attribute.name, attribute.value);
    replacement.replaceChildren(...current.childNodes);
    current.replaceWith(replacement);
    if (id === 'titulo-resultados') resultsTitle = replacement;
  }
}

function setStage(stage, { focus = true, history = true } = {}) {
  if (!Object.hasOwn(stageCopy, stage) || (['results', 'grimoire'].includes(stage) && !latestResult)) return;
  activeStage = stage;
  document.body.dataset.astralStage = stage;
  updateStageHeading(stage);
  if (stageStack.at(-1) !== stage) stageStack.push(stage);
  for (const [name, section] of [['intro', introSection], ['calculator', calculatorSection], ['results', resultsSection], ['grimoire', grimoireSection]]) {
    section.hidden = name !== stage;
  }
  stepIndicator.textContent = stageCopy[stage];
  if (history) window.history.pushState({ astralStage: stage, stageStack: [...stageStack] }, '', window.location.pathname);
  const heading = stage === 'intro' ? document.querySelector('#titulo-principal') : stage === 'calculator' ? document.querySelector('#titulo-calculadora') : stage === 'results' ? resultsTitle : document.querySelector('#titulo-grimorio');
  if (focus) heading?.focus({ preventScroll: true });
  const contentTop = document.querySelector('.astral-header').getBoundingClientRect().bottom + window.scrollY;
  window.scrollTo({ top: Math.max(0, contentTop - 12), left: 0, behavior: 'instant' });
  requestAnimationFrame(() => {
    const correctedTop = document.querySelector('.astral-header').getBoundingClientRect().bottom + window.scrollY;
    window.scrollTo({ top: Math.max(0, correctedTop - 12), left: 0, behavior: 'instant' });
  });
}

window.addEventListener('popstate', (event) => {
  const requested = event.state?.astralStage ?? 'intro';
  latestResult = event.state?.hasResult ? latestResult : latestResult;
  if (!['results', 'grimoire'].includes(requested) || latestResult) {
    activeStage = requested;
    document.body.dataset.astralStage = requested;
    updateStageHeading(requested);
    stageStack.splice(0, stageStack.length, ...(event.state?.stageStack ?? [requested]));
    for (const [name, section] of [['intro', introSection], ['calculator', calculatorSection], ['results', resultsSection], ['grimoire', grimoireSection]]) section.hidden = name !== requested;
    stepIndicator.textContent = stageCopy[requested];
    const heading = requested === 'intro' ? document.querySelector('#titulo-principal') : requested === 'calculator' ? document.querySelector('#titulo-calculadora') : requested === 'results' ? resultsTitle : document.querySelector('#titulo-grimorio');
    heading?.focus({ preventScroll: true });
    const contentTop = document.querySelector('.astral-header').getBoundingClientRect().bottom + window.scrollY;
    window.scrollTo({ top: Math.max(0, contentTop - 12), left: 0, behavior: 'instant' });
  }
});
window.history.replaceState({ astralStage: 'intro', stageStack: ['intro'] }, '', window.location.pathname);
startButton.addEventListener('click', () => setStage('calculator'));
document.querySelector('#back-to-portal-button').addEventListener('click', () => setStage('intro'));
document.querySelector('#edit-data-button').addEventListener('click', () => setStage('calculator'));
document.querySelector('#back-to-results-button').addEventListener('click', () => setStage('results'));
document.querySelector('#open-grimoire-button').addEventListener('click', () => setStage('grimoire'));
function buildShareCaption(signs) {
  const byName = new Map(signs.map((sign) => [sign.name, sign]));
  const positions = [['sun', '☉ Meu Sol'], ['moon', '☾ Minha Lua'], ['ascendant', '↑ Meu Ascendente']];
  const confirmed = positions.flatMap(([key, label]) => {
    const body = latestResult?.[key];
    const sign = body?.status === 'valid' ? byName.get(body.sign) : null;
    return sign ? [`${label}: ${sign.name}`] : [];
  });
  const solar = latestResult?.sun?.status === 'valid' ? byName.get(latestResult.sun.sign) : null;
  const lines = ['Descobri meu universo astral! ✨', '', ...confirmed, ''];
  if (solar?.phrase) lines.push(solar.phrase, '');
  lines.push('Descubra também o seu com o Mimo Astral.', '', '#MimoAstral #UniversoAstral #MimoDigital');
  return lines.join('\n');
}

function selectedShareFormat() {
  return document.querySelector('input[name="share-format"]:checked')?.value ?? 'story';
}

function setShareActionsDisabled(disabled) {
  shareArtDownload.disabled = disabled;
  shareArtNative.disabled = disabled;
  shareArtCopy.disabled = disabled;
}

async function renderSharePreview() {
  const revision = ++shareRenderRevision;
  latestShareBlob = null;
  setShareActionsDisabled(true);
  shareArtStatus.textContent = 'Preparando a prévia local…';
  try {
    const signs = await contentService.loadSigns();
    shareArtCaption.value = buildShareCaption(signs);
    const format = selectedShareFormat();
    const dimensions = SHARE_ART_FORMATS[format];
    const renderCanvas = document.createElement('canvas');
    const rendered = await renderShareArt(renderCanvas, { format, theme: shareArtTheme.value, chart: latestResult, signs });
    if (revision !== shareRenderRevision) return;
    shareArtCanvas.width = renderCanvas.width;
    shareArtCanvas.height = renderCanvas.height;
    shareArtCanvas.getContext('2d', { alpha: false }).drawImage(renderCanvas, 0, 0);
    const confirmedSummary = rendered.confirmedPositions.map((key) => {
      const label = key === 'sun' ? 'Sol' : key === 'moon' ? 'Lua' : 'Ascendente';
      return `${label} em ${latestResult[key].sign}`;
    });
    shareArtCanvas.setAttribute('aria-label', `Prévia ${format === 'story' ? 'Stories' : 'Feed'}, ${dimensions.width} por ${dimensions.height} pixels. ${confirmedSummary.length ? confirmedSummary.join(', ') : 'Sem posições confirmadas.'}`);
    const blob = await new Promise((resolve, reject) => shareArtCanvas.toBlob((value) => value ? resolve(value) : reject(new Error('O navegador não conseguiu exportar a imagem PNG.')), 'image/png'));
    if (revision !== shareRenderRevision) return;
    latestShareBlob = blob;
    setShareActionsDisabled(false);
    shareArtStatus.textContent = `Prévia pronta · ${rendered.theme} · ${dimensions.width} × ${dimensions.height} px · PNG.`;
  } catch (error) {
    if (revision !== shareRenderRevision) return;
    shareArtStatus.textContent = error?.message || 'Não foi possível preparar a imagem. Tente outra combinação.';
  }
}

function downloadShareArt() {
  if (!latestShareBlob) return;
  const url = URL.createObjectURL(latestShareBlob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `meu-universo-astral-${selectedShareFormat()}.png`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  shareArtStatus.textContent = 'Imagem PNG baixada neste dispositivo.';
}

shareResultButton.addEventListener('click', async () => {
  if (!latestResult || latestResult.status === 'invalid') return;
  shareArtDialog.showModal();
  await renderSharePreview();
});
for (const control of document.querySelectorAll('input[name="share-format"]')) control.addEventListener('change', renderSharePreview);
shareArtTheme.addEventListener('change', renderSharePreview);
shareArtDownload.addEventListener('click', downloadShareArt);
shareArtNative.addEventListener('click', async () => {
  if (!latestShareBlob) return;
  const file = new File([latestShareBlob], `meu-universo-astral-${selectedShareFormat()}.png`, { type: 'image/png' });
  try {
    let canShareFile = false;
    try { canShareFile = typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] }); } catch { canShareFile = false; }
    if (canShareFile) {
      await navigator.share({ files: [file], title: 'Meu universo astral', text: shareArtCaption.value });
      shareArtStatus.textContent = 'Imagem compartilhada pelo menu do dispositivo.';
    } else {
      downloadShareArt();
      shareArtStatus.textContent = 'Este navegador não compartilha arquivos por aqui; baixamos a imagem PNG para você compartilhar manualmente.';
    }
  } catch (error) {
    if (error?.name === 'AbortError') shareArtStatus.textContent = 'Compartilhamento cancelado.';
    else shareArtStatus.textContent = 'Não foi possível compartilhar agora. Você ainda pode baixar a imagem PNG.';
  }
});
shareArtCopy.addEventListener('click', async () => {
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(shareArtCaption.value);
    else {
      shareArtCaption.focus();
      shareArtCaption.select();
      if (!document.execCommand('copy')) throw new Error('copy command failed');
    }
    shareArtStatus.textContent = 'Legenda copiada.';
  } catch {
    shareArtStatus.textContent = 'Não foi possível copiar automaticamente. Selecione e copie a legenda no campo.';
    shareArtCaption.focus();
    shareArtCaption.select();
  }
});
function closeShareDialog() {
  if (shareArtDialog.open) shareArtDialog.close();
}
shareArtBack.addEventListener('click', closeShareDialog);
closeShareArt.addEventListener('click', closeShareDialog);
shareArtDialog.addEventListener('close', () => {
  shareRenderRevision += 1;
  latestShareBlob = null;
  shareResultButton.focus({ preventScroll: true });
});
previousChapterButton.addEventListener('click', () => turnToChapter(activeChapter - 1));
nextChapterButton.addEventListener('click', () => turnToChapter(activeChapter + 1));
grimoireSection.addEventListener('keydown', (event) => {
  if (activeStage !== 'grimoire' || event.altKey || event.ctrlKey || event.metaKey) return;
  if (!['ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown'].includes(event.key)) return;
  event.preventDefault();
  turnToChapter(activeChapter + (event.key === 'ArrowRight' || event.key === 'PageDown' ? 1 : -1));
});
grimoireSection.addEventListener('pointerdown', (event) => {
  if (event.pointerType !== 'touch' || turningChapter) return;
  touchStart = { x: event.clientX, y: event.clientY };
});
grimoireSection.addEventListener('pointerup', (event) => {
  if (!touchStart || event.pointerType !== 'touch') return;
  const deltaX = event.clientX - touchStart.x;
  const deltaY = event.clientY - touchStart.y;
  touchStart = null;
  if (Math.abs(deltaX) < 52 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return;
  turnToChapter(activeChapter + (deltaX < 0 ? 1 : -1));
});
grimoireSection.addEventListener('pointercancel', () => { touchStart = null; });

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
  else if (first.location) {
    if (/coordenada|fuso|latitude|longitude|manual/i.test(first.message)) cityPicker.expandAdvanced();
    else cityPicker.focus();
  }
  else errorSummary.focus();
}

function list(items) {
  const ul = node('ul');
  for (const value of items) ul.append(node('li', '', value));
  return ul;
}

function buildChapterPages(index) {
  const chapter = grimoireChapters[index];
  const title = node('h2', '', chapter.confirmedSign ? `${chapter.position} · ${chapter.sign.name}` : `${chapter.position} · posição não confirmada`);
  const chapterKicker = node('p', 'astral-kicker astral-book-chapter-index', `Capítulo ${['I', 'II', 'III'][index]}`);
  const topic = node('p', 'astral-book-topic', chapter.topic);
  const phrase = chapter.confirmedSign ? node('blockquote', 'astral-result-phrase', `“${chapter.sign.phrase}”`) : null;
  const interpretation = node('p', 'astral-grimoire-interpretation', chapter.confirmedSign ? chapter.sign.interpretations[chapter.key] : 'Esta posição não foi confirmada neste cálculo. Revise os avisos apresentados na Revelação para entender as possibilidades.');
  const details = node('p', 'astral-grimoire-essence', chapter.confirmedSign ? chapter.sign.essence : '');
  const illustrationPage = node('div', 'astral-book-illustration-page');
  const textPage = node('article', 'astral-book-text-page');
  if (chapter.confirmedSign) {
    const img = node('img', 'astral-grimoire-art');
    img.src = chapter.sign.illustrationAsset.path;
    img.alt = chapter.sign.illustrationAsset.altText;
    img.width = chapter.sign.illustrationAsset.width;
    img.height = chapter.sign.illustrationAsset.height;
    img.loading = 'lazy';
    img.decoding = 'async';
    const constellation = node('img', 'astral-grimoire-constellation');
    constellation.src = `/assets/astral/constellations/${chapter.sign.slug}.webp`;
    constellation.alt = '';
    constellation.width = 220;
    constellation.height = 120;
    constellation.loading = 'lazy';
    constellation.decoding = 'async';
    const symbol = node('img', 'astral-sign-symbol');
    symbol.src = `/assets/astral/symbols/${chapter.sign.slug}.webp`;
    symbol.alt = '';
    symbol.width = 48;
    symbol.height = 48;
    symbol.loading = 'lazy';
    symbol.decoding = 'async';
    const signName = node('p', 'astral-book-sign-name', chapter.sign.name);
    signName.prepend(symbol);
    illustrationPage.append(img, constellation, signName);
    const mobileArt = node('img', 'astral-mobile-book-art');
    mobileArt.src = chapter.sign.illustrationAsset.path;
    mobileArt.alt = chapter.sign.illustrationAsset.altText;
    mobileArt.width = chapter.sign.illustrationAsset.width;
    mobileArt.height = chapter.sign.illustrationAsset.height;
    mobileArt.loading = 'lazy';
    mobileArt.decoding = 'async';
    const mobileConstellation = constellation.cloneNode();
    mobileConstellation.className = 'astral-mobile-book-constellation';
    const mobileSign = node('p', 'astral-book-sign-name astral-mobile-book-sign', chapter.sign.name);
    const mobileSymbol = symbol.cloneNode();
    mobileSymbol.className = 'astral-sign-symbol';
    mobileSign.prepend(mobileSymbol);
    textPage.append(mobileArt, mobileConstellation, mobileSign);
  } else {
    illustrationPage.append(node('p', 'astral-book-sign-name', 'Não foi possível confirmar esta posição'));
  }
  const divider = node('img', 'astral-grimoire-divider');
  divider.src = '/assets/astral/ornaments/divider-diamond.webp';
  divider.alt = '';
  divider.width = 560;
  divider.height = 120;
  divider.loading = 'lazy';
  divider.decoding = 'async';
  textPage.append(chapterKicker, title, topic, details, divider, interpretation);
  if (phrase) textPage.append(phrase);
  const number = node('p', 'astral-book-page-number', `Página ${index + 1} de ${grimoireChapters.length}`);
  number.id = 'grimoire-page-number';
  textPage.append(number);
  return { illustrationPage, textPage, chapter };
}

function announceChapter(index) {
  const chapter = grimoireChapters[index];
  chapterLabel.textContent = `Capítulo ${['I', 'II', 'III'][index]} — ${chapter.position}: ${chapter.topic}`;
  grimoireAnnouncement.textContent = `${chapterLabel.textContent}. Página ${index + 1} de ${grimoireChapters.length}.`;
}

function showChapter(index, { announce = true } = {}) {
  if (!grimoireChapters.length || index < 0 || index >= grimoireChapters.length) return;
  activeChapter = index;
  const { illustrationPage, textPage } = buildChapterPages(index);
  grimoireContent.replaceChildren(illustrationPage, textPage);
  pageNumber = document.querySelector('#grimoire-page-number');
  pageNumber.textContent = `Página ${activeChapter + 1} de ${grimoireChapters.length}`;
  pageNumber.setAttribute('aria-label', `Página ${activeChapter + 1} de ${grimoireChapters.length}`);
  previousChapterButton.disabled = activeChapter === 0 || turningChapter;
  nextChapterButton.disabled = activeChapter === grimoireChapters.length - 1 || turningChapter;
  if (announce) announceChapter(activeChapter);
}

function removeCloneIds(element) {
  element.removeAttribute('id');
  element.querySelectorAll('[id]').forEach((child) => child.removeAttribute('id'));
}

function turnToChapter(index) {
  if (turningChapter || index < 0 || index >= grimoireChapters.length || index === activeChapter) return;
  const preserveFocus = chapterNavigation.contains(document.activeElement);
  const direction = index > activeChapter ? 'forward' : 'backward';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const restoreFocus = () => {
    if (!preserveFocus) return;
    const preferred = direction === 'forward' ? nextChapterButton : previousChapterButton;
    const fallback = direction === 'forward' ? previousChapterButton : nextChapterButton;
    (preferred.disabled ? fallback : preferred).focus({ preventScroll: true });
  };
  if (reducedMotion) {
    showChapter(index);
    restoreFocus();
    return;
  }

  const currentTextPage = grimoireContent.querySelector('.astral-book-text-page');
  const targetTextPage = buildChapterPages(index).textPage;
  const front = currentTextPage.cloneNode(true);
  const back = targetTextPage.cloneNode(true);
  removeCloneIds(front);
  removeCloneIds(back);
  turningPageFront.replaceChildren(front);
  turningPageBack.replaceChildren(back);
  turningPage.dataset.direction = direction;
  turningPage.hidden = false;
  turningChapter = true;
  previousChapterButton.disabled = true;
  nextChapterButton.disabled = true;

  const finish = () => {
    clearTimeout(turnTimeout);
    turningPage.removeEventListener('transitionend', onTransitionEnd);
    showChapter(index);
    turningPage.classList.remove('is-turning');
    turningPage.hidden = true;
    turningPageFront.replaceChildren();
    turningPageBack.replaceChildren();
    delete turningPage.dataset.direction;
    turningChapter = false;
    previousChapterButton.disabled = activeChapter === 0;
    nextChapterButton.disabled = activeChapter === grimoireChapters.length - 1;
    restoreFocus();
  };
  const onTransitionEnd = (event) => {
    if (event.target === turningPage && event.propertyName === 'transform') finish();
  };
  turningPage.addEventListener('transitionend', onTransitionEnd);
  requestAnimationFrame(() => turningPage.classList.add('is-turning'));
  turnTimeout = window.setTimeout(finish, 1000);
}

function prepareGrimoire(result, signs) {
  const positions = [
    ['sun', 'sun', 'O Sol', 'sua essência'],
    ['moon', 'moon', 'A Lua', 'seu universo emocional'],
    ['ascendant', 'ascendant', 'O Ascendente', 'sua expressão'],
  ];
  grimoireChapters = positions.flatMap(([key, interpretation, position, topic]) => {
    const body = result[key];
    const confirmedSign = body?.status === 'valid' && body.sign ? signs.find((item) => item.name === body.sign) : null;
    const sign = confirmedSign ?? signs[0];
    return [{ key: interpretation, position, topic, sign, confirmedSign }];
  });
  activeChapter = 0;
  if (grimoireChapters.length) showChapter(0, { announce: false });
  else grimoireContent.textContent = 'Não há interpretações confirmadas para este cálculo.';
}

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

function appendPositionArtwork(parent, bodyName, positionAssets) {
  const figure = node('figure', 'astral-result-artwork astral-position-artwork');
  const image = node('img');
  const asset = positionAssets[bodyName];
  if (!asset) return;
  image.src = asset.path;
  image.alt = asset.altText;
  image.width = asset.width;
  image.height = asset.height;
  image.loading = 'lazy';
  image.decoding = 'async';
  figure.append(image);
  parent.append(figure);
}

function appendBody(parent, bodyName, body, signsByName, positionAssets) {
  const card = node('article', 'astral-result-card');
  card.dataset.position = bodyName;
  card.dataset.shareSurface = `natal-${bodyName}`;
  const rawState = body?.status ?? 'unavailable';
  const state = rawState === 'uncertain-sign-boundary' ? 'uncertain' : rawState;
  const heading = node('header', 'astral-result-card-heading');
  const positionIcon = node('img', 'astral-position-icon');
  positionIcon.src = `/assets/astral/icons/${bodyName}.webp`;
  positionIcon.alt = '';
  positionIcon.width = 36;
  positionIcon.height = 36;
  positionIcon.decoding = 'async';
  heading.append(positionIcon, node('h2', '', bodyName === 'sun' ? 'Sol' : bodyName === 'moon' ? 'Lua' : 'Ascendente'));
  card.append(heading);
  const stateText = state === 'valid' ? 'Calculado' : state === 'uncertain' ? 'Incerto' : 'Indisponível';
  const badge = node('span', 'astral-result-status', stateText);
  badge.dataset.state = state;
  if (state !== 'valid') {
    const statusRow = node('div', 'astral-result-status-row');
    statusRow.append(badge);
    card.append(statusRow);
  }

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
    const signTitle = node('h3', 'astral-result-sign', sign ? sign.name : body.sign);
    if (sign) {
      const mark = node('img', 'astral-sign-symbol');
      mark.src = `/assets/astral/symbols/${sign.slug}.webp`;
      mark.alt = '';
      mark.width = 34;
      mark.height = 34;
      mark.loading = 'lazy';
      mark.decoding = 'async';
      signTitle.prepend(mark);
    }
    card.append(signTitle);
    const facets = node('div', 'astral-result-facets');
    if (body.element) {
      const facet = node('span', 'astral-result-facet');
      const elementIcon = node('img');
      elementIcon.src = `/assets/astral/symbols/element-${({ Fogo: 'fogo', Terra: 'terra', Ar: 'ar', Água: 'agua' })[body.element]}.webp`;
      elementIcon.alt = '';
      elementIcon.width = 24;
      elementIcon.height = 24;
      elementIcon.loading = 'lazy';
      facet.append(elementIcon, document.createTextNode(`Elemento · ${body.element}`));
      facets.append(facet);
    }
    if (body.modality) {
      const facet = node('span', 'astral-result-facet');
      const modalityIcon = node('img');
      modalityIcon.src = `/assets/astral/symbols/modality-${({ Cardinal: 'cardinal', Fixa: 'fixa', Mutável: 'mutavel' })[body.modality]}.webp`;
      modalityIcon.alt = '';
      modalityIcon.width = 24;
      modalityIcon.height = 24;
      modalityIcon.loading = 'lazy';
      facet.append(modalityIcon, document.createTextNode(`Modalidade · ${body.modality}`));
      facets.append(facet);
    }
    if (facets.childElementCount) card.append(facets);
    if (sign) {
      const briefDescription = sign.essence.split(/(?<=[.!?])\s+/u)[0];
      card.append(node('p', 'astral-result-interpretation', briefDescription));
      card.append(node('blockquote', 'astral-result-phrase', `“${sign.phrase}”`));
      const technical = node('details', 'astral-technical-details');
      technical.append(node('summary', '', 'Detalhes técnicos do cálculo'));
      if (Number.isFinite(body.degreesInSign)) technical.append(node('p', '', `${body.degreesInSign.toFixed(4)}° dentro de ${body.sign}`));
      if (body.longitude != null) technical.append(node('p', '', `Longitude eclíptica: ${body.longitude}°`));
      if (technical.childElementCount > 1) card.append(technical);
    } else {
      appendPositionArtwork(card, bodyName, positionAssets);
      card.append(node('p', 'astral-result-detail', 'A interpretação deste signo não está disponível no conteúdo local.'));
    }
  } else if (state === 'uncertain') {
    appendPositionArtwork(card, bodyName, positionAssets);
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
    if (body?.possibleSigns?.length) {
      card.append(node('p', 'astral-result-detail', body.possibleSigns.length > 1
        ? 'Signos possíveis — não confirmados:'
        : 'Signo possível — não confirmado:'));
      const possible = node('ul', 'astral-possible-signs');
      for (const name of body.possibleSigns) {
        const sign = signsByName.get(name);
        possible.append(node('li', '', sign ? `${sign.symbol} ${sign.name}` : name));
      }
      card.append(possible);
    }
    const technical = node('details', 'astral-technical-details');
    technical.append(node('summary', '', 'Detalhes técnicos das possibilidades'));
    if (body?.reason) technical.append(node('p', 'astral-result-detail', `Código do aviso: ${body.reason}`));
    if (body?.options?.length) {
      technical.append(node('p', 'astral-result-detail', 'Opções correspondentes aos instantes UTC possíveis:'));
      technical.append(list(body.options.map((option) => `${option.utc}: ${option.sign ?? 'posição indisponível'}`)));
    }
    card.append(technical);
  } else {
    appendPositionArtwork(card, bodyName, positionAssets);
    card.append(node('p', 'astral-result-detail', body?.reason === 'unknown-time'
      ? 'O ascendente não é calculado sem um horário de nascimento conhecido.'
      : 'Esta posição não está disponível para os dados informados.'));
    if (body?.reason) {
      const technical = node('details', 'astral-technical-details');
      technical.append(node('summary', '', 'Detalhes técnicos da disponibilidade'));
      technical.append(node('p', 'astral-result-detail', `Código do aviso: ${body.reason}`));
      card.append(technical);
    }
  }

  const directMessages = new Set([...card.querySelectorAll(':scope > .astral-result-detail')].map((item) => item.textContent));
  const technicalWarnings = (body?.warnings ?? []).filter((warning) => /\bGAST\b|obliquidade verdadeira|refração atmosférica/i.test(warning));
  const visibleWarnings = (body?.warnings ?? []).filter((warning) => !technicalWarnings.includes(warning) && !directMessages.has(warning));
  if (visibleWarnings.length) card.append(list(visibleWarnings));
  if (technicalWarnings.length) {
    let technical = card.querySelector(':scope > .astral-technical-details');
    if (!technical) {
      technical = node('details', 'astral-technical-details');
      technical.append(node('summary', '', 'Notas técnicas do cálculo'));
      card.append(technical);
    }
    for (const warning of technicalWarnings) technical.append(node('p', 'astral-result-detail', warning));
  }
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
  latestResult = result;
  prepareGrimoire(result, signs);
  resultsContent.replaceChildren();
  resultsTitle.textContent = 'A Revelação';
  resultsIntroduction.textContent = 'Três cartas para explorar os símbolos do seu céu de nascimento.';
  resultsIntroduction.hidden = false;
  resultsTitle.previousElementSibling.textContent = 'Etapa 3 · A Revelação';
  const summary = node('details', 'astral-result-summary');
  summary.append(node('summary', '', 'Local e horário do cálculo'));
  const summaryBody = node('div', 'astral-result-summary-body');
  if (result.location) {
    const countryName = result.location.countryCode === 'BR' ? 'Brasil' : result.location.country;
    const locationText = result.location.city
      ? [result.location.city, result.location.region, countryName].filter(Boolean).join(' — ')
      : `Coordenadas informadas: ${result.location.latitude}, ${result.location.longitude}`;
    summaryBody.append(node('p', 'astral-result-location', locationText));
  }
  if (result.time?.utc) summaryBody.append(node('p', '', `Instante UTC: ${result.time.utc} · Offset aplicado: ${result.time.offset} · Fuso: ${result.location?.timeZone ?? ''}${result.time.isDaylightSaving ? ' · horário de verão' : ''}`));
  if (result.time?.options?.length) summaryBody.append(node('p', '', 'O horário local é ambíguo. As opções abaixo permanecem separadas; nenhuma foi escolhida automaticamente.'));
  if (Number.isFinite(result.time?.durationHours)) summaryBody.append(node('p', '', `O dia local considerado teve ${result.time.durationHours} horas.`));
  summary.append(summaryBody);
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
    collection.append(node('p', 'astral-kicker', 'Continue explorando · Coleção Universo Místico'));
    const productList = node('ul');
    for (const product of products) {
      const item = node('li');
      const link = node('a', '', product.name);
      link.href = `/produtos/${encodeURIComponent(product.id)}/`;
      item.append(link);
      productList.append(item);
    }
    collection.append(productList);
    resultsContent.append(collection);
  }
  resultsPlaceholder.hidden = true;
  resultsContent.hidden = false;
  newCalculationButton.hidden = false;
  openGrimoireButton.hidden = false;
  shareResultButton.hidden = false;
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
    setStage('results');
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
  document.querySelector('.astral-results-subtitle')?.remove();
  resultsTitle.previousElementSibling.textContent = 'Seu céu de nascimento';
  resultsIntroduction.hidden = true;
  resultsIntroduction.textContent = '';
  newCalculationButton.hidden = true;
  openGrimoireButton.hidden = true;
  shareResultButton.hidden = true;
  latestResult = null;
  grimoireChapters = [];
  setStage('calculator');
  dateInput.focus();
}

resetButton.addEventListener('click', resetForm);
newCalculationButton.addEventListener('click', () => {
  latestResult = null;
  resultsContent.replaceChildren();
  resultsContent.hidden = true;
  newCalculationButton.hidden = true;
  openGrimoireButton.hidden = true;
  setStage('calculator');
  dateInput.focus({ preventScroll: true });
});

document.querySelector('#natal-form').addEventListener('input', () => {
  if (latestResult) {
    latestResult = null;
    resultsContent.replaceChildren();
    resultsContent.hidden = true;
    newCalculationButton.hidden = true;
    openGrimoireButton.hidden = true;
    shareResultButton.hidden = true;
  }
});
