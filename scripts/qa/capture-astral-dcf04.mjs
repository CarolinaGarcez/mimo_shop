import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const root = path.resolve(import.meta.dirname, '../..');
const out = path.join(root, 'docs/mimo-astral/evidencias/dcf04');
const port = 8841;
mkdirSync(out, { recursive: true });
const browser = ['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
if (!browser) throw new Error('Chrome/Edge unavailable');
const profile = path.join(os.tmpdir(), `astral-dcf04-${process.pid}`); mkdirSync(profile, { recursive: true });
const child = spawn(browser, ['--headless=new','--disable-gpu','--no-first-run','--no-sandbox','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'], { stdio: 'ignore', windowsHide: true });
let socket;
try {
  let debugPort;
  for (let i=0;i<100;i+=1) { try { debugPort=Number(readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0]); if(debugPort) break; } catch {} await delay(100); }
  if (!debugPort) throw new Error('Chrome DevTools startup timeout');
  const [page]=(await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json()).filter(x=>x.type==='page');
  socket=new WebSocket(page.webSocketDebuggerUrl); await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
  let id=0; const pending=new Map(); const errors=[];
  socket.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}});
  const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});socket.send(JSON.stringify({id:n,method,params}));});
  const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
  const wait=async expression=>{for(let i=0;i<200;i+=1){if(await evaluate(expression))return;await delay(100);}throw Error(`timeout: ${expression}`);};
  const fill=async(selector,value)=>evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  const click=async selector=>evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
  const selectCity=async()=>{await evaluate("(()=>{const s=document.querySelector('.astral-country-field select');s.value='BR';s.dispatchEvent(new Event('change',{bubbles:true}))})()");await wait("!document.querySelector('.astral-city-picker').hasAttribute('aria-busy') && !document.querySelector('.astral-city-picker > label input[type=search]').disabled");await fill('.astral-city-picker > label input[type="search"]','Santos');await wait("!document.querySelector('#astral-city-suggestions').hidden");await click('#astral-city-suggestions [role=option]');await wait("document.querySelector('#astral-city-suggestions').hidden && document.querySelector('#astral-city-details').textContent.includes('Latitude')");};
  const shot=async name=>{await evaluate('document.fonts.ready');await evaluate("Promise.all([...document.querySelectorAll('#results-content img')].map(i=>i.decode().catch(()=>false)))");await delay(300);const {data}=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});writeFileSync(path.join(out,`${name}.png`),Buffer.from(data,'base64'));};
  const resultState=async()=>evaluate("({cards:[...document.querySelectorAll('.astral-result-card')].map(e=>({position:e.dataset.position,state:e.dataset.state,reason:e.dataset.reason,sign:e.querySelector('.astral-result-sign')?.textContent?.trim()||null,possible:e.querySelector('.astral-possible-artworks')?.innerText?.trim()||null,art:e.querySelectorAll('.astral-result-artwork img,.astral-possible-artwork img').length})),overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth})");
  await Promise.all([send('Page.enable'),send('Runtime.enable')]);
  const report={confirmed:{},uncertainSol:{},unknownTime:{},screenshots:[],browserErrors:errors};
  for(const viewport of [{name:'desktop',width:1440,height:1100},{name:'tablet',width:820,height:1100},{name:'mobile',width:390,height:1100}]){
    await send('Emulation.setDeviceMetricsOverride',{width:viewport.width,height:viewport.height,deviceScaleFactor:1,mobile:viewport.width<600});
    for(const scenario of ['confirmed','uncertain-sol','unknown-time']){
      await send('Page.navigate',{url:`http://127.0.0.1:${port}/mimo-astral/?rv07=${scenario}`});
      await wait("document.readyState==='complete' && !!document.querySelector('#start-astral-button') && !!document.querySelector('.astral-city-picker')");
      await click('#start-astral-button');
      await fill('#birth-date',scenario==='confirmed'?'2024-05-15':'2024-03-20');
      if(scenario==='unknown-time')await click('#time-unknown');else await fill('#birth-time',scenario==='uncertain-sol'?'00:06':'10:30');
      await selectCity();await click('#calculate-button');
      try { await wait("!document.querySelector('#resultados').hidden && !document.querySelector('#results-content').hidden"); }
      catch { throw Error(`Calculation did not complete (${viewport.name}/${scenario}): ${await evaluate("({status:document.querySelector('#calculation-status').textContent,errors:document.querySelector('#form-errors').innerText,city:document.querySelector('#astral-city-details').textContent,unknown:document.querySelector('#time-unknown').checked})")}`); }
      const state=await resultState();
      if(state.overflow)throw Error(`${viewport.name}/${scenario}: horizontal overflow`);
      if(scenario==='confirmed'&&state.cards.some(c=>c.state!=='valid'||!c.sign))throw Error(`Unexpected confirmed scenario: ${JSON.stringify(state)}`);
      if(scenario==='unknown-time'&&(state.cards.find(c=>c.position==='ascendant')?.state!=='unavailable'||state.cards.find(c=>c.position==='sun')?.state!=='uncertain'))throw Error(`Unexpected unknown-time scenario: ${JSON.stringify(state)}`);
      const name=`dcf04-${viewport.name}-${scenario}`;await shot(name);report[scenario==='unknown-time'?'unknownTime':scenario==='uncertain-sol'?'uncertainSol':'confirmed'][viewport.name]=state;report.screenshots.push(`${name}.png`);
    }
  }
  writeFileSync(path.join(out,'validacao.json'),`${JSON.stringify(report,null,2)}\n`);console.log(JSON.stringify(report,null,2));if(errors.length)process.exitCode=1;
} finally { socket?.close();child.kill(); }







