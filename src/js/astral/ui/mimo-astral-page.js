import { CityDataService } from '../services/city-data.js';
import { createTimeZoneConverter } from '../services/timezone-conversion.js';
import { createCelestialPositionService } from '../services/celestial-positions.js';
import { createAscendantService } from '../services/ascendant.js';
import { createNatalCalculationService } from '../core/natal-calculation.js';
import { createAstralContentService } from '../services/sign-content.js';
import { createCityPicker } from './city-picker.js';
import { exportShareArtPng, renderShareArt, SHARE_ART_FORMATS } from './share-art-canvas.js';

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
const previousChapterButton = document.querySelector('#previous-chapter-button');
const nextChapterButton = document.querySelector('#next-chapter-button');
const chapterNavigation = document.querySelector('.astral-chapter-navigation');
const grimoireProgress = document.querySelector('#grimoire-progress');
const grimoireProgressLabel = document.querySelector('#grimoire-progress-label');
const grimoireChapterList = document.querySelector('#grimoire-chapter-list');
const grimoireSummary = document.querySelector('#grimoire-summary');
const GRIMOIRE_PAGE_LABELS = Object.freeze([
  'Abertura',
  'Meu universo astral',
  'Meu Sol',
  'Minha Lua',
  'Meu Ascendente',
  'Meus elementos e símbolos',
  'Encerramento',
]);
const GRIMOIRE_PAGE_COUNT = GRIMOIRE_PAGE_LABELS.length;
const openGrimoireButton = document.querySelector('#open-grimoire-button');
const shareResultButton = document.querySelector('#share-result-button');
const shareArtDialog = document.querySelector('#share-art-dialog');
const shareArtCanvas = document.querySelector('#share-art-canvas');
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
const stageCopy = { intro: 'Etapa atual: O Portal', calculator: 'Etapa atual: Sua Origem', results: 'Etapa atual: A Revelação', grimoire: 'Etapa atual: Meu Diário Celestial' };
const effectsToggle = document.querySelector('#astral-effects-toggle');
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const touchOnlyQuery = window.matchMedia('(pointer: coarse) and (hover: none)');
const decorativeLayer = document.createElement('div');
decorativeLayer.className = 'astral-decorative-layer';
decorativeLayer.setAttribute('aria-hidden', 'true');
const cursorStar = document.createElement('span');
cursorStar.className = 'astral-cursor-star';
cursorStar.setAttribute('aria-hidden', 'true');
decorativeLayer.append(cursorStar);
for (let index = 0; index < 34; index += 1) {
  const star = document.createElement('span');
  star.className = 'astral-background-star';
  star.style.setProperty('--star-x', `${(index * 37 + 11) % 100}%`);
  star.style.setProperty('--star-y', `${(index * 61 + 7) % 100}%`);
  star.style.setProperty('--star-size', `${index % 7 === 0 ? 4 : index % 3 === 0 ? 3 : 2}px`);
  star.style.setProperty('--star-opacity', `${0.13 + ((index * 17) % 16) / 100}`);
  star.style.setProperty('--star-duration', `${4.8 + ((index * 13) % 36) / 10}s`);
  star.style.setProperty('--star-delay', `${(index % 9) * -0.7}s`);
  if (index % 6 === 0) star.classList.add('astral-background-star-cross');
  decorativeLayer.append(star);
}
document.body.append(decorativeLayer);
let effectsEnabled = localStorage.getItem('mimo-astral-effects') !== 'off' && !reducedMotionQuery.matches;
const particles = [];
let lastParticleAt = 0;
let pointerFrame = 0;
let pointerTarget = null;
let pointerCurrent = null;
let lastTrailPoint = null;
const MAX_TRAIL_PARTICLES = 28;
const TRAIL_MIN_DISTANCE = 8;
const TRAIL_MIN_INTERVAL = 18;

function clearTrailParticles() {
  particles.forEach((particle) => particle.remove());
  particles.length = 0;
}

function createTrailStar(x, y) {
  if (particles.length >= MAX_TRAIL_PARTICLES) return;
  const particle = document.createElement('span');
  const size = 8 + Math.random() * 7;
  const hue = Math.random() < 0.78 ? 39 + Math.random() * 12 : 266 + Math.random() * 19;
  particle.className = 'astral-cursor-particle';
  particle.style.left = `${x + (Math.random() - 0.5) * 8}px`;
  particle.style.top = `${y + (Math.random() - 0.5) * 8}px`;
  particle.style.setProperty('--trail-size', `${size.toFixed(1)}px`);
  particle.style.setProperty('--trail-hue', `${hue.toFixed(1)}`);
  particle.style.setProperty('--trail-drift-x', `${((Math.random() - 0.5) * 22).toFixed(1)}px`);
  particle.style.setProperty('--trail-drift-y', `${(-8 - Math.random() * 20).toFixed(1)}px`);
  particle.style.setProperty('--trail-duration', `${(400 + Math.random() * 500).toFixed(0)}ms`);
  particle.style.setProperty('--trail-rotation', `${((Math.random() * 90) - 45).toFixed(0)}deg`);
  decorativeLayer.append(particle);
  particles.push(particle);
  particle.addEventListener('animationend', () => {
    particle.remove();
    const position = particles.indexOf(particle);
    if (position !== -1) particles.splice(position, 1);
  }, { once: true });
}

function animatePointer() {
  pointerFrame = 0;
  if (!effectsEnabled || document.hidden || !pointerTarget) return;
  if (!pointerCurrent) pointerCurrent = { ...pointerTarget };
  const dx = pointerTarget.x - pointerCurrent.x;
  const dy = pointerTarget.y - pointerCurrent.y;
  pointerCurrent.x += dx * 0.34;
  pointerCurrent.y += dy * 0.34;
  cursorStar.style.transform = `translate3d(${pointerCurrent.x - 15}px, ${pointerCurrent.y - 15}px, 0)`;
  cursorStar.style.opacity = '1';

  const now = performance.now();
  if (lastTrailPoint) {
    const distance = Math.hypot(pointerTarget.x - lastTrailPoint.x, pointerTarget.y - lastTrailPoint.y);
    if (distance >= TRAIL_MIN_DISTANCE && now - lastParticleAt >= TRAIL_MIN_INTERVAL) {
      const particleCount = Math.min(5, Math.max(1, Math.floor(distance / 14)));
      const trailDx = pointerTarget.x - lastTrailPoint.x;
      const trailDy = pointerTarget.y - lastTrailPoint.y;
      for (let index = 1; index <= particleCount; index += 1) {
        const progress = index / particleCount;
        createTrailStar(lastTrailPoint.x + trailDx * progress, lastTrailPoint.y + trailDy * progress);
      }
      lastParticleAt = now;
      lastTrailPoint = { ...pointerTarget };
    }
  } else {
    lastTrailPoint = { ...pointerTarget };
  }
  if (Math.abs(dx) > 0.45 || Math.abs(dy) > 0.45) pointerFrame = requestAnimationFrame(animatePointer);
}

function setEffectsEnabled(enabled) {
  effectsEnabled = enabled && !reducedMotionQuery.matches;
  document.body.classList.toggle('astral-effects-off', !effectsEnabled);
  effectsToggle.checked = effectsEnabled;
  effectsToggle.disabled = reducedMotionQuery.matches;
  if (!effectsEnabled) {
    if (pointerFrame) cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
    clearTrailParticles();
    pointerTarget = null;
    pointerCurrent = null;
    lastTrailPoint = null;
    cursorStar.style.opacity = '0';
  }
}
setEffectsEnabled(effectsEnabled);
effectsToggle.addEventListener('change', () => {
  const next = effectsToggle.checked;
  localStorage.setItem('mimo-astral-effects', next ? 'on' : 'off');
  setEffectsEnabled(next);
});
reducedMotionQuery.addEventListener('change', () => setEffectsEnabled(!reducedMotionQuery.matches && localStorage.getItem('mimo-astral-effects') !== 'off'));
window.addEventListener('pointermove', (event) => {
  if (!effectsEnabled || touchOnlyQuery.matches || document.hidden || event.pointerType === 'touch') return;
  pointerTarget = { x: event.clientX, y: event.clientY };
  if (!pointerFrame) pointerFrame = requestAnimationFrame(animatePointer);
}, { passive: true });
window.addEventListener('pointerleave', () => {
  pointerTarget = null;
  pointerCurrent = null;
  lastTrailPoint = null;
  cursorStar.style.opacity = '0';
});
document.addEventListener('visibilitychange', () => {
  document.body.classList.toggle('astral-tab-inactive', document.hidden);
  if (document.hidden) {
    if (pointerFrame) cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
    clearTrailParticles();
    pointerTarget = null;
    pointerCurrent = null;
    lastTrailPoint = null;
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
void renderPortalProductEditorial();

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
  const shopEditorial = document.querySelector('#mimo-shop-editorial');
  if (shopEditorial?.dataset.ready === 'true') shopEditorial.hidden = stage !== 'intro';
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
function buildShareCaption() {
  return ['Meu universo astral', '', 'Existe um universo inteiro em você.', '', 'Descubra gratuitamente o seu.', 'https://mimo-shop.pages.dev/mimo-astral/', '', '#MimoAstral #UniversoAstral'].join('\n');
}

function selectedShareFormat() {
  return document.querySelector('input[name="share-format"]:checked')?.value ?? 'story';
}

function setShareActionsDisabled(disabled) {
  shareArtDownload.disabled = disabled;
  let nativeAvailable = false;
  if (!disabled && latestShareBlob) {
    try {
      const file = new File([latestShareBlob], 'mimo-astral.png', { type: 'image/png' });
      nativeAvailable = typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
    } catch { nativeAvailable = false; }
  }
  shareArtNative.hidden = disabled || !nativeAvailable;
  shareArtNative.disabled = disabled || !nativeAvailable;
  shareArtCopy.disabled = disabled;
}

async function renderSharePreview() {
  const revision = ++shareRenderRevision;
  latestShareBlob = null;
  setShareActionsDisabled(true);
  shareArtStatus.textContent = 'Preparando a prévia local…';
  try {
    const signs = await contentService.loadSigns();
    shareArtCaption.value = buildShareCaption();
    const format = selectedShareFormat();
    const dimensions = SHARE_ART_FORMATS[format];
    const renderCanvas = document.createElement('canvas');
    const rendered = await renderShareArt(renderCanvas, { format, chart: latestResult, signs });
    if (revision !== shareRenderRevision) return;
    shareArtCanvas.width = renderCanvas.width;
    shareArtCanvas.height = renderCanvas.height;
    shareArtCanvas.getContext('2d', { alpha: false }).drawImage(renderCanvas, 0, 0);
    const confirmedSummary = rendered.confirmedPositions.map((key) => {
      const label = key === 'sun' ? 'Sol' : key === 'moon' ? 'Lua' : 'Ascendente';
      return `${label} em ${latestResult[key].sign}`;
    });
    const unconfirmedSummary = rendered.unconfirmedPositions.map((key) => key === 'sun' ? 'Sol não confirmado' : key === 'moon' ? 'Lua não confirmada' : 'Ascendente não confirmado');
    shareArtCanvas.setAttribute('aria-label', `Prévia ${format === 'story' ? 'Stories' : 'Feed'}, ${dimensions.width} por ${dimensions.height} pixels. ${[...confirmedSummary, ...unconfirmedSummary].join(', ')}.`);
    const blob = await exportShareArtPng(shareArtCanvas);
    if (revision !== shareRenderRevision) return;
    latestShareBlob = blob;
    setShareActionsDisabled(false);
    shareArtStatus.dataset.shareMode = shareArtNative.hidden ? 'download-copy' : 'native-file';
    shareArtStatus.textContent = `Prévia pronta · identidade Mimo Astral · ${dimensions.width} × ${dimensions.height} px · PNG.${shareArtNative.hidden ? ' Baixe a imagem e publique manualmente onde desejar.' : ''}`;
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

function formatProductPrice(price) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price);
}

function appendProductEditorialCard(parent, product, { compact = false } = {}) {
  if (!product || !['published', 'coming-soon'].includes(product.status) ||
      (product.status === 'published' && (product.purchaseEnabled !== true || typeof product.checkoutUrl !== 'string' || !product.checkoutUrl)) ||
      (product.status === 'coming-soon' && product.purchaseEnabled !== false) ||
      !Number.isFinite(product.price) || typeof product.image !== 'string') return null;
  const card = node('article', `astral-shop-product${compact ? ' astral-shop-product-compact' : ''}`);
  card.dataset.productId = product.id;
  const figure = node('figure', 'astral-shop-product-image');
  const image = node('img');
  image.src = `/${product.image}`;
  const imageBase = product.image.replace(/\.webp$/i, '');
  image.srcset = [320, 480, 640, 768].map((width) => `/${imageBase.replace(/([^/]+)$/, 'optimized/$1')}-${width}.webp ${width}w`).join(', ');
  image.sizes = '(max-width: 700px) 82vw, (max-width: 1200px) 46vw, 352px';
  image.alt = product.imageAlt || product.name;
  image.loading = 'lazy';
  image.decoding = 'async';
  figure.append(image);
  const content = node('div', 'astral-shop-product-copy');
  content.append(node('p', 'astral-shop-product-byline', product.collection || ({ 'cartoes-digitais': 'Cartões digitais', 'livros-colorir': 'Livros de colorir', 'calendarios-organizacao': 'Calendários pôster', 'calendarios-mesa': 'Calendários de mesa', 'planners-organizacao': 'Planners e organização' }[product.category] || 'Mimo Digital')));
  content.append(node('h3', '', product.name));
  if (product.shortDescription) content.append(node('p', 'astral-shop-product-description', product.shortDescription));
  content.append(node('p', 'astral-shop-product-price', formatProductPrice(product.price)));
  const available = product.status === 'published' && product.purchaseEnabled === true;
  content.append(node('p', 'astral-shop-product-status ' + (available ? 'is-available' : 'is-coming-soon'), available ? 'Dispon\u00edvel' : 'Em breve'));
  if (available) {
    const link = node('a', 'astral-shop-product-link', 'Ver produto e comprar');
    link.href = '/produtos/' + encodeURIComponent(product.id) + '/';
    content.append(link);
  }
  card.append(figure, content);
  parent.append(card);
  return card;
}

async function renderPortalProductEditorial() {
  const section = document.querySelector('#mimo-shop-editorial');
  const list = document.querySelector('#mimo-shop-portal-products');
  const controls = document.querySelector('.astral-shop-carousel-controls');
  const previous = document.querySelector('#mimo-shop-products-previous');
  const next = document.querySelector('#mimo-shop-products-next');
  if (!section || !list) return;
  try {
    const products = await contentService.loadAstralProducts();
    if (!products.length) return;
    for (const product of products) appendProductEditorialCard(list, product, { compact: true });
    if (list.childElementCount) {
      section.dataset.ready = 'true';
      section.hidden = activeStage !== 'intro';
      if (controls && list.childElementCount > 1) controls.hidden = false;
      const originals = [...list.children];
      const pause = document.createElement('button');
      pause.type = 'button';
      pause.className = 'astral-button astral-carousel-pause';
      pause.textContent = 'Pausar carrossel';
      pause.setAttribute('aria-pressed', 'false');
      pause.setAttribute('aria-label', 'Pausar reprodução automática do carrossel');
      if (controls && originals.length > 1) controls.append(pause);
      let paused = reducedMotionQuery.matches;
      let scrollTimer = 0;
      let resizeTimer = 0;
      let interactionTimer = 0;
      const placeAtFirst = () => {
        const first = list.querySelector('[data-shop-original="true"]');
        if (first) list.scrollTo({ left: first.offsetLeft - list.offsetLeft, behavior: 'instant' });
      };
      const cloneCard = (card) => {
        const clone = card.cloneNode(true);
        clone.dataset.shopClone = 'true';
        clone.setAttribute('aria-hidden', 'true');
        clone.inert = true;
        clone.querySelectorAll('a,button,[tabindex]').forEach((element) => { element.tabIndex = -1; });
        return clone;
      };
      if (originals.length > 1) {
        const leading = cloneCard(originals.at(-1));
        const trailing = cloneCard(originals[0]);
        list.prepend(leading);
        list.append(trailing);
        originals.forEach((card) => { card.dataset.shopOriginal = 'true'; });
        requestAnimationFrame(placeAtFirst);
      } else originals[0].dataset.shopOriginal = 'true';
      const stepSize = () => {
        const card = list.querySelector('[data-shop-original="true"]');
        return card ? card.getBoundingClientRect().width + (Number.parseFloat(getComputedStyle(list).columnGap) || 0) : list.clientWidth;
      };
      const updateControls = () => {
        const enabled = originals.length > 1;
        if (previous) previous.disabled = !enabled;
        if (next) next.disabled = !enabled;
      };
      const settleLoop = () => {
        if (originals.length < 2) return;
        const step = stepSize();
        const start = originals[0].offsetLeft - list.offsetLeft;
        const end = start + originals.length * step;
        if (list.scrollLeft < start - step * .45) list.scrollTo({ left: start + (originals.length - 1) * step, behavior: 'instant' });
        else if (list.scrollLeft > end - step * .45) list.scrollTo({ left: start, behavior: 'instant' });
      };
      const updatePauseControl = () => {
        const label = paused ? 'Retomar carrossel' : 'Pausar carrossel';
        pause.textContent = label;
        pause.setAttribute('aria-label', `${label} de recomendações comerciais`);
        pause.setAttribute('aria-pressed', String(paused));
      };
      const stopTimer = () => window.clearInterval(autoTimer);
      const resumeTimer = () => {
        stopTimer();
        if (!paused && !document.hidden && originals.length > 1) autoTimer = window.setInterval(() => moveCarousel(1), 4800);
      };
      let autoTimer = 0;
      const moveCarousel = (direction) => {
        const step = stepSize();
        if (!step) return;
        list.scrollBy({ left: direction * step, behavior: reducedMotionQuery.matches ? 'auto' : 'smooth' });
        window.clearTimeout(scrollTimer);
        scrollTimer = window.setTimeout(settleLoop, reducedMotionQuery.matches ? 0 : 680);
      };
      previous?.addEventListener('click', () => moveCarousel(-1));
      next?.addEventListener('click', () => moveCarousel(1));
      pause.addEventListener('click', () => { paused = !paused; updatePauseControl(); resumeTimer(); });
      list.addEventListener('pointerdown', () => {
        stopTimer();
        window.clearTimeout(interactionTimer);
      });
      const resumeAfterGesture = () => {
        window.clearTimeout(interactionTimer);
        interactionTimer = window.setTimeout(resumeTimer, 3200);
      };
      list.addEventListener('pointerup', resumeAfterGesture);
      list.addEventListener('pointercancel', resumeAfterGesture);
      list.addEventListener('keydown', (event) => {
        if (event.target !== list || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        stopTimer();
        moveCarousel(event.key === 'ArrowRight' ? 1 : -1);
        resumeAfterGesture();
      });
      list.addEventListener('scroll', () => { updateControls(); window.clearTimeout(scrollTimer); scrollTimer = window.setTimeout(settleLoop, 160); }, { passive: true });
      section.addEventListener('pointerenter', () => { stopTimer(); });
      section.addEventListener('pointerleave', resumeTimer);
      section.addEventListener('focusin', stopTimer);
      section.addEventListener('focusout', (event) => { if (!section.contains(event.relatedTarget)) resumeTimer(); });
      document.addEventListener('visibilitychange', resumeTimer);
      window.addEventListener('resize', () => { window.clearTimeout(resizeTimer); resizeTimer = window.setTimeout(() => { placeAtFirst(); updateControls(); }, 120); }, { passive: true });
      reducedMotionQuery.addEventListener?.('change', (event) => { paused = event.matches; updatePauseControl(); resumeTimer(); });
      if (reducedMotionQuery.matches) pause.disabled = true;
      updatePauseControl();
      updateControls();
      resumeTimer();
    }
  } catch { /* Shop promotion must never block the free Astral experience. */ }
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
  if (index === 0) return buildUniversalPages({
    label: 'Capítulo I · Abertura',
    title: 'Um livro para guardar histórias',
    emblem: '/assets/astral/ornaments/star.webp',
    emblemAlt: '',
    emblemTitle: 'Registros, símbolos e histórias',
    paragraphs: [
      'Grimórios são tradicionalmente livros de registros, conhecimentos e práticas esotéricas.',
      'O Grimório Astral da Mimo é uma releitura digital, artística e simbólica desse conceito.',
      'As páginas a seguir reúnem símbolos astrológicos como convites à reflexão, preservando a liberdade e a individualidade de cada pessoa.',
    ],
    pageNumber: 1,
  });
  if (index === 1) return buildUniversalPages({
    label: 'Capítulo II · Meu universo astral',
    title: 'Três símbolos do mapa',
    emblem: '/assets/astral/icons/sun-ornamental.webp',
    emblemAlt: '',
    emblemTitle: 'Sol, Lua e Ascendente',
    sections: [
      ['Sol — Sua essência', 'Na tradição astrológica, o Sol representa simbolicamente identidade, vitalidade, expressão pessoal e aquilo que buscamos desenvolver.'],
      ['Lua — Seu universo emocional', 'Na astrologia, a Lua é associada simbolicamente às emoções, necessidades afetivas, conforto e formas de acolhimento.'],
      ['Ascendente — Sua forma de chegar ao mundo', 'Na tradição astrológica, o Ascendente está associado à maneira como nos apresentamos, iniciamos experiências e interagimos com o ambiente.'],
    ],
    note: 'São associações da tradição astrológica, sem comprovação científica como método de avaliação da personalidade.',
    pageNumber: 2,
  });
  if (index === 5) {
    const summaries = grimoireChapters.map((chapter) => {
      if (chapter.confirmedSign) {
        const sign = chapter.sign;
        return [chapter.position, `${sign.name} · ${sign.element} · ${sign.modality}`, sign.slug];
      }
      const possibilities = Array.isArray(chapter.body?.possibleSigns) ? chapter.body.possibleSigns : [];
      if (possibilities.length) return [chapter.position, `Posição não confirmada · possibilidades: ${possibilities.join(' ou ')}`];
      return [chapter.position, 'Posição não confirmada neste cálculo.'];
    });
    return buildUniversalPages({
      label: 'Capítulo VI · Meus elementos e símbolos',
      title: 'Elementos e símbolos do meu mapa',
      emblem: '/assets/astral/ornaments/branch-art-nouveau.webp',
      emblemAlt: '',
      emblemTitle: 'Símbolos das posições do mapa',
      sections: summaries,
      note: 'Nomes, símbolos e elementos aparecem para posições confirmadas; os demais estados acompanham a Revelação.',
      pageNumber: 6,
    });
  }
  if (index === GRIMOIRE_PAGE_COUNT - 1) return buildUniversalPages({
    label: 'Capítulo VII · Encerramento',
    title: 'A história continua com você',
    emblem: '/assets/astral/ornaments/star.webp',
    emblemAlt: '',
    emblemTitle: 'Sua história, suas escolhas',
    quote: 'As estrelas podem inspirar histórias, mas é você quem escreve a sua.',
    paragraphs: [
      'Que estes símbolos acompanhem sua curiosidade sem limitar seus caminhos. Autoconhecimento também é espaço para mudar, escolher e descobrir o que faz sentido para você.',
      'Sua individualidade é maior do que qualquer leitura: guarde o que inspira e siga escrevendo a própria história com liberdade.',
    ],
    note: 'A astrologia é uma interpretação simbólica e não possui comprovação científica como método de avaliação da personalidade.',
    pageNumber: GRIMOIRE_PAGE_COUNT,
  });

  const chapterIndex = index - 2;
  const chapter = grimoireChapters[chapterIndex];
  const title = node('h2', '', chapter.confirmedSign ? `${chapter.position} · ${chapter.sign.name}` : `${chapter.position} · posição não confirmada`);
  const chapterKicker = node('p', 'astral-kicker astral-book-chapter-index', `Capítulo ${['III', 'IV', 'V'][chapterIndex]} · ${GRIMOIRE_PAGE_LABELS[index]}`);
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
  textPage.append(node('p', 'astral-grimoire-reflection', chapter.reflection));
  const number = node('p', 'astral-book-page-number', `Página ${index + 1} de ${GRIMOIRE_PAGE_COUNT}`);
  number.id = 'grimoire-page-number';
  textPage.append(number);
  return { illustrationPage, textPage, chapter };
}

function buildUniversalPages({ label, title, emblem, emblemAlt = '', emblemTitle, paragraphs = [], sections = [], note = '', quote = '', pageNumber }) {
  const illustrationPage = node('div', 'astral-book-illustration-page astral-book-universal-art');
  const image = node('img', 'astral-book-universal-emblem');
  image.src = emblem;
  image.alt = emblemAlt;
  image.width = 220;
  image.height = 220;
  image.loading = 'eager';
  image.decoding = 'async';
  illustrationPage.append(image, node('p', 'astral-book-universal-title', emblemTitle));

  const textPage = node('article', 'astral-book-text-page astral-book-universal-copy');
  textPage.append(node('p', 'astral-kicker astral-book-chapter-index', label), node('h2', '', title));
  if (quote) textPage.append(node('blockquote', 'astral-book-final-quote', `“${quote}”`));
  for (const paragraph of paragraphs) textPage.append(node('p', 'astral-grimoire-editorial-copy', paragraph));
  for (const [heading, copy, signSlug] of sections) {
    const section = node('section', 'astral-grimoire-concept');
    if (signSlug) {
      const symbol = node('img', 'astral-grimoire-summary-symbol');
      symbol.src = `/assets/astral/symbols/${signSlug}.webp`;
      symbol.alt = '';
      symbol.width = 48;
      symbol.height = 48;
      section.append(symbol);
    }
    section.append(node('h3', '', heading), node('p', '', copy));
    textPage.append(section);
  }
  if (note) textPage.append(node('p', 'astral-grimoire-note', note));
  const number = node('p', 'astral-book-page-number', `Página ${pageNumber} de ${GRIMOIRE_PAGE_COUNT}`);
  number.id = 'grimoire-page-number';
  textPage.append(number);
  return { illustrationPage, textPage };
}

function announceChapter(index, { announce = true } = {}) {
  const label = GRIMOIRE_PAGE_LABELS[index] ?? 'Capítulo';
  chapterLabel.textContent = label;
  grimoireProgress.value = index + 1;
  grimoireProgressLabel.textContent = `${String(index + 1).padStart(2, '0')} / ${String(GRIMOIRE_PAGE_COUNT).padStart(2, '0')}`;
  for (const button of grimoireChapterList.querySelectorAll('button')) {
    if (Number(button.dataset.chapterIndex) === index) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  }
  if (announce) grimoireAnnouncement.textContent = `Capítulo ${index + 1} de ${GRIMOIRE_PAGE_COUNT}: ${label}.`;
}

function showChapter(index, { announce = true } = {}) {
  if (!grimoireChapters.length || index < 0 || index >= GRIMOIRE_PAGE_COUNT) return;
  activeChapter = index;
  const { illustrationPage, textPage } = buildChapterPages(index);
  grimoireContent.replaceChildren(illustrationPage, textPage);
  pageNumber = document.querySelector('#grimoire-page-number');
  pageNumber.textContent = `Página ${activeChapter + 1} de ${GRIMOIRE_PAGE_COUNT}`;
  pageNumber.setAttribute('aria-label', `Página ${activeChapter + 1} de ${GRIMOIRE_PAGE_COUNT}`);
  previousChapterButton.disabled = activeChapter === 0 || turningChapter;
  nextChapterButton.disabled = activeChapter === GRIMOIRE_PAGE_COUNT - 1 || turningChapter;
  announceChapter(activeChapter, { announce });
}

function turnToChapter(index) {
  if (turningChapter || index < 0 || index >= GRIMOIRE_PAGE_COUNT || index === activeChapter) return;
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

  turningChapter = true;
  previousChapterButton.disabled = true;
  nextChapterButton.disabled = true;
  grimoireContent.classList.remove('is-entering-forward', 'is-entering-backward');
  grimoireContent.classList.add(`is-changing-${direction}`);

  const finish = () => {
    clearTimeout(turnTimeout);
    grimoireContent.removeEventListener('transitionend', onTransitionEnd);
    showChapter(index);
    turningChapter = false;
    previousChapterButton.disabled = activeChapter === 0;
    nextChapterButton.disabled = activeChapter === GRIMOIRE_PAGE_COUNT - 1;
    grimoireContent.classList.remove(`is-changing-${direction}`);
    grimoireContent.classList.add(`is-entering-${direction}`);
    void grimoireContent.offsetWidth;
    requestAnimationFrame(() => grimoireContent.classList.remove(`is-entering-${direction}`));
    restoreFocus();
  };
  const onTransitionEnd = (event) => {
    if (event.target === grimoireContent && event.propertyName === 'opacity') finish();
  };
  grimoireContent.addEventListener('transitionend', onTransitionEnd);
  turnTimeout = window.setTimeout(finish, 260);
}

function prepareGrimoire(result, signs) {
  const positions = [
    ['sun', 'sun', 'O Sol', 'Sua essência', 'Que qualidade sua você deseja expressar com mais autenticidade?'],
    ['moon', 'moon', 'A Lua', 'Seu universo emocional', 'O que ajuda você a sentir acolhimento e segurança?'],
    ['ascendant', 'ascendant', 'O Ascendente', 'Sua forma de chegar ao mundo', 'Como você gostaria de iniciar a próxima experiência?'],
  ];
  grimoireChapters = positions.flatMap(([key, interpretation, position, topic, reflection]) => {
    const body = result[key];
    const confirmedSign = body?.status === 'valid' && body.sign ? signs.find((item) => item.name === body.sign) : null;
    const sign = confirmedSign ?? signs[0];
    return [{ key: interpretation, position, topic, reflection, sign, confirmedSign, body }];
  });
  renderDiarySummary(result, signs);
  buildDiaryChapterIndex();
  activeChapter = 0;
  if (grimoireChapters.length) showChapter(0, { announce: false });
  else grimoireContent.textContent = 'Não há interpretações confirmadas para este cálculo.';
}

function renderDiarySummary(result, signs) {
  const signsByName = new Map(signs.map((sign) => [sign.name, sign]));
  const positions = [['sun', 'Sol'], ['moon', 'Lua'], ['ascendant', 'Ascendente']];
  grimoireSummary.replaceChildren();
  const heading = node('p', 'astral-diary-summary-heading', 'Seu mapa em três símbolos');
  const list = node('div', 'astral-diary-summary-positions');
  for (const [key, label] of positions) {
    const body = result?.[key];
    const sign = body?.status === 'valid' && body.sign ? signsByName.get(body.sign) : null;
    const item = node('article', 'astral-diary-position');
    item.setAttribute('aria-label', sign ? `${label}: ${sign.name}` : `${label}: posição não confirmada`);
    item.append(node('span', 'astral-diary-position-label', label));
    if (sign?.illustrationAsset?.path) {
      const figure = node('figure', 'astral-diary-position-figure');
      const image = node('img', 'astral-diary-position-art');
      image.src = sign.illustrationAsset.path;
      image.alt = `${label}: ${sign.illustrationAsset.altText}`;
      image.width = sign.illustrationAsset.width;
      image.height = sign.illustrationAsset.height;
      image.loading = 'eager';
      image.decoding = 'async';
      const symbol = node('img', 'astral-diary-position-symbol');
      symbol.src = `/assets/astral/symbols/${sign.slug}.webp`;
      symbol.alt = '';
      symbol.width = 36;
      symbol.height = 36;
      symbol.loading = 'eager';
      symbol.decoding = 'async';
      const name = node('p', 'astral-diary-position-name', sign.name);
      name.prepend(symbol);
      const meta = node('p', 'astral-diary-position-meta', [sign.element, sign.modality].filter(Boolean).join(' · '));
      figure.append(image, name);
      item.append(figure);
      if (meta.textContent) item.append(meta);
    } else {
      item.append(node('p', 'astral-diary-position-unconfirmed', 'Posição não confirmada neste cálculo'));
    }
    list.append(item);
  }
  grimoireSummary.append(heading, list);
}

function buildDiaryChapterIndex() {
  grimoireChapterList.replaceChildren();
  GRIMOIRE_PAGE_LABELS.forEach((label, index) => {
    const item = node('li', 'astral-diary-index-item');
    const button = node('button', 'astral-diary-index-button');
    button.type = 'button';
    button.dataset.chapterIndex = String(index);
    const number = node('span', 'astral-diary-index-number', String(index + 1).padStart(2, '0'));
    const name = node('span', 'astral-diary-index-name', label);
    button.append(number, name);
    button.addEventListener('click', () => turnToChapter(index));
    item.append(button);
    grimoireChapterList.append(item);
  });
}

grimoireChapterList.addEventListener('keydown', (event) => {
  if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
  const buttons = [...grimoireChapterList.querySelectorAll('button')];
  const current = buttons.indexOf(event.target.closest('button'));
  if (current < 0) return;
  event.preventDefault();
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
    : Math.max(0, Math.min(buttons.length - 1, current + (['ArrowDown', 'ArrowRight'].includes(event.key) ? 1 : -1)));
  buttons[next]?.focus();
  turnToChapter(next);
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
  card.dataset.state = state;
  if (body?.reason) card.dataset.reason = body.reason;
  const heading = node('header', 'astral-result-card-heading');
  const positionIcon = node('img', 'astral-position-icon');
  positionIcon.src = `/assets/astral/icons/${bodyName}.webp`;
  positionIcon.alt = '';
  positionIcon.width = 36;
  positionIcon.height = 36;
  positionIcon.decoding = 'async';
  const headingCopy = node('div', 'astral-result-heading-copy');
  headingCopy.append(node('h2', '', bodyName === 'sun' ? 'Sol' : bodyName === 'moon' ? 'Lua' : 'Ascendente'));
  const concept = bodyName === 'sun' ? 'Sua essência' : bodyName === 'moon' ? 'Seu universo emocional' : 'Sua forma de chegar ao mundo';
  headingCopy.append(node('p', 'astral-result-concept', concept));
  heading.append(positionIcon, headingCopy);
  card.append(heading);
  const stateText = state === 'valid' ? 'Posição confirmada' : state === 'uncertain'
    ? (body?.reason === 'unknown-time' ? 'Horário desconhecido · posição incerta' : 'Posição incerta')
    : (body?.reason === 'unknown-time' ? 'Horário desconhecido · indisponível' : 'Posição indisponível');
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
    const possibleSigns = (body?.possibleSigns ?? []).map((name) => signsByName.get(name)).filter(Boolean);
    if (possibleSigns.length) {
      const gallery = node('div', 'astral-possible-artworks');
      gallery.setAttribute('aria-label', 'Ilustrações de signos possíveis, sem confirmação');
      for (const sign of possibleSigns) {
        appendSignArtwork(gallery, sign, { compact: true, label: `Possibilidade não confirmada · ${sign.name}` });
        gallery.lastElementChild?.append(node('figcaption', '', `${sign.symbol} ${sign.name} · possível`));
      }
      card.append(gallery);
    } else appendPositionArtwork(card, bodyName, positionAssets);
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
  if (visibleWarnings.length) {
    let technical = card.querySelector(':scope > .astral-technical-details');
    if (!technical) {
      technical = node('details', 'astral-technical-details');
      technical.append(node('summary', '', 'Notas do cálculo'));
      card.append(technical);
    }
    technical.append(list(visibleWarnings));
  }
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
  try { products = await contentService.loadAstralProducts(); } catch { /* Product promotion must never block calculation results. */ }
  const signsByName = new Map(signs.map((sign) => [sign.name, sign]));
  latestResult = result;
  prepareGrimoire(result, signs);
  resultsContent.replaceChildren();
  resultsContent.classList.add('astral-dcf04-results');
  resultsTitle.textContent = 'A Revelação';
  resultsIntroduction.hidden = false;
  resultsIntroduction.textContent = 'Três símbolos para contemplar, em leituras inspiradas pela tradição astrológica.';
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

  const skipReveal = node('button', 'astral-reveal-skip', 'Pular revela\u00e7\u00e3o');
  skipReveal.type = 'button';
  skipReveal.addEventListener('click', () => {
    resultsContent.classList.add('astral-reveal-complete');
    skipReveal.hidden = true;
  }, { once: true });
  resultsContent.before(skipReveal);
  resultsContent.classList.remove('astral-reveal-complete');
  const grid = node('div', 'astral-result-grid');
  appendBody(grid, 'sun', result.sun, signsByName, positionAssets);
  appendBody(grid, 'moon', result.moon, signsByName, positionAssets);
  appendBody(grid, 'ascendant', result.ascendant, signsByName, positionAssets);
  resultsContent.append(grid);
  if (!effectsEnabled || reducedMotionQuery.matches) {
    resultsContent.classList.add('astral-reveal-complete');
    skipReveal.hidden = true;
  }

  const notes = [...(result.uncertainties ?? []), ...(result.limitations ?? []), ...(result.errors ?? []).map((error) => error.message)];
  if (notes.length) {
    const section = node('details', 'astral-result-notes astral-result-global-details');
    section.append(node('summary', '', 'Limitações gerais do cálculo'));
    section.append(node('h3', '', 'Incertezas e limitações'));
    section.append(list([...new Set(notes)]));
    resultsContent.append(section);
  }
  if (products.length) {
    const product = products.find((item) => item.id === 'mimo-astral-livro-de-colorir');
    if (product) {
      const collection = node('section', 'astral-collection-callout astral-results-product-callout');
      const intro = node('div', 'astral-results-product-intro');
      intro.append(node('p', 'astral-kicker', 'Mimo Astral · Mimo Digital'));
      const heading = node('h2', '', 'Continue a explorar');
      heading.id = 'astral-results-product-title';
      intro.append(heading);
      collection.setAttribute('aria-labelledby', heading.id);
      collection.append(intro);
      appendProductEditorialCard(collection, product, { compact: true });
      resultsContent.append(collection);
    }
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
