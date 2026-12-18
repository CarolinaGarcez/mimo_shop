import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const root = path.resolve(import.meta.dirname, '../..');
const evidence = path.join(root, 'docs/mimo-astral/evidencias/implementacao-19');
const previewUrl = process.env.ASTRAL_PREVIEW_URL ?? 'http://127.0.0.1:8819/mimo-astral/';
const previewOrigin = new URL(previewUrl).origin;
const profile = path.join(os.tmpdir(), `astral-19-browser-${process.pid}`);
const browser = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const pngNames = ['universo-mistico-stories', 'grimorio-celestial-stories', 'ceu-cosmico-stories', 'universo-mistico-feed', 'grimorio-celestial-feed', 'ceu-cosmico-feed'];
if (!browser) throw new Error('Chrome ou Edge Ã© necessÃ¡rio para a validaÃ§Ã£o e as imagens de evidÃªncia.');
mkdirSync(evidence, { recursive: true }); mkdirSync(profile, { recursive: true });
const localFiles = createServer((request, response) => {
  response.setHeader('Access-Control-Allow-Origin', previewOrigin);
  response.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (request.method === 'OPTIONS') { response.writeHead(204).end(); return; }
  const name = new URL(request.url, 'http://127.0.0.1').searchParams.get('name');
  if (request.method !== 'POST' || !pngNames.includes(name) || !name) { response.writeHead(404).end(); return; }
  const chunks = [];
  request.on('data', (chunk) => chunks.push(chunk));
  request.on('end', () => {
    writeFileSync(path.join(evidence, `${name}.png`), Buffer.concat(chunks));
    response.writeHead(201, { 'Content-Type': 'text/plain' }).end('saved locally');
  });
});
await new Promise((resolve) => localFiles.listen(8820, '127.0.0.1', resolve));
const child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-sandbox', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore', windowsHide: true });
let socket; const browserErrors = []; const failedRequests = [];
try {
  let port;
  for (let i = 0; i < 100; i += 1) { try { port = Number(readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0]); if (port) break; } catch {} await delay(100); }
  if (!port) throw new Error('Navegador nÃ£o abriu a porta DevTools.');
  const [page] = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).filter((target) => target.type === 'page');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  let nextId = 0; const pending = new Map();
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') browserErrors.push(message.params.exceptionDetails.text);
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') browserErrors.push(message.params.entry.text);
    if (message.method === 'Network.responseReceived' && message.params.response.status >= 400) failedRequests.push({ status: message.params.response.status, url: message.params.response.url });
    const request = pending.get(message.id);
    if (request) { pending.delete(message.id); message.error ? request.reject(new Error(message.error.message)) : request.resolve(message.result); }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++nextId; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
  const evaluate = async (expression) => { const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text); return result.result.value; };
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const waitFor = async (expression, message) => { for (let i = 0; i < 240; i += 1) { if (await evaluate(expression)) return; await delay(100); } const state = await evaluate("({status:document.querySelector('#calculation-status')?.textContent,errors:document.querySelector('#form-errors')?.textContent,button:document.querySelector('#calculate-button')?.disabled,resultHidden:document.querySelector('#resultados')?.hidden,shareHidden:document.querySelector('#share-result-button')?.hidden,shareStatus:document.querySelector('#share-art-status')?.textContent,canvas:[document.querySelector('#share-art-canvas')?.width,document.querySelector('#share-art-canvas')?.height]})"); throw new Error(`${message}: ${JSON.stringify(state)}`); };
  await Promise.all([send('Page.enable'), send('Runtime.enable'), send('Log.enable'), send('Network.enable'), send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false })]);
  await send('Page.navigate', { url: previewUrl });
  await waitFor("document.readyState==='complete' && !!document.querySelector('#share-result-button') && document.querySelectorAll('.astral-background-star').length===34", 'Mimo Astral did not finish initializing.');
  assert(await evaluate("document.querySelector('#share-result-button').hidden"), 'Share art must remain unavailable before a calculation.');
  await evaluate("document.querySelector('#start-astral-button').click(); document.querySelector('#advanced-location-fields input[type=\"checkbox\"]').click(); (()=>{const coords=document.querySelectorAll('#advanced-location-fields input[type=\"number\"]');const fields=[['#birth-date','1990-05-15'],['#birth-time','12:00'],[null,'-23.55'],[null,'-46.63'],['#advanced-location-fields input[type=\"text\"]','America/Sao_Paulo']];for(const [index,[selector,value]] of fields.entries()){const e=selector?document.querySelector(selector):coords[index-2];e.value=value;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}document.querySelector('#calculate-button').click()})()");
  await waitFor("!document.querySelector('#resultados').hidden && !document.querySelector('#share-result-button').hidden", 'The fictional local calculation did not expose sharing.');
  await evaluate("document.querySelector('#share-result-button').click()");
  await waitFor("document.querySelector('#share-art-status').textContent.includes('px · PNG')", 'Initial share preview did not render.');
  const initialPreview = await evaluate("({width:document.querySelector('#share-art-canvas').width,height:document.querySelector('#share-art-canvas').height,caption:document.querySelector('#share-art-caption').value,fonts:['400 48px \\\"Henny Penny\\\"','400 48px \\\"Young Serif\\\"','400 36px \\\"Bellefair\\\"','400 28px \\\"Astral Space Grotesk\\\"'].map(x=>document.fonts.check(x)),open:document.querySelector('#share-art-dialog').open,focusInside:document.querySelector('#share-art-dialog').contains(document.activeElement)})");
  assert(initialPreview.width === 1080 && initialPreview.height === 1920 && initialPreview.open && initialPreview.focusInside && initialPreview.fonts.every(Boolean), `Story preview, focus or fonts failed: ${JSON.stringify(initialPreview)}`);
  assert(!/1990|12:00|Sao_Paulo|-23\.55|-46\.63/i.test(initialPreview.caption), 'Birth details leaked into the caption.');

  await evaluate("window.__downloads=[];HTMLAnchorElement.prototype.__originalClick=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){window.__downloads.push({name:this.download,href:this.href})};document.querySelector('#share-art-download').click()");
  const downloaded = await evaluate("window.__downloads.at(-1)");
  assert(downloaded?.name.endsWith('.png') && downloaded.href.startsWith('blob:'), `PNG download action failed: ${JSON.stringify(downloaded)}`);
  await evaluate("Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});Object.defineProperty(navigator,'share',{configurable:true,value:async payload=>{window.__nativeShare={file:payload.files?.[0]?.name,type:payload.files?.[0]?.type,text:payload.text}}});document.querySelector('#share-art-native').click()");
  await waitFor('Boolean(window.__nativeShare)', 'File sharing API was not called.');
  const nativeShare = await evaluate('window.__nativeShare');
  assert(nativeShare.file.endsWith('.png') && nativeShare.type === 'image/png' && !/1990|12:00|Sao_Paulo/i.test(nativeShare.text), `Native file share failed privacy checks: ${JSON.stringify(nativeShare)}`);
  await evaluate("Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{throw new DOMException('cancelled','AbortError')}});document.querySelector('#share-art-native').click()");
  await waitFor("document.querySelector('#share-art-status').textContent==='Compartilhamento cancelado.'", 'Share cancellation did not settle quietly.');
  await evaluate("Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>false});document.querySelector('#share-art-native').click()");
  await waitFor("document.querySelector('#share-art-status').textContent.includes('baixamos a imagem PNG')", 'Unsupported file sharing did not fall back to a PNG download.');
  await evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__copiedCaption=text}}});document.querySelector('#share-art-copy').click()");
  await waitFor('typeof window.__copiedCaption===\'string\'', 'Caption copy action failed.');
  const copy = await evaluate('window.__copiedCaption');
  assert(copy.includes('#MimoAstral') && !/1990|12:00|Sao_Paulo|-23\.55|-46\.63/i.test(copy), 'Copied caption omitted the tags or leaked birth details.');
  await evaluate("document.querySelector('input[name=\"share-format\"][value=\"feed\"]').click();document.querySelector('#share-art-theme').value='cosmic';document.querySelector('#share-art-theme').dispatchEvent(new Event('change',{bubbles:true}))");
  await waitFor("document.querySelector('#share-art-status').textContent.includes('1350')", 'Feed format/theme selection did not regenerate the preview.');
  const feedPreview = await evaluate("({width:document.querySelector('#share-art-canvas').width,height:document.querySelector('#share-art-canvas').height,status:document.querySelector('#share-art-status').textContent})");
  assert(feedPreview.width === 1080 && feedPreview.height === 1350 && feedPreview.status.includes('1350'), `Feed preview selection failed: ${JSON.stringify(feedPreview)}`);
  await evaluate("document.querySelector('input[name=\"share-format\"][value=\"story\"]').click();document.querySelector('#share-art-theme').value='mystic';document.querySelector('#share-art-theme').dispatchEvent(new Event('change',{bubbles:true}))");
  await waitFor("document.querySelector('#share-art-status').textContent.includes('1920')", 'Stories format did not restore the preview.');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await waitFor("!document.querySelector('#share-art-dialog').open && document.activeElement.id==='share-result-button'", 'Escape did not close the dialog and restore focus.');

  const sampleResult = await evaluate(`(async()=>{
    const signs=(await (await fetch('/data/astral/signs/signs.json')).json()).signs;
    const mod=await import('/js/astral/ui/share-art-canvas.js');
    const canvas=document.querySelector('#share-art-canvas');
    const themes=['mystic','grimoire','cosmic'];
    const files=[];
    const pick=(slug)=>signs.find(s=>s.slug===slug);
    const charts=[
      {sun:{status:'valid',sign:'Ãries'},moon:{status:'valid',sign:'CÃ¢ncer'},ascendant:{status:'valid',sign:'Virgem'}},
      {sun:{status:'valid',sign:'Touro'},moon:{status:'valid',sign:'LeÃ£o'},ascendant:{status:'valid',sign:'Libra'}},
      {sun:{status:'valid',sign:'GÃªmeos'},moon:{status:'valid',sign:'EscorpiÃ£o'},ascendant:{status:'valid',sign:'SagitÃ¡rio'}},
      {sun:{status:'valid',sign:'CapricÃ³rnio'},moon:{status:'valid',sign:'AquÃ¡rio'},ascendant:{status:'valid',sign:'Peixes'}},
      {sun:{status:'valid',sign:'LeÃ£o'},moon:{status:'valid',sign:'Virgem'},ascendant:{status:'valid',sign:'Touro'}},
      {sun:{status:'valid',sign:'SagitÃ¡rio'},moon:{status:'valid',sign:'CapricÃ³rnio'},ascendant:{status:'valid',sign:'EscorpiÃ£o'}}
    ];
    for(let i=0;i<6;i++){
      const format=i<3?'story':'feed';const theme=themes[i%3];
      const details=await mod.renderShareArt(canvas,{format,theme,chart:charts[i],signs});
      const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG blob failed')),'image/png'));
      const name=['universo-mistico-stories','grimorio-celestial-stories','ceu-cosmico-stories','universo-mistico-feed','grimorio-celestial-feed','ceu-cosmico-feed'][i];
      const saved=await fetch('http://127.0.0.1:8820/save?name='+name,{method:'POST',body:blob});
      if(!saved.ok)throw Error('Could not save local sample '+name);
      files.push({name,format,theme,width:canvas.width,height:canvas.height,type:blob.type,bytes:blob.size,confirmed:details.confirmedPositions});
    }
    const signCoverage=[];
    for(const sign of signs){
      const chart={sun:{status:'valid',sign:sign.name},moon:{status:'valid',sign:sign.name},ascendant:{status:'valid',sign:sign.name}};
      const details=await mod.renderShareArt(canvas,{format:'feed',theme:'cosmic',chart,signs});
      signCoverage.push({slug:sign.slug,width:canvas.width,height:canvas.height,confirmed:details.confirmedPositions.length});
    }
    const uncertain=await mod.renderShareArt(canvas,{format:'feed',theme:'grimoire',signs,chart:{sun:{status:'uncertain',possibleSigns:['Ãries','Touro']},moon:{status:'valid',sign:'Libra'},ascendant:{status:'unavailable'}}});
    const unknownTime=await mod.renderShareArt(canvas,{format:'story',theme:'mystic',signs,chart:{sun:{status:'valid',sign:'Peixes'},moon:{status:'uncertain',possibleSigns:['AquÃ¡rio','Peixes']},ascendant:{status:'unavailable',reason:'unknown-time'}}});
    return {files,signCoverage,uncertain:uncertain.confirmedPositions,unknownTime:unknownTime.confirmedPositions};
  })()`);
  assert(sampleResult.files.length === 6 && sampleResult.files.every((file) => file.type === 'image/png' && file.bytes > 10_000), `PNG samples were invalid: ${JSON.stringify(sampleResult.files)}`);
  assert(sampleResult.files.slice(0, 3).every((file) => file.width === 1080 && file.height === 1920) && sampleResult.files.slice(3).every((file) => file.width === 1080 && file.height === 1350), 'PNG sample dimensions are incorrect.');
  for (const file of sampleResult.files) {
    const png = readFileSync(path.join(evidence, `${file.name}.png`));
    assert(png.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) && png.readUInt32BE(16) === file.width && png.readUInt32BE(20) === file.height, `Saved PNG signature/dimensions failed for ${file.name}.`);
  }
  assert(sampleResult.signCoverage.length === 12 && sampleResult.signCoverage.every((item) => item.confirmed === 3), 'The twelve sign assets did not render.');
  assert(JSON.stringify(sampleResult.uncertain) === '["moon"]' && JSON.stringify(sampleResult.unknownTime) === '["sun"]', 'Uncertain or unavailable signs were shown as confirmed.');

  await Promise.all([send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }), send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 })]);
  await evaluate("document.querySelector('#share-result-button').click()");
  await waitFor("document.querySelector('#share-art-status').textContent.includes('px · PNG')", 'Mobile preview did not render.');
  const mobile = await evaluate("({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,dialog:document.querySelector('#share-art-dialog').getBoundingClientRect().width,canvasWidth:document.querySelector('#share-art-canvas').getBoundingClientRect().width,canvasHeight:document.querySelector('#share-art-canvas').getBoundingClientRect().height,caption:!!document.querySelector('#share-art-caption').value})");
  assert(mobile.scrollWidth <= mobile.width && mobile.dialog <= mobile.width && mobile.canvasWidth > 0 && mobile.canvasHeight > mobile.canvasWidth && mobile.caption, `Mobile share UI overflowed or failed: ${JSON.stringify(mobile)}`);
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  writeFileSync(path.join(evidence, 'preview-mobile.png'), Buffer.from(shot.data, 'base64'));
  const summary = { fixture: 'Dados fictÃ­cios de QA: combinaÃ§Ãµes sintÃ©ticas dos doze signos; nÃ£o correspondem a uma pessoa real.', files: sampleResult.files, allTwelveSignsRendered: sampleResult.signCoverage.map((item) => item.slug), uncertainConfirmedPositions: sampleResult.uncertain, unknownTimeConfirmedPositions: sampleResult.unknownTime, initialPreview, feedPreview, nativeShare, copiedCaptionPrivacy: true, downloadAction: downloaded, cancelledShareHandled: true, unsupportedShareFallback: true, mobile, browserErrors, failedRequests };
  writeFileSync(path.join(evidence, 'validacao-compartilhamento.json'), `${JSON.stringify(summary, null, 2)}\n`);
  if (browserErrors.length || failedRequests.length) throw new Error(`Browser/asset errors: ${JSON.stringify({ browserErrors, failedRequests })}`);
  process.stdout.write(JSON.stringify(summary, null, 2));
} finally {
  socket?.close(); child.kill(); localFiles.close();
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
}
