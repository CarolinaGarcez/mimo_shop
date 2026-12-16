import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const outputDir = path.join(root, 'docs/mimo-astral/evidencias/implementacao-16');
const browser = [
  path.join(process.env.PROGRAMFILES ?? 'C:/Program Files', 'Google/Chrome/Application/chrome.exe'),
  path.join(process.env['PROGRAMFILES(X86)'] ?? 'C:/Program Files (x86)', 'Microsoft/Edge/Application/msedge.exe'),
].find(existsSync);
if (!browser) throw new Error('Chrome ou Edge é necessário para os testes de navegador da Implementação 16.');

const profile = path.join(os.tmpdir(), `mimo-astral-16-${process.pid}`);
mkdirSync(profile, { recursive: true });
mkdirSync(outputDir, { recursive: true });
const child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--no-sandbox', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore', windowsHide: true });
let socket;
try {
  let port;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try { port = Number(readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0]); if (port) break; } catch { /* Chrome ainda inicia. */ }
    await delay(100);
  }
  if (!port) throw new Error('Chrome não abriu a porta DevTools local.');
  const [page] = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).filter((target) => target.type === 'page');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let nextId = 0;
  const pending = new Map();
  const errors = [];
  const urls = new Set();
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') errors.push(message.params.entry.text);
    if (message.method === 'Network.requestWillBeSent') urls.add(message.params.request.url);
    const request = pending.get(message.id);
    if (!request) return;
    pending.delete(message.id);
    if (message.error) request.reject(new Error(message.error.message)); else request.resolve(message.result);
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async (expression) => {
    const response = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
    return response.result.value;
  };
  await Promise.all([send('Page.enable'), send('Runtime.enable'), send('Log.enable'), send('Network.enable')]);

  async function openPage(width = 1440, height = 1000) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    await send('Page.navigate', { url: 'http://127.0.0.1:8788/mimo-astral/' });
    for (let attempt = 0; attempt < 100; attempt += 1) {
      await delay(100);
      if (await evaluate("document.readyState === 'complete' && Boolean(document.querySelector('[name=\\\"birth-location-manual\\\"]'))")) break;
    }
    await evaluate("document.fonts.ready.then(() => { document.documentElement.style.scrollBehavior = 'auto'; return true; })");
  }
  async function setField(selector, value) {
    await evaluate(`(() => { const field = document.querySelector(${JSON.stringify(selector)}); if (!field) throw new Error('Missing field ${selector}'); field.value = ${JSON.stringify(value)}; field.dispatchEvent(new Event('input', { bubbles: true })); field.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  }
  async function setManualLocation(latitude = -23.96, longitude = -46.33, zone = 'America/Sao_Paulo') {
    await evaluate("(() => { const checkbox = document.querySelector('[name=\\\"birth-location-manual\\\"]'); checkbox.checked = true; checkbox.dispatchEvent(new Event('change', { bubbles: true })); })()");
    await setField('[name="birth-latitude"]', String(latitude));
    await setField('[name="birth-longitude"]', String(longitude));
    await setField('[name="birth-time-zone"]', zone);
  }
  async function calculate(date, time = '12:00', unknown = false) {
    await setField('#birth-date', date);
    const unknownBox = await evaluate("document.querySelector('#time-unknown').checked");
    if (unknownBox !== unknown) await evaluate("document.querySelector('#time-unknown').click()");
    if (!unknown) await setField('#birth-time', time);
    await evaluate("document.querySelector('#natal-form').requestSubmit()");
    for (let attempt = 0; attempt < 140; attempt += 1) {
      await delay(100);
      const ready = await evaluate("!document.querySelector('#results-content').hidden && document.querySelectorAll('#results-content .astral-result-card').length === 3");
      if (ready) return;
    }
    throw new Error('Cálculo não renderizou os três cartões em 14 segundos.');
  }
  async function capture(name, fullPage = true) {
    await evaluate("document.querySelector('#resultados').scrollIntoView({ block: 'start', behavior: 'instant' })");
    await evaluate("Promise.all([...document.querySelectorAll('#results-content img')].map(image => { image.loading = 'eager'; return image.decode().catch(() => false); }))");
    await delay(250);
    let params = { format: 'png', fromSurface: true, captureBeyondViewport: true };
    if (fullPage) {
      const bounds = await evaluate("(() => { const rect = document.querySelector('#resultados').getBoundingClientRect(); return {x: rect.left + scrollX, y: rect.top + scrollY, width: rect.width, height: rect.height}; })()");
      params = { ...params, clip: { ...bounds, height: Math.min(bounds.height, 12000), scale: 1 } };
    }
    await evaluate("(() => { const style = document.createElement('style'); style.id = 'qa-result-capture'; style.textContent = '.astral-home-page::before{display:none!important}'; document.head.append(style); })()");
    const image = await send('Page.captureScreenshot', params);
    await evaluate("document.querySelector('#qa-result-capture')?.remove()");
    writeFileSync(path.join(outputDir, name), Buffer.from(image.data, 'base64'));
    return { file: name, page: await evaluate("({width: innerWidth, height: innerHeight, overflow: document.documentElement.scrollWidth > innerWidth})") };
  }
  async function resultState() {
    return evaluate(`(() => {
      const cards = [...document.querySelectorAll('#results-content .astral-result-card')];
      const loadedImages = [...document.querySelectorAll('#results-content img')].map(image => ({src: new URL(image.src).pathname, alt: image.alt, loaded: image.complete && image.naturalWidth > 0}));
      return {heading: document.querySelector('#titulo-resultados').textContent, lead: document.querySelector('#results-introduction').textContent,
        cards: cards.map(card => ({position: card.dataset.position, sign: card.dataset.sign ?? null, title: card.querySelector('.astral-result-sign')?.textContent ?? null,
          status: card.querySelector('.astral-result-status')?.dataset.state, imageCount: card.querySelectorAll('.astral-result-artwork').length,
          possibleArtworkCount: card.querySelectorAll('.astral-possible-artwork').length,
          degrees: [...card.querySelectorAll('.astral-result-detail')].some(row => /° dentro de/.test(row.textContent)), interpretation: Boolean(card.querySelector('.astral-result-interpretation')),
          hrefs: [...card.querySelectorAll('a[href*=\\\"/mimo-astral/signos/\\\"]')].map(link => link.href), details: Boolean(card.querySelector('details'))})),
        loadedImages, products: [...document.querySelectorAll('.astral-collection-callout a')].map(link => ({text: link.textContent, href: link.getAttribute('href')})),
        resetVisible: !document.querySelector('#new-calculation-button').hidden, overflow: document.documentElement.scrollWidth > innerWidth};
    })()`);
  }

  const screenshots = [];
  const checks = {};
  const signSlugs = ['aquario', 'peixes', 'aries', 'touro', 'gemeos', 'cancer', 'leao', 'virgem', 'libra', 'escorpiao', 'sagitario', 'capricornio'];
  const signDates = ['2024-01-24', '2024-02-24', '2024-03-24', '2024-04-24', '2024-05-24', '2024-06-24', '2024-07-24', '2024-08-24', '2024-09-24', '2024-10-24', '2024-11-24', '2024-12-24'];

  await openPage();
  await setManualLocation();
  await calculate('1990-06-15', '12:00');
  screenshots.push(await capture('resultado-completo-desktop.png'));
  await delay(700);
  let baseline = await resultState();
  checks.completeResultThreePositions = baseline.cards.length === 3 && baseline.cards.every((card) => card.status === 'valid' && card.sign && card.degrees && card.interpretation && card.imageCount === 1);
  checks.baselineArtworkMatchedToSign = baseline.cards.every((card) => baseline.loadedImages.some(image => image.src.endsWith(`/zodiac/${card.sign}.webp`) && image.loaded && image.alt.length > 15));
  checks.resultHeadingAndLead = baseline.heading === 'O universo que existe em você' && baseline.lead.includes('Na tradição astrológica');
  checks.localPositionIcons = baseline.loadedImages.some(image => image.src.endsWith('/celestial/sol.webp') && image.loaded) && baseline.loadedImages.some(image => image.src.endsWith('/celestial/lua.webp') && image.loaded);
  checks.signLinksAndCollection = baseline.cards.every(card => card.hrefs.length === 1) && baseline.products.length > 0 && baseline.products.every(product => product.href.startsWith('/produtos/'));
  checks.disclosuresAvailable = baseline.cards.every(card => card.details);
  checks.noConsoleErrorsAtBaseline = errors.length === 0;

  checks.allTwelveSolarIllustrations = true;
  checks.solarCases = [];
  for (let index = 0; index < signDates.length; index += 1) {
    await calculate(signDates[index], '12:00');
    const state = await resultState();
    const sun = state.cards[0];
    const matched = sun.sign === signSlugs[index] && state.loadedImages.some(image => image.src.endsWith(`/zodiac/${signSlugs[index]}.webp`) && image.loaded);
    checks.solarCases.push({ expected: signSlugs[index], actual: sun.sign, matched });
    if (!matched) checks.allTwelveSolarIllustrations = false;
  }
  screenshots.push(await capture('combinacao-de-signos-2-desktop.png'));

  let repeated = null;
  for (const time of Array.from({length: 48}, (_, index) => `${String(Math.floor(index / 2)).padStart(2, '0')}:${index % 2 ? '30' : '00'}`)) {
    await calculate('1990-06-15', time);
    const state = await resultState();
    const values = state.cards.map(card => card.sign).filter(Boolean);
    const repeat = values.find((slug, index) => values.indexOf(slug) !== index);
    if (repeat) { repeated = { time, state }; break; }
  }
  checks.repeatedSignsKeepDistinctPositions = Boolean(repeated && new Set(repeated.state.cards.map(card => card.position)).size === 3 && repeated.state.cards.every(card => card.imageCount === 1));
  if (repeated) screenshots.push(await capture('signos-repetidos-desktop.png'));

  await calculate('2024-03-20', '', true);
  const unknown = await resultState();
  checks.unknownTimeWithholdsAscendant = unknown.cards[0].status === 'uncertain' && unknown.cards[1].status === 'uncertain' && unknown.cards[2].status === 'unavailable' && unknown.cards[2].title === null && unknown.cards[2].degrees === false && unknown.cards[2].interpretation === false;
  checks.unknownTimeShowsPossibleSigns = unknown.cards.slice(0, 2).some(card => card.possibleArtworkCount > 0) && unknown.cards.slice(0, 2).every(card => card.status === 'uncertain');
  screenshots.push(await capture('resultado-horario-desconhecido-desktop.png'));

  await openPage();
  await setManualLocation(0, 0, 'UTC');
  await calculate('2024-01-03', '', true);
  const lunarIngress = await resultState();
  checks.lunarTransitionShownAsPossibilities = lunarIngress.cards[1].status === 'uncertain' && lunarIngress.cards[1].possibleArtworkCount > 1 && !lunarIngress.cards[1].degrees && !lunarIngress.cards[1].interpretation;
  screenshots.push(await capture('transicao-lunar-incerta-desktop.png'));

  await openPage();
  await setManualLocation(0, 0, 'UTC');
  await calculate('2024-01-08', '04:51');
  const ascendantIngress = await resultState();
  checks.ascendantMinuteTransitionShownAsPossibilities = ascendantIngress.cards[2].status === 'uncertain' && ascendantIngress.cards[2].possibleArtworkCount > 1 && !ascendantIngress.cards[2].degrees && !ascendantIngress.cards[2].interpretation;
  screenshots.push(await capture('transicao-ascendente-incerta-desktop.png'));

  await openPage();
  await setManualLocation(0, 0, 'UTC');
  await calculate('2024-03-20', '', true);
  const solarIngress = await resultState();
  checks.solarTransitionShownAsPossibilities = solarIngress.cards[0].status === 'uncertain' && solarIngress.cards[0].possibleArtworkCount > 1 && !solarIngress.cards[0].degrees && !solarIngress.cards[0].interpretation;
  screenshots.push(await capture('transicao-solar-incerta-desktop.png'));

  await openPage();
  await setManualLocation(-23.55, -46.63, 'America/Sao_Paulo');
  await calculate('2024-06-20', '17:51');
  const boundary = await resultState();
  checks.boundaryUncertaintyDoesNotConfirmPersonalInterpretation = boundary.cards.some(card => card.status === 'uncertain' && !card.degrees && !card.interpretation);
  screenshots.push(await capture('resultado-proximo-da-divisa-desktop.png'));
  const openDisclosure = await evaluate("(() => { const disclosure = document.querySelector('#results-content details'); if (!disclosure) return false; disclosure.open = true; return true; })()");
  checks.editorialDetailsCanExpand = openDisclosure;
  if (openDisclosure) screenshots.push(await capture('interpretacao-expandida-desktop.png'));

  await openPage(390, 844);
  await setManualLocation();
  await calculate('1990-06-15', '12:00');
  const mobile = await resultState();
  screenshots.push(await capture('resultado-completo-mobile.png'));
  checks.mobileHasThreeReadableCards = mobile.cards.length === 3 && mobile.cards.every(card => card.sign) && !mobile.overflow;
  checks.resetAvailable = mobile.resetVisible;
  await evaluate("document.querySelector('#new-calculation-button').click()");
  checks.newCalculationNavigation = await evaluate("document.activeElement.id === 'birth-date'");
  checks.privacy = await evaluate("document.cookie === '' && localStorage.length === 0 && sessionStorage.length === 0");
  checks.noExternalRequests = [...urls].every(raw => { const url = new URL(raw); return url.origin === 'http://127.0.0.1:8788' || url.protocol === 'data:'; });
  checks.noBrokenImages = await evaluate("Promise.all([...document.querySelectorAll('#results-content img')].map(image => { image.loading = 'eager'; return image.decode().then(() => image.naturalWidth > 0, () => false); })).then(states => states.length > 0 && states.every(Boolean))");
  checks.responsiveViewports = [];
  for (const viewport of [{width: 1440, height: 1000}, {width: 1280, height: 900}, {width: 1024, height: 900}, {width: 768, height: 1024}, {width: 390, height: 844}, {width: 320, height: 844}]) {
    await send('Emulation.setDeviceMetricsOverride', {width: viewport.width, height: viewport.height, deviceScaleFactor: 1, mobile: viewport.width < 600});
    await delay(80);
    const layout = await evaluate("({width: innerWidth, documentWidth: document.documentElement.scrollWidth, columns: getComputedStyle(document.querySelector('.astral-result-grid')).gridTemplateColumns})");
    checks.responsiveViewports.push({...layout, noHorizontalOverflow: layout.width >= layout.documentWidth});
  }
  checks.allResponsiveViewportsFit = checks.responsiveViewports.every(viewport => viewport.noHorizontalOverflow);
  const report = { screenshots, checks, baseline, unknown, repeatedExample: repeated ? {time: repeated.time, signs: repeated.state.cards.map(card => card.sign)} : null,
    browserErrors: errors, requestOrigins: [...new Set([...urls].map(raw => new URL(raw).origin).filter(origin => origin !== 'null'))] };
  writeFileSync(path.join(outputDir, 'validacao-browser.json'), `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify(report, null, 2));
  if (Object.values(checks).some((value) => typeof value === 'boolean' && !value) || checks.solarCases.some(item => !item.matched) || errors.length) process.exitCode = 1;
} finally {
  if (socket?.readyState === WebSocket.OPEN) socket.close();
  if (process.platform === 'win32' && child.pid) spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
  else child.kill();
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 }); } catch { /* Perfil pode estar em uso pelo navegador. */ }
}
