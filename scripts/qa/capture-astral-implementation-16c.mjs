import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const root = path.resolve(import.meta.dirname, '../..');
  const outputDir = path.join(root, 'docs/mimo-astral/evidencias/implementacao-16c');
const localPort = process.env.ASTRAL_QA_PORT ?? '8790';
const browser = [
  path.join(process.env.PROGRAMFILES ?? 'C:/Program Files', 'Google/Chrome/Application/chrome.exe'),
  path.join(process.env['PROGRAMFILES(X86)'] ?? 'C:/Program Files (x86)', 'Microsoft/Edge/Application/msedge.exe'),
].find(existsSync);
if (!browser) throw new Error('Chrome ou Edge Ã© necessÃ¡rio.');

mkdirSync(outputDir, { recursive: true });
const profile = path.join(os.tmpdir(), `mimo-astral-16b-${process.pid}`);
mkdirSync(profile, { recursive: true });
const child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--no-sandbox', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore', windowsHide: true });
let socket;
try {
  let port;
  for (let i = 0; i < 100; i += 1) {
    try { port = Number(readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0]); if (port) break; } catch { await delay(100); }
  }
  if (!port) throw new Error('Chrome nÃ£o abriu a porta DevTools.');
  const [page] = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).filter((target) => target.type === 'page');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  let nextId = 0;
  const pending = new Map();
  const errors = [];
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') errors.push(message.params.entry.text);
    const request = pending.get(message.id);
    if (request) { pending.delete(message.id); message.error ? request.reject(new Error(message.error.message)) : request.resolve(message.result); }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++nextId; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
  const evaluate = async (expression) => { const value = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (value.exceptionDetails) throw new Error(value.exceptionDetails.text); return value.result.value; };
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  await Promise.all([send('Page.enable'), send('Runtime.enable'), send('Log.enable'), send('Network.enable')]);

  async function open(width, height) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    await send('Page.navigate', { url: `http://127.0.0.1:${localPort}/mimo-astral/?qa=16c` });
    for (let i = 0; i < 120; i += 1) {
      await delay(100);
      if (await evaluate("document.readyState === 'complete' && Boolean(document.querySelector('[name=\"birth-location-manual\"]'))")) break;
    }
    await evaluate('document.fonts.ready');
    await delay(400);
  }
  async function screenshot(name) { const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); const { writeFileSync } = await import('node:fs'); writeFileSync(path.join(outputDir, `${name}.png`), Buffer.from(data, 'base64')); }
  async function visibleStages() { return evaluate("['apresentacao','calculadora','resultados','grimorio'].filter(id => !document.getElementById(id).hidden)"); }
  async function click(selector) { await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`); await delay(300); }
  async function fill(selector, value) { await evaluate(`(() => {const x=document.querySelector(${JSON.stringify(selector)});x.value=${JSON.stringify(value)};x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}));})()`); }
  async function manualLocation() { await click('[name="birth-location-manual"]'); await fill('[name="birth-latitude"]','-23.96'); await fill('[name="birth-longitude"]','-46.33'); await fill('[name="birth-time-zone"]','America/Sao_Paulo'); }
  async function calculate() { await fill('#birth-date','1990-05-15'); await fill('#birth-time','12:00'); await click('#calculate-button'); for (let i=0;i<100;i+=1) { await delay(100); if ((await visibleStages()).includes('resultados')) break; } }
  const report = { version: '16C', localUrl: `http://127.0.0.1:${localPort}/mimo-astral/`, viewports: {}, screenshots: [], browserErrors: errors };
  for (const viewport of [{ name: 'desktop', width: 1440, height: 1000 }, { name: 'mobile', width: 390, height: 844 }]) {
    await open(viewport.width, viewport.height);
    const loadedFonts = await evaluate("Promise.all(['400 24px Henny Penny','400 20px Princess Sofia','400 18px Bellefair'].map(async spec=>{await document.fonts.load(spec);return [spec,document.fonts.check(spec)]}))");
    assert(loadedFonts.every(([, loaded]) => loaded), `${viewport.name}: local Astral display/editorial fonts must load: ${JSON.stringify(loadedFonts)}`);
    assert(JSON.stringify(await visibleStages()) === '["apresentacao"]', `${viewport.name}: initial stage must be cover only`);
    await screenshot(`${viewport.name}-capa`); report.screenshots.push(`${viewport.name}-capa.png`);
    await click('#start-astral-button');
    assert(JSON.stringify(await visibleStages()) === '["calculadora"]', `${viewport.name}: CTA must replace cover with calculator`);
    const calculatorWidth = await evaluate("document.querySelector('#calculadora').getBoundingClientRect().width");
    assert(calculatorWidth <= (viewport.name === 'desktop' ? 880 : viewport.width), `${viewport.name}: calculator exceeds its responsive width (${calculatorWidth}px)`);
    if (viewport.name === 'desktop') assert(calculatorWidth >= 720, `desktop calculator should use the requested editorial width (${calculatorWidth}px)`);
    assert(await evaluate("document.querySelector('.astral-advanced-location').open === false"), 'advanced options must start collapsed');
    assert(await evaluate("document.querySelector('#astral-city-suggestions').hidden"), 'suggestions must start hidden');
    await screenshot(`${viewport.name}-calculadora`); report.screenshots.push(`${viewport.name}-calculadora.png`);
    await manualLocation(); await calculate();
    assert(JSON.stringify(await visibleStages()) === '["resultados"]', `${viewport.name}: calculation must replace calculator with results`);
    await screenshot(`${viewport.name}-resultados`); report.screenshots.push(`${viewport.name}-resultados.png`);
    await click('#open-grimoire-button');
    assert(JSON.stringify(await visibleStages()) === '["grimorio"]', `${viewport.name}: grimoire must replace results`);
    assert(await evaluate("document.querySelectorAll('#grimoire-content > .astral-book-illustration-page').length === 1 && document.querySelectorAll('#grimoire-content > .astral-book-text-page').length === 1"), 'grimoire should show a single editorial chapter');
    await screenshot(`${viewport.name}-grimorio`); report.screenshots.push(`${viewport.name}-grimorio.png`);
    await click('#back-to-results-button');
    assert(JSON.stringify(await visibleStages()) === '["resultados"]', 'back to results must work');
    await evaluate("document.querySelector('footer').scrollIntoView({block:'end',behavior:'instant'})"); await delay(150);
    await screenshot(`${viewport.name}-footer`); report.screenshots.push(`${viewport.name}-footer.png`);
    await click('#edit-data-button'); assert(JSON.stringify(await visibleStages()) === '["calculadora"]', 'edit data must return to calculator');
    await click('#back-to-portal-button'); assert(JSON.stringify(await visibleStages()) === '["apresentacao"]', 'back to portal must work');
    report.viewports[viewport.name] = await evaluate("({width:innerWidth, scrollWidth:document.documentElement.scrollWidth, activeStages:['apresentacao','calculadora','resultados','grimorio'].filter(id=>!document.getElementById(id).hidden), hiddenSectionsHaveNoRect:['apresentacao','calculadora','resultados','grimorio'].filter(id=>document.getElementById(id).hidden).every(id=>document.getElementById(id).getBoundingClientRect().height===0)})");
    assert(report.viewports[viewport.name].scrollWidth <= viewport.width, `${viewport.name}: horizontal overflow`);
    assert(report.viewports[viewport.name].hiddenSectionsHaveNoRect, `${viewport.name}: hidden sections must take no layout space`);
  }
  for (const route of [{ path: '/mimo-astral/signos/', name: 'biblioteca-signos' }, { path: '/mimo-astral/signos/touro/', name: 'pagina-signo-touro' }]) {
    for (const viewport of [{ name: 'desktop', width: 1440, height: 1000 }, { name: 'mobile', width: 390, height: 844 }]) {
      await send('Emulation.setDeviceMetricsOverride', { width: viewport.width, height: viewport.height, deviceScaleFactor: 1, mobile: viewport.width < 600 });
      await send('Page.navigate', { url: `http://127.0.0.1:${localPort}${route.path}` });
      for (let i = 0; i < 80; i += 1) { await delay(100); if (await evaluate("document.readyState === 'complete' && Boolean(document.querySelector('.astral-footer-credits'))")) break; }
      await evaluate("document.fonts.load('400 24px Henny Penny'); document.fonts.load('400 20px Princess Sofia'); document.fonts.load('400 18px Bellefair'); document.fonts.ready");
      await evaluate("document.querySelectorAll('img').forEach(img=>img.loading='eager'); Promise.all([...document.images].map(img=>img.decode().catch(()=>false)))");
      await evaluate('window.scrollTo({top:0,behavior:"instant"})'); await delay(120);
      const integrity = await evaluate("({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,credits:document.querySelectorAll('.astral-footer-credits').length,logos:[...document.querySelectorAll('.astral-footer-brands img')].map(img=>img.naturalWidth),broken:[...document.images].filter(img=>img.complete&&img.naturalWidth===0).length,signCards:document.querySelectorAll('.astral-sign-list-item').length,headingFont:getComputedStyle(document.querySelector('main h1')).fontFamily})");
      assert(integrity.scrollWidth <= integrity.width && integrity.credits === 1 && integrity.logos.length === 2 && integrity.logos.every(width => width > 0) && integrity.broken === 0, `${route.name} ${viewport.name}: visual assets/responsiveness failed ${JSON.stringify(integrity)}`);
      if (route.name === 'biblioteca-signos') assert(integrity.signCards === 12, 'zodiac library must contain twelve signs');
      await screenshot(`${viewport.name}-${route.name}`); report.screenshots.push(`${viewport.name}-${route.name}.png`);
      await evaluate("document.querySelector('footer').scrollIntoView({block:'end',behavior:'instant'})"); await delay(150);
      await screenshot(`${viewport.name}-${route.name}-footer`); report.screenshots.push(`${viewport.name}-${route.name}-footer.png`);
      report[`${viewport.name}-${route.name}`] = integrity;
    }
  }
  assert(errors.length === 0, `browser console errors: ${errors.join(' | ')}`);
  const { writeFileSync } = await import('node:fs');
  writeFileSync(path.join(outputDir, 'validacao-browser.json'), `${JSON.stringify(report, null, 2)}\n`);
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
} finally {
  socket?.close();
  child.kill();
}


