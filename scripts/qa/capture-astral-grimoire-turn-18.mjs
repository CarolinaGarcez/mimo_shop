import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const root = path.resolve(import.meta.dirname, '../..');
const evidence = path.join(root, 'docs/mimo-astral/evidencias/implementacao-18');
const output = path.join(evidence, 'virada-grimorio.gif');
const framesDirectory = path.join(os.tmpdir(), `astral-grimoire-frames-${process.pid}`);
const profile = path.join(os.tmpdir(), `astral-grimoire-browser-${process.pid}`);
const browser = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
if (!browser) throw new Error('Chrome ou Edge é necessário para capturar a gravação.');
mkdirSync(evidence, { recursive: true }); mkdirSync(framesDirectory, { recursive: true }); mkdirSync(profile, { recursive: true });
const child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-sandbox', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore', windowsHide: true });
let socket; let recording = false; let frameIndex = 0; const browserErrors = [];
try {
  let port;
  const { readFile } = await import('node:fs/promises');
  for (let i = 0; i < 100; i += 1) { try { port = Number((await readFile(path.join(profile, 'DevToolsActivePort'), 'utf8')).split(/\r?\n/)[0]); if (port) break; } catch {} await delay(100); }
  if (!port) throw new Error('O navegador não abriu a porta DevTools.');
  const [page] = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).filter((target) => target.type === 'page');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  let nextId = 0; const pending = new Map();
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') browserErrors.push(message.params.exceptionDetails.text);
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') browserErrors.push(message.params.entry.text);
    if (message.method === 'Page.screencastFrame') {
      if (recording) writeFileSync(path.join(framesDirectory, `frame-${String(frameIndex++).padStart(4, '0')}.jpg`), Buffer.from(message.params.data, 'base64'));
      socket.send(JSON.stringify({ id: ++nextId, method: 'Page.screencastFrameAck', params: { sessionId: message.params.sessionId } }));
    }
    const request = pending.get(message.id);
    if (request) { pending.delete(message.id); message.error ? request.reject(new Error(message.error.message)) : request.resolve(message.result); }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++nextId; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
  const evaluate = async (expression) => { const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (result.exceptionDetails) throw new Error(result.exceptionDetails.text); return result.result.value; };
  const click = async (selector) => { await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`); await delay(80); };
  const fill = async (selector, value) => evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  const waitFor = async (expression, message) => { for (let i = 0; i < 150; i += 1) { if (await evaluate(expression)) return; await delay(80); } throw new Error(message); };
  const key = async (value, code, codepoint) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: value, code, windowsVirtualKeyCode: codepoint, nativeVirtualKeyCode: codepoint }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: value, code, windowsVirtualKeyCode: codepoint, nativeVirtualKeyCode: codepoint }); };
  const currentPage = async () => evaluate("({label:document.querySelector('#grimoire-chapter-label').textContent,page:document.querySelector('#grimoire-page-number')?.textContent,previousDisabled:document.querySelector('#previous-chapter-button').disabled,nextDisabled:document.querySelector('#next-chapter-button').disabled,turnHidden:document.querySelector('#grimoire-turning-page').hidden,announcement:document.querySelector('#grimoire-announcement').textContent})");
  const waitPage = async (pageNumber) => waitFor(`document.querySelector('#grimoire-page-number')?.textContent==='Página ${pageNumber} de 3' && document.querySelector('#grimoire-turning-page').hidden`, `Chapter page ${pageNumber} did not settle.`);
  const captureTurn = async (action, pageNumber) => {
    recording = true; await action(); await delay(130);
    const during = await evaluate("({turning:!document.querySelector('#grimoire-turning-page').hidden,locked:document.querySelector('#previous-chapter-button').disabled&&document.querySelector('#next-chapter-button').disabled})");
    await waitPage(pageNumber); await delay(120); recording = false;
    if (!during.turning || !during.locked) throw new Error(`Turn did not lock both controls: ${JSON.stringify(during)}`);
    const after = await currentPage(); return { page: after.page, chapter: after.label, controlsLockedDuringTurn: true };
  };
  await Promise.all([send('Page.enable'), send('Runtime.enable'), send('Log.enable'), send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false })]);
  await send('Page.navigate', { url: process.env.ASTRAL_PREVIEW_URL ?? 'http://127.0.0.1:8818/mimo-astral/' });
  await waitFor("document.readyState==='complete' && !!document.querySelector('#start-astral-button')", 'Portal did not load.');
  await evaluate('document.fonts.ready'); await click('#start-astral-button');
  await fill('#birth-date', '1990-05-15'); await fill('#birth-time', '12:00');
  await evaluate("(()=>{const fields=document.querySelectorAll('.astral-city-picker input[type=search]');fields[0].value='Brasil';fields[0].dispatchEvent(new Event('input',{bubbles:true}));})()");
  await waitFor("document.querySelector('#astral-country-options').children.length>0", 'Country options did not load.');
  await evaluate("[...document.querySelectorAll('#astral-country-options li')].find(option=>option.textContent.includes('Brasil'))?.click()");
  await evaluate("(()=>{const field=document.querySelectorAll('.astral-city-picker input[type=search]')[1];field.value='São Paulo';field.dispatchEvent(new Event('input',{bubbles:true}))})()");
  await waitFor("document.querySelector('#astral-city-suggestions').children.length>0", 'City suggestions did not open.');
  await evaluate("[...document.querySelectorAll('#astral-city-suggestions li')].find(option=>option.textContent.includes('São Paulo'))?.click()");
  await click('#calculate-button'); await waitFor("!document.querySelector('#resultados').hidden", 'The sample calculation did not reach results.'); await click('#open-grimoire-button');
  await waitFor("!document.querySelector('#grimorio').hidden && !!document.querySelector('#grimoire-page-number')", 'The Grimoire did not open.');
  await evaluate("document.querySelector('#grimoire-book').scrollIntoView({block:'start',behavior:'instant'})"); await delay(180);
  const initial = await currentPage();
  if (initial.page !== 'Página 1 de 3' || !initial.previousDisabled || initial.nextDisabled || !initial.label.includes('Capítulo I — O Sol: sua essência')) throw new Error(`Invalid first chapter state: ${JSON.stringify(initial)}`);
  await send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth: 960, maxHeight: 600, everyNthFrame: 1 });
  const turns = []; await evaluate("document.querySelector('#next-chapter-button').focus()");
  turns.push(await captureTurn(() => key('ArrowRight', 'ArrowRight', 39), 2));
  turns.push(await captureTurn(() => click('#next-chapter-button'), 3));
  const last = await currentPage(); if (!last.nextDisabled || last.previousDisabled || !last.label.includes('Capítulo III — O Ascendente: sua expressão')) throw new Error(`Last chapter boundary failed: ${JSON.stringify(last)}`);
  turns.push(await captureTurn(() => click('#previous-chapter-button'), 2)); turns.push(await captureTurn(() => key('ArrowLeft', 'ArrowLeft', 37), 1));
  const firstAgain = await currentPage(); if (!firstAgain.previousDisabled || firstAgain.nextDisabled) throw new Error(`First chapter boundary failed after returning: ${JSON.stringify(firstAgain)}`);
  await send('Page.stopScreencast'); await delay(120); if (frameIndex < 8) throw new Error(`Only ${frameIndex} actual browser recording frames were captured.`);
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await evaluate("document.querySelector('#next-chapter-button').focus()"); await key('ArrowRight', 'ArrowRight', 39);
  const reducedForward = await currentPage(); if (reducedForward.page !== 'Página 2 de 3' || !reducedForward.turnHidden) throw new Error(`Reduced-motion direct navigation failed: ${JSON.stringify(reducedForward)}`);
  await key('ArrowLeft', 'ArrowLeft', 37); if ((await currentPage()).page !== 'Página 1 de 3') throw new Error('Reduced-motion backward navigation failed.');
  await send('Emulation.setEmulatedMedia', { features: [] });
  await Promise.all([send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }), send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 })]);
  await evaluate("document.querySelector('#grimoire-book').scrollIntoView({block:'center',behavior:'instant'})"); await delay(200);
  const mobileLayout = await evaluate("({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,leftPage:getComputedStyle(document.querySelector('.astral-book-illustration-page')).display,rightPage:document.querySelector('.astral-book-text-page').getBoundingClientRect().width})");
  if (mobileLayout.scrollWidth > mobileLayout.width || mobileLayout.leftPage !== 'none' || mobileLayout.rightPage < 300) throw new Error(`Mobile book layout failed: ${JSON.stringify(mobileLayout)}`);
  const rect = await evaluate("(()=>{const r=document.querySelector('#grimoire-book').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()");
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: rect.x, y: rect.y, id: 1 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: rect.x - 90, y: rect.y + 4, id: 1 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await waitPage(2);
  const mobileAfterSwipe = await currentPage(); if (!mobileAfterSwipe.label.includes('Capítulo II — A Lua: seu universo emocional')) throw new Error(`Horizontal mobile swipe failed: ${JSON.stringify(mobileAfterSwipe)}`);
  const mobileShot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); writeFileSync(path.join(evidence, 'grimorio-mobile.png'), Buffer.from(mobileShot.data, 'base64'));
  const encode = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(root, 'scripts/qa/encode-astral-grimoire-recording.ps1'), '-FramesDirectory', framesDirectory, '-OutputPath', output], { encoding: 'utf8', windowsHide: true });
  if (encode.status !== 0) throw new Error(`Could not encode browser recording: ${encode.stderr || encode.stdout}`);
  const report = { viewport: '1280x800', mobileViewport: '390x844', pages: ['Capítulo I — O Sol: sua essência', 'Capítulo II — A Lua: seu universo emocional', 'Capítulo III — O Ascendente: sua expressão'], animatedTurns: turns, reducedMotionForwardBackward: true, keyboardArrowNavigation: true, horizontalMobileSwipe: true, mobileLayout, boundaryButtonsDisabled: true, screenshotFrames: frameIndex, recording: path.relative(root, output), browserErrors };
  writeFileSync(path.join(evidence, 'validacao-grimorio.json'), `${JSON.stringify(report, null, 2)}\n`); process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  if (browserErrors.length) throw new Error(`Browser console errors: ${browserErrors.join(' | ')}`);
} finally {
  recording = false; socket?.close(); child.kill(); rmSync(framesDirectory, { recursive: true, force: true });
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
}
