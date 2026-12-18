import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const root = path.resolve(import.meta.dirname, '../..');
const evidence = path.join(root, 'docs/mimo-astral/evidencias/implementacao-18');
const framesDirectory = path.join(os.tmpdir(), `astral-18-frames-${process.pid}`);
const profile = path.join(os.tmpdir(), `astral-18-browser-${process.pid}`);
const output = path.join(evidence, 'efeitos-desktop.gif');
const browser = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
if (!browser) throw new Error('Chrome ou Edge é necessário para gravar a demonstração.');
mkdirSync(evidence, { recursive: true }); mkdirSync(framesDirectory, { recursive: true }); mkdirSync(profile, { recursive: true });
const child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-sandbox', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore', windowsHide: true });
let socket; let recording = false; let frameIndex = 0; const browserErrors = []; const failedRequests = [];
try {
  let port;
  for (let i = 0; i < 100; i += 1) { try { port = Number(readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0]); if (port) break; } catch {} await delay(100); }
  if (!port) throw new Error('Navegador não abriu a porta DevTools.');
  const [page] = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).filter((target) => target.type === 'page');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  let nextId = 0; const pending = new Map();
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') browserErrors.push(message.params.exceptionDetails.text);
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') browserErrors.push(message.params.entry.text);
    if (message.method === 'Network.responseReceived' && message.params.response.status >= 400) failedRequests.push({ status: message.params.response.status, url: message.params.response.url });
    if (message.method === 'Page.screencastFrame') {
      if (recording) writeFileSync(path.join(framesDirectory, `frame-${String(frameIndex++).padStart(4, '0')}.jpg`), Buffer.from(message.params.data, 'base64'));
      socket.send(JSON.stringify({ id: ++nextId, method: 'Page.screencastFrameAck', params: { sessionId: message.params.sessionId } }));
    }
    const request = pending.get(message.id);
    if (request) { pending.delete(message.id); message.error ? request.reject(new Error(message.error.message)) : request.resolve(message.result); }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++nextId; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
  const evaluate = async (expression) => { const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (result.exceptionDetails) throw new Error(result.exceptionDetails.text); return result.result.value; };
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const waitFor = async (expression, message) => { for (let i = 0; i < 160; i += 1) { if (await evaluate(expression)) return; await delay(100); } throw new Error(message); };
  await Promise.all([send('Page.enable'), send('Runtime.enable'), send('Log.enable'), send('Network.enable'), send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false }), send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] })]);
  await send('Page.navigate', { url: 'http://127.0.0.1:8818/mimo-astral/' });
  for (let i = 0; i < 120; i += 1) { await delay(100); if (await evaluate("document.readyState==='complete' && !!document.querySelector('#astral-effects-toggle') && document.querySelectorAll('.astral-background-star').length===34")) break; }
  await evaluate('document.fonts.ready');
  const before = await evaluate("({active:['apresentacao','calculadora','resultados','grimorio'].filter(id=>!document.getElementById(id).hidden),effects:document.body.classList.contains('astral-effects-off'),stars:document.querySelectorAll('.astral-background-star').length,mandala:getComputedStyle(document.querySelector('.astral-mandala')).animationDuration})");
  assert(before.active.length === 1 && before.stars === 34 && before.mandala === '110s', `Portal effects invalid: ${JSON.stringify(before)}`);
  await send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth: 960, maxHeight: 600, everyNthFrame: 1 });
  recording = true;
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 220, y: 340 });
  for (let i = 0; i < 8; i += 1) { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 220 + i * 85, y: 340 + Math.sin(i) * 90 }); await delay(160); }
  const cursor = await evaluate("({visible:getComputedStyle(document.querySelector('.astral-cursor-star')).opacity,particles:document.querySelectorAll('.astral-cursor-particle').length})");
  await delay(1500); recording = false;
  await send('Page.stopScreencast');
  assert(frameIndex >= 8 && Number(cursor.visible) > 0 && cursor.particles <= 12, `Cursor capture failed: frames=${frameIndex}, ${JSON.stringify(cursor)}`);
  await Promise.all([send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }), send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 })]);
  const mobile = await evaluate("({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,cursor:getComputedStyle(document.querySelector('.astral-cursor-star')).display,oneStage:['apresentacao','calculadora','resultados','grimorio'].filter(id=>!document.getElementById(id).hidden).length,overflow:[...document.querySelectorAll('body *')].map(e=>({tag:e.tagName,cls:e.className?.baseVal||e.className,id:e.id,right:e.getBoundingClientRect().right})).filter(x=>x.right>innerWidth+.1).slice(0,8)})");
  assert(mobile.scrollWidth <= mobile.width && mobile.cursor === 'none' && mobile.oneStage === 1, `Mobile state failed: ${JSON.stringify(mobile)}`);
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await waitFor("document.body.classList.contains('astral-effects-off')", 'Reduced-motion preference did not disable decorative effects.');
  const reducedMotion = await evaluate("({off:document.body.classList.contains('astral-effects-off'),mandala:getComputedStyle(document.querySelector('.astral-mandala')).animationDuration})");
  assert(reducedMotion.off && reducedMotion.mandala === '0s', `Reduced motion was not respected: ${JSON.stringify(reducedMotion)}`);
  await send('Emulation.setEmulatedMedia', { features: [] });
  const toggleBefore = await evaluate("document.querySelector('#astral-effects-toggle').getAttribute('aria-pressed')");
  await evaluate("document.querySelector('#astral-effects-toggle').click()");
  const toggleAfter = await evaluate("document.querySelector('#astral-effects-toggle').getAttribute('aria-pressed')");
  assert(toggleAfter !== toggleBefore, `Effects control did not change its state: ${toggleBefore} -> ${toggleAfter}`);
  await evaluate("document.querySelector('#astral-effects-toggle').click()");
  const toggleRestored = await evaluate("document.querySelector('#astral-effects-toggle').getAttribute('aria-pressed')");
  assert(toggleRestored === toggleBefore, `Effects control did not restore the original state: ${toggleBefore} -> ${toggleRestored}`);
  await evaluate("document.querySelector('#start-astral-button').click()");
  const calculatorOnly = await evaluate("['apresentacao','calculadora','resultados','grimorio'].filter(id=>!document.getElementById(id).hidden)");
  assert(JSON.stringify(calculatorOnly) === '["calculadora"]', `Stage transition failed: ${JSON.stringify(calculatorOnly)}`);
  await evaluate("document.querySelector('[name=\"birth-location-manual\"]').click()");
  await evaluate("(()=>{const fields={'#birth-date':'1990-05-15','#birth-time':'12:00','[name=\"birth-latitude\"]':'-23.55','[name=\"birth-longitude\"]':'-46.63','[name=\"birth-time-zone\"]':'America/Sao_Paulo'};for(const [s,v] of Object.entries(fields)){const e=document.querySelector(s);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}document.querySelector('#calculate-button').click()})()");
  await waitFor("!document.querySelector('#resultados').hidden", 'The local sample calculation did not reach results.');
  const revealed = await evaluate("({cards:document.querySelectorAll('#results-content .astral-result-card').length,active:['apresentacao','calculadora','resultados','grimorio'].filter(id=>!document.getElementById(id).hidden),status:document.querySelectorAll('#results-content .astral-result-status').length})");
  assert(revealed.cards === 3 && revealed.active.length === 1 && revealed.active[0] === 'resultados', `Result reveal failed: ${JSON.stringify(revealed)}`);
  await evaluate("document.querySelector('#open-grimoire-button').click()");
  const grimoire = await evaluate("({active:['apresentacao','calculadora','resultados','grimorio'].filter(id=>!document.getElementById(id).hidden),page:document.querySelector('#grimoire-page-number')?.textContent})");
  assert(grimoire.active.length === 1 && grimoire.active[0] === 'grimorio' && Boolean(grimoire.page), `Grimoire transition failed: ${JSON.stringify(grimoire)}`);
  const encoded = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(root, 'scripts/qa/encode-astral-grimoire-recording.ps1'), '-FramesDirectory', framesDirectory, '-OutputPath', output], { encoding: 'utf8', windowsHide: true });
  if (encoded.status !== 0) throw new Error(`GIF encoding failed: ${encoded.stderr || encoded.stdout}`);
  writeFileSync(path.join(evidence, 'validacao-efeitos.json'), `${JSON.stringify({ version: 18, url: 'http://127.0.0.1:8818/mimo-astral/', viewport: '1280x800', before, cursor, frames: frameIndex, mobile, reducedMotion, effectsToggleStateCycle: [toggleBefore, toggleAfter, toggleRestored], calculatorOnly, revealed, grimoire, browserErrors, failedRequests, recording: 'efeitos-desktop.gif' }, null, 2)}\n`);
  if (browserErrors.length) throw new Error(`Browser errors: ${browserErrors.join(' | ')}`);
  process.stdout.write(JSON.stringify({ before, cursor, frames: frameIndex, mobile, reducedMotion, effectsToggleStateCycle: [toggleBefore, toggleAfter, toggleRestored], calculatorOnly, revealed, grimoire, browserErrors, failedRequests, output }, null, 2));
} finally { recording = false; socket?.close(); child.kill(); rmSync(framesDirectory, { recursive: true, force: true }); try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} }
