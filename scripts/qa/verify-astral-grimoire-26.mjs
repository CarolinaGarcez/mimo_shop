import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const browser = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
if (!browser) throw new Error('Chrome ou Edge é necessário para a regressão funcional.');
const profile = path.join(os.tmpdir(), `astral-grimoire-26-${process.pid}`);
mkdirSync(profile, { recursive: true });
const child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-sandbox', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore', windowsHide: true });
let socket;
try {
  let debugPort;
  for (let index = 0; index < 100; index += 1) {
    try { debugPort = Number(readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0]); if (debugPort) break; } catch {}
    await delay(100);
  }
  if (!debugPort) throw new Error('Chrome não abriu o DevTools.');
  const [page] = (await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json()).filter((target) => target.type === 'page');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  let nextId = 0;
  const pending = new Map();
  const browserErrors = [];
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') browserErrors.push(message.params.exceptionDetails.text);
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') browserErrors.push(message.params.entry.text);
    const request = pending.get(message.id);
    if (request) { pending.delete(message.id); message.error ? request.reject(new Error(message.error.message)) : request.resolve(message.result); }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++nextId; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
  const evaluate = async (expression) => { const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (result.exceptionDetails) throw new Error(result.exceptionDetails.text); return result.result.value; };
  const click = (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
  const fill = (selector, value, index = 0) => evaluate(`(()=>{const field=document.querySelectorAll(${JSON.stringify(selector)})[${index}];field.value=${JSON.stringify(value)};field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  const waitFor = async (expression, message) => { for (let index = 0; index < 160; index += 1) { if (await evaluate(expression)) return; await delay(75); } throw new Error(message); };
  const press = async (key, code, codepoint) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: codepoint, nativeVirtualKeyCode: codepoint }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: codepoint, nativeVirtualKeyCode: codepoint }); };
  const capture = async (name) => { const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); writeFileSync(path.join(path.resolve(import.meta.dirname, '../..'), 'dist', name), Buffer.from(data, 'base64')); };
  const waitPage = (pageNumber) => waitFor(`document.querySelector('#grimoire-page-number')?.textContent==='Página ${pageNumber} de 7' && document.querySelector('#grimoire-turning-page').hidden`, `A página ${pageNumber} não estabilizou.`);

  await Promise.all([send('Page.enable'), send('Runtime.enable'), send('Log.enable'), send('Emulation.setDeviceMetricsOverride', { width: 1365, height: 950, deviceScaleFactor: 1, mobile: false })]);
  await send('Page.navigate', { url: process.env.ASTRAL_PREVIEW_URL ?? 'http://127.0.0.1:8818/mimo-astral/' });
  await waitFor("document.readyState==='complete' && !!document.querySelector('#start-astral-button')", 'O portal não carregou.');
  await evaluate('document.fonts.ready');
  await click('#start-astral-button');
  await click('#advanced-location-fields input[type="checkbox"]');
  await fill('#birth-date', '1990-05-15');
  await fill('#birth-time', '12:00');
  await fill('#advanced-location-fields input[type="number"]', '-23.55', 0);
  await fill('#advanced-location-fields input[type="number"]', '-46.63', 1);
  await fill('#advanced-location-fields input[type="text"]', 'America/Sao_Paulo');
  await click('#calculate-button');
  await waitFor("!document.querySelector('#resultados').hidden", 'O cálculo de regressão não chegou à revelação.');
  await click('#open-grimoire-button');
  await waitFor("!document.querySelector('#grimorio').hidden && !!document.querySelector('#grimoire-page-number')", 'O Grimório não abriu.');
  await evaluate("document.querySelector('#grimoire-book').scrollIntoView({block:'start',behavior:'instant'})");
  const labels = ['Abertura', 'Meu universo astral', 'Meu Sol', 'Minha Lua', 'Meu Ascendente', 'Meus elementos e símbolos', 'Encerramento'];
  const pages = [];
  for (let index = 0; index < labels.length; index += 1) {
    const pageNumber = index + 1;
    await waitPage(pageNumber);
    if (index === 1) await waitFor("document.querySelector('.astral-book-universal-emblem')?.complete && document.querySelector('.astral-book-universal-emblem').naturalWidth>0", 'O emblema oficial não carregou na abertura do universo.');
    const state = await evaluate("({label:document.querySelector('#grimoire-chapter-label').textContent,progress:Number(document.querySelector('#grimoire-progress').value),progressLabel:document.querySelector('#grimoire-progress-label').textContent,content:document.querySelector('#grimoire-content').innerText,previousDisabled:document.querySelector('#previous-chapter-button').disabled,nextDisabled:document.querySelector('#next-chapter-button').disabled,overflow:document.documentElement.scrollWidth>innerWidth,summarySymbols:[...document.querySelectorAll('.astral-grimoire-summary-symbol')].map(image=>image.naturalWidth)})");
    if (!state.label.includes(labels[index]) || state.progress !== pageNumber || state.previousDisabled !== (index === 0) || state.nextDisabled !== (index === labels.length - 1) || state.overflow) throw new Error(`Estado inválido na página ${pageNumber}: ${JSON.stringify(state)}`);
    if (index === 5 && !/Terra|Água|Fogo|Ar/.test(state.content)) throw new Error(`Resumo de elementos sem dados confirmados ou seus estados: ${state.content}`);
    if (index === 5 && state.summarySymbols.some((width) => width === 0)) throw new Error(`Um símbolo oficial do resumo não carregou: ${JSON.stringify(state.summarySymbols)}`);
    if (index === 5 && /Continue a explorar|Ver produto e comprar/.test(state.content)) throw new Error('Encontrada recomendação comercial entre as páginas do Grimório.');
    if (index === 1 || index === 5) await capture(`grimoire-desktop-${pageNumber}.png`);
    pages.push({ page: pageNumber, label: state.label, progress: state.progressLabel, overflow: state.overflow });
    if (index < labels.length - 1) { await click('#next-chapter-button'); await waitPage(pageNumber + 1); }
  }

  await evaluate("document.querySelector('#previous-chapter-button').focus()");
  await press('ArrowLeft', 'ArrowLeft', 37);
  await waitPage(6);
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await evaluate("document.querySelector('#previous-chapter-button').focus()");
  await press('ArrowLeft', 'ArrowLeft', 37);
  await waitPage(5);
  const reducedMotion = await evaluate("({preference:matchMedia('(prefers-reduced-motion: reduce)').matches,turnHidden:document.querySelector('#grimoire-turning-page').hidden,page:document.querySelector('#grimoire-page-number').textContent})");
  if (!reducedMotion.preference || !reducedMotion.turnHidden) throw new Error(`Falha no movimento reduzido: ${JSON.stringify(reducedMotion)}`);

  await send('Emulation.setEmulatedMedia', { features: [] });
  await Promise.all([send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }), send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 })]);
  const mobile = await evaluate("({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,leftPage:getComputedStyle(document.querySelector('.astral-book-illustration-page')).display,bookWidth:document.querySelector('#grimoire-book').getBoundingClientRect().width,touchAction:getComputedStyle(document.querySelector('#grimoire-book')).touchAction})");
  if (mobile.scrollWidth > mobile.width || mobile.leftPage !== 'none' || mobile.bookWidth > mobile.width || mobile.touchAction !== 'pan-y') throw new Error(`Layout móvel inválido: ${JSON.stringify(mobile)}`);
  const point = await evaluate("(()=>{const r=document.querySelector('#grimoire-book').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}})()");
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: point.x, y: point.y, id: 1 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: point.x - 100, y: point.y + 2, id: 1 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await waitPage(6);
  await capture('grimoire-mobile-6.png');
  await send('Page.navigate', { url: process.env.ASTRAL_PREVIEW_URL ?? 'http://127.0.0.1:8818/mimo-astral/' });
  await waitFor("document.readyState==='complete' && !!document.querySelector('#start-astral-button')", 'O segundo cenário não abriu.');
  await click('#start-astral-button');
  await waitFor("!!document.querySelector('#advanced-location-fields input[type=checkbox]')", 'Os controles de localização manual não carregaram.');
  await click('#advanced-location-fields input[type="checkbox"]');
  await fill('#birth-date', '1990-05-15');
  await click('#time-unknown');
  await fill('#advanced-location-fields input[type="number"]', '-23.55', 0);
  await fill('#advanced-location-fields input[type="number"]', '-46.63', 1);
  await fill('#advanced-location-fields input[type="text"]', 'America/Sao_Paulo');
  await click('#calculate-button');
  await waitFor("!document.querySelector('#resultados').hidden", 'O cenário sem horário não chegou à revelação.');
  await click('#open-grimoire-button');
  await waitFor("!document.querySelector('#grimorio').hidden", 'O Grimório do cenário sem horário não abriu.');
  for (let pageNumber = 2; pageNumber <= 6; pageNumber += 1) { await click('#next-chapter-button'); await waitPage(pageNumber); }
  const unknownTimeSummary = await evaluate("document.querySelector('#grimoire-content').innerText");
  if (!unknownTimeSummary.includes('O Ascendente') || !unknownTimeSummary.includes('Posição não confirmada neste cálculo.') || unknownTimeSummary.includes('Áries ·')) throw new Error(`Uma posição não confirmada foi preenchida indevidamente: ${unknownTimeSummary}`);
  if (browserErrors.length) throw new Error(`Erros no navegador: ${browserErrors.join(' | ')}`);
  process.stdout.write(`${JSON.stringify({ pages, keyboardArrowNavigation: true, reducedMotion, mobile, horizontalSwipe: true, unknownTimeSummaryValidated: true, browserErrors }, null, 2)}\n`);
} finally {
  socket?.close();
  child.kill();
}
