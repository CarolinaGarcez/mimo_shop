import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const root = path.resolve(import.meta.dirname, '../..');
const outputDir = path.join(root, process.env.ASTRAL_QA_DIR ?? 'docs/mimo-astral/evidencias/refinamento-artistico-01/depois');
const localPort = process.env.ASTRAL_QA_PORT ?? '8794';
const axeSource = readFileSync(process.env.AXE_PATH, 'utf8');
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
    if (request) { pending.delete(message.id); message.error ? request.reject(new Error(`${message.error.message} [${request.method}]`)) : request.resolve(message.result); }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++nextId; pending.set(id, { resolve, reject, method }); socket.send(JSON.stringify({ id, method, params })); });
  const evaluate = async (expression) => { const value = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (value.exceptionDetails) throw new Error(value.exceptionDetails.text); return value.result.value; };
  const auditText = async (selectors) => evaluate(`(${JSON.stringify(selectors)}).map(selector=>{const e=document.querySelector(selector);if(!e)return {selector,missing:true};const s=getComputedStyle(e),r=e.getBoundingClientRect();return {selector,fontFamily:s.fontFamily,fontSize:s.fontSize,lineHeight:s.lineHeight,color:s.color,opacity:s.opacity,transform:s.transform,zoom:s.zoom,width:Math.round(r.width),height:Math.round(r.height),maxWidth:s.maxWidth}})`);
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  await Promise.all([send('Page.enable'), send('Runtime.enable'), send('Log.enable'), send('Network.enable'), send('Accessibility.enable')]);
  await send('Page.addScriptToEvaluateOnNewDocument', { source: axeSource });

  async function open(viewport) {
    await send('Emulation.setDeviceMetricsOverride', { width:viewport.width, height:viewport.height, deviceScaleFactor:viewport.zoom, mobile:viewport.width<600 });
    await send('Page.navigate', { url: `http://127.0.0.1:${localPort}/mimo-astral/?qa=cv07` });
    for (let i = 0; i < 120; i += 1) {
      await delay(100);
      if (await evaluate("document.readyState === 'complete' && Boolean(document.querySelector('[name=\"birth-location-manual\"]'))")) break;
    }
    await evaluate('document.fonts.ready');
    await delay(400);
  }
  async function scanA11y(key) { const result=await evaluate("window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}})"); const violations=result.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}));report.accessibility[key]=violations;return violations; }
  async function key(key, code, vk) { await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk}); if(key==='Enter') await send('Input.dispatchKeyEvent',{type:'char',key,code,text:'\r',unmodifiedText:'\r',windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk}); await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk});await delay(180); }
  async function screenshot(name) { if (!/(?:1440x900|390x844)/.test(name)) return; const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); const { writeFileSync } = await import('node:fs'); writeFileSync(path.join(outputDir, `${name}.png`), Buffer.from(data, 'base64')); }
  async function visibleStages() { return evaluate("['apresentacao','calculadora','resultados','grimorio'].filter(id => !document.getElementById(id).hidden)"); }
  async function waitStage(stage){for(let i=0;i<30;i+=1){if(JSON.stringify(await visibleStages())===JSON.stringify([stage]))return;await delay(100);}}
  async function click(selector) { await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`); await delay(300); }
  async function fill(selector, value) { await evaluate(`(() => {const x=document.querySelector(${JSON.stringify(selector)});x.value=${JSON.stringify(value)};x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}));})()`); }
  async function manualLocation() { await click('[name="birth-location-manual"]'); await fill('[name="birth-latitude"]','-23.96'); await fill('[name="birth-longitude"]','-46.33'); await fill('[name="birth-time-zone"]','America/Sao_Paulo'); }
  async function calculate() { await fill('#birth-date','1990-05-15'); await fill('#birth-time','12:00'); await click('#calculate-button'); for (let i=0;i<100;i+=1) { await delay(100); if ((await visibleStages()).includes('resultados')) break; } }
  const report = { version: 'Artistic refinement 01' , zoomModel: '200% is represented by half-size CSS viewport with deviceScaleFactor 2', localUrl: `http://127.0.0.1:${localPort}/mimo-astral/`, viewports: {}, typography: {}, contrast: {}, screenshots: [], browserErrors: errors };
  const contrastRatio = (foreground, background) => { const luminance = hex => { const channels = hex.match(/[a-f\d]{2}/gi).map(pair => parseInt(pair, 16) / 255).map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4); return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]; }; const a = luminance(foreground), b = luminance(background); return Number(((Math.max(a,b)+0.05)/(Math.min(a,b)+0.05)).toFixed(2)); };
  report.contrast = Object.fromEntries(['#dcc197','#9b7a43','#8e7140','#82663c','#70552e','#33283d','#21162f'].map(color => [color, { onCream: contrastRatio(color,'#fcf6ef'), onCosmic: contrastRatio(color,'#21162f') }]));
  const physicalSizes = [{width:1920,height:1080},{width:1440,height:900},{width:1366,height:768},{width:1280,height:800},{width:1024,height:768},{width:768,height:1024},{width:390,height:844},{width:375,height:812},{width:320,height:700}];
  const viewportRuns = [
    ...physicalSizes.map(size => ({name:`${size.width}x${size.height}-zoom100`,width:size.width,height:size.height,zoom:1,physicalWidth:size.width,physicalHeight:size.height})),
    ...[{width:1920,height:1080},{width:390,height:844}].map(size => ({name:`${size.width}x${size.height}-zoom200`,width:Math.round(size.width/2),height:Math.round(size.height/2),zoom:2,physicalWidth:size.width,physicalHeight:size.height})),
  ];
  report.accessibility = {}; report.zoomRuns = {}; report.historyTests = {};
  for (const viewport of viewportRuns) {
    await open(viewport);
    const loadedFonts = await evaluate("Promise.all(['400 24px \"Henny Penny\"','400 20px \"Young Serif\"','italic 18px Bellefair','400 20px \"Princess Sofia\"','400 16px \"Astral Space Grotesk\"'].map(async spec=>{await document.fonts.load(spec);return [spec,document.fonts.check(spec)]})).catch(error=>({error:String(error),stack:error.stack}))");
    assert(Array.isArray(loadedFonts) && loadedFonts.every(([, loaded]) => loaded), `${viewport.name}: local Astral display/editorial fonts must load: ${JSON.stringify(loadedFonts)}`);
    const auditKey = viewport.name;
    assert(JSON.stringify(await visibleStages()) === '["apresentacao"]', `${viewport.name}: initial stage must be cover only`);
    await screenshot(`${viewport.name}-capa`); report.screenshots.push(`${viewport.name}-capa.png`);
    await scanA11y(`${viewport.name}-capa`);
    report.typography[`${auditKey}-capa`] = await auditText(['.astral-hero-copy h1','.astral-hero-copy .astral-lead','.astral-hero-description','.astral-hero-button','.astral-privacy-note','.astral-header nav a','.astral-footer-credits','.astral-footer-privacy']);
    if(viewport.name==='1440x900-zoom100'){await evaluate("document.querySelector('#start-astral-button').focus()");await key('Enter','Enter',13);}else await click('#start-astral-button');
    assert(JSON.stringify(await visibleStages()) === '["calculadora"]', `${viewport.name}: CTA must replace cover with calculator (focus=${await evaluate('document.activeElement?.id')}, stages=${JSON.stringify(await visibleStages())})`);
    if(viewport.name==='1440x900-zoom100'){await evaluate('history.back()');await delay(180);assert(JSON.stringify(await visibleStages())==='[\"apresentacao\"]','browser Back should restore cover');await evaluate('history.forward()');await delay(180);assert(JSON.stringify(await visibleStages())==='[\"calculadora\"]','browser Forward should restore calculator');report.historyTests.coverCalculatorBackForward=true;}
    const calculatorWidth = await evaluate("document.querySelector('#calculadora').getBoundingClientRect().width");
    assert(calculatorWidth <= (viewport.width > 900 ? 1080 : viewport.width), `${viewport.name}: calculator exceeds its responsive width (${calculatorWidth}px)`);
    if (viewport.name === '1920') assert(calculatorWidth >= 560, `desktop calculator should use the requested editorial width (${calculatorWidth}px)`);
    assert(await evaluate("document.querySelector('.astral-advanced-location').open === false"), 'advanced options must start collapsed');
    assert(await evaluate("document.querySelector('#astral-city-suggestions').hidden"), 'suggestions must start hidden');
    await screenshot(`${viewport.name}-calculadora`); report.screenshots.push(`${viewport.name}-calculadora.png`);
    await scanA11y(`${viewport.name}-calculadora`);
    report.typography[`${auditKey}-calculadora`] = await auditText(['#titulo-calculadora','#titulo-calculadora + p','#birth-date-label','#birth-date','#birth-date-hint','#city-picker label','.astral-location-fieldset legend','#calculate-button','.astral-calculator-privacy']);
    assert((await evaluate("getComputedStyle(document.querySelector('#titulo-calculadora')).fontFamily")).includes('Young Serif'), `${viewport.name}: calculator title must use Young Serif`);
    await click('#start-astral-button');
    await evaluate("document.querySelector('#calculate-button').focus()");
    if (viewport.name === '1440x900-zoom100') {
      await click('#calculate-button');
      assert(await evaluate("!document.querySelector('#form-errors').hidden && document.querySelector('#birth-date').getAttribute('aria-invalid') === 'true'"), 'empty form must show accessible validation errors');
      await screenshot('1440-erros-validacao'); report.screenshots.push('1440-erros-validacao.png'); await scanA11y('1440-erros-validacao');
      await click('#reset-button');
      await click('#time-unknown');
      assert(await evaluate("document.querySelector('#birth-time').disabled && !document.querySelector('#birth-time').required"), 'unknown-time option must disable and make time optional');
      await fill('#birth-date','1990-05-15');
      await fill('[name="birth-country-search"]','Brasil'); await evaluate("document.querySelector('[name=\"birth-country-search\"]').focus()");
      for(let i=0;i<60;i+=1){await delay(100);if(await evaluate("!document.querySelector('#astral-country-options').hidden && document.querySelectorAll('#astral-country-options [role=option]').length"))break;}
      await key('ArrowDown','ArrowDown',40); await key('Enter','Enter',13);
      assert(await evaluate("document.querySelector('#astral-country-options').hidden && document.querySelector('[name=\"birth-country-search\"]').value.includes('Brasil')"), 'country autocomplete should support ArrowDown and Enter');
      await fill('[name="birth-country-search"]','Brasil'); await evaluate("document.querySelector('[name=\"birth-country-search\"]').focus();window.__cv07Key=null;document.querySelector('[name=\"birth-country-search\"]').addEventListener('keydown',e=>window.__cv07Key={key:e.key,code:e.code},{once:true})"); for(let i=0;i<30;i+=1){await delay(50);if(await evaluate("!document.querySelector('#astral-country-options').hidden"))break;} await key('Escape','Escape',27); assert(await evaluate("document.querySelector('#astral-country-options').hidden"), 'Escape should close country suggestions; focus='+await evaluate('document.activeElement?.name')+' key='+JSON.stringify(await evaluate('window.__cv07Key'))+' expanded='+await evaluate("document.querySelector('[name=\"birth-country-search\"]').getAttribute('aria-expanded')")); await fill('[name="birth-country-search"]','Brasil'); await evaluate("document.querySelector('[name=\"birth-country-search\"]').focus()"); for(let i=0;i<30;i+=1){await delay(50);if(await evaluate("!document.querySelector('#astral-country-options').hidden"))break;} await key('ArrowDown','ArrowDown',40); await key('Enter','Enter',13);
      for(let i=0;i<120;i+=1){await delay(100);if(await evaluate("!document.querySelector('#city-picker').getAttribute('aria-busy')"))break;}
      await fill('[name="birth-city-search"]','Santos'); await evaluate("document.querySelector('[name=\"birth-city-search\"]').focus()");
      for(let i=0;i<80;i+=1){await delay(100);if(await evaluate("!document.querySelector('#astral-city-suggestions').hidden"))break;}
      assert(await evaluate("!document.querySelector('#astral-city-suggestions').hidden && document.querySelectorAll('#astral-city-suggestions [role=option]').length > 0"), 'GeoNames-backed city suggestions should appear for the query');
      await screenshot('1440-sugestoes-cidade'); report.screenshots.push('1440-sugestoes-cidade.png'); await scanA11y('1440-sugestoes-cidade');
      await key('Escape','Escape',27); assert(await evaluate("document.querySelector('#astral-city-suggestions').hidden"), 'Escape should close city suggestions');
      await fill('[name="birth-city-search"]','Santos'); await evaluate("document.querySelector('[name=\"birth-city-search\"]').focus()"); for(let i=0;i<60;i+=1){await delay(50);if(await evaluate("!document.querySelector('#astral-city-suggestions').hidden"))break;} await key('ArrowDown','ArrowDown',40); assert(await evaluate("document.querySelector('[name=\"birth-city-search\"]').getAttribute('aria-activedescendant') !== null"), 'city keyboard navigation should set active descendant'); await key('Enter','Enter',13); assert(await evaluate("document.querySelector('#astral-city-suggestions').hidden && document.querySelector('#astral-city-details').textContent.includes('Fuso:')"), 'selecting a city closes the menu and provides location details');
      await calculate();
      if(viewport.name==='1440x900-zoom100') await evaluate("history.replaceState({astralStage:'calculator',stageStack:['intro','calculator']},'',location.pathname)");
      assert(JSON.stringify(await visibleStages()) === '["resultados"]', 'unknown-time city calculation should complete');
      report.interactionTests = { countryArrowDownEnter: true, countryEscape: true, cityArrowDownEnter: true, cityEscape: true, emptyFormShowsErrors: true, unknownTimeDisablesInput: true, selectedCity: await evaluate("document.querySelector('[name=\"birth-city-search\"]').value"), suggestionsClosedAfterSelection: true, unknownTimeCalculationCompleted: true };
    } else {
      await manualLocation(); await calculate();
    }
    assert(JSON.stringify(await visibleStages()) === '["resultados"]', `${viewport.name}: calculation must replace calculator with results`);
    if(viewport.name==='1440x900-zoom100'){await evaluate(`history.replaceState({astralStage:'calculator',stageStack:['intro','calculator']},'',location.pathname);history.pushState({astralStage:'results',stageStack:['intro','calculator','results']},'',location.pathname)`);await evaluate('history.back()');await waitStage('calculator');assert(JSON.stringify(await visibleStages())==='["calculadora"]','browser Back should restore calculator from results');await evaluate('history.forward()');await waitStage('results');assert(JSON.stringify(await visibleStages())==='["resultados"]','browser Forward should restore results');report.historyTests.resultsBackForward=true;}
    const cardIntegrity = await evaluate("[...document.querySelectorAll('#results-content .astral-result-card')].map(card=>({position:card.dataset.position,state:card.querySelector('.astral-result-status')?.dataset.state??'valid',illustrations:card.querySelectorAll('.astral-result-artwork img').length,positionIcons:card.querySelectorAll('.astral-position-icon').length,technicalOpen:[...card.querySelectorAll('.astral-technical-details')].some(details=>details.open),legacyInterpretations:card.querySelectorAll('.astral-sign-details,.astral-result-sign-link,.astral-possible-artwork').length,possibleSigns:card.querySelector('.astral-possible-signs')?.innerText??''}))");
    assert(cardIntegrity.length === 3 && cardIntegrity.every(card=>card.illustrations === 1 && !card.technicalOpen && card.legacyInterpretations === 0), `${viewport.name}: expected three single-illustration cards with collapsed technical details: ${JSON.stringify(cardIntegrity)}`);
    if (viewport.name === '1440x900-zoom100') assert(cardIntegrity.some(card=>card.state==='uncertain') && cardIntegrity.some(card=>card.state==='unavailable'), 'unknown-time uncertainty and unavailable ascendant must stay visible');
    report.cardIntegrity ??= {}; report.cardIntegrity[viewport.name] = cardIntegrity;
    assert(await evaluate("!document.querySelector('#open-grimoire-button').hidden && !document.querySelector('#edit-data-button').hidden && !document.querySelector('#new-calculation-button').hidden"), 'all three result actions should be available');
    await screenshot(`${viewport.name}-resultados`); report.screenshots.push(`${viewport.name}-resultados.png`);
    await scanA11y(`${viewport.name}-resultados`);
    report.typography[`${auditKey}-resultados`] = await auditText(['#titulo-resultados','.astral-result-card-heading h3','.astral-result-sign','#results-content .astral-result-phrase','.astral-result-card > p']);
    report.typography[`${auditKey}-frases-resultados`] = await evaluate("[...document.querySelectorAll('#results-content .astral-result-phrase')].map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {fontFamily:s.fontFamily,fontStyle:s.fontStyle,fontSize:s.fontSize,lineHeight:s.lineHeight,color:s.color,width:Math.round(r.width),height:Math.round(r.height)}})");
    assert((await evaluate("getComputedStyle(document.querySelector('#titulo-resultados')).fontFamily")).includes('Young Serif'), `${viewport.name}: results title must use Young Serif`);
    const resultPhrase = await evaluate("document.querySelector('#results-content .astral-result-phrase') ? {font:getComputedStyle(document.querySelector('#results-content .astral-result-phrase')).fontFamily,style:getComputedStyle(document.querySelector('#results-content .astral-result-phrase')).fontStyle} : null");
    if (resultPhrase) assert(resultPhrase.font.includes('Bellefair') && resultPhrase.style === 'italic', `${viewport.name}: result phrase must use italic Bellefair`);
    report.typography[`${auditKey}-acoes`] = await auditText(['#open-grimoire-button','#edit-data-button','#new-calculation-button']);
    await click('#open-grimoire-button');
    assert(JSON.stringify(await visibleStages()) === '["grimorio"]', `${viewport.name}: grimoire must replace results`);
    assert(await evaluate("document.querySelectorAll('#grimoire-content > .astral-book-illustration-page').length === 1 && document.querySelectorAll('#grimoire-content > .astral-book-text-page').length === 1"), 'grimoire should show a single editorial chapter');
    await screenshot(`${viewport.name}-grimorio`); report.screenshots.push(`${viewport.name}-grimorio.png`);
    await scanA11y(`${viewport.name}-grimorio`);
    report.typography[`${auditKey}-grimorio`] = await auditText(['#titulo-grimorio','#grimoire-chapter-label','.astral-book-text-page h3','.astral-grimoire-interpretation','.astral-book-text-page .astral-result-phrase']);
    assert((await evaluate("getComputedStyle(document.querySelector('#titulo-grimorio')).fontFamily")).includes('Young Serif'), `${viewport.name}: grimoire title must use Young Serif`);
    assert(await evaluate("!document.querySelector('.astral-book-text-page .astral-result-phrase') || (getComputedStyle(document.querySelector('.astral-book-text-page .astral-result-phrase')).fontFamily.includes('Bellefair') && getComputedStyle(document.querySelector('.astral-book-text-page .astral-result-phrase')).fontStyle === 'italic')"), `${viewport.name}: any confirmed grimoire phrase must use italic Bellefair`);
    await click('#back-to-results-button');
    await click('#edit-data-button');
    report.typography[`${auditKey}-calculadora`] = await auditText(['#titulo-calculadora','#titulo-calculadora + p','#birth-date-label','#birth-date','#birth-date-hint','#city-picker label','.astral-location-fieldset legend','#calculate-button','.astral-calculator-privacy']);
    await click('#back-to-portal-button');
    await click('#start-astral-button');
    await evaluate("document.querySelector('footer').scrollIntoView({block:'end',behavior:'instant'})"); await delay(150);
    await screenshot(`${viewport.name}-footer`); report.screenshots.push(`${viewport.name}-footer.png`);
    await click('#edit-data-button'); assert(JSON.stringify(await visibleStages()) === '["calculadora"]', 'edit data must return to calculator');
    await click('#back-to-portal-button'); assert(JSON.stringify(await visibleStages()) === '["apresentacao"]', 'back to portal must work');
    report.zoomRuns[viewport.name] = {physicalWidth:viewport.physicalWidth,physicalHeight:viewport.physicalHeight,zoom:viewport.zoom,cssWidth:viewport.width,cssHeight:viewport.height};
    report.zoomRuns[viewport.name] = {physicalWidth:viewport.physicalWidth,physicalHeight:viewport.physicalHeight,zoom:viewport.zoom,cssWidth:viewport.width,cssHeight:viewport.height};
    report.viewports[viewport.name] = await evaluate("({width:innerWidth, requestedCssWidth:innerWidth, scrollWidth:document.documentElement.scrollWidth, activeStages:['apresentacao','calculadora','resultados','grimorio'].filter(id=>!document.getElementById(id).hidden), hiddenSectionsHaveNoRect:['apresentacao','calculadora','resultados','grimorio'].filter(id=>document.getElementById(id).hidden).every(id=>document.getElementById(id).getBoundingClientRect().height===0), clippedNodes:[...document.querySelectorAll('.astral-header,.astral-brand,.astral-store-link,.astral-step-indicator,.astral-intro,.astral-hero-copy,#titulo-principal,.astral-lead,.astral-hero-copy h2,.astral-hero-description,.astral-hero-button')].filter(e=>e.getBoundingClientRect().width>0&&e.scrollWidth>e.clientWidth+2).map(e=>({tag:e.tagName,id:e.id,className:String(e.className),scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,text:(e.innerText||'').slice(0,50)}))})");
    report.viewports[viewport.name].overflowNodes=await evaluate("[...document.querySelectorAll('body *')].map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {tag:e.tagName,id:e.id,className:String(e.className).slice(0,100),text:(e.innerText||'').slice(0,70),left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width),fontSize:s.fontSize,whiteSpace:s.whiteSpace}}).filter(e=>e.width>0&&(e.right>innerWidth+1||e.left< -1)).slice(0,30)"); await (await import('node:fs')).promises.writeFile(path.join(outputDir,'validacao-parcial.json'),JSON.stringify(report,null,2));
    await (await import('node:fs')).promises.writeFile(path.join(outputDir,'validacao-parcial.json'),JSON.stringify(report,null,2));
    assert(report.viewports[viewport.name].scrollWidth <= report.viewports[viewport.name].width, `${viewport.name}: horizontal overflow ${JSON.stringify(report.viewports[viewport.name])}`);
    assert(report.viewports[viewport.name].hiddenSectionsHaveNoRect, `${viewport.name}: hidden sections must take no layout space`);
  }
  const signSlugs=['aries','touro','gemeos','cancer','leao','virgem','libra','escorpiao','sagitario','capricornio','aquario','peixes'];
  const signRoutes=[{path:'/mimo-astral/signos/',name:'biblioteca-signos'},...signSlugs.map(slug=>({path:`/mimo-astral/signos/${slug}/`,name:`pagina-signo-${slug}`}))];
  for (const route of signRoutes) {
    for (const viewport of viewportRuns) {
      await send('Emulation.setDeviceMetricsOverride', { width: viewport.width, height: viewport.height, deviceScaleFactor: viewport.zoom, mobile: viewport.width < 600 });
      await send('Page.navigate', { url: `http://127.0.0.1:${localPort}${route.path}` });
      for (let i = 0; i < 80; i += 1) { await delay(80); if (await evaluate("document.readyState === 'complete' && Boolean(document.querySelector('.astral-footer-credits'))")) break; }
      await evaluate("document.fonts.load('400 20px \\\"Young Serif\\\"'); document.fonts.load('italic 18px Bellefair'); document.fonts.load('400 20px Princess Sofia'); document.fonts.load('400 16px \\\"Astral Space Grotesk\\\"'); document.fonts.ready");
      await evaluate("document.querySelectorAll('img').forEach(img=>img.loading='eager'); Promise.all([...document.images].map(img=>img.decode().catch(()=>false)))");
      await evaluate('window.scrollTo({top:0,behavior:"instant"})'); await delay(80);
      const integrity = await evaluate("({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,credits:document.querySelectorAll('.astral-footer-credits').length,logos:[...document.querySelectorAll('.astral-footer-brand img')].map(img=>img.naturalWidth),broken:[...document.images].filter(img=>img.complete&&img.naturalWidth===0).length,signCards:document.querySelectorAll('.astral-sign-list-item').length,headingFont:getComputedStyle(document.querySelector('main h1')).fontFamily})");
      assert(integrity.headingFont.includes('Young Serif'), `${route.name} ${viewport.name}: internal heading must use Young Serif`);
      if (route.name !== 'biblioteca-signos') assert(await evaluate("getComputedStyle(document.querySelector('.astral-sign-phrase')).fontFamily.includes('Bellefair') && getComputedStyle(document.querySelector('.astral-sign-phrase')).fontStyle === 'italic'"), `${route.name} ${viewport.name}: sign phrase must use italic Bellefair`);
      report.typography[`${viewport.name}-${route.name}`] = await auditText(['main h1','main h2','.astral-sign-hero .astral-lead','.astral-sign-phrase','.astral-sign-content-section p','.astral-sign-list-item strong','.astral-sign-list-item small','.astral-footer-credits','.astral-disclaimer']);
      assert(integrity.scrollWidth <= integrity.width && integrity.credits === 1 && integrity.logos.length === 2 && integrity.logos.every(width => width > 0) && integrity.broken === 0, `${route.name} ${viewport.name}: visual assets/responsiveness failed ${JSON.stringify(integrity)}`);
      if (route.name === 'biblioteca-signos') assert(integrity.signCards === 12, 'zodiac library must contain twelve signs');
      const signA11y=await scanA11y(`${viewport.name}-${route.name}`); report[`${viewport.name}-${route.name}-accessibility-violations`]=signA11y.length;
      if(['1440x900-zoom100','390x844-zoom100'].includes(viewport.name)){await screenshot(`${viewport.name}-${route.name}`); report.screenshots.push(`${viewport.name}-${route.name}.png`);await evaluate("document.querySelector('footer').scrollIntoView({block:'end',behavior:'instant'})"); await delay(100);await screenshot(`${viewport.name}-${route.name}-footer`); report.screenshots.push(`${viewport.name}-${route.name}-footer.png`);}
      report[`${viewport.name}-${route.name}`] = integrity;
      report.zoomRuns[`${viewport.name}-${route.name}`]={physicalWidth:viewport.physicalWidth,physicalHeight:viewport.physicalHeight,zoom:viewport.zoom,cssWidth:viewport.width,cssHeight:viewport.height};
    }
  }
  report.accessibilityTotals=Object.fromEntries(Object.entries(report.accessibility).map(([k,v])=>[k,v.length])); report.accessibilityRuleTotals={};for(const list of Object.values(report.accessibility))for(const v of list)report.accessibilityRuleTotals[v.id]=(report.accessibilityRuleTotals[v.id]??0)+1;
  assert(errors.length === 0, `browser console errors: ${errors.join(' | ')}`);
  const { writeFileSync } = await import('node:fs');
  writeFileSync(path.join(outputDir, 'validacao-browser.json'), `${JSON.stringify(report, null, 2)}\n`);
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
} finally {
  socket?.close();
  child.kill();
}





