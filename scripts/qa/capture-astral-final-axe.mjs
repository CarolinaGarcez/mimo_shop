import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const previewUrl = process.env.ASTRAL_PREVIEW_URL ?? 'http://127.0.0.1:8822/mimo-astral/';
const axePath = process.env.AXE_PATH;
if (!axePath || !existsSync(axePath)) throw new Error('Set AXE_PATH to the local axe-core bundle.');
const root = path.resolve(import.meta.dirname, '../..');
const outputDir = path.join(root, 'docs/mimo-astral/evidencias/auditoria-refinamento-final');
mkdirSync(outputDir, { recursive: true });
const profile = path.join(os.tmpdir(), `mimo-astral-final-axe-${process.pid}`);
mkdirSync(profile, { recursive: true });
const browser = [
  path.join(process.env.PROGRAMFILES ?? 'C:/Program Files', 'Google/Chrome/Application/chrome.exe'),
  path.join(process.env['PROGRAMFILES(X86)'] ?? 'C:/Program Files (x86)', 'Microsoft/Edge/Application/msedge.exe'),
].find(existsSync);
if (!browser) throw new Error('Chrome or Edge is required.');
const child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-sandbox', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore', windowsHide: true });
let socket;
try {
  let port;
  for (let i = 0; i < 100; i += 1) {
    try { port = Number(readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0]); if (port) break; } catch {}
    await delay(100);
  }
  if (!port) throw new Error('Chrome did not start DevTools.');
  const [page] = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).filter((target) => target.type === 'page');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  let nextId = 0;
  const pending = new Map();
  const errors = [];
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
    const entry = pending.get(message.id);
    if (!entry) return;
    pending.delete(message.id);
    message.error ? entry.reject(new Error(message.error.message)) : entry.resolve(message.result);
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++nextId; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  };
  await Promise.all([send('Page.enable'), send('Runtime.enable'), send('Log.enable')]);
  await send('Page.addScriptToEvaluateOnNewDocument', { source: readFileSync(axePath, 'utf8') });
  const report = { axe: '4.14.1', previewUrl, viewport: '1440x900 CSS px', zoom: '100% viewport', scans: {}, browserErrors: errors };
  async function open(url = previewUrl) {
    await send('Page.navigate', { url });
    let ready = false;
    for (let i = 0; i < 100; i += 1) {
      await delay(100);
      if (await evaluate("document.readyState === 'complete' && typeof window.axe !== 'undefined'")) { ready = true; break; }
    }
    if (!ready) throw new Error(`Timed out loading axe on ${url}`);
    await evaluate('document.fonts.ready');
    await delay(400);
  }
  async function scan(name) {
    report.scans[name] = await evaluate("window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}}).then(r=>r.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})))");
  }
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await open();
  report.mobileLayout = await evaluate("Object.fromEntries(['.astral-main','.astral-intro','.astral-hero-art','.astral-mandala'].map(selector=>{const e=document.querySelector(selector),r=e.getBoundingClientRect(),s=getComputedStyle(e);return [selector,{left:r.left,right:r.right,width:r.width,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,minWidth:s.minWidth,maxWidth:s.maxWidth,transform:s.transform}]}))");
  await scan('portal-mobile-390');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await open(); await scan('portal');
  await evaluate("document.querySelector('#start-astral-button').click()");
  for (let i = 0; i < 120; i += 1) {
    await delay(100);
    if (await evaluate("!document.querySelector('#calculadora').hidden && Boolean(window.Astronomy && window.moment?.tz)")) break;
    if (i === 119) throw new Error('Astral calculator dependencies did not finish loading.');
  }
  await scan('calculadora');
  await evaluate("document.querySelector('#calculate-button').click()");
  report.emptyFormValidation = await evaluate("({summaryVisible:!document.querySelector('#form-errors').hidden,summaryText:document.querySelector('#form-errors').textContent.trim(),focus:document.activeElement.id})");
  await evaluate("document.querySelector('#advanced-location-fields input[type=\"checkbox\"]').click();document.querySelector('#time-unknown').click();const coords=document.querySelectorAll('#advanced-location-fields input[type=\"number\"]');for(const [index,[selector,value]] of [['#birth-date','1990-05-15'],['#birth-time','12:00'],[null,'-23.96'],[null,'-46.33'],['#advanced-location-fields input[type=\"text\"]','America/Sao_Paulo']].entries()){const e=selector?document.querySelector(selector):coords[index-2];e.value=value;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}document.querySelector('#calculate-button').click()");
  for (let i = 0; i < 100; i += 1) { await delay(100); if (await evaluate("!document.querySelector('#resultados').hidden")) break; }
  await scan('revelacao-unknown-time');
  await evaluate("document.querySelector('#open-grimoire-button').click()"); await delay(300); await scan('grimorio');
  await open(new URL('/mimo-astral/signos/', previewUrl).href); await scan('biblioteca-zodiacal');
  for (const slug of ['aries','touro','gemeos','cancer','leao','virgem','libra','escorpiao','sagitario','capricornio','aquario','peixes']) {
    await open(new URL(`/mimo-astral/signos/${slug}/`, previewUrl).href);
    await scan(`signo-${slug}`);
  }
  report.totals = Object.fromEntries(Object.entries(report.scans).map(([key, violations]) => [key, violations.length]));
  report.browserErrors = errors;
  writeFileSync(path.join(outputDir, 'axe-current.json'), `${JSON.stringify(report, null, 2)}\n`);
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
} finally {
  socket?.close();
  child.kill();
}
