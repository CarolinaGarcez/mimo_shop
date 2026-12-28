import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

function browserExecutable() {
  const candidates = process.platform === 'win32'
    ? [
        path.join(process.env.PROGRAMFILES ?? 'C:/Program Files', 'Google/Chrome/Application/chrome.exe'),
        path.join(process.env['PROGRAMFILES(X86)'] ?? 'C:/Program Files (x86)', 'Microsoft/Edge/Application/msedge.exe'),
      ]
    : ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/usr/bin/microsoft-edge'];
  return candidates.find(existsSync);
}

const url = process.argv[2] ?? 'http://127.0.0.1:8788/scripts/qa/campaign-browser-check.php';
const timeoutMs = Number(process.env.MIMO_QA_TIMEOUT_MS ?? 180000);
const browser = browserExecutable();
if (!browser) throw new Error('Chrome/Edge headless browser is required for the local store regression check.');
const profile = path.join(os.tmpdir(), `mimo-shop-regression-${process.pid}`);
mkdirSync(profile, { recursive: true });
const child = spawn(browser, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--no-sandbox',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
], { stdio: 'ignore', windowsHide: true });
let socket;
const browserErrors = [];
const requests = [];
const responses = [];
try {
  let port;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      port = Number(readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0]);
      if (port) break;
    } catch { /* Browser is starting. */ }
    await delay(100);
  }
  if (!port) throw new Error('Headless browser did not start its local DevTools endpoint.');
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = targets.find((target) => target.type === 'page');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let nextId = 0;
  const pending = new Map();
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') browserErrors.push({ kind: 'exception', text: message.params.exceptionDetails.text, description: message.params.exceptionDetails.exception?.description, url: message.params.exceptionDetails.url, line: message.params.exceptionDetails.lineNumber, column: message.params.exceptionDetails.columnNumber });
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error' && !message.params.entry.text.includes('Applying inline style violates the following Content Security Policy directive')) browserErrors.push({ kind: 'console', text: message.params.entry.text });
    if (message.method === 'Network.requestWillBeSent') requests.push({ method: message.params.request.method, url: message.params.request.url });
    if (message.method === 'Network.responseReceived') responses.push({ status: message.params.response.status, url: message.params.response.url });
    if (message.method === 'Network.loadingFailed') responses.push({ failed: message.params.errorText, url: message.params.requestId });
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
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Network.enable');
  await send('Page.navigate', { url });

  let result;
  for (let attempt = 0; attempt < Math.ceil(timeoutMs / 250); attempt += 1) {
    await delay(250);
    const evaluation = await send('Runtime.evaluate', {
      expression: "document.querySelector('#result')?.textContent ?? ''",
      returnByValue: true,
    });
    const output = evaluation.result.value.trim();
    if (output.startsWith('{')) {
      try { result = JSON.parse(output); break; } catch { /* Partial serialization is still updating. */ }
    }
  }
  if (!result) {
    const diagnostic = await send('Runtime.evaluate', {
      expression: `(()=>{const frame=document.querySelector('#page'),out=document.querySelector('#result');let doc=null;try{doc=frame.contentDocument}catch{}return {readyState:document.readyState,outerText:out?.textContent,lastPhase:out?.dataset.lastPhase,trace:window.__mimoCampaignQaTrace??[],iframe:{readyState:doc?.readyState,url:frame?.src,htmlLength:doc?.documentElement?.outerHTML?.length,inlineScripts:[...(doc?.scripts??[])].filter(s=>!s.src).map(s=>({length:s.textContent.length,head:s.textContent.slice(0,180),line49:s.textContent.split('\\n')[48]})),fixtureType:typeof frame.contentWindow?.__mimoQaFixture,origin:frame.contentWindow?.location.origin,productData:typeof frame.contentWindow?.MimoProductData,slides:doc?.querySelectorAll('.campaign-slide').length,slideHostChildren:doc?.querySelector('#campaign-slides')?.children.length,status:doc?.querySelector('#campaign-slides [role=status]')?.textContent,controlsHidden:doc?.querySelector('#campaign-controls')?.hidden}}})()`,
      returnByValue: true,
    });
    result = { overall: 'inconclusivo', error: `Runner timed out after ${timeoutMs} ms.`, diagnostic: diagnostic.result.value, browserErrors, requests, responses };
    console.log(JSON.stringify({ url, result }, null, 2));
    process.exitCode = 1;
  } else {
    const traceResult = await send('Runtime.evaluate', { expression: 'window.__mimoCampaignQaTrace ?? []', returnByValue: true });
    result = { ...result, trace: traceResult.result.value, browserErrors, requests, responses };
    console.log(JSON.stringify({ url, result }, null, 2));
  }
  if (result.overall !== 'aprovado') process.exitCode = 1;
} finally {
  if (socket?.readyState === WebSocket.OPEN) {
    try {
      const id = 999999;
      socket.send(JSON.stringify({ id, method: 'Browser.close' }));
      await delay(250);
    } catch { /* The browser may already have closed. */ }
    socket.close();
  }
  if (process.platform === 'win32' && child.pid) {
    spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
  } else child.kill();
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 }); }
  catch (error) { console.warn(`Temporary browser profile could not be removed: ${error.code}`); }
}
