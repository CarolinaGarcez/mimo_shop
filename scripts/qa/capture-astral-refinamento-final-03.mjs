import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const root = path.resolve(import.meta.dirname, '../..');
const output = path.join(root, 'docs/mimo-astral/evidencias/refinamento-final-03/depois');
const profile = path.join(os.tmpdir(), `mimo-astral-final02-${process.pid}`);
const browser = ['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
if (!browser) throw new Error('Chrome ou Edge não encontrado');
mkdirSync(output, { recursive: true }); mkdirSync(profile, { recursive: true });
const child = spawn(browser, ['--headless=new','--disable-gpu','--no-first-run','--no-sandbox','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'], { stdio:'ignore', windowsHide:true });
let socket;
try {
  let port;
  for(let i=0;i<100;i++){try{port=Number(readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0]);if(port)break;}catch{}await delay(100);}
  if(!port)throw new Error('Não foi possível iniciar o navegador headless');
  const [page]=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).filter(x=>x.type==='page'); socket=new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
  let id=0;const pending=new Map();socket.addEventListener('message',e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}});
  const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});socket.send(JSON.stringify({id:n,method,params}));});
  const evaljs=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
  await Promise.all([send('Page.enable'),send('Runtime.enable')]);
  const shot=async name=>{const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});writeFileSync(path.join(output,`${name}.png`),Buffer.from(r.data,'base64'));};
  const open=async(width,height)=>{await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});await send('Page.navigate',{url:'http://127.0.0.1:8814/mimo-astral/'});for(let i=0;i<100;i++){await delay(100);if(await evaljs("document.readyState==='complete' && !!document.querySelector('#start-astral-button')"))break;}await evaljs('document.fonts.ready');await delay(250);};
  const click=async selector=>{await evaljs(`document.querySelector(${JSON.stringify(selector)}).click()`);await delay(350);};
  const checkCommon=async route=>{const result=await evaljs(`(()=>{const f=document.querySelector('.astral-footer');return {charset:document.characterSet,headers:document.querySelectorAll('.astral-header').length,footers:document.querySelectorAll('.astral-footer').length,credits:f?.querySelector('.astral-footer-credits')?.textContent.trim(),disclaimer:f?.querySelector('.astral-disclaimer')?.textContent.trim(),brandLogos:f?.querySelectorAll('.astral-footer-brand img').length,instagramLinks:f?.querySelectorAll('.astral-footer-social a[href*="instagram.com/"]').length,privacyLink:f?.querySelector('a[href="/privacidade"]')?.textContent.trim()}})()`);if(result.charset!=='UTF-8'||result.headers!==1||result.footers!==1||result.credits!=='© 2026 Carolina Garcez | Desenvolvido por Vira Mato — Estúdio Criativo.'||result.disclaimer!=='O Mimo Astral é uma ferramenta de entretenimento e exploração simbólica. Embora utilize cálculos astronômicos para determinar posições celestes, as interpretações astrológicas não possuem comprovação científica.'||result.brandLogos!==2||result.instagramLinks!==2||result.privacyLink!=='Política de Privacidade')throw new Error(`Header/footer mismatch on ${route}: ${JSON.stringify(result)}`);};
  const fill=async(selector,value)=>evaljs(`(()=>{const x=document.querySelector(${JSON.stringify(selector)});x.value=${JSON.stringify(value)};x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  const waitFor=async selector=>{for(let i=0;i<150;i++){if(await evaljs(`!!document.querySelector(${JSON.stringify(selector)})`))return;await delay(100);}throw Error(`Missing ${selector}`);};
  const loadImages=async()=>evaljs("document.querySelectorAll('img').forEach(img=>img.loading='eager');Promise.all([...document.images].map(img=>img.decode().catch(()=>false)))");
  for(const [width,height,name] of [[1440,900,'desktop'],[390,844,'mobile']]){
    await open(width,height);await checkCommon(name+' cover');await shot(`${name}-capa`);
    await click('#start-astral-button');await shot(`${name}-calculadora`);
    await evaljs("document.querySelector('[name=\"birth-location-manual\"]').click()");await fill('#birth-date','1990-05-15');await fill('#birth-time','12:00');await fill('[name="birth-latitude"]','-23.55');await fill('[name="birth-longitude"]','-46.63');await fill('[name="birth-time-zone"]','America/Sao_Paulo');
    await click('#calculate-button');await waitFor('#open-grimoire-button');await shot(`${name}-resultados`);await click('#open-grimoire-button');await shot(`${name}-grimorio`);
    await evaljs("document.querySelector('footer').scrollIntoView({block:'end',behavior:'instant'})");await delay(150);await shot(`${name}-footer`);
  }
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  const slugs=['aries','touro','gemeos','cancer','leao','virgem','libra','escorpiao','sagitario','capricornio','aquario','peixes'];
  const signRoutes=['signos/',...slugs.map(s=>`signos/${s}/`)];
  for(const slug of signRoutes){const name=slug==='signos/'?'biblioteca':slug.replaceAll('/','-');await send('Page.navigate',{url:`http://127.0.0.1:8814/mimo-astral/${slug}`});await waitFor('main h1');await evaljs('document.fonts.ready');await loadImages();await checkCommon(`desktop ${name}`);await delay(150);await shot(`desktop-${name}`);}
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  for(const slug of signRoutes){const name=slug==='signos/'?'biblioteca':slug.replaceAll('/','-');await send('Page.navigate',{url:`http://127.0.0.1:8814/mimo-astral/${slug}`});await waitFor('main h1');await evaljs('document.fonts.ready');await loadImages();await checkCommon(`mobile ${name}`);await delay(150);const overflow=await evaljs('document.documentElement.scrollWidth>innerWidth');if(overflow)throw new Error(`Horizontal overflow on mobile sign route ${name}`);await shot(`mobile-${name}`);}
  process.stdout.write(`Screenshots saved in ${path.relative(root,output)}\n`);
} finally {socket?.close();child.kill();}
