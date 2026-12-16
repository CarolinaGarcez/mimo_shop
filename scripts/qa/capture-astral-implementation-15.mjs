import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const outputDir = path.join(root, 'docs/mimo-astral/evidencias/implementacao-15');
const browser = [
  path.join(process.env.PROGRAMFILES ?? 'C:/Program Files', 'Google/Chrome/Application/chrome.exe'),
  path.join(process.env['PROGRAMFILES(X86)'] ?? 'C:/Program Files (x86)', 'Microsoft/Edge/Application/msedge.exe'),
].find(existsSync);
if (!browser) throw new Error('Chrome ou Edge é necessário para os testes de navegador da Implementação 15.');

const profile = path.join(os.tmpdir(), `mimo-astral-15-${process.pid}`);
mkdirSync(profile, { recursive: true });
mkdirSync(outputDir, { recursive: true });
const child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--no-sandbox', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore', windowsHide: true });
let socket;
try {
  let port;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try { port = Number(readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0]); if (port) break; }
    catch { /* Chrome ainda inicia. */ }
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
  const requestUrls = new Set();
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') errors.push(message.params.entry.text);
    if (message.method === 'Network.requestWillBeSent') requestUrls.add(message.params.request.url);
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

  async function openPage(width = 1440, height = 900) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    await send('Page.navigate', { url: 'http://127.0.0.1:8788/mimo-astral/' });
    for (let attempt = 0; attempt < 100; attempt += 1) {
      await delay(120);
      if (await evaluate("document.readyState === 'complete' && (document.querySelector('#city-picker select')?.options.length ?? 0) > 1")) break;
    }
    await evaluate("document.fonts.ready.then(() => { document.documentElement.style.scrollBehavior = 'auto'; return true; })");
    await delay(150);
  }
  async function setField(selector, value) {
    return evaluate(`(() => { const node = document.querySelector(${JSON.stringify(selector)}); if (!node) throw new Error('Missing field: ${selector}'); node.value = ${JSON.stringify(value)}; node.dispatchEvent(new Event('input', { bubbles: true })); node.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
  }
  async function setManualLocation(latitude, longitude, timeZone) {
    await evaluate("(() => { const node = document.querySelector('[name=\\\"birth-location-manual\\\"]'); node.checked = true; node.dispatchEvent(new Event('change', { bubbles: true })); })()");
    await setField('[name="birth-latitude"]', String(latitude));
    await setField('[name="birth-longitude"]', String(longitude));
    await setField('[name="birth-time-zone"]', timeZone);
  }
  async function setCity(country, term) {
    await evaluate(`(() => { const node = document.querySelector('[name="birth-country"]'); node.value = ${JSON.stringify(country)}; node.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    for (let attempt = 0; attempt < 100; attempt += 1) {
      await delay(80);
      const ready = await evaluate("!document.querySelector('[name=\\\"birth-country\\\"]').disabled && !document.querySelector('.astral-city-picker').hasAttribute('aria-busy')");
      if (ready) break;
    }
    await setField('[name="birth-city-search"]', term);
    return evaluate("[...document.querySelector('[name=\\\"birth-city\\\"]').options].map(option => ({ value: option.value, text: option.textContent }))");
  }
  async function chooseCity(predicate) {
    const choices = await evaluate("[...document.querySelector('[name=\\\"birth-city\\\"]').options].map(option => ({ value: option.value, text: option.textContent }))");
    const choice = choices.find((item) => predicate(item.text));
    if (!choice?.value) throw new Error(`City suggestion was not available: ${JSON.stringify(choices)}`);
    await evaluate(`(() => { const node = document.querySelector('[name="birth-city"]'); node.value = ${JSON.stringify(choice.value)}; node.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    return choice;
  }
  async function prepareForm(date, time) {
    await setField('#birth-date', date);
    if (time !== null) await setField('#birth-time', time);
  }
  async function calculate() {
    await evaluate("document.querySelector('#natal-form').requestSubmit()");
    for (let attempt = 0; attempt < 120; attempt += 1) {
      await delay(100);
      const ready = await evaluate("!document.querySelector('#results-content').hidden && Boolean(document.querySelector('#results-content h3'))");
      if (ready) return;
    }
    throw new Error('Calculation did not render results within 12 seconds.');
  }
  async function scrollCalculator() {
    await evaluate("document.querySelector('#calculadora').scrollIntoView({ block: 'start', behavior: 'instant' })");
    await delay(180);
  }
  async function screenshot(name, width = 1440, height = 900) {
    await scrollCalculator();
    const image = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, fromSurface: true });
    writeFileSync(path.join(outputDir, name), Buffer.from(image.data, 'base64'));
    return evaluate(`(() => ({ title: document.querySelector('#titulo-calculadora').textContent, size: [innerWidth, innerHeight], scrollWidth: document.documentElement.scrollWidth, horizontalOverflow: document.documentElement.scrollWidth > innerWidth, screenshot: ${JSON.stringify(name)} }))()`);
  }
  async function screenshotCurrent(name) {
    await delay(180);
    const image = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, fromSurface: true });
    writeFileSync(path.join(outputDir, name), Buffer.from(image.data, 'base64'));
    return { screenshot: name, viewport: await evaluate("[innerWidth, innerHeight]") };
  }
  async function screenshotAt(selector, name) {
    await evaluate(`document.querySelector(${JSON.stringify(selector)})?.scrollIntoView({ block: 'center', behavior: 'instant' })`);
    return screenshotCurrent(name);
  }

  const evidence = [];
  const checks = {};
  await openPage();
  evidence.push(await screenshot('formulario-vazio-desktop.png'));

  await openPage();
  await evaluate("document.querySelector('#calculate-button').click()");
  checks.emptyFormShowsErrors = await evaluate("!document.querySelector('#form-errors').hidden && document.querySelector('#form-errors').textContent.includes('Informe a data de nascimento')");
  evidence.push(await screenshotAt('#form-errors', 'mensagem-erro-desktop.png'));

  await openPage();
  const brazilSuggestions = await setCity('BR', 'Santos');
  checks.brazilCitySuggestion = brazilSuggestions.some((option) => option.text.includes('Santos — São Paulo, Brasil'));
  evidence.push(await screenshot('busca-cidades-aberta-desktop.png'));
  const santos = await chooseCity((text) => text.includes('Santos — São Paulo, Brasil'));
  await prepareForm('1990-06-15', '12:00');
  evidence.push(await screenshot('formulario-preenchido-desktop.png'));
  await calculate();
  const knownResult = await evaluate("document.querySelector('#results-content').innerText");
  checks.knownCityCalculation = knownResult.includes('Gêmeos') && knownResult.includes('Peixes') && knownResult.includes('Virgem') && knownResult.includes('24.2489° dentro de Gêmeos') && knownResult.includes('17.0313° dentro de Peixes') && knownResult.includes('19.6343° dentro de Virgem') && knownResult.includes('1990-06-15T15:00:00.000Z');
  checks.santosSuggestion = santos.text;
  await evaluate("document.querySelector('#reset-button').click()");
  checks.resetWorks = await evaluate("document.querySelector('#results-content').hidden && document.querySelector('#birth-date').value === '' && !document.querySelector('#time-unknown').checked");

  await openPage();
  await setCity('BR', 'Santos');
  await chooseCity((text) => text.includes('Santos — São Paulo, Brasil'));
  await prepareForm('1990-06-15', null);
  await evaluate("document.querySelector('#time-unknown').click()");
  checks.unknownTimeHelp = await evaluate("document.querySelector('#birth-time').disabled && getComputedStyle(document.querySelector('.astral-time-unknown-note')).display !== 'none' && document.querySelector('.astral-time-unknown-note').textContent.includes('não será possível determinar seu Ascendente')");
  evidence.push(await screenshot('horario-desconhecido-desktop.png'));
  await calculate();
  const unknownResult = await evaluate("document.querySelector('#results-content').innerText");
  checks.unknownTimeResults = unknownResult.includes('Incerto') && unknownResult.includes('Ascendente') && unknownResult.includes('não é calculado sem um horário');

  await openPage();
  const internationalSuggestions = await setCity('US', 'New York');
  checks.internationalCitySuggestion = internationalSuggestions.some((option) => option.text.includes('New York'));
  const newYork = await chooseCity((text) => text.includes('New York'));
  checks.internationalCityLabel = newYork.text;
  await prepareForm('2021-11-07', '01:30');
  await calculate();
  const ambiguousResult = await evaluate("document.querySelector('#results-content').innerText");
  checks.ambiguousTimeShowsBothInstants = ambiguousResult.includes('ambíguo') && ambiguousResult.includes('2021-11-07T05:30:00.000Z') && ambiguousResult.includes('2021-11-07T06:30:00.000Z');
  evidence.push(await screenshotAt('#results-content', 'horario-ambiguo-desktop.png'));

  await openPage();
  await setCity('BR', 'Santos');
  await chooseCity((text) => text.includes('Santos — São Paulo, Brasil'));
  await prepareForm('2018-11-04', '00:30');
  await evaluate("document.querySelector('#natal-form').requestSubmit()");
  await delay(200);
  const nonexistentError = await evaluate("document.querySelector('#form-errors').innerText");
  checks.nonexistentHistoricalTimeRejected = !await evaluate("document.querySelector('#form-errors').hidden") && nonexistentError.length > 0;
  checks.nonexistentHistoricalMessageIsReadable = nonexistentError.includes('não puderam ser convertidos');
  evidence.push(await screenshotAt('#form-errors', 'horario-inexistente-desktop.png'));

  await openPage();
  await setManualLocation(-23.55, -46.63, 'America/Sao_Paulo');
  await prepareForm('2024-06-20', '17:51');
  await calculate();
  const boundaryResult = await evaluate("document.querySelector('#results-content').innerText");
  checks.nearBoundaryUncertainty = boundaryResult.includes('Incerto') && boundaryResult.includes('Signos possíveis') && boundaryResult.includes('Gêmeos') && boundaryResult.includes('Câncer');
  evidence.push(await screenshotAt('#results-content', 'resultado-incerto-desktop.png'));
  checks.manualCoordinatesCalculation = boundaryResult.includes('Coordenadas informadas');
  checks.privacyState = await evaluate("({ cookies: document.cookie, localStorage: localStorage.length, sessionStorage: sessionStorage.length })");

  await openPage(1440, 900);
  evidence.push(await screenshot('calculadora-desktop-1440x900.png'));
  await openPage(390, 844);
  evidence.push(await screenshot('calculadora-mobile-390x844.png', 390, 844));
  const mobileOverflow = await evaluate("document.documentElement.scrollWidth > innerWidth");
  checks.mobileNoHorizontalScroll = !mobileOverflow;

  await openPage(320, 844);
  checks.smallMobileNoHorizontalScroll = !(await evaluate("document.documentElement.scrollWidth > innerWidth"));
  checks.sectionsAndLabels = await evaluate("Boolean(document.querySelector('#birth-date-label') === null) && Boolean(document.querySelector('label[for=\\\"birth-date\\\"]')) && Boolean(document.querySelector('label[for=\\\"birth-time\\\"]')) && ['apresentacao','calculadora','resultados'].every(id => document.getElementById(id))");
  await evaluate("document.querySelector('#birth-date').focus()");
  checks.keyboardTabSequence = [];
  for (let index = 0; index < 4 && !checks.keyboardTabSequence.includes('birth-time'); index += 1) {
    await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
    checks.keyboardTabSequence.push(await evaluate("document.activeElement.id"));
  }
  checks.keyboardDateToTimeOrder = checks.keyboardTabSequence.includes('birth-time');
  checks.noExternalRequestOrigins = [...requestUrls].every((requestUrl) => {
    try { const url = new URL(requestUrl); return url.origin === 'http://127.0.0.1:8788' || url.protocol === 'data:'; }
    catch { return false; }
  });
  checks.responsiveViewports = [];
  for (const viewport of [{ width: 1440, height: 900 }, { width: 1280, height: 800 }, { width: 768, height: 1024 }, { width: 390, height: 844 }, { width: 320, height: 844 }]) {
    await openPage(viewport.width, viewport.height);
    await scrollCalculator();
    const layout = await evaluate(`(() => ({ width: innerWidth, height: innerHeight, documentWidth: document.documentElement.scrollWidth, dateColumns: getComputedStyle(document.querySelector('.astral-form-grid')).gridTemplateColumns }))()`);
    checks.responsiveViewports.push({ ...layout, noHorizontalOverflow: layout.documentWidth <= layout.width });
  }
  checks.allViewportsFit = checks.responsiveViewports.every((viewport) => viewport.noHorizontalOverflow);
  const requestOrigins = [...new Set([...requestUrls].map((requestUrl) => new URL(requestUrl).origin))];
  const report = {
    evidence,
    checks,
    browserErrors: errors,
    requestOrigins: requestOrigins.filter((origin) => origin !== 'null'),
    embeddedDataUriResources: [...requestUrls].filter((requestUrl) => requestUrl.startsWith('data:')).length,
    externalRequestOrigins: requestOrigins.filter((origin) => origin !== 'null' && origin !== 'http://127.0.0.1:8788'),
  };
  writeFileSync(path.join(outputDir, 'validacao-browser.json'), `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify(report, null, 2));
  if (Object.entries(checks).some(([key, value]) => key === 'santosSuggestion' || key === 'internationalCityLabel' ? false : typeof value === 'boolean' && !value) || errors.length) process.exitCode = 1;
} finally {
  if (socket?.readyState === WebSocket.OPEN) socket.close();
  if (process.platform === 'win32' && child.pid) spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
  else child.kill();
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 }); } catch { /* Perfil temporário pode estar bloqueado pelo SO. */ }
}
