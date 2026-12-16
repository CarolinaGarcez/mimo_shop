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

const url = process.argv[2] ?? 'http://127.0.0.1:8788/campaign-browser-check.php';
const browser = browserExecutable();
if (!browser) throw new Error('Chrome/Edge headless browser is required for the local store regression check.');
const profile = path.join(os.tmpdir(), `mimo-shop-regression-${process.pid}`);
mkdirSync(profile, { recursive: true });
const child = spawn(browser, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--no-sandbox',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
], { stdio: 'ignore', windowsHide: true });
let socket;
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
  await send('Page.navigate', { url });

  let result;
  for (let attempt = 0; attempt < 240; attempt += 1) {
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
  if (!result) throw new Error('The local campaign browser check did not finish within 60 seconds.');
  console.log(JSON.stringify({ url, result }, null, 2));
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
