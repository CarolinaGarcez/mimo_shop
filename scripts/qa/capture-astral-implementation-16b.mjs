import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const root = path.resolve(import.meta.dirname, '../..');
const outputDir = path.join(root, 'docs/mimo-astral/evidencias/implementacao-16b2');
const localPort = process.env.ASTRAL_QA_PORT ?? '8790';
const browser = [
  path.join(process.env.PROGRAMFILES ?? 'C:/Program Files', 'Google/Chrome/Application/chrome.exe'),
  path.join(process.env['PROGRAMFILES(X86)'] ?? 'C:/Program Files (x86)', 'Microsoft/Edge/Application/msedge.exe'),
].find(existsSync);
if (!browser) throw new Error('Chrome ou Edge é necessário.');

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
  if (!port) throw new Error('Chrome não abriu a porta DevTools.');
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
    await send('Page.navigate', { url: `http://127.0.0.1:${localPort}/mimo-astral/?qa=16b` });
    for (let i = 0; i < 120; i += 1) {
      await delay(100);
      if (await evaluate("document.readyState === 'complete' && Boolean(document.querySelector('[name=\"birth-location-manual\"]')) && Boolean(document.querySelector('#apresentacao'))")) break;
    }
    await evaluate('document.fonts.ready');
    await delay(400);
  }
  async function screenshot(name) { const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); const { writeFileSync } = await import('node:fs'); writeFileSync(path.join(outputDir, `${name}.png`), Buffer.from(data, 'base64')); }
  async function visibleStages() { return evaluate("['apresentacao','calculadora','resultados','grimorio'].filter(id => {const x=document.getElementById(id); return x && !x.hidden})"); }
  async function click(selector) { await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`); await delay(300); }
  async function fill(selector, value) { await evaluate(`(() => {const x=document.querySelector(${JSON.stringify(selector)});x.value=${JSON.stringify(value)};x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}));})()`); }
  async function manualLocation() { await click('.astral-advanced-location > summary'); await click('[name="birth-location-manual"]'); await fill('[name="birth-latitude"]','-23.96'); await fill('[name="birth-longitude"]','-46.33'); await fill('[name="birth-time-zone"]','America/Sao_Paulo'); }
  async function calculate() { await fill('#birth-date','1990-05-15'); await fill('#birth-time','12:00'); await click('#calculate-button'); for (let i=0;i<100;i+=1) { await delay(100); if ((await visibleStages()).includes('resultados')) break; } }
  async function waitForStage(id) { for (let i=0;i<40;i+=1) { if ((await visibleStages()).includes(id)) return; await delay(100); } throw new Error(`stage ${id} was not restored (active: ${JSON.stringify(await visibleStages())})`); }
  const report = { version: '16B.2', localUrl: `http://127.0.0.1:${localPort}/mimo-astral/`, viewports: {}, screenshots: [], browserErrors: errors };
  for (const viewport of [{ name: 'desktop', width: 1440, height: 1000 }, { name: 'mobile', width: 390, height: 844 }]) {
    await open(viewport.width, viewport.height);
    assert(JSON.stringify(await visibleStages()) === '["apresentacao"]', `${viewport.name}: initial stage must be cover only; active=${JSON.stringify(await visibleStages())}`);
    await screenshot(`${viewport.name}-capa`); report.screenshots.push(`${viewport.name}-capa.png`);
    await click('#start-astral-button');
    assert(JSON.stringify(await visibleStages()) === '["calculadora"]', `${viewport.name}: CTA must replace cover with calculator`);
    const calculatorWidth = await evaluate("document.querySelector('#calculadora').getBoundingClientRect().width");
    assert(calculatorWidth <= (viewport.name === 'desktop' ? 880 : viewport.width), `${viewport.name}: calculator exceeds its responsive width`);
    if (viewport.name === 'desktop') assert(calculatorWidth >= 720, 'desktop calculator should use the editorial spread width');
    assert(await evaluate("document.querySelector('.astral-advanced-location').open === false"), 'advanced options must start collapsed');
    assert(await evaluate("document.querySelector('#astral-city-suggestions').hidden"), 'suggestions must start hidden');
    assert(await evaluate("document.querySelector('#astral-country-options').hidden"), 'country suggestions must start hidden');
    await screenshot(`${viewport.name}-calculadora`); report.screenshots.push(`${viewport.name}-calculadora.png`);
    await fill('[name="birth-country-search"]', 'Bra'); await evaluate("document.querySelector('[name=\"birth-country-search\"]').focus()");
    await evaluate("document.querySelector('[name=\"birth-country-search\"]').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}))");
    await evaluate("document.querySelector('[name=\"birth-country-search\"]').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))");
    for (let i=0;i<50;i+=1) { await delay(100); if (await evaluate("!document.querySelector('#city-picker').hasAttribute('aria-busy')")) break; }
    await fill('[name="birth-city-search"]', 'Santo');
    assert(await evaluate("!document.querySelector('#astral-city-suggestions').hidden"), 'city autocomplete should open on query');
    await evaluate("document.querySelector('[name=\"birth-city-search\"]').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))");
    assert(await evaluate("document.querySelector('#astral-city-suggestions').hidden"), 'Escape should close city autocomplete');
    await fill('[name="birth-city-search"]', 'Santos');
    await evaluate("document.querySelector('[name=\"birth-city-search\"]').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}))");
    await evaluate("document.querySelector('[name=\"birth-city-search\"]').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))");
    assert(await evaluate("document.querySelector('#astral-city-suggestions').hidden"), 'selecting a city should close suggestions');
    await manualLocation(); await calculate();
    assert(JSON.stringify(await visibleStages()) === '["resultados"]', `${viewport.name}: calculation must replace calculator with results`);
    await screenshot(`${viewport.name}-resultados`); report.screenshots.push(`${viewport.name}-resultados.png`);
    await click('#open-grimoire-button');
    assert(JSON.stringify(await visibleStages()) === '["grimorio"]', `${viewport.name}: grimoire must replace results`);
    assert(await evaluate("document.querySelectorAll('#grimoire-content > .astral-book-illustration-page').length === 1 && document.querySelectorAll('#grimoire-content > .astral-book-text-page').length === 1"), 'grimoire should show one facing-page chapter');
    await screenshot(`${viewport.name}-grimorio`); report.screenshots.push(`${viewport.name}-grimorio.png`);
    await click('#next-chapter-button');
    assert(await evaluate("document.querySelector('#grimoire-page-number').textContent.includes('2 de 3')"), 'next chapter should advance the page indicator');
    assert(await evaluate("document.activeElement.id === 'grimoire-chapter-label'"), 'chapter change should restore heading focus');
    await click('#previous-chapter-button');
    assert(await evaluate("document.querySelector('#grimoire-page-number').textContent.includes('1 de 3')"), 'previous chapter should return to page one');
    await send('Page.navigate', { url: `http://127.0.0.1:${localPort}/mimo-astral/?qa=16b2-history` });
    await waitForStage('apresentacao');
    await click('#start-astral-button');
    await send('Page.navigate', { url: `http://127.0.0.1:${localPort}/mimo-astral/?qa=16b2-history-reset` });
    await waitForStage('apresentacao');
    await click('#start-astral-button'); await fill('#birth-date','1990-05-15'); await fill('#birth-time','12:00'); await manualLocation(); await calculate(); await click('#open-grimoire-button');
    await evaluate('history.back()'); await waitForStage('resultados');
    await evaluate('history.forward()'); await waitForStage('grimorio');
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
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  for (const route of [{ path: '/mimo-astral/signos/', name: 'biblioteca-signos' }, { path: '/mimo-astral/signos/touro/', name: 'pagina-signo-touro' }]) {
    for (const viewport of [{ name: 'desktop', width: 1440, height: 1000 }, { name: 'mobile', width: 390, height: 844 }]) {
    await send('Emulation.setDeviceMetricsOverride', { width: viewport.width, height: viewport.height, deviceScaleFactor: 1, mobile: viewport.width < 600 });
    await send('Page.navigate', { url: `http://127.0.0.1:${localPort}${route.path}` });
    for (let i=0;i<40;i+=1) { await delay(100); if (await evaluate("document.readyState === 'complete' && Boolean(document.querySelector('.astral-footer-credits'))")) break; }
    await evaluate('document.fonts.ready');
    await evaluate("Promise.all([...document.images].map(img=>img.decode().catch(()=>false)))");
    await evaluate("window.scrollTo({top:0,behavior:'instant'})"); await delay(120);
    const integrity = await evaluate("({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,creditCount:document.querySelectorAll('.astral-footer-credits').length,logoCount:document.querySelectorAll('.astral-footer-brands img').length,brokenImages:[...document.images].filter(x=>!x.complete||x.naturalWidth===0).map(x=>x.src),signCardCount:document.querySelectorAll('.astral-sign-list-item').length})");
    assert(integrity.creditCount === 1 && integrity.logoCount === 2 && integrity.brokenImages.length === 0 && integrity.scrollWidth <= integrity.width, `${route.name} (${viewport.name}): footer, image or responsive integrity failed: ${JSON.stringify(integrity)}`);
    if (route.name === 'biblioteca-signos') assert(integrity.signCardCount === 12, 'zodiac library must contain twelve illustrated signs');
    await screenshot(`${viewport.name}-${route.name}`); report.screenshots.push(`${viewport.name}-${route.name}.png`);
    await evaluate("document.querySelector('footer').scrollIntoView({block:'end',behavior:'instant'})"); await delay(160);
    await screenshot(`${viewport.name}-${route.name}-footer`); report.screenshots.push(`${viewport.name}-${route.name}-footer.png`);
    report[`${viewport.name}-${route.name}`] = integrity;
    }
  }
  assert(await evaluate("document.querySelectorAll('footer .astral-footer-credits').length === 1"), 'sign page must not duplicate its credits');
  assert(errors.length === 0, `browser console errors: ${errors.join(' | ')}`);
  const { writeFileSync } = await import('node:fs');
  writeFileSync(path.join(outputDir, 'validacao-browser.json'), `${JSON.stringify(report, null, 2)}\n`);
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
} finally {
  socket?.close();
  child.kill();
}
