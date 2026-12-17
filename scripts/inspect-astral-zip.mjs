import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const sourceRoot=path.resolve('mimo-astral/referencias_mimo_astral');
function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)]).filter(f=>/\.(?:png|webp|jpe?g)$/i.test(f))}
function dimensions(b,name){const ext=path.extname(name).toLowerCase();if(ext==='.png')return{width:b.readUInt32BE(16),height:b.readUInt32BE(20),format:'PNG'};if(ext==='.webp'){let p=12,w=0,h=0;while(p+8<=b.length){const type=b.toString('ascii',p,p+4),size=b.readUInt32LE(p+4),d=p+8;if(type==='VP8X'){w=1+b.readUIntLE(d+4,3);h=1+b.readUIntLE(d+7,3);break}if(type==='VP8L'&&b[d]===0x2f){w=1+b[d+1]+((b[d+2]&0x3f)<<8);h=1+((b[d+2]>>6)|(b[d+3]<<2)|((b[d+4]&0x0f)<<10));break}if(type==='VP8 '&&b[d+3]===0x9d&&b[d+4]===1&&b[d+5]===0x2a){w=b.readUInt16LE(d+6)&0x3fff;h=b.readUInt16LE(d+8)&0x3fff;break}p=d+size+(size%2)}return{width:w||null,height:h||null,format:'WebP'}}return{width:null,height:null,format:ext.slice(1).toUpperCase()}}
const rows=files(sourceRoot).map(file=>{const data=fs.readFileSync(file),name=path.relative(sourceRoot,file).split(path.sep).join('/');return{name,bytes:data.length,sha256:crypto.createHash('sha256').update(data).digest('hex'),...dimensions(data,name)}});
const duplicateMap=new Map();for(const r of rows){const list=duplicateMap.get(r.sha256)||[];list.push(r.name);duplicateMap.set(r.sha256,list)}
const out={fileCount:rows.length,totalBytes:rows.reduce((n,r)=>n+r.bytes,0),duplicates:[...duplicateMap].filter(([,names])=>names.length>1).map(([sha256,names])=>({sha256,files:names})),assets:rows};
fs.writeFileSync('docs/mimo-astral/evidencias/refinamento-final-02/inventario-zip.json',JSON.stringify(out,null,2));
console.log(JSON.stringify({fileCount:out.fileCount,totalBytes:out.totalBytes,duplicates:out.duplicates,files:rows.map(({name,bytes,width,height,format})=>({name,bytes,width,height,format}))},null,2));
