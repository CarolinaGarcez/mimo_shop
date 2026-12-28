import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const root = path.resolve(import.meta.dirname, '../..');
const previewUrl = process.env.ASTRAL_PREVIEW_URL ?? 'http://127.0.0.1:8792/mimo-astral/';
const outputDir = process.env.ASTRAL_EVIDENCE_DIR ?? path.join(os.tmpdir(), 'mimo-17-1-final');
const axePath = process.env.AXE_PATH;
mkdirSync(outputDir, { recursive: true });
const profile = path.join(os.tmpdir(), `mimo-17-1-${process.pid}`);
mkdirSync(profile, { recursive: true });
const browser = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
if (!browser) throw new Error('Chrome ou Edge é necessário.');
const child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-sandbox', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore', windowsHide: true });
let socket;
try {
  let port;
  for (let i = 0; i < 100; i += 1) { try { port = Number(readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0]); if (port) break; } catch {} await delay(100); }
  if (!port) throw new Error('Chrome não abriu DevTools.');
  const [page] = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).filter((target) => target.type === 'page');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  let nextId = 0; const pending = new Map(); const browserErrors = []; const failedRequests = [];
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') browserErrors.push(message.params.exceptionDetails.text);
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') browserErrors.push(message.params.entry.text);
    if (message.method === 'Network.responseReceived' && message.params.response.status >= 400) failedRequests.push({ status: message.params.response.status, url: message.params.response.url });
    const request = pending.get(message.id); if (request) { pending.delete(message.id); message.error ? request.reject(new Error(message.error.message)) : request.resolve(message.result); }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++nextId; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
  const evaluate = async (expression) => { const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (result.exceptionDetails) throw new Error(result.exceptionDetails.text); return result.result.value; };
  const waitFor = async (expression, message, limit = 600) => { for (let i = 0; i < limit; i += 1) { if (await evaluate(expression)) return; await delay(100); } throw new Error(message); };
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const click = (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
  const fill = (selector, value) => evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error('Missing '+${JSON.stringify(selector)});e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})()`);
  const screenshot = async (name) => { const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); writeFileSync(path.join(outputDir, `${name}.png`), Buffer.from(result.data, 'base64')); };
  await Promise.all([send('Page.enable'), send('Runtime.enable'), send('Log.enable'), send('Network.enable')]);
  if (axePath && existsSync(axePath)) await send('Page.addScriptToEvaluateOnNewDocument', { source: readFileSync(axePath, 'utf8') });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "window.__layoutShifts=[];new PerformanceObserver(list=>window.__layoutShifts.push(...list.getEntries().filter(e=>!e.hadRecentInput).map(e=>({value:e.value,sources:e.sources?.map(s=>({node:s.node?.className||s.node?.id||s.node?.tagName,previous:s.previousRect,current:s.currentRect}))||[]})))).observe({type:'layout-shift',buffered:true});addEventListener('securitypolicyviolation',e=>{if(e.violatedDirective==='style-src'&&e.blockedURI==='inline')window.__mimoQaStyleCspHarness=(window.__mimoQaStyleCspHarness||0)+1})" });

  const report = { previewUrl, axe: axePath ? '4.14.1' : null, viewports: {}, routes: {}, browserErrors, failedRequests };
  async function open(width, height, url = previewUrl, reduce = false) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    await send('Emulation.setEmulatedMedia', { features: reduce ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : [] });
    await send('Page.navigate', { url });
    await waitFor("document.readyState==='complete' && !!document.querySelector('#start-astral-button') || document.readyState==='complete' && !!document.querySelector('.astral-sign-main')", `Timed out opening ${url}`);
    await evaluate('document.fonts.ready'); await delay(200);
  }
  async function measureRevealCLS(width, height) {
    await open(width, height);
    await evaluate("window.__layoutShifts=[];document.querySelector('#start-astral-button').click()");
    await waitFor("document.querySelector('#calculadora:not([hidden]) #advanced-location-fields input[type=checkbox]')", 'Dynamic location controls were not mounted for CLS measurement.');
    await click('#advanced-location-fields input[type=checkbox]');
    await fill('#birth-date', '1990-05-15'); await fill('#birth-time', '12:00');
    await fill('#advanced-location-fields fieldset input[type=number]', '-23.96');
    await evaluate("(()=>{const n=document.querySelectorAll('#advanced-location-fields fieldset input[type=number]');n[1].value='-46.33';n[1].dispatchEvent(new Event('input',{bubbles:true}))})()");
    await fill('#advanced-location-fields fieldset input[type=text]', 'America/Sao_Paulo');
    await evaluate("window.__layoutShifts=[];document.querySelector('#calculate-button').click()");
    await waitFor("!document.querySelector('#results-content').hidden", 'Results did not render for CLS measurement.');
    await delay(1200);
    return evaluate('({sum:window.__layoutShifts.reduce((sum,e)=>sum+e.value,0),entries:window.__layoutShifts})');
  }
  async function scan(name) {
    if (!axePath) return null;
    const violations = await evaluate("window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}}).then(r=>r.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,targets:v.nodes.map(n=>n.target)})))");
    report.axeScans ??= {}; report.axeScans[name] = violations; return violations;
  }
  async function calculate(kind) {
    await click('#start-astral-button');
    // The city picker mounts the manual inputs only after the calculator stage is revealed.
    await waitFor("document.querySelector('#calculadora:not([hidden]) #advanced-location-fields input[type=checkbox]')", 'Dynamic location controls were not mounted.');
    await click('#advanced-location-fields input[type=checkbox]');
    await fill('#birth-date', kind === 'uncertain' ? '2024-03-20' : '1990-05-15');
    if (kind === 'unknown') await click('#time-unknown'); else await fill('#birth-time', kind === 'uncertain' ? '00:06' : '12:00');
    await fill('#advanced-location-fields fieldset input[type=number]', '-23.96');
    await evaluate("(()=>{const n=document.querySelectorAll('#advanced-location-fields fieldset input[type=number]');n[1].value='-46.33';n[1].dispatchEvent(new Event('input',{bubbles:true}))})()");
    await fill('#advanced-location-fields fieldset input[type=text]', 'America/Sao_Paulo');
    await evaluate('window.__astralCalcStart=performance.now()'); await click('#calculate-button');
    await waitFor("!document.querySelector('#resultados').hidden", `Calculation ${kind} did not reach results.`);
    await waitFor("!document.querySelector('#results-content').hidden", `Calculation ${kind} did not render results.`);
    const interactiveMs = await evaluate('performance.now()-window.__astralCalcStart'); await delay(1100);
    const result = await evaluate("({cards:[...document.querySelectorAll('#results-content .astral-result-card')].map(e=>({position:e.dataset.position,state:e.dataset.state,sign:e.querySelector('.astral-result-sign')?.textContent.trim()})),skip:document.querySelector('#resultados > .astral-reveal-skip')?.hidden,overflow:document.documentElement.scrollWidth>innerWidth,width:innerWidth,scrollWidth:document.documentElement.scrollWidth})");
    return { ...result, interactiveMs };
  }
  async function scanImagesAndLayout() {
    await evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager');window.scrollTo({top:document.body.scrollHeight,behavior:'instant'})"); await delay(300);
    await evaluate("Promise.all([...document.images].map(i=>i.decode().catch(()=>false)))");
    return evaluate("({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,images:document.images.length,broken:[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.currentSrc)})");
  }
  for (const viewport of [{ name: 'desktop', width: 1440, height: 1000 }, { name: 'mobile', width: 390, height: 844 }]) {
    await open(viewport.width, viewport.height);
    if (!(await evaluate("document.querySelector('#astral-effects-toggle').checked"))) await click('#astral-effects-toggle');
    await evaluate("localStorage.setItem('mimo-astral-effects','on');document.querySelector('#astral-effects-toggle').dispatchEvent(new Event('change',{bubbles:true}))");
    const automatic = await calculate('complete');
    assert(automatic.skip === false && automatic.cards.length === 3, `${viewport.name}: automatic reveal did not finish with optional skip control.`);
    await scan(`revelacao-automatica-${viewport.name}`);
    const resultElement = await send('Runtime.evaluate', { expression: "document.querySelector('#resultados').getBoundingClientRect().toJSON()", returnByValue: true });
    const resultBounds = resultElement.result.value;
    await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: Math.max(0, resultBounds.x), y: Math.max(0, resultBounds.y), width: Math.min(viewport.width, resultBounds.width), height: resultBounds.height, scale: 1 } }).then((shot) => writeFileSync(path.join(outputDir, `${viewport.name}-revelacao-completa.png`), Buffer.from(shot.data, 'base64')));
    await open(viewport.width, viewport.height); await scan(`portal-${viewport.name}`);
    if (!(await evaluate("document.querySelector('#astral-effects-toggle').checked"))) await click('#astral-effects-toggle');
    await evaluate("localStorage.setItem('mimo-astral-effects','off');document.querySelector('#astral-effects-toggle').dispatchEvent(new Event('change',{bubbles:true}))");
    const effectsOff = await calculate('complete');
    const effectsPreference = await evaluate("({checked:document.querySelector('#astral-effects-toggle').checked,bodyOff:document.body.classList.contains('astral-effects-off')})");
    assert(effectsOff.cards.length === 3 && !effectsOff.overflow && !effectsPreference.checked && effectsPreference.bodyOff, `${viewport.name}: effects-off preference failed ${JSON.stringify({effectsOff,effectsPreference})}`);
    await screenshot(`${viewport.name}-efeitos-desligados`); await scan(`revelacao-effects-off-${viewport.name}`);
    await evaluate("localStorage.setItem('mimo-astral-effects','on');document.querySelector('#astral-effects-toggle').dispatchEvent(new Event('change',{bubbles:true}))");
    await click('#open-grimoire-button'); await waitFor("!document.querySelector('#grimorio').hidden", 'Grimoire did not open.');
    await scan(`grimorio-${viewport.name}`); await screenshot(`${viewport.name}-grimorio-pagina1`);
    const pages = [];
    for (let index = 1; index < 7; index += 1) {
      await click('#next-chapter-button'); await waitFor("!document.querySelector('#grimoire-turning-page').hidden", 'Forward page animation did not start.');
      if (index === 1) { await delay(300); await screenshot(`${viewport.name}-grimorio-virada`); }
      await waitFor(`document.querySelector('#grimoire-page-number')?.textContent==='Página ${index + 1} de 7'&&document.querySelector('#grimoire-turning-page').hidden`, 'Forward page animation did not settle.');
      pages.push(await evaluate("({number:document.querySelector('#grimoire-page-number')?.textContent,mirror:getComputedStyle(document.querySelector('.astral-page-turn-back')).backfaceVisibility,turnHidden:document.querySelector('#grimoire-turning-page').hidden,visibleText:document.querySelector('#grimoire-content').innerText})"));
    }
    for (let index = 6; index > 0; index -= 1) { await click('#previous-chapter-button'); await waitFor("!document.querySelector('#grimoire-turning-page').hidden", 'Backward page animation did not start.'); await waitFor(`document.querySelector('#grimoire-page-number')?.textContent==='Página ${index} de 7'&&document.querySelector('#grimoire-turning-page').hidden`, 'Backward page animation did not settle.'); }
    assert(pages.every((page) => page.mirror === 'hidden'), `${viewport.name}: mirrored backface detected.`);
    await click('#back-to-results-button'); await click('#resultados > .astral-reveal-skip');
    const skipped = await evaluate("({hidden:document.querySelector('#resultados > .astral-reveal-skip').hidden,opacities:[...document.querySelectorAll('.astral-result-card')].map(e=>getComputedStyle(e).opacity)})");
    assert(skipped.hidden && skipped.opacities.every((opacity) => opacity === '1'), `${viewport.name}: skip did not complete reveal.`);
    await screenshot(`${viewport.name}-revelacao-pulada`);
    await click('#share-result-button'); await waitFor("document.querySelector('#share-art-dialog').open && !document.querySelector('#share-art-download').disabled", 'PNG share preview did not become ready.');
    await scan(`compartilhamento-${viewport.name}`); await screenshot(`${viewport.name}-compartilhamento`);
    const download = await evaluate("(()=>{const button=document.querySelector('#share-art-download');window.__downloadResult=null;const original=URL.createObjectURL;URL.createObjectURL=function(blob){window.__downloadResult={png:blob.type==='image/png',bytes:blob.size};return original.call(this,blob)};button.click();URL.createObjectURL=original;const canvas=document.querySelector('#share-art-canvas');return {width:canvas.width,height:canvas.height}})()");
    await waitFor('window.__downloadResult?.png===true', `${viewport.name}: actual PNG download failed.`);
    Object.assign(download, await evaluate('window.__downloadResult'));
    assert(download.png && download.bytes > 1000, `${viewport.name}: PNG export failed.`);
    const layout = await scanImagesAndLayout(); assert(layout.scrollWidth <= layout.width && !layout.broken.length, `${viewport.name}: image/layout failure ${JSON.stringify(layout)}`);
    const cls = await evaluate('({sum:window.__layoutShifts.reduce((sum,e)=>sum+e.value,0),entries:window.__layoutShifts})');
    report.viewports[viewport.name] = { automatic, effectsOff, skipped, pages, download, layout, cls };

    await open(viewport.width, viewport.height, previewUrl, true); await scan(`portal-reduced-${viewport.name}`);
    const reduced = await evaluate("({media:matchMedia('(prefers-reduced-motion: reduce)').matches,off:document.body.classList.contains('astral-effects-off')})");
    const reducedResult = await calculate('complete');
    assert(reduced.media && reducedResult.cards.length === 3, `${viewport.name}: reduced-motion calculation failed.`);
    await scan(`revelacao-reduced-${viewport.name}`); await screenshot(`${viewport.name}-movimento-reduzido`);
    await click('#share-result-button'); await waitFor("document.querySelector('#share-art-dialog').open && !document.querySelector('#share-art-download').disabled", 'PNG dialog failed in reduced-motion mode.');

    await open(viewport.width, viewport.height, previewUrl);
    const unknown = await calculate('unknown');
    assert(unknown.cards.find((card) => card.position === 'sun')?.state === 'uncertain' && unknown.cards.find((card) => card.position === 'moon')?.state === 'uncertain' && unknown.cards.find((card) => card.position === 'ascendant')?.state === 'unavailable', `${viewport.name}: unknown-time handling changed ${JSON.stringify(unknown.cards)}`);
    await scan(`horario-desconhecido-${viewport.name}`); await screenshot(`${viewport.name}-horario-desconhecido`);
    await open(viewport.width, viewport.height, previewUrl);
    const uncertain = await calculate('uncertain');
    assert(uncertain.cards.some((card) => card.state === 'uncertain'), `${viewport.name}: expected ingress uncertainty not present ${JSON.stringify(uncertain.cards)}`);
    await scan(`ingresso-incerto-${viewport.name}`); await screenshot(`${viewport.name}-ingresso-incerto`);

  }

  for (const slug of ['index','aries','touro','gemeos','cancer','leao','virgem','libra','escorpiao','sagitario','capricornio','aquario','peixes']) {
    const route = slug === 'index' ? '/mimo-astral/signos/' : `/mimo-astral/signos/${slug}/`;
    for (const viewport of [{ name: 'desktop', width: 1440, height: 1000 }, { name: 'mobile', width: 390, height: 844 }]) {
      await open(viewport.width, viewport.height, new URL(route, previewUrl).href); const layout = await scanImagesAndLayout(); await scan(`signo-${slug}-${viewport.name}`);
      assert(layout.scrollWidth <= layout.width && !layout.broken.length, `${slug} ${viewport.name}: ${JSON.stringify(layout)}`);
      report.routes[`${slug}-${viewport.name}`] = layout; await screenshot(`${viewport.name}-signo-${slug}`);
    }
  }
  report.browserErrors = browserErrors; report.failedRequests = failedRequests;
  writeFileSync(path.join(outputDir, 'qa.json'), `${JSON.stringify(report, null, 2)}\n`);
  const appErrors = browserErrors.filter((message) => !message.includes("Applying inline style violates the following Content Security Policy directive 'style-src"));
  report.harnessStyleCspBlocks = await evaluate('window.__mimoQaStyleCspHarness||0');
  report.browserErrors = appErrors;
  if (appErrors.length || failedRequests.length) throw new Error(`Browser issues: ${JSON.stringify({ browserErrors: appErrors, failedRequests })}`);
  report.revealCLS = {};
  for (const viewport of [{ name: 'desktop', width: 1440, height: 1000 }, { name: 'mobile', width: 390, height: 844 }]) {
    const samples = [];
    for (let i = 0; i < 3; i += 1) samples.push((await measureRevealCLS(viewport.width, viewport.height)).sum);
    samples.sort((a,b)=>a-b); report.revealCLS[viewport.name] = { samples, median: samples[1] };
  }
  writeFileSync(path.join(outputDir, 'qa.json'), `${JSON.stringify(report, null, 2)}\n`);
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
} finally { socket?.close(); child.kill(); }
