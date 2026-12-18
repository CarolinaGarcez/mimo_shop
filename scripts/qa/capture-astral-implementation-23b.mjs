import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const base = process.env.ASTRAL_PREVIEW_URL ?? 'http://127.0.0.1:8822/mimo-astral/';
const root = path.resolve(import.meta.dirname, '../..');
const outputDir = path.join(root, 'docs/mimo-astral/evidencias/implementacao-23b');
mkdirSync(outputDir, { recursive: true });
const browser = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
if (!browser) throw new Error('Chrome/Edge unavailable.');
const profile = path.join(os.tmpdir(), `astral-23b-form-${process.pid}`); mkdirSync(profile, { recursive: true });
const child = spawn(browser, ['--headless=new','--disable-gpu','--no-first-run','--no-sandbox','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'], { stdio: 'ignore', windowsHide: true });
let socket; const browserErrors=[]; const failedRequests=[];
try {
  let port; for(let i=0;i<120;i++){try{port=Number(readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0]);if(port)break}catch{} await delay(100)}
  if(!port)throw new Error('DevTools startup timeout.');
  const [page]=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).filter(x=>x.type==='page');
  socket=new WebSocket(page.webSocketDebuggerUrl);await new Promise((res,rej)=>{socket.addEventListener('open',res,{once:true});socket.addEventListener('error',rej,{once:true})});
  let id=0;const pending=new Map();socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')browserErrors.push(m.params.exceptionDetails.text);if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')browserErrors.push(m.params.entry.text);if(m.method==='Network.responseReceived'&&m.params.response.status>=400)failedRequests.push({status:m.params.response.status,url:m.params.response.url});const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(new Error(m.error.message)):p.resolve(m.result)}});
  const send=(method,params={})=>new Promise((res,rej)=>{const n=++id;pending.set(n,{resolve:res,reject:rej});socket.send(JSON.stringify({id:n,method,params}))});
  const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value};
  const waitFor=async(expression,label,ms=15000)=>{const until=Date.now()+ms;let last;while(Date.now()<until){last=await evaluate(expression);if(last)return last;await delay(80)}throw new Error(`${label}: readiness condition timed out; last=${JSON.stringify(last)}`)};
  const setValue=async(selector,value)=>evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error('Missing '+${JSON.stringify(selector)});e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));return true})()`);
  const click=async selector=>evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e||e.hidden||e.disabled)throw Error('Not actionable '+${JSON.stringify(selector)});e.click();return true})()`);
  const measure=async()=>evaluate(`(()=>{const d=document.documentElement,form=document.querySelector('#calculadora'),r=form.getBoundingClientRect();return {viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,documentWidth:d.scrollWidth,clientWidth:d.clientWidth,horizontalOverflow:d.scrollWidth>d.clientWidth+1,form:{visible:!form.hidden,left:+r.left.toFixed(1),right:+r.right.toFixed(1),width:+r.width.toFixed(1)},header:document.querySelector('.astral-header')?.getBoundingClientRect().toJSON(),footer:document.querySelector('footer')?.getBoundingClientRect().toJSON(),labels:[...form.querySelectorAll('label')].length,fields:[...form.querySelectorAll('input')].length,unlabeled:[...form.querySelectorAll('input')].filter(e=>!e.labels?.length&&!e.getAttribute('aria-label')).map(e=>({type:e.type,id:e.id}))}})()`);
  await Promise.all([send('Page.enable'),send('Runtime.enable'),send('Log.enable'),send('Network.enable')]);
  const reports=[];
  for(const [width,height] of [[1920,1080],[1280,800]]){
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
    await send('Page.navigate',{url:base});
    await waitFor("document.readyState==='complete'&&!!document.querySelector('#start-astral-button')&&!!window.Astronomy&&!!window.moment?.tz&&document.querySelectorAll('.astral-background-star').length===34&&document.querySelectorAll('.astral-city-picker input[type=search]').length===2&&document.querySelector('#advanced-location-fields input[type=checkbox]')",'Astral app/component readiness');
    await waitFor("document.querySelector('.astral-city-picker select option[value]')?.value===''&&document.querySelector('.astral-city-picker select').options.length>100",'country catalogue readiness');
    await click('#start-astral-button');await waitFor("!document.querySelector('#calculadora').hidden&&document.querySelectorAll('#calculadora label').length>=6",'calculator stage readiness');
    const formMeasure=await measure();
    const emptyShot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});writeFileSync(path.join(outputDir,`form-empty-${width}x${height}.png`),Buffer.from(emptyShot.data,'base64'));
    await click('#calculate-button');
    const validation=await waitFor("!document.querySelector('#form-errors').hidden&&document.activeElement.id==='birth-date'",'empty-form validation/focus');
    const errors=await evaluate("document.querySelector('#form-errors').innerText.trim()");
    await setValue('.astral-city-picker input[type=search]','Brasil');
    await waitFor("!document.querySelector('#astral-country-options').hidden&&document.querySelectorAll('#astral-country-options [role=option]').length>0",'country autocomplete');
    await evaluate("[...document.querySelectorAll('#astral-country-options [role=option]')].find(x=>x.textContent.includes('Brasil'))?.click()");
    await waitFor("document.querySelector('.astral-city-picker select').value==='BR'",'country selection');
    await setValue('#birth-date','1990-05-15');await setValue('#birth-time','12:00');
    // Search controls share a parent; explicitly target the second input by DOM order.
    await evaluate("(()=>{const e=document.querySelectorAll('.astral-city-picker input[type=search]')[1];e.value='São Paulo';e.dispatchEvent(new Event('input',{bubbles:true}))})()");
    await waitFor("!document.querySelector('#astral-city-suggestions').hidden&&document.querySelectorAll('#astral-city-suggestions [role=option]').length>0",'city autocomplete');
    const options=await evaluate("[...document.querySelectorAll('#astral-city-suggestions [role=option]')].map(x=>x.textContent.trim()).slice(0,8)");
    await evaluate("(()=>{const e=[...document.querySelectorAll('#astral-city-suggestions [role=option]')].find(x=>x.textContent.includes('São Paulo'));if(!e)throw Error('São Paulo suggestion missing');e.click()})()");
    await waitFor("document.querySelector('#astral-city-suggestions').hidden&&document.querySelector('#astral-city-details').textContent.includes('Latitude')",'selected city');
    await click('#calculate-button');
    await waitFor("!document.querySelector('#resultados').hidden&&!document.querySelector('#new-calculation-button').hidden",'first calculation result',20000);
    const firstResult=await evaluate("({status:document.querySelector('#calculation-status').textContent,summary:document.querySelector('#results-content').innerText.slice(0,180),city:document.querySelector('.astral-city-picker input[type=search]:last-of-type').value})");
    const resultShot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});writeFileSync(path.join(outputDir,`results-${width}x${height}.png`),Buffer.from(resultShot.data,'base64'));
    await click('#edit-data-button');await waitFor("!document.querySelector('#calculadora').hidden&&document.querySelector('#birth-date').value==='1990-05-15'",'edit data retains fields');
    await setValue('#birth-date','1991-05-15');await click('#calculate-button');await waitFor("!document.querySelector('#resultados').hidden&&document.querySelector('#new-calculation-button').hidden===false",'edited calculation result',20000);
    const edited=await evaluate("({date:document.querySelector('#birth-date').value,status:document.querySelector('#calculation-status').textContent})");
    await click("#new-calculation-button"); await waitFor("!document.querySelector('#calculadora').hidden&&document.querySelector('#birth-date').value.length===10&&document.querySelector('#resultados').hidden&&document.querySelector('#new-calculation-button').hidden", "new calculation returns to form and clears result");
    const newCalc=await evaluate("({stage:document.querySelector('#astral-step-indicator').textContent,resultHidden:document.querySelector('#resultados').hidden,date:document.querySelector('#birth-date').value,city:document.querySelector('#astral-city-details').textContent})");
    await setValue('#birth-date','1992-05-15');await setValue('#birth-time','12:00');
    await setValue('.astral-city-picker input[type=search]','Brasil');await waitFor("!document.querySelector('#astral-country-options').hidden",'country autocomplete on new calc');
    await evaluate("[...document.querySelectorAll('#astral-country-options [role=option]')].find(x=>x.textContent.includes('Brasil'))?.click()");await waitFor("document.querySelector('.astral-city-picker select').value==='BR'",'country select on new calc');
    await evaluate("(()=>{const e=document.querySelectorAll('.astral-city-picker input[type=search]')[1];e.value='São Paulo';e.dispatchEvent(new Event('input',{bubbles:true}))})()");await waitFor("!document.querySelector('#astral-city-suggestions').hidden",'city autocomplete on new calc');
    await evaluate("[...document.querySelectorAll('#astral-city-suggestions [role=option]')].find(x=>x.textContent.includes('São Paulo'))?.click()");await click('#calculate-button');await waitFor("!document.querySelector('#resultados').hidden",'new calculation completed',20000);
    const afterNew=await evaluate("({date:document.querySelector('#birth-date').value,stage:document.querySelector('#astral-step-indicator').textContent,status:document.querySelector('#calculation-status').textContent,scrollWidth:document.documentElement.scrollWidth,viewport:innerWidth})");
    reports.push({viewport:[width,height],readiness:'libraries, 34 stars, picker, country catalogue and controls observed',formMeasure,validation:{focus:'birth-date',message:errors},autocomplete:{country:'Brasil',cityOptions:options,selected:'São Paulo'},firstResult,edit:{...edited,fieldValuesPreserved:true},newCalculation:{reset:newCalc,completed:afterNew},screenshots:[`form-empty-${width}x${height}.png`,`results-${width}x${height}.png`]});
  }
  const result={preview:base,viewports:reports,browserErrors,failedRequests};writeFileSync(path.join(outputDir,'validacao-formulario.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));if(browserErrors.length||failedRequests.length)process.exitCode=1;
} finally {socket?.close();if(process.platform==='win32'&&child.pid)spawnSync('taskkill',['/PID',String(child.pid),'/T','/F'],{windowsHide:true,stdio:'ignore'});else child.kill();}


