import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceRoot = path.join(root, 'mimo-astral/referencias_mimo_astral');
const outputRoot = path.join(root, 'assets/astral');
const quality = 0.98;
const assets = [
  ['bg/bg.png', 'backgrounds/galaxia.webp', 'background'],
  ['elementos/Ícone Solar Dourado Ornamental.png', 'celestial/sol.webp', 'celestial'],
  ['elementos/Lua Crescente Dourada Celestial.png', 'celestial/lua.webp', 'celestial'],
  ['ilustrações signos/Carneiro Cósmico em Ouro e Carmesim-1.png', 'zodiac/aries.webp', 'zodiac'],
  ['ilustrações signos/Touro Dourado entre Flores Celestiais-1.png', 'zodiac/touro.webp', 'zodiac'],
  ['ilustrações signos/Gêmeos Celestial em Simetria Dourada-1.png', 'zodiac/gemeos.webp', 'zodiac'],
  ['ilustrações signos/Caranguejo Celestial em Azul Lunar-1.png', 'zodiac/cancer.webp', 'zodiac'],
  ['ilustrações signos/Leão Celestial em Ouro e Estrelas-2.png', 'zodiac/leao.webp', 'zodiac'],
  ['ilustrações signos/Astrologia Celestial com Trigo Dourado-2.png', 'zodiac/virgem.webp', 'zodiac'],
  ['ilustrações signos/Balança Celestial em Ouro e Flores-2.png', 'zodiac/libra.webp', 'zodiac'],
  ['ilustrações signos/Escorpião Dourado no Cosmos Místico-2.png', 'zodiac/escorpiao.webp', 'zodiac'],
  ['ilustrações signos/Arqueira Celestial sob a Lua Dourada-3.png', 'zodiac/sagitario.webp', 'zodiac'],
  ['ilustrações signos/Capricórnio Celestial em Ouro e Teal-3.png', 'zodiac/capricornio.webp', 'zodiac'],
  ['ilustrações signos/Aquário derramando águas cósmicas-3.png', 'zodiac/aquario.webp', 'zodiac'],
  ['ilustrações signos/Peixes Celestiais em Dança Cósmica-3.png', 'zodiac/peixes.webp', 'zodiac'],
];

const logoCopies = [
  ['logos/logo1.webp', 'logos/mimo-digital.webp'],
  ['logos/selo_viramato.png', 'logos/vira-mato.png'],
];

function findBrowser() {
  const candidates = process.platform === 'win32'
    ? [
        path.join(process.env.PROGRAMFILES ?? 'C:/Program Files', 'Google/Chrome/Application/chrome.exe'),
        path.join(process.env['PROGRAMFILES(X86)'] ?? 'C:/Program Files (x86)', 'Microsoft/Edge/Application/msedge.exe'),
        path.join(process.env.LOCALAPPDATA ?? '', 'Google/Chrome/Application/chrome.exe'),
      ]
    : ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/usr/bin/microsoft-edge'];
  return candidates.find((candidate) => candidate && existsSync(candidate)) ?? null;
}

function wait(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }

async function convert(browserPath, inputPath, outputPath) {
  const input = readFileSync(inputPath).toString('base64');
  const mime = path.extname(inputPath).toLowerCase() === '.webp' ? 'image/webp' : 'image/png';
  const temp = path.join(os.tmpdir(), `mimo-astral-chrome-${process.pid}-${Date.now()}`);
  mkdirSync(temp, { recursive: true });
  const child = spawn(browserPath, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--no-sandbox',
    '--remote-debugging-port=0', `--user-data-dir=${temp}`, 'about:blank',
  ], { windowsHide: true, stdio: 'ignore' });
  try {
    let activePort;
    for (let attempt = 0; attempt < 80; attempt += 1) {
      try {
        activePort = Number(readFileSync(path.join(temp, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0]);
        if (activePort) break;
      } catch { /* Browser is starting. */ }
      await wait(100);
    }
    if (!activePort) throw new Error('Could not start a local headless Chromium browser.');
    const targets = await (await fetch(`http://127.0.0.1:${activePort}/json/list`)).json();
    const target = targets.find((entry) => entry.type === 'page');
    const socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
    let nextId = 0;
    const pending = new Map();
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (!message.id) return;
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
    await send('Runtime.enable');
    const expression = `new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>{try{const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;let transparent=false;for(let i=3;i<pixels.length;i+=4){if(pixels[i]<255){transparent=true;break}}const data=canvas.toDataURL('image/webp',${quality});if(!data.startsWith('data:image/webp;base64,'))throw Error('WebP encoder unavailable');resolve(JSON.stringify({width:canvas.width,height:canvas.height,hasAlpha:transparent,data:data.slice(data.indexOf(',')+1)}))}catch(error){reject(error)}};image.onerror=()=>reject(Error('Source image could not be decoded'));image.src='data:${mime};base64,${input}'})`;
    const evaluation = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (evaluation.exceptionDetails) throw new Error(evaluation.exceptionDetails.text ?? 'Chromium image conversion failed.');
    const result = JSON.parse(evaluation.result.value);
    if (outputPath) writeFileSync(outputPath, Buffer.from(result.data, 'base64'));
    socket.close();
    return { width: result.width, height: result.height, hasAlpha: result.hasAlpha };
  } finally {
    if (process.platform === 'win32' && child.pid) {
      spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
    } else child.kill();
    try { rmSync(temp, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 }); }
    catch (error) { console.warn(`Temporary browser profile could not be removed: ${temp} (${error.code})`); }
  }
}

const browser = findBrowser();
if (!browser) throw new Error('Install-free asset conversion requires local Chrome, Chromium, or Edge.');
const inventory = [];
for (const [source, target, category] of assets) {
  const inputPath = path.join(sourceRoot, source);
  const outputPath = path.join(outputRoot, target);
  mkdirSync(path.dirname(outputPath), { recursive: true });
  const dimensions = await convert(browser, inputPath, outputPath);
  inventory.push({ source: `mimo-astral/referencias_mimo_astral/${source}`, target: `assets/astral/${target}`, category, ...dimensions, inputBytes: readFileSync(inputPath).byteLength, outputBytes: readFileSync(outputPath).byteLength, quality });
}
for (const [source, target] of logoCopies) {
  const inputPath = path.join(sourceRoot, source);
  const outputPath = path.join(outputRoot, target);
  mkdirSync(path.dirname(outputPath), { recursive: true });
  const dimensions = await convert(browser, inputPath, null);
  writeFileSync(outputPath, readFileSync(inputPath));
  inventory.push({ source: `mimo-astral/referencias_mimo_astral/${source}`, target: `assets/astral/${target}`, category: 'logo', ...dimensions, copiedVerbatim: true, inputBytes: readFileSync(inputPath).byteLength, outputBytes: readFileSync(outputPath).byteLength });
}

const altTextById = {
  galaxia: 'Fundo de uma galáxia estrelada em tons de violeta, azul e magenta.',
  sol: 'Ilustração ornamental dourada do Sol com detalhes cósmicos.',
  lua: 'Ilustração ornamental dourada de uma Lua crescente com estrelas.',
  'mimo-digital': 'Logotipo fornecido da Mimo Digital, com flor de lótus e lettering em magenta e creme.',
  'vira-mato': 'Selo circular verde-escuro do Vira Mato — Estúdio Criativo.',
};
const signAlt = {
  aries: 'Carneiro dourado emoldurado por luas e estrelas, com o símbolo de Áries.',
  touro: 'Touro dourado entre flores e folhagens, com o símbolo de Touro.',
  gemeos: 'Duas figuras celestiais em simetria, com o símbolo de Gêmeos.',
  cancer: 'Caranguejo sob arcos lunares e águas, com o símbolo de Câncer.',
  leao: 'Leão dourado diante de um Sol radiante, com o símbolo de Leão.',
  virgem: 'Figura celestial com ramos de trigo, com o símbolo de Virgem.',
  libra: 'Balança dourada entre flores celestiais, com o símbolo de Libra.',
  escorpiao: 'Escorpião dourado em um cenário cósmico, com o símbolo de Escorpião.',
  sagitario: 'Arqueira celestial com arco dourado sob a Lua, associada a Sagitário.',
  capricornio: 'Figura de cabra-marinha dourada entre montanhas e folhagens, de Capricórnio.',
  aquario: 'Figura celestial despejando águas cósmicas, com o símbolo de Aquário.',
  peixes: 'Dois peixes celestiais em movimento circular, com o símbolo de Peixes.',
};
const records = inventory.map((item) => {
  const pathFromRoot = item.target;
  const sign = item.category === 'zodiac' ? path.basename(pathFromRoot, '.webp') : null;
  const id = item.category === 'zodiac' ? `sign-${sign}` : path.basename(pathFromRoot, path.extname(pathFromRoot));
  const purpose = item.category === 'background'
    ? 'Fundo galáctico de referência para futuras composições da rota Astral.'
    : item.category === 'celestial'
      ? 'Ilustração celeste para futura apresentação de resultados.'
      : item.category === 'zodiac'
        ? `Ilustração fornecida para a página e os resultados do signo ${sign}.`
        : 'Logotipo oficial fornecido, preservado sem alterações nos pixels.';
  return {
    id,
    path: `/${pathFromRoot}`,
    purpose,
    width: item.width,
    height: item.height,
    format: path.extname(pathFromRoot).slice(1),
    bytes: item.outputBytes,
    hasTransparency: item.hasAlpha,
    altText: sign ? signAlt[sign] : (altTextById[id] ?? ''),
    ...(sign ? { sign } : {}),
    ...(item.category === 'logo' ? { brand: path.basename(pathFromRoot).startsWith('mimo-') ? 'Mimo Digital' : 'Vira Mato — Estúdio Criativo' } : {}),
  };
});
const manifestPath = path.join(root, 'data/astral/assets/manifest.json');
mkdirSync(path.dirname(manifestPath), { recursive: true });
writeFileSync(manifestPath, `${JSON.stringify({ version: 1, assets: records }, null, 2)}\n`);
console.log(JSON.stringify({ assets: records.length, manifest: 'data/astral/assets/manifest.json', converted: inventory.filter((item) => !item.copiedVerbatim).length, verbatim: inventory.filter((item) => item.copiedVerbatim).length }, null, 2));
