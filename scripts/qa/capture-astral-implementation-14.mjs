import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const outputDir = path.join(root, 'docs/mimo-astral/evidencias/implementacao-14');
const browser = [
  path.join(process.env.PROGRAMFILES ?? 'C:/Program Files', 'Google/Chrome/Application/chrome.exe'),
  path.join(process.env['PROGRAMFILES(X86)'] ?? 'C:/Program Files (x86)', 'Microsoft/Edge/Application/msedge.exe'),
].find(existsSync);
if (!browser) throw new Error('Chrome ou Edge é necessário para capturar e validar a prévia local.');

const profile = path.join(os.tmpdir(), `mimo-astral-visual-${process.pid}`);
mkdirSync(profile, { recursive: true });
mkdirSync(outputDir, { recursive: true });
const child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--no-sandbox', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore', windowsHide: true });
let socket;
try {
  let port;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      port = Number(readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0]);
      if (port) break;
    } catch { /* Chrome ainda inicia. */ }
    await delay(100);
  }
  if (!port) throw new Error('Chrome não abriu a porta DevTools local.');
  const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = pages.find((target) => target.type === 'page');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let nextId = 0;
  const pending = new Map();
  const browserErrors = [];
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') browserErrors.push(message.params.exceptionDetails.text);
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') browserErrors.push(message.params.entry.text);
    const request = pending.get(message.id);
    if (!request) return;
    pending.delete(message.id);
    if (message.error) request.reject(new Error(message.error.message));
    else request.resolve(message.result);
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
  await Promise.all([send('Page.enable'), send('Runtime.enable'), send('Log.enable')]);
  const viewports = [
    { name: 'celular-320x800', width: 320, height: 800 },
    { name: 'celular-360x800', width: 360, height: 800 },
    { name: 'desktop-1440x900', width: 1440, height: 900 },
    { name: 'notebook-1280x800', width: 1280, height: 800 },
    { name: 'wide-tablet-1024x768', width: 1024, height: 768 },
    { name: 'tablet-768x1024', width: 768, height: 1024 },
    { name: 'celular-390x844', width: 390, height: 844 },
  ];
  const checks = [];
  for (const viewport of viewports) {
    await send('Emulation.setDeviceMetricsOverride', { width: viewport.width, height: viewport.height, deviceScaleFactor: 1, mobile: viewport.width < 600 });
    await send('Page.navigate', { url: 'http://127.0.0.1:8788/mimo-astral/' });
    let ready = false;
    for (let attempt = 0; attempt < 80; attempt += 1) {
      await delay(150);
      ready = await evaluate("document.readyState === 'complete' && Boolean(document.querySelector('.astral-hero-art img'))");
      if (ready) break;
    }
    if (!ready) throw new Error(`Página não terminou de carregar em ${viewport.name}.`);
    await evaluate('document.fonts.ready.then(() => true)');
    await delay(250);
    const check = await evaluate(`(() => ({
      title: document.title,
      viewport: [innerWidth, innerHeight],
      document: [document.documentElement.scrollWidth, document.documentElement.scrollHeight],
      headerHeight: Math.round(document.querySelector('.astral-header').getBoundingClientRect().height),
      heroSize: [Math.round(document.querySelector('#apresentacao').getBoundingClientRect().width), Math.round(document.querySelector('#apresentacao').getBoundingClientRect().height)],
      horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
      brokenImages: [...document.images].filter(image => image.complete && image.naturalWidth === 0).map(image => image.currentSrc),
      fonts: { display: document.fonts.check('18px "Astral Young Serif"'), ui: document.fonts.check('16px "Astral Space Grotesk"') },
      sections: ['apresentacao','calculadora','resultados'].map(id => Boolean(document.getElementById(id))),
      buttonTarget: document.querySelector('.astral-hero-button')?.getAttribute('href')
    }))()`);
    const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, fromSurface: true });
    writeFileSync(path.join(outputDir, `${viewport.name}.png`), Buffer.from(screenshot.data, 'base64'));
    checks.push({ ...viewport, ...check });
  }

  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'http://127.0.0.1:8788/mimo-astral/' });
  await delay(1000);
  const keyboardAndCta = await evaluate(`(async () => {
    const skip = document.querySelector('.astral-skip-link'); skip.focus();
    const keyboardFocus = document.activeElement === skip;
    document.querySelector('.astral-hero-button').click();
    await new Promise(resolve => setTimeout(resolve, 50));
    const ctaTargetsCalculator = location.hash === '#calculadora' && Boolean(document.querySelector('#natal-form'));
    const date = document.querySelector('#birth-date'); date.value = '2000-06-21'; date.dispatchEvent(new Event('input', { bubbles: true })); date.dispatchEvent(new Event('change', { bubbles: true }));
    const time = document.querySelector('#birth-time'); time.value = '12:00'; time.dispatchEvent(new Event('input', { bubbles: true })); time.dispatchEvent(new Event('change', { bubbles: true }));
    const manual = document.querySelector('[name="birth-location-manual"]'); manual.checked = true; manual.dispatchEvent(new Event('change', { bubbles: true }));
    for (const [name, value] of [['birth-latitude','-23.55'],['birth-longitude','-46.63'],['birth-time-zone','America/Sao_Paulo']]) {
      const input = document.querySelector('[name="' + name + '"]'); input.value = value; input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    document.querySelector('#natal-form').requestSubmit();
    for (let index = 0; index < 80 && !document.querySelector('#results-content h3'); index += 1) await new Promise(resolve => setTimeout(resolve, 100));
    return { keyboardFocus, ctaTargetsCalculator, calculationProducedResults: Boolean(document.querySelector('#results-content h3')), resultHeadings: [...document.querySelectorAll('#results-content h3')].map(node => node.textContent) };
  })()`);
  const report = { checks, keyboardAndCta, browserErrors };
  writeFileSync(path.join(outputDir, 'validacao-browser.json'), `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify(report, null, 2));
  if (checks.some((check) => check.horizontalOverflow || check.brokenImages.length || check.sections.some((present) => !present) || check.buttonTarget !== '#calculadora' || !check.fonts.display || !check.fonts.ui) ||
      !keyboardAndCta.keyboardFocus || !keyboardAndCta.ctaTargetsCalculator || !keyboardAndCta.calculationProducedResults || browserErrors.length) process.exitCode = 1;
} finally {
  if (socket?.readyState === WebSocket.OPEN) socket.close();
  if (process.platform === 'win32' && child.pid) spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
  else child.kill();
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 }); } catch { /* Perfil temporário pode estar bloqueado pelo SO. */ }
}
