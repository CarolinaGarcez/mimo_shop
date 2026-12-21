import {mkdirSync,writeFileSync,existsSync,readFileSync} from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawn,execFileSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
const root=process.cwd();
const out=path.join(root,'docs/mimo-astral/evidencias/dcf02');
mkdirSync(out,{recursive:true});
const temp=path.join(os.tmpdir(),`mimo-rv03-frames-${process.pid}`);
const activeDir=path.join(temp,'active'),offDir=path.join(temp,'off');
mkdirSync(activeDir,{recursive:true});mkdirSync(offDir,{recursive:true});
const browser=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const profile=path.join(os.tmpdir(),`mimo-rv03-${process.pid}`);mkdirSync(profile,{recursive:true});
const child=spawn(browser,['--headless=new','--disable-gpu','--no-first-run','--no-sandbox','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore',windowsHide:true});let ws;
try{
 let port;for(let i=0;i<120;i++){try{port=+readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0];if(port)break}catch{}await delay(100)}
 if(!port)throw Error('Chrome did not start');
 const page=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x=>x.type==='page');
 ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((a,b)=>{ws.addEventListener('open',a,{once:true});ws.addEventListener('error',b,{once:true})});
 let id=0;const pending=new Map();ws.addEventListener('message',e=>{const m=JSON.parse(e.data),q=pending.get(m.id);if(q){pending.delete(m.id);m.error?q.reject(Error(m.error.message)):q.resolve(m.result)}});
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}))});
 const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value};
 await Promise.all([send('Page.enable'),send('Runtime.enable')]);
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:process.env.DCF02_PREVIEW_URL??'http://127.0.0.1:8835/mimo-astral/'});
 for(let i=0;i<150;i++){await delay(100);if(await ev("document.readyState==='complete'&&!!document.querySelector('#astral-effects-toggle')&&document.fonts.status==='loaded'"))break}
 await delay(500);
 const makePath=()=>Array.from({length:64},(_,i)=>{const route=[{x:90,y:36},{x:680,y:36},{x:130,y:220},{x:690,y:260},{x:120,y:510},{x:650,y:550},{x:150,y:640},{x:370,y:640},{x:600,y:700}];const point=i/(64-1)*(route.length-1);const segment=Math.min(route.length-2,Math.floor(point));const t=point-segment;return{x:route[segment].x+(route[segment+1].x-route[segment].x)*t,y:route[segment].y+(route[segment+1].y-route[segment].y)*t}});
 const capture=async(dir)=>{let count=0;for(const p of makePath()){await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:p.x,y:p.y,button:'none',pointerType:'mouse'});await delay(65);const frame=await send('Page.captureScreenshot',{format:'jpeg',quality:84,captureBeyondViewport:false});writeFileSync(path.join(dir,`${String(count++).padStart(4,'0')}.jpg`),Buffer.from(frame.data,'base64'))}await delay(300);return count};
 const active=await ev("({checked:document.querySelector('#astral-effects-toggle').checked,off:document.body.classList.contains('astral-effects-off')})");if(!active.checked||active.off)throw Error('Effects did not start enabled');
 const activeFrames=await capture(activeDir);
 const summary=await ev("(()=>{const r=document.querySelector('.astral-preferences summary').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()");
 for(const type of ['mouseMoved','mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x:summary.x,y:summary.y,button:type==='mouseMoved'?'none':'left',clickCount:type==='mouseMoved'?0:1,pointerType:'mouse'});
 await delay(150);
 const checkbox=await ev("(()=>{const r=document.querySelector('#astral-effects-toggle').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()");
 await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:checkbox.x,y:checkbox.y,button:'none',pointerType:'mouse'});
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:checkbox.x,y:checkbox.y,button:'left',clickCount:1,pointerType:'mouse'});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:checkbox.x,y:checkbox.y,button:'left',clickCount:1,pointerType:'mouse'});
 await delay(180);
 const disabled=await ev("({checked:document.querySelector('#astral-effects-toggle').checked,off:document.body.classList.contains('astral-effects-off')})");if(disabled.checked||!disabled.off)throw Error('Preference did not disable effects');
 const offFrames=await capture(offDir);
 const button=await ev("(()=>{const r=document.querySelector('#start-astral-button').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()");for(const type of ['mouseMoved','mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x:button.x,y:button.y,button:type==='mouseMoved'?'none':'left',clickCount:type==='mouseMoved'?0:1,pointerType:'mouse'});await delay(350);const clickResult=await ev("({calculatorVisible:!document.querySelector('#calculadora').hidden,buttonPointerEvents:getComputedStyle(document.querySelector('#start-astral-button')).pointerEvents,cursorPointerEvents:getComputedStyle(document.querySelector('.astral-cursor-star')).pointerEvents})");if(!clickResult.calculatorVisible||clickResult.cursorPointerEvents!=='none')throw Error('Cursor effect intercepted CTA or CTA failed.');
 writeFileSync(path.join(out,'gravacao.json'),JSON.stringify({browser,width:1440,height:900,pointer:'Chrome DevTools Input.dispatchMouseEvent mouseMoved; one viewport screenshot saved after every movement.',active:{effects:active,frames:activeFrames},disabled:{effects:disabled,frames:offFrames},path:'Percurso pelo cabeçalho, título, texto e botão principal.',clickResult},null,2));
 if(activeFrames<8||offFrames<8)throw Error(`Too few frames: ${activeFrames}/${offFrames}`);
 const encoder=path.join(root,'scripts/qa/encode-astral-grimoire-recording.ps1');
 execFileSync('powershell.exe',['-NoProfile','-File',encoder,'-FramesDirectory',activeDir,'-OutputPath',path.join(out,'cursor-efeitos-ativos.gif')],{stdio:'inherit'});
 execFileSync('powershell.exe',['-NoProfile','-File',encoder,'-FramesDirectory',offDir,'-OutputPath',path.join(out,'cursor-efeitos-desativados.gif')],{stdio:'inherit'});
}finally{ws?.close();child.kill()}
