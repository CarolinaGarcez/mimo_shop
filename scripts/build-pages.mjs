import { createHash } from 'node:crypto';
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, readSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceRoot = path.join(root, 'src');
function sourcePath(relativePath) {
  if (relativePath === 'index.html' || relativePath === '404.html' || relativePath === 'catalogo.html' || relativePath === 'contato.html' || relativePath === 'entrega-digital.html' || relativePath === 'privacidade.html' || relativePath === 'termos.html') return path.join(sourceRoot, 'pages', relativePath);
  if (relativePath.startsWith('mimo-astral/')) return path.join(sourceRoot, 'tools', relativePath);
  if (/^(assets|css|js|data|templates)\//.test(relativePath)) return path.join(sourceRoot, relativePath);
  return path.join(root, relativePath);
}
const outputArgumentIndex = process.argv.indexOf('--out-dir');
if (outputArgumentIndex !== -1 && !process.argv[outputArgumentIndex + 1]) {
  console.error('Pages build failed: --out-dir requires a destination path');
  process.exit(1);
}
const customOutput = outputArgumentIndex !== -1;
const replaceTemporaryBuild = process.argv.includes('--replace-existing');
const output = customOutput
  ? path.resolve(process.argv[outputArgumentIndex + 1])
  : path.join(root, 'public');
if (customOutput) {
  const temporaryBuild = path.join(root, 'dist');
  if (output !== temporaryBuild) {
    console.error('Pages build failed: --out-dir must use the single temporary dist/ directory');
    process.exit(1);
  }
  if (existsSync(output) && !replaceTemporaryBuild) {
    console.error('Pages build failed: existing dist/ can only be refreshed with --replace-existing');
    process.exit(1);
  }
}
const productionBase = 'https://mimo-shop.pages.dev';

const sourceFiles = [
  '404.html',
  'catalogo.html',
  'contato.html',
  'entrega-digital.html',
  'index.html',
  'mimo-astral/index.html',
  'assets/astral/backgrounds/galaxia.webp',
  'assets/astral/celestial/mandala-zodiacal-480.webp',
  'assets/astral/celestial/mandala-zodiacal-768.webp',
  'assets/astral/celestial/mandala-zodiacal-1024.webp',
  'assets/astral/logos/mimo-digital.webp',
  ...(() => {
    const manifest = JSON.parse(readFileSync(sourcePath('data/astral/assets/manifest.json'), 'utf8'));
    return manifest.assets.map((asset) => asset.path.slice(1));
  })(),
  'mimo-astral/signos/index.html',
  'mimo-astral/signos/aries/index.html',
  'mimo-astral/signos/touro/index.html',
  'mimo-astral/signos/gemeos/index.html',
  'mimo-astral/signos/cancer/index.html',
  'mimo-astral/signos/leao/index.html',
  'mimo-astral/signos/virgem/index.html',
  'mimo-astral/signos/libra/index.html',
  'mimo-astral/signos/escorpiao/index.html',
  'mimo-astral/signos/sagitario/index.html',
  'mimo-astral/signos/capricornio/index.html',
  'mimo-astral/signos/aquario/index.html',
  'mimo-astral/signos/peixes/index.html',
  'privacidade.html',
  'termos.html',
  'robots.txt',
  'sitemap.xml',
  '_headers',
  '_redirects',
  'css/styles.css',
  'css/astral/mimo-astral.css',
  'css/homepage-v2.css',
  'css/tokens.css',
  'data/products.json',
  'data/campaigns.json',
  'data/homepage.json',
  'data/astral/cities/index.json',
  'data/astral/signs/signs.json',
  'data/astral/assets/manifest.json',
  'templates/product-page.html',
  'js/store/catalog/catalog.js',
  'js/store/campaigns/campaign-carousel.js',
  'js/main.js',
  'js/store/products/product-data.js',
  'js/store/products/product-gallery.js',
  'js/astral/services/city-data.js',
  'js/astral/services/sign-content.js',
  'js/astral/services/asset-catalog.js',
  'js/astral/services/timezone-conversion.js',
  'js/astral/services/celestial-positions.js',
  'js/astral/services/ascendant.js',
  'js/astral/core/natal-calculation.js',
  'js/astral/ui/city-picker.js',
  'js/astral/ui/share-art-canvas.js',
  'js/astral/ui/mimo-astral-page.js',
  'js/astral/ui/astral-footer-year.js',
  'js/astral/ui/mimo-astral-bootstrap.js',
  'vendor/astral/astronomy-engine-2.1.19.min.js',
  'vendor/astral/moment-2.31.0.min.js',
  'vendor/astral/moment-timezone-0.6.6-with-data.min.js',
  'vendor/astral/LICENSE-astronomy-engine.txt',
  'vendor/astral/LICENSE-moment-timezone-moment-tzdb.txt',
  'assets/images/backgrounds/Fundo.webp',
  'assets/images/backgrounds/banner.webp',
  'assets/images/backgrounds/banner.webp',
  'assets/images/backgrounds/banner_footer.webp',
  'assets/images/mimo-astral-banner-bg.webp',
  'assets/images/categories/calendario.webp',
  'assets/images/categories/cartao_natal.webp',
  'assets/images/categories/livro.webp',
  'assets/images/categories/personalizado.webp',
  'assets/images/elementos/dw.webp',
  'assets/images/elementos/lot.webp',
  'assets/images/elementos/raio.webp',
  'assets/images/elementos/s2.webp',
  'assets/images/elementos/star.webp',
  'assets/images/illustrations/hero.webp',
  'assets/images/illustrations/lotus.webp',
  'assets/images/illustrations/Adesivo de flor.webp',
  'assets/images/brand/mimo/logo1.webp',
  'assets/images/brand/vira-mato/logo-completa-transparente.webp',
  'assets/images/brand/mimo/principal.webp',
  'assets/images/products/cards/natal-em-aquarela-mockup.webp',
  'assets/images/products/cards/natal-em-aquarela-preview.webp',
  'assets/images/products/cards/natal-biscoitinhos-mockup.webp',
  'assets/images/products/cards/natal-biscoitinhos-preview.webp',
  'assets/images/products/cards/natal-13-esperanca-preview.webp',
  'assets/images/products/cards/natal-13-esperanca-mockup.webp',
  'assets/images/products/cards/luz-primeiro-natal-mockup.webp',
  'assets/images/products/cards/luz-primeiro-natal-preview.webp',
  'assets/images/products/calendars/chamada-2027.webp',
  'assets/images/products/calendars/calendario-brasilidades-2027.webp',
  'assets/images/products/calendars/calendario-alma-praiana-2027.webp',
  'assets/images/products/calendars/calendario-universo-mistico-2027.webp',
  'assets/images/products/coloring-books/jardim-cosmico-mockup.webp',
  'assets/images/products/coloring-books/jardim-cosmico-preview.webp',
  'assets/images/products/coloring-books/mulheres-tecnologia-mockup.webp',
  'assets/images/products/coloring-books/natal-pequenas-coisas-mockup.webp',
  'assets/images/products/coloring-books/natal-pequenas-coisas-preview.webp',
  'assets/images/products/coloring-books/a-sementinha-que-nao-tinha-pressa-mockup.webp',
  'assets/images/products/coloring-books/mimo-astral-livro-de-colorir-mockup.webp',
  'assets/images/products/calendars/calendario-mesa-alma-praiana-2027-mockup.webp',
  'assets/images/products/calendars/calendario-mesa-universo-mistico-2027-mockup.webp',
  'assets/images/products/calendars/catalog-calendario-mesa-universo-mistico-2027-square.webp',
  'assets/images/products/planners/planner-de-mesa-essencial-mockup.webp',
  'assets/images/products/planners/planner-semanal-mimo-organiza-minha-semana-mockup.webp',
  'assets/images/products/planners/minha-vida-em-ordem-mockup.webp',
  'assets/images/products/planners/catalog-minha-vida-em-ordem-square.webp',
  'assets/images/products/planners/optimized/catalog-minha-vida-em-ordem-square-320.webp',
  'assets/images/products/planners/optimized/catalog-minha-vida-em-ordem-square-480.webp',
  'assets/images/products/planners/optimized/catalog-minha-vida-em-ordem-square-640.webp',
  'assets/fonts/young-serif-latin.woff2',
  'assets/fonts/space-grotesk-latin.woff2',
  'assets/fonts/henny-penny-latin.woff2',
  'assets/fonts/princess-sofia-latin.woff2',
  'assets/fonts/bellefair-latin.woff2',
  'assets/fonts/OFL-henny-penny.txt',
  'assets/fonts/OFL-princess-sofia.txt',
  'assets/fonts/OFL-bellefair.txt',
  'assets/images/backgrounds/optimized/banner-1600.webp',
  'assets/images/backgrounds/optimized/banner-640.webp',
  'assets/images/backgrounds/optimized/banner-960.webp',
  'assets/images/backgrounds/optimized/Fundo-960.webp',
  'assets/images/backgrounds/optimized/Fundo-640.webp',
  'assets/images/brand/mimo/optimized/logo1-320.webp',
  'assets/images/brand/mimo/optimized/logo1-480.webp',
  'assets/images/brand/mimo/optimized/logo1-640.webp',
  'assets/images/eu/carol.webp',
  'assets/images/products/calendars/optimized/calendario-alma-praiana-2027-320.webp',
  'assets/images/products/calendars/optimized/calendario-alma-praiana-2027-640.webp',
  'assets/images/products/calendars/optimized/calendario-alma-praiana-2027-960.webp',
  'assets/images/products/calendars/optimized/catalog-calendario-mesa-universo-mistico-2027-square-320.webp',
  'assets/images/products/calendars/optimized/catalog-calendario-mesa-universo-mistico-2027-square-480.webp',
  'assets/images/products/calendars/optimized/catalog-calendario-mesa-universo-mistico-2027-square-640.webp',
  'assets/images/products/calendars/optimized/calendario-brasilidades-2027-320.webp',
  'assets/images/products/calendars/optimized/calendario-brasilidades-2027-640.webp',
  'assets/images/products/calendars/optimized/calendario-brasilidades-2027-960.webp',
  'assets/images/products/calendars/optimized/calendario-universo-mistico-2027-320.webp',
  'assets/images/products/calendars/optimized/calendario-universo-mistico-2027-640.webp',
  'assets/images/products/calendars/optimized/calendario-universo-mistico-2027-960.webp',
  'assets/images/products/cards/optimized/natal-em-aquarela-mockup-320.webp',
  'assets/images/products/cards/optimized/natal-em-aquarela-mockup-640.webp',
  'assets/images/products/cards/optimized/natal-biscoitinhos-mockup-320.webp',
  'assets/images/products/cards/optimized/natal-biscoitinhos-mockup-640.webp',
  'assets/images/products/cards/optimized/luz-primeiro-natal-mockup-320.webp',
  'assets/images/products/cards/optimized/luz-primeiro-natal-mockup-640.webp',
  'assets/images/products/coloring-books/optimized/jardim-cosmico-mockup-320.webp',
  'assets/images/products/coloring-books/optimized/jardim-cosmico-mockup-640.webp',
  'assets/images/products/coloring-books/optimized/jardim-cosmico-mockup-960.webp',
  'assets/images/products/coloring-books/optimized/mulheres-tecnologia-mockup-320.webp',
  'assets/images/products/coloring-books/optimized/mulheres-tecnologia-mockup-640.webp',
  'assets/images/products/coloring-books/optimized/mulheres-tecnologia-mockup-960.webp',
  'assets/images/products/coloring-books/optimized/natal-pequenas-coisas-mockup-320.webp',
  'assets/images/products/coloring-books/optimized/natal-pequenas-coisas-mockup-640.webp',
  'assets/images/products/coloring-books/optimized/natal-pequenas-coisas-mockup-960.webp',
  'assets/images/vira-mato/logo-branco.webp',
  'assets/images/brand/vira-mato/selo_viramato.webp',
];
const responsiveWidths = [320, 480, 640, 768];
let productImageRecords;
try {
  productImageRecords = JSON.parse(readFileSync(sourcePath('data/products.json'), 'utf8'));
} catch {
  console.error('Pages build failed: data/products.json is not valid JSON');
  process.exit(1);
}
const responsiveProductImages = [...new Set(productImageRecords.flatMap((product) => [
  product?.image,
  ...(Array.isArray(product?.previewImages) ? product.previewImages : []),
].filter(Boolean)))]
  .flatMap((image) => {
    const base = image.replace(/^assets\/images\//, '').replace(/\.[^.]+$/, '');
    const directory = base.slice(0, base.lastIndexOf('/'));
    const filename = base.slice(base.lastIndexOf('/') + 1);
    return responsiveWidths
      .map((width) => `assets/images/${directory}/optimized/${filename}-${width}.webp`)
      .filter((variant) => existsSync(sourcePath(variant)));
  });
let cityCountryFiles = [];
let astralAssetFiles = [];
const cityIndexPath = sourcePath('data/astral/cities/index.json');
if (existsSync(cityIndexPath)) {
  let cityIndex;
  try { cityIndex = JSON.parse(readFileSync(cityIndexPath, 'utf8')); }
  catch { fail('data/astral/cities/index.json is not valid JSON'); }
  if (!Array.isArray(cityIndex.countries)) fail('city index must contain a countries array');
  cityCountryFiles = cityIndex.countries.map((country) => {
    if (!/^[A-Z]{2}$/.test(country.code) || country.file !== `countries/${country.code}.json`) {
      fail(`invalid city country file entry for ${country.code ?? 'unknown'}`);
    }
    return `data/astral/cities/${country.file}`;
  });
}
const astralManifestPath = sourcePath('data/astral/assets/manifest.json');
if (existsSync(astralManifestPath)) {
  let astralManifest;
  try { astralManifest = JSON.parse(readFileSync(astralManifestPath, 'utf8')); }
  catch { fail('data/astral/assets/manifest.json is not valid JSON'); }
  if (astralManifest.version !== 2 || !Array.isArray(astralManifest.assets)) fail('astral asset manifest must contain version 2 and an assets array');
  const manifestPaths = new Set();
  const signAssets = new Map();
  astralAssetFiles = astralManifest.assets.map((asset) => {
    const relative = typeof asset.path === 'string' ? asset.path.replace(/^\//, '') : '';
    if (!/^assets\/astral\/[a-z0-9/-]+\.(?:webp|png|svg)$/.test(relative) ||
        asset.path !== `/${relative}` || asset.format !== path.extname(relative).slice(1) ||
        !Number.isInteger(asset.width) || !Number.isInteger(asset.height) ||
        !Number.isInteger(asset.bytes) || typeof asset.hasTransparency !== 'boolean' ||
        typeof asset.altText !== 'string' || manifestPaths.has(relative)) {
      fail(`invalid or duplicate Mimo Astral asset manifest entry: ${asset.id ?? 'unknown'}`);
    }
    const assetFile = sourcePath(relative);
    if (!assetFile.startsWith(`${path.join(sourceRoot, 'assets', 'astral')}${path.sep}`) || !existsSync(assetFile) || statSync(assetFile).size !== asset.bytes) {
      fail(`Mimo Astral asset is missing or has a stale byte size: ${relative}`);
    }
    manifestPaths.add(relative);
    if (asset.category === 'sign-illustration' && asset.sign) {
      if (signAssets.has(asset.sign)) fail(`duplicate Mimo Astral illustration for sign ${asset.sign}`);
      signAssets.set(asset.sign, `/${relative}`);
    }
    return relative;
  });
  const signsPath = sourcePath('data/astral/signs/signs.json');
  if (existsSync(signsPath)) {
    let signs;
    try { signs = JSON.parse(readFileSync(signsPath, 'utf8')).signs; }
    catch { fail('data/astral/signs/signs.json is not valid JSON'); }
    if (!Array.isArray(signs) || signs.length !== 12 || signs.some((sign) =>
      sign.illustrationPath !== signAssets.get(sign.slug)?.slice(1) ||
      sign.visualSettings?.principalIllustration !== sign.illustrationPath)) {
      fail('each sign must reference its matching illustration from the Mimo Astral asset manifest');
    }
  }
}
const files = [...new Set([...sourceFiles, ...cityCountryFiles, ...astralAssetFiles, ...responsiveProductImages])]
  .filter((file) => file !== 'templates/product-page.html');

const canonicalPages = new Map();
const routes = new Map();

function fail(message) {
  console.error(`Pages build failed: ${message}`);
  process.exit(1);
}

function listFiles(directory, base = directory) {
  if (!existsSync(directory)) return [];
  const result = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      result.push(...listFiles(fullPath, base));
    } else if (entry.isFile()) {
      result.push(path.relative(base, fullPath).split(path.sep).join('/'));
    }
  }
  return result.sort();
}

function hasPrivateProductArchiveSignature(filePath) {
  const descriptor = openSync(filePath, 'r');
  try {
    const header = Buffer.alloc(8);
    const read = readSync(descriptor, header, 0, header.length, 0);
    return (read >= 5 && header.subarray(0, 5).toString('ascii') === '%PDF-') ||
      (read >= 4 && header[0] === 0x50 && header[1] === 0x4b &&
        ((header[2] === 0x03 && header[3] === 0x04) || (header[2] === 0x05 && header[3] === 0x06) || (header[2] === 0x07 && header[3] === 0x08)));
  } finally {
    closeSync(descriptor);
  }
}

function hasExactSourcePath(relativePath) {
  let current = sourcePath(relativePath);
  if (existsSync(current) && statSync(current).isFile()) return true;
  return false;
  /*
  for (const segment of relativePath.split('/')) {
    let names;
    try {
      names = readdirSync(current);
    } catch {
      return false;
    }
    if (!names.includes(segment)) return false;
    current = path.join(current, segment);
  }
  return existsSync(current) && statSync(current).isFile();
  */
}

function validateProductImage(relativePath, owner) {
  const bytes = readFileSync(sourcePath(relativePath));
  const failImage = () => fail(`image ${relativePath} for ${owner} must be a non-empty, intact WebP with positive dimensions`);
  if (bytes.length < 30 || bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP' || bytes.readUInt32LE(4) + 8 !== bytes.length) failImage();

  let width = 0;
  let height = 0;
  for (let offset = 12; offset + 8 <= bytes.length;) {
    const chunkType = bytes.toString('ascii', offset, offset + 4);
    const chunkSize = bytes.readUInt32LE(offset + 4);
    const dataOffset = offset + 8;
    if (dataOffset + chunkSize > bytes.length) failImage();
    if (chunkType === 'VP8X' && chunkSize >= 10) {
      width = 1 + bytes.readUIntLE(dataOffset + 4, 3);
      height = 1 + bytes.readUIntLE(dataOffset + 7, 3);
      break;
    }
    if (chunkType === 'VP8L' && chunkSize >= 5 && bytes[dataOffset] === 0x2f) {
      width = 1 + bytes[dataOffset + 1] + ((bytes[dataOffset + 2] & 0x3f) << 8);
      height = 1 + (bytes[dataOffset + 2] >> 6) + (bytes[dataOffset + 3] << 2) + ((bytes[dataOffset + 4] & 0x0f) << 10);
      break;
    }
    if (chunkType === 'VP8 ' && chunkSize >= 10 && bytes[dataOffset + 3] === 0x9d && bytes[dataOffset + 4] === 0x01 && bytes[dataOffset + 5] === 0x2a) {
      width = bytes.readUInt16LE(dataOffset + 6) & 0x3fff;
      height = bytes.readUInt16LE(dataOffset + 8) & 0x3fff;
      break;
    }
    offset = dataOffset + chunkSize + (chunkSize & 1);
  }
  if (!width || !height) failImage();
  return { width, height, bytes: bytes.length };
}

function readSource(relativePath) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(sourcePath(relativePath)));
  } catch {
    fail(`${relativePath} must contain valid UTF-8 text`);
  }
}

const missingSources = sourceFiles.filter((file) => !hasExactSourcePath(file));
if (missingSources.length) fail(`source files missing or case differs: ${missingSources.join(', ')}`);

let astralSignData;
try { astralSignData = JSON.parse(readSource('data/astral/signs/signs.json')); }
catch { fail('data/astral/signs/signs.json is not valid JSON'); }
if (!Array.isArray(astralSignData.signs) || astralSignData.signs.length !== 12) fail('Mimo Astral must publish exactly twelve signs');
if (new Set(astralSignData.signs.map((sign) => sign.slug)).size !== 12) fail('Mimo Astral sign slugs must be unique');
for (const sign of astralSignData.signs) {
  if (!/^[a-z]+$/.test(sign.slug ?? '')) fail(`invalid Mimo Astral sign slug: ${sign.slug ?? 'missing'}`);
  const pagePath = `mimo-astral/signos/${sign.slug}/index.html`;
  if (!sourceFiles.includes(pagePath)) fail(`sign page is not included in the publication allowlist: ${pagePath}`);
  const pageHtml = readSource(pagePath);
  if (!pageHtml.includes(sign.phrase) || !Object.values(sign.interpretations ?? {}).every((text) => pageHtml.includes(text))) {
    fail(`${pagePath} is stale; run node scripts/generate-astral-sign-pages.mjs`);
  }
  const officialIllustration = `/${sign.visualSettings.principalIllustration}`;
  if (!astralAssetFiles.includes(sign.visualSettings.principalIllustration) ||
      !pageHtml.includes(`src="${officialIllustration}"`) ||
      !pageHtml.includes(`alt="Ilustração oficial de ${sign.name}"`)) {
    fail(`${pagePath} must use its matching official illustration from the validated asset manifest`);
  }
}
const signIndexHtml = readSource('mimo-astral/signos/index.html');
for (const sign of astralSignData.signs) {
  const officialIllustration = `/${sign.visualSettings.principalIllustration}`;
  if (!astralAssetFiles.includes(sign.visualSettings.principalIllustration) || !signIndexHtml.includes(`src="${officialIllustration}"`)) {
    fail(`mimo-astral/signos/index.html must use the official illustration for ${sign.slug}`);
  }
}

for (const page of files.filter((file) => file.endsWith('.html') && file !== '404.html')) {
  const html = readSource(page);
  const canonical = html.match(/<link\b[^>]*\brel="canonical"[^>]*\bhref="([^"]+)"/i)?.[1];
  if (!canonical) fail(`${page} is a public HTML page but has no canonical URL`);
  let canonicalUrl;
  try { canonicalUrl = new URL(canonical); } catch { fail(`canonical URL in ${page} is invalid`); }
  if (canonicalUrl.origin !== productionBase || canonicalUrl.search || canonicalUrl.hash) fail(`canonical URL in ${page} must use the public origin and omit query/hash`);
  canonicalPages.set(page, canonicalUrl.href);
  if (routes.has(canonicalUrl.pathname)) fail(`multiple public pages claim route ${canonicalUrl.pathname}`);
  routes.set(canonicalUrl.pathname, page);
}

const protectedPaths = [
  '/DEPLOYMENT.md', '/.gitignore', '/.git', '/.git/*', '/.env', '/.env.*',
  '/.dev.vars', '/.dev.vars.*', '/scripts', '/scripts/*', '/data/products.schema.json',
  '/templates', '/templates/*',
  '/campaign-browser-check.php', '/hero-preview.png', '/hero-preview-mobile.png',
  '/artifacts', '/artifacts/*', '/backups', '/backups/*', '/auditoria-mimo',
  '/auditoria-mimo/*', '/Mimo_Digital_Auditoria_Completa.zip', '/docs', '/docs/*',
  '/emails', '/emails/*', '/public', '/public/*',
];
const redirectSources = readSource('_redirects').split(/\r?\n/)
  .map((line) => line.trim().split(/\s+/)[0]).filter(Boolean);
const missingProtection = protectedPaths.filter((protectedPath) => !redirectSources.includes(protectedPath));
if (missingProtection.length) fail(`Pages redirects must protect internal paths: ${missingProtection.join(', ')}`);

let campaigns;
try {
  campaigns = JSON.parse(readSource('data/campaigns.json'));
} catch {
  fail('data/campaigns.json is not valid JSON');
}
if (!Array.isArray(campaigns)) fail('data/campaigns.json must contain a campaign array');
const campaignIds = new Set();
for (const campaign of campaigns) {
  if (!campaign || typeof campaign.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(campaign.id) || campaignIds.has(campaign.id) ||
      typeof campaign.enabled !== 'boolean' || !Number.isFinite(campaign.order) || typeof campaign.title !== 'string' || !campaign.title.trim() ||
      !Array.isArray(campaign.productIds) || !campaign.productIds.length || campaign.productIds.some((id) => typeof id !== 'string') ||
      typeof campaign.buttonText !== 'string' || typeof campaign.buttonHref !== 'string' || !campaign.buttonHref.startsWith('/') ||
      (campaign.benefits !== undefined && (!Array.isArray(campaign.benefits) || campaign.benefits.some((benefit) => typeof benefit !== 'string' || !benefit.trim()))) ||
      (campaign.startsAt !== null && (!Number.isFinite(Date.parse(campaign.startsAt)) || new Date(campaign.startsAt).toISOString() !== campaign.startsAt)) ||
      (campaign.endsAt !== null && (!Number.isFinite(Date.parse(campaign.endsAt)) || new Date(campaign.endsAt).toISOString() !== campaign.endsAt))) {
    fail('every campaign must have unique id, enabled state, order, title, product ids, destination and valid optional schedule dates');
  }
  campaignIds.add(campaign.id);
}

let products;
try {
  products = JSON.parse(readSource('data/products.json'));
} catch {
  fail('data/products.json is not valid JSON');
}
if (!Array.isArray(products) || products.length < 10) fail('data/products.json must contain at least the ten approved products');
for (const campaign of campaigns) {
  if (new Set(campaign.productIds).size !== campaign.productIds.length || campaign.productIds.some((id) => !products.some((product) => product.id === id))) {
    fail(`campaign ${campaign.id} must reference unique product ids from the catalog`);
  }
  let campaignDestination;
  try { campaignDestination = new URL(campaign.buttonHref, productionBase); } catch { fail(`campaign ${campaign.id} has an invalid button destination`); }
  if (campaignDestination.origin !== productionBase) fail(`campaign ${campaign.id} destination must remain on the Mimo Digital site`);
  if (campaign.startsAt && campaign.endsAt && Date.parse(campaign.startsAt) >= Date.parse(campaign.endsAt)) {
    fail(`campaign ${campaign.id} must end after its start date`);
  }
}
const productIds = new Set();

// Product image paths are assigned dynamically by the homepage and catalog.
// Validate every record so adding a product cannot silently publish a missing
// or unapproved asset.
for (const product of products) {
  if (!product || typeof product !== 'object') fail('every product record must be an object');
  if (typeof product.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.id) || productIds.has(product.id)) fail(`product id ${product.id ?? 'unknown'} must be unique and URL-safe`);
  productIds.add(product.id);
  if (!['draft', 'coming-soon', 'published'].includes(product.status)) fail(`status for ${product.id} must be draft, coming-soon or published`);
  if (product.status !== 'published' && product.purchaseEnabled === true) fail(`${product.id} cannot enable purchase unless it is published`);
  for (const field of ['dimensions', 'printInstructions', 'deliveryMethod', 'usageLicense', 'tagline']) {
    if (product[field] !== undefined && (typeof product[field] !== 'string' || !product[field].trim())) {
      fail(`${field} for ${product.id} must be a non-empty string when provided; omit it when unconfirmed`);
    }
  }
  const previewImages = product.previewImages ?? [];
  if (!Array.isArray(previewImages)) fail(`previewImages for ${product.id ?? 'unknown product'} must be an array`);
  for (const image of [product.image, ...previewImages].filter(Boolean)) {
    if (typeof image !== 'string' || !/^assets\/images\/products\/[A-Za-z0-9._/-]+$/.test(image) ||
        !files.includes(image) || !hasExactSourcePath(image)) {
      fail(`product image for ${product.id ?? 'unknown product'} must point to an existing asset included in the publication allowlist`);
    }
    validateProductImage(image, `product ${product.id}`);
  }
}

const expectedProducts = new Map([
  ['natal-em-aquarela', { name: 'Kit Natal em Aquarela \u2014 10 Cart\u00f5es Digitais', price: 14.9, category: 'cartoes-digitais', subcategory: 'natal', checkoutUrl: 'https://pay.kiwify.com.br/uiqNrZi' }],
  ['os-biscoitos', { name: 'Kit Natal Biscoitinhos \u2014 10 Cart\u00f5es Digitais', price: 14.9, category: 'cartoes-digitais', subcategory: 'natal', checkoutUrl: 'https://pay.kiwify.com.br/8NNTQpx' }],
  ['kit-13', { name: 'Kit Natal 13 Esperan\u00e7a \u2014 10 Cart\u00f5es Digitais', price: 14.9, category: 'cartoes-digitais', subcategory: 'natal', checkoutUrl: 'https://pay.kiwify.com.br/VO93vv0' }],
  ['a-luz-do-primeiro-natal', { name: 'Kit Natal A Luz do Primeiro Natal \u2014 10 Cart\u00f5es Digitais', price: 14.9, category: 'cartoes-digitais', subcategory: 'natal', checkoutUrl: 'https://pay.kiwify.com.br/iVHpCQc' }],
  ['mulheres-tecnologia', { name: 'Mulheres que Coloriram a Tecnologia \u2014 Livro de Colorir Educativo', price: 19.9, category: 'livros-colorir', subcategory: 'infantil', checkoutUrl: 'https://pay.kiwify.com.br/nAochtS', image: 'assets/images/products/coloring-books/mulheres-tecnologia-mockup.webp' }],
  ['jardim-cosmico', { name: 'Jardim C\u00f3smico \u2014 Livro de Colorir para Adultos', price: 14.9, category: 'livros-colorir', subcategory: 'antiestresse', checkoutUrl: 'https://pay.kiwify.com.br/eo73Ptj' }],
  ['natal-das-pequenas-coisas', { name: 'O Natal das Pequenas Coisas \u2014 Livro de Colorir com Hist\u00f3ria', price: 14.9, category: 'livros-colorir', subcategory: 'infantil', checkoutUrl: 'https://pay.kiwify.com.br/8KzU6kb' }],
  ['calendario-poster-2027-brasilidades', { name: 'Calend\u00e1rio P\u00f4ster 2027 \u2014 Brasilidades', price: 9.9, category: 'calendarios-organizacao', checkoutUrl: 'https://pay.kiwify.com.br/bLpKxSS' }],
  ['calendario-poster-2027-alma-praiana', { name: 'Calend\u00e1rio P\u00f4ster 2027 \u2014 Alma Praiana', price: 9.9, category: 'calendarios-organizacao', checkoutUrl: 'https://pay.kiwify.com.br/xciZ379' }],
  ['calendario-poster-2027-universo-mistico', { name: 'Calend\u00e1rio P\u00f4ster 2027 \u2014 Universo M\u00edstico', price: 9.9, category: 'calendarios-organizacao', checkoutUrl: 'https://pay.kiwify.com.br/74oKUjM' }],
  ['a-sementinha-que-nao-tinha-pressa', { name: 'A Sementinha que N\u00e3o Tinha Pressa', price: 19.9, category: 'livros-colorir', checkoutUrl: 'https://pay.kiwify.com.br/SgIYqeP', image: 'assets/images/products/coloring-books/a-sementinha-que-nao-tinha-pressa-mockup.webp', status: 'published', purchaseEnabled: true }],
  ['planner-de-mesa-essencial', { name: 'Mimo Organiza \u2014 Planner Semanal | Cole\u00e7\u00e3o Essencial', price: 14.9, category: 'planners-organizacao', checkoutUrl: 'https://pay.kiwify.com.br/ByqDKV5', image: 'assets/images/products/planners/planner-de-mesa-essencial-mockup.webp', status: 'published', purchaseEnabled: true }],
  ['calendario-mesa-2027-universo-mistico', { name: 'Calend\u00e1rio de Mesa 2027 \u2014 Universo M\u00edstico', price: 14.9, category: 'calendarios-mesa', checkoutUrl: 'https://pay.kiwify.com.br/5zVSk3h', image: 'assets/images/products/calendars/calendario-mesa-universo-mistico-2027-mockup.webp', status: 'published', purchaseEnabled: true }],
  ['calendario-mesa-2027-alma-praiana', { name: 'Calend\u00e1rio de Mesa 2027 \u2014 Alma Praiana', price: 12.9, category: 'calendarios-mesa', checkoutUrl: 'https://pay.kiwify.com.br/TcuF8a1', image: 'assets/images/products/calendars/calendario-mesa-alma-praiana-2027-mockup.webp', status: 'published', purchaseEnabled: true }],
  ['planner-semanal-mimo-organiza', { name: 'Planner Semanal \u2014 Mimo Organiza | Cole\u00e7\u00e3o Minha Semana', price: 14.9, category: 'planners-organizacao', checkoutUrl: 'https://pay.kiwify.com.br/xLhcvqZ', image: 'assets/images/products/planners/planner-semanal-mimo-organiza-minha-semana-mockup.webp', status: 'published', purchaseEnabled: true }],
  ['mimo-astral-livro-de-colorir', { name: 'Mimo Astral \u2014 Seu Universo nas Estrelas', price: 24.9, category: 'livros-colorir', checkoutUrl: 'https://pay.kiwify.com.br/PK9s3CD', image: 'assets/images/products/coloring-books/mimo-astral-livro-de-colorir-mockup.webp', status: 'published', purchaseEnabled: true }],
  ['mimo-organiza-minha-vida-em-ordem', { name: 'Mimo Organiza \u2014 Minha Vida em Ordem', price: 24.9, category: 'planners-organizacao', checkoutUrl: 'https://pay.kiwify.com.br/e3uDmYZ', status: 'published', purchaseEnabled: true, image: 'assets/images/products/planners/minha-vida-em-ordem-mockup.webp' }],
]);
for (const [id, expected] of expectedProducts) {
  const matches = products.filter((product) => product?.id === id);
  if (matches.length !== 1) fail(`expected one product record for ${id}`);
  const [product] = matches;
  const cards = (product.kitContents ?? []).join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const approvedFields = ['name', 'category', 'purchaseEnabled', 'price', ...(expected.subcategory ? ['subcategory'] : []), ...(Object.hasOwn(expected, 'checkoutUrl') ? ['checkoutUrl'] : []), ...(expected.image ? ['image'] : []), ...(expected.status ? ['status'] : [])];
  for (const field of approvedFields) {
    if (product[field] !== (field === 'purchaseEnabled' ? (expected.purchaseEnabled ?? true) : expected[field])) {
      fail(`${field} for ${id} must match the approved commercial data`);
    }
  }
  if (typeof product.image !== 'string' || !Array.isArray(product.previewImages)) {
    fail(`image and previewImages fields for ${id} must use the published product schema`);
  }
  if (id === 'mimo-organiza-minha-vida-em-ordem' && (product.image !== 'assets/images/products/planners/minha-vida-em-ordem-mockup.webp' || product.collection !== 'Mimo Organiza' || product.edition !== 'Premium' || product.pageCount !== 65 || product.format !== 'PDF A4' || product.dimensions !== '21 × 29,7 cm' || product.language !== 'Português' || product.undated !== true || product.launchDate !== '2026-12-24' || product.chapters?.length !== 7 || product.features?.length !== 8 || product.seo?.tags?.length !== 8 || !product.credits || product.checkoutUrl !== 'https://pay.kiwify.com.br/e3uDmYZ' || product.purchaseEnabled !== true || product.status !== 'published')) {
    fail('Minha Vida em Ordem must use its approved mockup, confirmed commercial metadata and checkout, and be published with purchase enabled');
  }
  const checkout = product.checkoutUrl ?? '';
  if (checkout !== '') {
    let url;
    try { url = new URL(checkout); } catch { fail(`checkoutUrl for ${id} is not a valid URL`); }
    if (url.protocol !== 'https:' || !(url.hostname === 'kiwify.com.br' || url.hostname.endsWith('.kiwify.com.br'))) {
      fail(`checkoutUrl for ${id} must be empty or a Kiwify HTTPS URL`);
    }
  }
}

let homepageConfig;
try {
  homepageConfig = JSON.parse(readSource('data/homepage.json'));
} catch {
  fail('data/homepage.json is not valid JSON');
}
if (!homepageConfig || !Array.isArray(homepageConfig.featuredProductIds) ||
    homepageConfig.featuredProductIds.length !== 6 || new Set(homepageConfig.featuredProductIds).size !== 6) {
  fail('homepage featuredProductIds must contain six unique products');
}
for (const id of homepageConfig.featuredProductIds) {
  const product = products.find((entry) => entry?.id === id);
  if (!product || product.status !== 'published' || product.purchaseEnabled !== true || !product.checkoutUrl) {
    fail(`homepage highlight ${id} must be a published product with purchase enabled and a checkout`);
  }
}
if (!Array.isArray(homepageConfig.categories)) fail('homepage categories must be a list');
const homepageCategoryIds = new Set();
for (const category of homepageConfig.categories) {
  if (!category || typeof category.id !== 'string' || homepageCategoryIds.has(category.id) ||
      typeof category.title !== 'string' || !category.title.trim() ||
      typeof category.description !== 'string' || !category.description.trim() ||
      typeof category.image !== 'string' || typeof category.imageAlt !== 'string') {
    fail('homepage category entries must have unique IDs, labels, descriptions and image text');
  }
  homepageCategoryIds.add(category.id);
  if (!products.some((product) => product?.category === category.id && product.status === 'published' && product.purchaseEnabled === true)) {
    fail(`homepage category ${category.id} has no published product available for purchase`);
  }
  if (!/^assets\/images\/[A-Za-z0-9._/-]+$/.test(category.image) ||
      !files.includes(category.image) || !hasExactSourcePath(category.image)) {
    fail(`homepage category ${category.id} image must be an existing asset included in the publication allowlist`);
  }
}

// The catalog and homepage set img.src from product.image and product.previewImages.
// Product paths above are checked against the allowlist; catch any separate image
// paths embedded directly in JavaScript as well.
for (const scriptFile of ['js/store/catalog/catalog.js', 'js/main.js', 'js/store/products/product-data.js', 'js/store/products/product-gallery.js']) {
  const script = readSource(scriptFile);
  const assetReferences = [...script.matchAll(/["'`](\/?assets\/[^"'`\s?#]+\.(?:avif|gif|jpe?g|png|svg|webp))["'`]/gi)];
  for (const [, assetPath] of assetReferences) {
    const relativePath = decodeURIComponent(assetPath).replace(/^\//, '');
    if (!files.includes(relativePath) || !hasExactSourcePath(relativePath)) {
      fail(`${scriptFile} references an image outside the publication allowlist: ${assetPath}`);
    }
  }
}

function assertSeoMetadata(html, page, canonical) {
  const headings = html.match(/<h1\b/gi) ?? [];
  if (!/<html\b[^>]*\blang="pt-BR"/i.test(html) || headings.length !== 1) fail(`${page} must declare pt-BR and exactly one H1`);
  const titles = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
  if (titles.length !== 1 || !titles[0][1].replace(/<[^>]+>/g, '').trim()) fail(`${page} must have one non-empty page title`);
  const headingLevels = [...html.matchAll(/<h([1-6])\b/gi)].map(([, level]) => Number(level));
  for (let index = 1; index < headingLevels.length; index += 1) {
    if (headingLevels[index] > headingLevels[index - 1] + 1) fail(`${page} skips a heading level from H${headingLevels[index - 1]} to H${headingLevels[index]}`);
  }
  for (const [, attributes] of html.matchAll(/<img\b([^>]*)>/gi)) {
    if (!/\balt\s*=/i.test(attributes)) fail(`${page} contains an image without an alt attribute`);
  }
  const metaTags = [...html.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => Object.fromEntries(
    [...tag.matchAll(/([a-z:-]+)="([^"]*)"/gi)].map(([, key, value]) => [key.toLowerCase(), value]),
  ));
  const metaContent = (key) => metaTags.find((meta) => (meta.name === key || meta.property === key) && meta.content?.trim())?.content;
  for (const value of [
    ['name', 'description'], ['property', 'og:type'], ['property', 'og:title'], ['property', 'og:description'],
    ['property', 'og:url'], ['property', 'og:image'], ['property', 'og:image:alt'], ['name', 'twitter:card'],
    ['name', 'twitter:title'], ['name', 'twitter:description'], ['name', 'twitter:image'], ['name', 'twitter:image:alt'],
  ].map(([, key]) => key)) if (!metaContent(value)) fail(`${page} is missing a non-empty ${value} metadata value`);
  const description = metaContent('description');
  if (description.length < 40 || description.length > 180) fail(`${page} meta description must be between 40 and 180 characters`);
  const canonicalMatch = html.match(/<link\b[^>]*\brel="canonical"[^>]*\bhref="([^"]+)"/i);
  if (canonicalMatch?.[1] !== canonical) fail(`canonical URL is missing or inconsistent in ${page}`);
  if (metaContent('og:url') !== canonical) fail(`og:url does not match the canonical URL in ${page}`);
}

for (const [page, canonical] of canonicalPages) assertSeoMetadata(readSource(page), page, canonical);

const indexableMetadata = [...canonicalPages.entries()].map(([page]) => {
  const html = readSource(page);
  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1].replace(/<[^>]+>/g, '').trim();
  const description = html.match(/<meta\b[^>]*name="description"[^>]*content="([^"]*)"/i)?.[1]?.trim();
  return { page, title, description };
});
const titlesSeen = new Set();
const descriptionsSeen = new Set();
for (const { page, title, description } of indexableMetadata) {
  if (titlesSeen.has(title)) fail(`${page} duplicates a public page title`);
  if (descriptionsSeen.has(description)) fail(`${page} duplicates a public meta description`);
  titlesSeen.add(title);
  descriptionsSeen.add(description);
}

const productPageTemplate = readSource('templates/product-page.html');
const sharedFooterTemplate = readSource('templates/site-footer.html').trim();
const institutionalHeaderTemplate = readSource('templates/institutional-header.html').trim();
const withSharedFooter = (html) => /<footer\b(?=[^>]*\b(?:site-footer|footer-v2)\b)[^>]*>[\s\S]*?<\/footer>/i.test(html)
  ? html.replace(/<footer\b(?=[^>]*\b(?:site-footer|footer-v2)\b)[^>]*>[\s\S]*?<\/footer>/i, sharedFooterTemplate)
  : html;
const institutionalPages = new Set(['privacidade.html', 'termos.html', 'entrega-digital.html']);
const withInstitutionalShell = (html, relativePath) => {
  const filename = path.posix.basename(relativePath);
  if (!institutionalPages.has(filename)) return html;
  return html.replace(/<header\b(?=[^>]*\bsite-header\b)[^>]*>[\s\S]*?<\/header>/i, institutionalHeaderTemplate);
};
const homepageHtml = withSharedFooter(readSource('index.html'));
const productPages = products.filter((product) => product.status === 'published' && product.purchaseEnabled === true && typeof product.checkoutUrl === 'string' && product.checkoutUrl);
if (productPages.length !== 17) fail('all 17 approved products with enabled purchases are required');
const dynamicCanonicalPages = productPages.map((product) => [
  `produtos/${product.id}/index.html`, `${productionBase}/produtos/${product.id}/`, product,
]);
const dynamicRoutes = new Map(dynamicCanonicalPages.map(([page, , product]) => [`/produtos/${product.id}/`, page]));
const publishedOutputPaths = new Set([...files, ...dynamicCanonicalPages.map(([page]) => page)]);
const staticPageShell = homepageHtml;
const headerStart = staticPageShell.indexOf('<header class="site-header home-header">');
const headerEnd = staticPageShell.indexOf('</header>', headerStart) + '</header>'.length;
const footerStart = staticPageShell.indexOf('<footer id="contato" class="site-footer site-footer-standard">');
const footerEnd = staticPageShell.indexOf('</footer>', footerStart) + '</footer>'.length;
if (headerStart < 0 || headerEnd < '</header>'.length || footerStart < 0 || footerEnd < '</footer>'.length) fail('approved homepage header/footer could not be reused for product pages');
const productHeader = staticPageShell.slice(headerStart, headerEnd).replace(/href="#([^\"]+)"/g, 'href="/#$1"').replace(/src="assets\//g, 'src="/assets/');
const productFooter = staticPageShell.slice(footerStart, footerEnd).replace(/href="#([^\"]+)"/g, 'href="/#$1"').replace(/src="assets\//g, 'src="/assets/');
const htmlEscape = (value) => String(value ?? '').replace(/[&<>\"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const jsonEscape = (value) => JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
const money = (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
const metaDescription = (value) => {
  const normalized = String(value ?? '').replace(/\s+/g, ' ').trim();
  if (normalized.length <= 160) return normalized;
  const shortened = normalized.slice(0, 157);
  const lastSpace = shortened.lastIndexOf(' ');
  return `${shortened.slice(0, lastSpace > 80 ? lastSpace : 157).trimEnd()}…`;
};
const productCategoryLabels = { 'cartoes-digitais': 'Cartões digitais', 'livros-colorir': 'Livros de colorir', 'livros-infantis': 'Livros infantis', 'calendarios-organizacao': 'Calendários pôster', 'calendarios-mesa': 'Calendários de mesa', 'planners-organizacao': 'Planners e organização', personalizados: 'Personalizados' };
const productPageDocuments = new Map();
for (const [outputPath, canonical, product] of dynamicCanonicalPages) {
  const description = [product.fullDescription, product.description, product.shortDescription]
    .find((value) => typeof value === 'string' && value.trim());
  const seoDescription = metaDescription(`${product.name}. ${product.shortDescription || description}`);
  if (!description || typeof product.name !== 'string' || typeof product.price !== 'number' || typeof product.image !== 'string' || !product.image) {
    fail(`published product ${product.id} is missing indexable sales information or its main mockup`);
  }
  const galleryPaths = [product.image, ...(product.previewImages ?? [])]
    .filter((imagePath) => typeof imagePath === 'string' && imagePath.trim());
  const galleryImage = (imagePath, alt, loading = 'lazy') => {
    const dimensions = validateProductImage(imagePath, product.id);
    const extension = path.extname(imagePath);
    const imageBase = imagePath.slice(0, -extension.length);
    const imageRelativePath = imageBase.slice('assets/images/'.length);
    const imageDirectory = path.posix.dirname(imageRelativePath);
    const imageFilename = path.posix.basename(imageRelativePath);
    const variants = [320, 480, 640, 768, 960]
      .map((width) => `assets/images/${imageDirectory}/optimized/${imageFilename}-${width}.webp`)
      .filter((variant) => files.includes(variant) && hasExactSourcePath(variant));
    const responsiveSource = variants.length
      ? `<source type="image/webp" srcset="${variants.map((variant) => `/${variant} ${variant.match(/-(\d+)\.webp$/)[1]}w`).join(', ')}" sizes="(max-width: 800px) calc(100vw - 36px), 55vw">`
      : '';
    return `<picture>${responsiveSource}<img src="/${htmlEscape(imagePath)}" alt="${htmlEscape(alt)}" width="${dimensions.width}" height="${dimensions.height}" ${loading === 'eager' ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="${loading === 'eager' ? 'sync' : 'async'}"></picture>`;
  };
  const galleryAlts = galleryPaths.map((imagePath, index) => index === 0
    ? (typeof product.imageAlt === 'string' && product.imageAlt.trim() ? product.imageAlt.trim() : product.name)
    : `${product.name} — prévia ${index}`);
  const gallery = `<figure class="product-detail-gallery-item is-primary"><div class="product-detail-gallery-stage" data-gallery-stage>${galleryImage(galleryPaths[0], galleryAlts[0], 'eager')}</div><figcaption data-gallery-caption>Mockup oficial</figcaption></figure>${galleryPaths.length > 1 ? `<div class="product-detail-gallery-thumbnails" role="group" aria-label="Miniaturas do produto">${galleryPaths.map((imagePath, index) => `<button class="product-gallery-thumb${index === 0 ? ' is-active' : ''}" type="button" data-gallery-thumb data-gallery-index="${index}" data-gallery-caption="${index === 0 ? 'Mockup oficial' : `Prévia ${index}`}" data-gallery-alt="${htmlEscape(galleryAlts[index])}" aria-label="Ver imagem ${index + 1} de ${galleryPaths.length}: ${htmlEscape(galleryAlts[index])}" aria-pressed="${index === 0}">${galleryImage(imagePath, '', 'lazy')}</button>`).join('')}</div>` : ''}`;
  const primaryBase = galleryPaths[0].slice(0, -path.extname(galleryPaths[0]).length);
  const primaryRelative = primaryBase.slice('assets/images/'.length);
  const primaryDirectory = path.posix.dirname(primaryRelative);
  const primaryFilename = path.posix.basename(primaryRelative);
  const primaryVariants = [320, 480, 640, 768, 960]
    .map((width) => `assets/images/${primaryDirectory}/optimized/${primaryFilename}-${width}.webp`)
    .filter((variant) => files.includes(variant) && hasExactSourcePath(variant));
  const imagePreload = primaryVariants.length
    ? `<link rel="preload" as="image" href="/${htmlEscape(galleryPaths[0])}" imagesrcset="${primaryVariants.map((variant) => `/${variant} ${variant.match(/-(\d+)\.webp$/)[1]}w`).join(', ')}" imagesizes="(max-width: 800px) calc(100vw - 36px), 55vw" fetchpriority="high">`
    : `<link rel="preload" as="image" href="/${htmlEscape(galleryPaths[0])}" fetchpriority="high">`;
  const previewButton = galleryPaths.length > 1
    ? `<button class="product-detail-preview-button" type="button" data-gallery-open aria-haspopup="dialog">Ver prévia</button>`
    : '';
  const viewer = galleryPaths.length > 1
    ? `<dialog class="product-gallery-viewer" data-gallery-dialog aria-label="Visualização das imagens de ${htmlEscape(product.name)}"><button class="product-gallery-viewer-close" type="button" data-gallery-close aria-label="Fechar visualização">×</button><div class="product-gallery-viewer-content"><div class="product-gallery-viewer-stage" data-gallery-viewer-stage><figure><div data-gallery-viewer-image></div><figcaption data-gallery-viewer-caption></figcaption></figure><button class="product-gallery-viewer-nav is-previous" type="button" data-gallery-previous aria-label="Imagem anterior">‹</button><button class="product-gallery-viewer-nav is-next" type="button" data-gallery-next aria-label="Próxima imagem">›</button></div><p class="product-gallery-viewer-position" data-gallery-position aria-live="polite"></p><div class="product-gallery-viewer-thumbnails" data-gallery-viewer-thumbnails role="group" aria-label="Miniaturas da galeria"></div></div></dialog>`
    : '';
  const shortDescription = [product.shortDescription, product.description, product.fullDescription]
    .find((value) => typeof value === 'string' && value.trim()) || '';
  const tagline = typeof product.tagline === 'string' && product.tagline.trim()
    ? `<p class="product-detail-tagline">${htmlEscape(product.tagline.trim())}</p>`
    : '';
  const aboutText = [product.fullDescription, product.description]
    .find((value) => typeof value === 'string' && value.trim() && value.trim() !== shortDescription.trim()) || '';
  const about = aboutText
    ? `<section class="product-detail-section"><h2>Conheça seu mimo</h2><p>${htmlEscape(aboutText.trim())}</p></section>`
    : '';
  const kitContents = (product.kitContents ?? []).filter((item) => typeof item === 'string' && item.trim());
  const contents = kitContents.length ? `<section class="product-detail-section"><h2>O que você recebe</h2><ul>${kitContents.map((item) => `<li>${htmlEscape(item.trim())}</li>`).join('')}</ul></section>` : '';
  const fileDetails = [
    typeof product.format === 'string' && product.format.trim() ? product.format.trim() : '',
    typeof product.dimensions === 'string' && product.dimensions.trim() ? `Dimensões: ${product.dimensions.trim()}` : '',
    Number.isInteger(product.pageCount) && product.pageCount > 0 ? `${product.pageCount} páginas` : '',
    Number.isInteger(product.fileCount) && product.fileCount > 0 ? `${product.fileCount} arquivos` : '',
  ].filter(Boolean);
  const format = fileDetails.length ? `<section class="product-detail-section"><h2>Formato, dimensões e arquivos</h2><p>${fileDetails.map(htmlEscape).join(' · ')}</p></section>` : '';
  const sameCategoryRelated = productPages.filter((other) => other.id !== product.id && other.category === product.category);
  const related = [...sameCategoryRelated, ...productPages.filter((other) => other.id !== product.id && other.category !== product.category)].slice(0, 3);
  const relatedHtml = related.length ? `<section class="product-related" aria-labelledby="product-related-title"><h2 id="product-related-title">Você também pode gostar</h2><div class="product-related-grid">${related.map((other) => {
    const extension = path.extname(other.image);
    const relative = other.image.slice('assets/images/'.length, -extension.length);
    const directory = path.posix.dirname(relative);
    const filename = path.posix.basename(relative);
    const variants = [320, 480, 640, 768, 960]
      .map((width) => `assets/images/${directory}/optimized/${filename}-${width}.webp`)
      .filter((variant) => files.includes(variant) && hasExactSourcePath(variant));
    const imageSource = variants.length
      ? `<source type="image/webp" srcset="${variants.map((variant) => `/${variant} ${variant.match(/-(\d+)\.webp$/)[1]}w`).join(', ')}" sizes="(max-width: 700px) 44vw, (max-width: 1200px) 30vw, 360px">`
      : '';
    const url = `/produtos/${encodeURIComponent(other.id)}/`;
    const category = htmlEscape(other.collection || other.category.replace(/[-_]/g, ' '));
    return `<article class="editorial-product-card product-related-card" data-product-id="${htmlEscape(other.id)}"><figure class="editorial-product-media"><a class="editorial-product-image-link" href="${url}" aria-label="Ver ${htmlEscape(other.name)}"><picture>${imageSource}<img src="/${htmlEscape(other.image)}" alt="" loading="lazy" decoding="async"></picture></a></figure><div class="editorial-product-copy"><p class="editorial-product-eyebrow">${category}</p><h3 class="editorial-product-title"><a href="${url}">${htmlEscape(other.name)}</a></h3><div class="editorial-product-bottom"><div class="editorial-product-meta"><p class="editorial-product-price">${money(other.price)}</p><span class="editorial-product-status">Disponível</span></div><a class="editorial-product-action" href="${url}">Ver produto</a></div></div></article>`;
  }).join('')}</div></section>` : '';
  const checkout = new URL(product.checkoutUrl);
  if (checkout.protocol !== 'https:' || !(checkout.hostname === 'kiwify.com.br' || checkout.hostname.endsWith('.kiwify.com.br'))) fail(`checkoutUrl for ${product.id} must be a Kiwify HTTPS URL`);
  const title = `${product.name} | Mimo Digital`;
  const deliveryDetails = typeof product.deliveryMethod === 'string' && product.deliveryMethod.trim()
    ? `<p>${htmlEscape(product.deliveryMethod.trim())}</p>`
    : '';
  const delivery = `<section class="product-detail-section"><h2>Entrega digital</h2><p>Nenhum item físico será enviado. <a href="/entrega-digital">Consulte como funciona a entrega digital</a>.</p>${deliveryDetails}</section>`;
  const printInstructions = typeof product.printInstructions === 'string' && product.printInstructions.trim()
    ? `<p>${htmlEscape(product.printInstructions.trim())}</p>`
    : product.format && kitContents.some((item) => /guia de impressão/i.test(item))
      ? `<p>Consulte o guia de impressão incluído para orientações sobre os arquivos ${htmlEscape(product.format)}.</p>`
      : '';
  const usageLicense = typeof product.usageLicense === 'string' && product.usageLicense.trim()
    ? `<p>${htmlEscape(product.usageLicense.trim())}</p>`
    : '';
  const usage = printInstructions || usageLicense
    ? `<section class="product-detail-section"><h2>${printInstructions ? 'Como utilizar e imprimir' : 'Como utilizar'}</h2>${printInstructions ? `<p>${htmlEscape(printInstructions)}</p>` : ''}${usageLicense ? `<p>${htmlEscape(usageLicense)}</p>` : ''}<p>As condições aplicáveis estão nos <a href="/termos">Termos de Uso</a>.</p></section>`
    : '';
  const credits = `<section class="product-detail-section product-detail-credits"><h2>Créditos</h2><p>Criação e desenvolvimento: Carolina Garcez.</p><p>Produção criativa: Vira Mato — Estúdio Criativo.</p><p>Comercialização: Mimo Digital.</p></section>`;
  const relatedTool = product.id === 'mimo-astral-livro-de-colorir'
    ? '<p class="product-detail-related-tool"><a href="/mimo-astral/">Experimente a calculadora Mimo Astral gratuita</a>.</p>'
    : '';
  const productSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product', name: product.name, description,
        image: galleryPaths.map((imagePath) => `${productionBase}/${imagePath}`),
        brand: { '@type': 'Brand', name: 'Mimo Digital' },
        creator: { '@type': 'Person', name: 'Carolina Garcez' },
        manufacturer: { '@type': 'Organization', name: 'Vira Mato — Estúdio Criativo' },
        offers: { '@type': 'Offer', url: checkout.href, priceCurrency: 'BRL', price: product.price.toFixed(2), availability: 'https://schema.org/InStock', seller: { '@type': 'Organization', name: 'Mimo Digital' } },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: `${productionBase}/` },
          { '@type': 'ListItem', position: 2, name: 'Catálogo', item: `${productionBase}/catalogo` },
          { '@type': 'ListItem', position: 3, name: product.name, item: canonical },
        ],
      },
    ],
  };
  const substitutions = {
    '{{TITLE}}': htmlEscape(title), '{{DESCRIPTION}}': htmlEscape(seoDescription), '{{CANONICAL}}': canonical,
    '{{IMAGE_PRELOAD}}': imagePreload,
    '{{IMAGE}}': `${productionBase}/${htmlEscape(product.image)}`, '{{HEADER}}': productHeader,
    '{{IMAGE_ALT}}': htmlEscape(product.imageAlt || product.name),
    '{{CATEGORY}}': htmlEscape(productCategoryLabels[product.category] || product.category), '{{NAME}}': htmlEscape(product.name),
    '{{PRICE}}': htmlEscape(money(product.price)), '{{DESCRIPTION_HTML}}': htmlEscape(shortDescription.trim()), '{{TAGLINE}}': tagline, '{{GALLERY}}': gallery,
    '{{PREVIEW_BUTTON}}': previewButton, '{{VIEWER}}': viewer, '{{ABOUT}}': about, '{{CREDITS}}': credits,
    '{{CONTENTS}}': contents, '{{FORMAT}}': format, '{{DELIVERY}}': delivery, '{{USAGE}}': usage, '{{RELATED}}': relatedHtml,
    '{{CHECKOUT}}': htmlEscape(checkout.href), '{{ID}}': htmlEscape(product.id), '{{FOOTER}}': productFooter, '{{RELATED_TOOL}}': relatedTool,
    '{{SCHEMA}}': jsonEscape(productSchema), '{{DIGITAL_FORMAT}}': product.format?.toLowerCase().includes('pdf') ? 'PDF digital' : 'Produto digital',
  };
  let document = productPageTemplate;
  for (const [token, value] of Object.entries(substitutions)) document = document.replaceAll(token, value);
  if (/\{\{[A-Z_]+\}\}/.test(document)) fail(`unresolved product template token for ${product.id}`);
  if (!document.includes(product.name) || !document.includes(product.price.toFixed(2)) || !document.includes(product.checkoutUrl)) fail(`product ${product.id} is missing data in its initial HTML`);
  productPageDocuments.set(outputPath, document);
}

function parseJsonLd(html, page) {
  return [...html.matchAll(/<script\b([^>]*)type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map(([, , json]) => {
    try { return JSON.parse(json); } catch { fail(`${page} contains invalid JSON-LD`); }
  });
}
function schemaTypes(blocks) {
  return blocks.flatMap((block) => block['@graph'] ?? [block]).map((entry) => entry?.['@type']).flat();
}
const homeSchemas = parseJsonLd(homepageHtml, 'index.html');
const homeTypes = schemaTypes(homeSchemas);
if (!homeTypes.includes('Organization') || !homeTypes.includes('WebSite')) fail('index.html must include Organization and WebSite structured data');
const homeGraph = homeSchemas.flatMap((block) => block['@graph'] ?? [block]);
const mimoOrganization = homeGraph.find((entry) => entry['@type'] === 'Organization');
const mimoWebsite = homeGraph.find((entry) => entry['@type'] === 'WebSite');
if (mimoOrganization?.name !== 'Mimo Digital' || mimoOrganization?.url !== `${productionBase}/` ||
    !mimoOrganization?.logo?.url || !mimoOrganization?.sameAs?.includes('https://www.instagram.com/mimodigital.studio/') ||
    mimoWebsite?.url !== `${productionBase}/` || mimoWebsite?.publisher?.['@id'] !== mimoOrganization?.['@id']) {
  fail('Organization and WebSite structured data must use the confirmed Mimo Digital identity and links');
}
for (const [outputPath, canonical, product] of dynamicCanonicalPages) {
  const html = productPageDocuments.get(outputPath);
  assertSeoMetadata(html, outputPath, canonical);
  const pageTitle = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1].replace(/<[^>]+>/g, '').trim();
  const pageDescription = html.match(/<meta\b[^>]*name="description"[^>]*content="([^"]*)"/i)?.[1]?.trim();
  if (titlesSeen.has(pageTitle) || descriptionsSeen.has(pageDescription)) fail(`${outputPath} duplicates public SEO metadata`);
  titlesSeen.add(pageTitle);
  descriptionsSeen.add(pageDescription);
  const blocks = parseJsonLd(html, outputPath);
  const entries = blocks.flatMap((block) => block['@graph'] ?? [block]);
  const schemaProduct = entries.find((entry) => entry['@type'] === 'Product');
  const offer = schemaProduct?.offers;
  const breadcrumb = entries.find((entry) => entry['@type'] === 'BreadcrumbList');
  if (schemaProduct?.name !== product.name || schemaProduct?.description !== (product.fullDescription || product.description || product.shortDescription) ||
      offer?.price !== product.price.toFixed(2) || offer?.priceCurrency !== 'BRL' || offer?.url !== product.checkoutUrl ||
      offer?.availability !== 'https://schema.org/InStock' || offer?.seller?.name !== 'Mimo Digital' ||
      schemaProduct?.creator?.name !== 'Carolina Garcez' || schemaProduct?.manufacturer?.name !== 'Vira Mato — Estúdio Criativo' ||
      !breadcrumb || breadcrumb.itemListElement?.length !== 3 ||
      entries.some((entry) => ['AggregateRating', 'Review'].includes(entry['@type']))) {
    fail(`Product, Offer or BreadcrumbList structured data does not match confirmed catalog information for ${product.id}`);
  }
}
for (const sign of astralSignData.signs) {
  const signPage = `mimo-astral/signos/${sign.slug}/index.html`;
  const entries = parseJsonLd(readSource(signPage), signPage).flatMap((block) => block['@graph'] ?? [block]);
  const breadcrumb = entries.find((entry) => entry['@type'] === 'BreadcrumbList');
  const items = breadcrumb?.itemListElement ?? [];
  if (items.length !== 3 || items[0].item !== `${productionBase}/mimo-astral/` ||
      items[1].item !== `${productionBase}/mimo-astral/signos/` ||
      items[2].item !== `${productionBase}/mimo-astral/signos/${sign.slug}/` ||
      items[2].name !== sign.name || entries.some((entry) => entry['@type'] === 'Offer')) {
    fail(`${signPage} must have a matching visible breadcrumb and no commercial offer schema`);
  }
}

const catalogHtml = readSource('catalogo.html');
const sitemapText = readSource('sitemap.xml');
if (routes.get('/catalogo') !== 'catalogo.html' ||
    !catalogHtml.includes('data-category="cartoes-digitais"') ||
    !homepageConfig.categories.some((category) => category.id === 'cartoes-digitais')) {
  fail('the cartoes-digitais category must be reachable through the catalog route and homepage category config');
}

if (!/^<\?xml\s+version="1\.0"\s+encoding="UTF-8"\?>\s*<urlset\b[\s\S]*<\/urlset>\s*$/i.test(sitemapText)) {
  fail('sitemap.xml has an invalid XML document structure');
}
const robotsText = readSource('robots.txt');
const robotsSitemaps = [...robotsText.matchAll(/^\s*Sitemap:\s*(\S+)\s*$/gim)].map(([, sitemapUrl]) => sitemapUrl);
if (robotsSitemaps.length !== 1 || robotsSitemaps[0] !== `${productionBase}/sitemap.xml` ||
    !/^\s*User-agent:\s*\*\s*$/im.test(robotsText) || !/^\s*Allow:\s*\/\s*$/im.test(robotsText)) {
  fail('robots.txt must reference the production sitemap URL');
}
const sitemapCanonicalUrls = [
  ...[...canonicalPages.entries()]
    .filter(([page]) => !/\bnoindex\b/i.test(readSource(page).match(/<meta\b[^>]*name="robots"[^>]*content="([^"]+)"/i)?.[1] ?? ''))
    .map(([, canonical]) => canonical),
  ...dynamicCanonicalPages.map(([, canonical]) => canonical),
].sort();
if (new Set(sitemapCanonicalUrls).size !== sitemapCanonicalUrls.length) fail('public canonical URLs must be unique before sitemap generation');
const sourceSitemapUrls = [...sitemapText.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url).sort();
if (sourceSitemapUrls.length !== sitemapCanonicalUrls.length || sourceSitemapUrls.some((url, index) => url !== sitemapCanonicalUrls[index])) {
  fail('source sitemap.xml must match all canonical, indexable pages and published product pages');
}
const astralIndexableRoutes = ['/mimo-astral/', '/mimo-astral/signos/', ...astralSignData.signs.map((sign) => `/mimo-astral/signos/${sign.slug}/`)];
for (const route of astralIndexableRoutes) {
  if (!sitemapCanonicalUrls.includes(`${productionBase}${route}`)) fail(`public Mimo Astral route is missing from the generated sitemap: ${route}`);
}

const notFound = readSource('404.html');
if (!/<meta\b[^>]*name="robots"[^>]*content="noindex,follow"/i.test(notFound) || /<link\b[^>]*\brel="canonical"/i.test(notFound)) {
  fail('404.html must be noindex and must not declare a canonical URL');
}

const index = homepageHtml;
const headers = readSource('_headers');
const inlineScripts = [...index.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter(([, attributes]) => !/\bsrc\s*=/i.test(attributes))
  .filter(([, attributes]) => !/\btype\s*=\s*["']application\/ld\+json["']/i.test(attributes))
  .map(([, , contents]) => contents);
if (!inlineScripts.length) fail('no inline scripts were found for CSP validation');
const cspPolicies = [...headers.matchAll(/^\s*Content-Security-Policy:\s*([^\r\n]+)/gim)]
  .map(([, policy]) => policy);
if (!cspPolicies.length) fail('Content-Security-Policy header is missing');
const hashesForScript = inlineScripts.map((contents) => new Set(
  ['sha256', 'sha384', 'sha512'].map((algorithm) =>
    `${algorithm}-${createHash(algorithm).update(contents.replace(/\r\n?/g, '\n'), 'utf8').digest('base64')}`),
));
for (const [policyIndex, policy] of cspPolicies.entries()) {
  const scriptSource = policy.split(';').map((directive) => directive.trim())
    .find((directive) => /^script-src\s/i.test(directive));
  if (!scriptSource) fail(`CSP policy ${policyIndex + 1} has no script-src directive`);
  const declaredHashes = [...scriptSource.matchAll(/'(sha(?:256|384|512)-[A-Za-z0-9+/=]+)'/gi)]
    .map(([, hash]) => hash);
  const expectedHashes = new Set(hashesForScript.flatMap((hashes) => [...hashes]));
  for (const [scriptIndex, hashes] of hashesForScript.entries()) {
    if (!declaredHashes.some((hash) => hashes.has(hash))) {
      fail(`CSP hash does not match inline script ${scriptIndex + 1} in index.html`);
    }
  }
  const staleHashes = declaredHashes.filter((hash) => !expectedHashes.has(hash));
  if (staleHashes.length) fail(`CSP policy ${policyIndex + 1} contains an unused script hash`);
}
for (const origin of ['https://sibforms.com', 'https://6d12f250.sibforms.com', 'https://fonts.googleapis.com', 'https://fonts.gstatic.com']) {
  if (!headers.includes(origin)) fail(`CSP is missing a used integration origin: ${origin}`);
}
if (/\b(?:unsafe-inline|unsafe-eval|immutable)\b/i.test(headers)) {
  fail('CSP/cache policy contains a broad directive or long-lived immutable caching');
}
if (/^\s*Cache-Control\s*:/im.test(headers)) {
  fail('use Cloudflare Pages default revalidation cache headers; this project does not fingerprint asset names');
}

function resolveLocalReference(fromFile, rawUrl) {
  const url = rawUrl.trim();
  if (!url || url.startsWith('#') || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(url)) return null;
  const pagePath = fromFile.endsWith('.html')
    ? (fromFile === '404.html' ? '/__404__' : `/${fromFile === 'index.html' ? '' : fromFile.replace(/\.html$/, '')}`)
    : `/${fromFile}`;
  let resolved;
  try { resolved = new URL(url, `https://mimo-shop.pages.dev${pagePath}`); } catch { return `${fromFile}: malformed URL ${url}`; }
  if (resolved.origin !== productionBase) return null;
  let relative = decodeURIComponent(resolved.pathname).replace(/^\//, '');
  relative = routes.get(`/${relative}`) ?? dynamicRoutes.get(resolved.pathname) ?? relative;
  if (!relative && resolved.pathname === '/') relative = 'index.html';
  if (!path.extname(relative)) relative = routes.get(`/${relative}`) ?? `${relative}.html`;
  return publishedOutputPaths.has(relative) ? null : `${fromFile}: missing ${url} (resolves to ${relative})`;
}

function collectMarkupReferences(html) {
  const references = [];
  for (const match of html.matchAll(/\b(?:src|href|action)=['"]([^'"]+)['"]/gi)) references.push(match[1]);
  for (const match of html.matchAll(/\b(?:srcset|imagesrcset)=['"]([^'"]+)['"]/gi)) {
    for (const entry of match[1].split(',')) references.push(entry.trim().split(/\s+/)[0]);
  }
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = match[0];
    if (!/\b(?:property|name)="(?:og:image|twitter:image)"/i.test(tag)) continue;
    const content = tag.match(/\bcontent="([^"]+)"/i)?.[1];
    if (content) references.push(content);
  }
  return references;
}

function resolveHtmlDocument(relativePath) {
  return productPageDocuments.get(relativePath) ?? (files.includes(relativePath) && relativePath.endsWith('.html') ? readSource(relativePath) : null);
}

function validateInternalAnchors(fromFile, html) {
  const sourceCanonical = canonicalPages.get(fromFile) ?? dynamicCanonicalPages.find(([page]) => page === fromFile)?.[1];
  if (!sourceCanonical) return [];
  const errors = [];
  for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>/gi)) {
    const rawUrl = match[1];
    if (!rawUrl || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(rawUrl)) continue;
    let targetUrl;
    try { targetUrl = new URL(rawUrl, sourceCanonical); } catch { continue; }
    if (targetUrl.origin !== productionBase || !targetUrl.hash) continue;
    let relative = routes.get(targetUrl.pathname) ?? dynamicRoutes.get(targetUrl.pathname);
    if (!relative) {
      relative = decodeURIComponent(targetUrl.pathname).replace(/^\//, '');
      if (!path.extname(relative)) relative = `${relative.replace(/\/$/, '')}/index.html`;
    }
    const destination = resolveHtmlDocument(relative);
    if (!destination) {
      errors.push(`${fromFile}: anchor link ${rawUrl} points to a missing public page`);
      continue;
    }
    const fragment = decodeURIComponent(targetUrl.hash.slice(1));
    const hasId = [...destination.matchAll(/\bid="([^"]+)"/gi)].some(([, id]) => id === fragment) ||
      [...destination.matchAll(/\bname="([^"]+)"/gi)].some(([, name]) => name === fragment);
    if (!hasId) errors.push(`${fromFile}: anchor ${rawUrl} does not match an ID on its destination page`);
  }
  return errors;
}

const referenceErrors = [];
for (const page of [...canonicalPages.keys(), '404.html']) {
  const html = readSource(page);
  for (const reference of collectMarkupReferences(html)) {
    const error = resolveLocalReference(page, reference);
    if (error) referenceErrors.push(error);
  }
  referenceErrors.push(...validateInternalAnchors(page, html));
}
for (const [page, html] of productPageDocuments) {
  for (const reference of collectMarkupReferences(html)) {
    const error = resolveLocalReference(page, reference);
    if (error) referenceErrors.push(error);
  }
  referenceErrors.push(...validateInternalAnchors(page, html));
}
for (const cssFile of ['css/styles.css', 'css/tokens.css', 'css/homepage-v2.css']) {
  const css = readSource(cssFile);
  for (const match of css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
    const error = resolveLocalReference(cssFile, match[1]);
    if (error) referenceErrors.push(error);
  }
}
if (referenceErrors.length) fail(`broken local references: ${referenceErrors.join('; ')}`);

const redirectRules = readSource('_redirects').split(/\r?\n/)
  .map((line) => line.trim().split(/\s+/)).filter((parts) => parts.length >= 2 && !parts[0].startsWith('#'));
for (const [, target] of redirectRules) {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) continue;
  let targetPath;
  try { targetPath = new URL(target, productionBase).pathname; } catch { fail(`redirect target ${target} is malformed`); }
  let targetFile = decodeURIComponent(targetPath).replace(/^\//, '');
  targetFile = routes.get(targetPath) ?? targetFile;
  if (!path.extname(targetFile)) targetFile = routes.get(targetPath) ?? `${targetFile}.html`;
  if (!files.includes(targetFile)) fail(`redirect target ${target} does not exist in the published allowlist`);
}

const publicProducts = products
  .filter((product) => product.status !== 'draft')
  .map((product) => {
    const publicFields = new Set([
      'id', 'name', 'collection', 'shortDescription', 'description', 'fullDescription', 'category', 'subcategory',
      'image', 'imageAlt', 'previewImages', 'kitContents', 'price', 'format', 'dimensions', 'pageCount',
      'fileCount', 'printInstructions', 'deliveryMethod', 'usageLicense', 'tagline', 'status', 'featured', 'purchaseEnabled',
    ]);
    const publicProduct = Object.fromEntries(Object.entries(product).filter(([key]) => publicFields.has(key)));
    if (product.status === 'published' && product.purchaseEnabled === true) publicProduct.checkoutUrl = product.checkoutUrl;
    return publicProduct;
  });
if (products.length !== 17 || products.filter((product) => product.status === 'published' && product.purchaseEnabled === true).length !== 17 ||
    products.filter((product) => product.status === 'draft').length !== 0 || publicProducts.length !== 17) {
  fail('the internal and public catalogs must contain all 17 products');
}
for (const product of publicProducts) {
  if (product.status === 'coming-soon' && Object.hasOwn(product, 'checkoutUrl')) fail(`coming-soon product ${product.id} must not publish a checkout URL`);
  if (product.status === 'published' && product.purchaseEnabled === true && !product.checkoutUrl) fail(`published product ${product.id} is missing its checkout URL`);
}

const catalogCategoryNames = {
  'cartoes-digitais': 'Cartões digitais',
  'livros-colorir': 'Livros de colorir',
  'livros-infantis': 'Livros infantis',
  'calendarios-organizacao': 'Calendários pôster',
  'calendarios-mesa': 'Calendários de mesa',
  'planners-organizacao': 'Planners e organização',
  personalizados: 'Personalizados',
};
const catalogImageOverrides = {
  'mimo-organiza-minha-vida-em-ordem': 'assets/images/products/planners/catalog-minha-vida-em-ordem-square.webp',
  'calendario-mesa-2027-universo-mistico': 'assets/images/products/calendars/catalog-calendario-mesa-universo-mistico-2027-square.webp',
};
const catalogCardsHtml = publicProducts
  .filter((product) => ['published', 'coming-soon'].includes(product.status))
  .reverse()
  .map((product, index) => {
    const url = `/produtos/${encodeURIComponent(product.id)}/`;
    const category = htmlEscape(product.collection || [catalogCategoryNames[product.category] || product.category,
      ...(product.subcategory ? [product.subcategory === 'antiestresse' ? 'Adulto' : product.subcategory === 'infantil' ? 'Infantil' : product.subcategory] : [])].join(' · '));
    const catalogImage = catalogImageOverrides[product.id] || product.image;
    const base = catalogImage.replace(/^assets\/images\//, '').replace(/\.[^.]+$/, '');
    const directory = path.posix.dirname(base);
    const filename = path.posix.basename(base);
    const variants = [320, 480, 640, 768]
      .map((width) => `assets/images/${directory}/optimized/${filename}-${width}.webp`)
      .filter((variant) => files.includes(variant) && hasExactSourcePath(variant));
    const imageSizes = catalogImageOverrides[product.id]
      ? '(max-width: 380px) 88vw, (max-width: 560px) 42vw, (max-width: 759px) 44vw, (max-width: 1280px) 30vw, 22vw'
      : '(max-width: 560px) 88vw, (max-width: 900px) 44vw, (max-width: 1280px) 30vw, 23vw';
    const source = variants.length
      ? `<source type="image/webp" srcset="${variants.map((variant) => `/${variant} ${variant.match(/-(\d+)\.webp$/)[1]}w`).join(', ')}" sizes="${imageSizes}">`
      : '';
    const dimensions = catalogImageOverrides[product.id] ? { width: 640, height: 640 } : validateProductImage(product.image, product.id);
    const image = `<picture>${source}<img src="/${htmlEscape(catalogImage)}" alt="${htmlEscape(product.imageAlt || product.name)}" width="${dimensions.width}" height="${dimensions.height}" loading="${index === 0 ? 'eager' : 'lazy'}" decoding="async"${index === 0 ? ' fetchpriority="high"' : ''}></picture>`;
    const media = product.status === 'published'
      ? `<a class="editorial-product-image-link" href="${url}" aria-label="Ver ${htmlEscape(product.name)}">${image}</a>`
      : image;
    const title = product.status === 'published'
      ? `<a href="${url}">${htmlEscape(product.name)}</a>`
      : htmlEscape(product.name);
    const description = typeof product.shortDescription === 'string' && product.shortDescription.trim()
      ? `<p class="editorial-product-description">${htmlEscape(product.shortDescription.trim())}</p>`
      : '';
    const status = product.status === 'coming-soon' ? 'Em breve' : 'Disponível';
    const action = product.status === 'published' && product.purchaseEnabled === true
      ? `<div class="editorial-product-actions"><a class="editorial-product-action" href="${url}" data-mimo-touchpoint="catalog" data-mimo-campaign="${htmlEscape(product.id)}">Ver produto</a><a class="editorial-product-buy" href="${htmlEscape(product.checkoutUrl)}" data-mimo-buy data-product-id="${htmlEscape(product.id)}" data-mimo-placement="catalog" data-mimo-campaign="${htmlEscape(product.id)}" target="_blank" rel="noopener noreferrer">Comprar</a></div>`
      : '<button class="editorial-product-action" type="button" disabled>Em breve</button>';
    return `<article class="editorial-product-card catalog-card" data-product-id="${htmlEscape(product.id)}"><figure class="editorial-product-media">${media}</figure><div class="editorial-product-copy"><p class="editorial-product-eyebrow">${category}</p><h2 class="editorial-product-title">${title}</h2>${description}<div class="editorial-product-bottom"><div class="editorial-product-meta"><p class="editorial-product-price">${money(product.price)}</p><span class="editorial-product-status${product.status === 'coming-soon' ? ' is-coming-soon' : ''}">${status}</span></div>${action}</div></div></article>`;
  }).join('');
const catalogCardsMarker = '<section id="catalog-grid" class="catalog-grid" aria-label="Produtos do catálogo" aria-live="polite"></section>';
const catalogSource = readSource('catalogo.html');
if (!catalogSource.includes(catalogCardsMarker)) fail('catalog markup is missing the static catalog card insertion point');
const catalogPageWithCards = catalogSource.replace(catalogCardsMarker,
  `<section id="catalog-grid" class="catalog-grid" aria-label="Produtos do catálogo" aria-live="polite" aria-busy="false">${catalogCardsHtml}</section>`);

if (!customOutput && output !== path.join(root, 'public')) fail('refusing to clean an unexpected output directory');
if (!customOutput || (replaceTemporaryBuild && output === path.join(root, 'dist'))) {
  rmSync(output, { recursive: true, force: true });
}
mkdirSync(output, { recursive: true });
for (const relativePath of files) {
  const destination = path.join(output, relativePath);
  mkdirSync(path.dirname(destination), { recursive: true });
  if (relativePath === 'data/products.json') writeFileSync(destination, `${JSON.stringify(publicProducts, null, 2)}\n`);
  else if (relativePath === 'catalogo.html') writeFileSync(destination, withSharedFooter(catalogPageWithCards));
  else if (relativePath.endsWith('.html') && !relativePath.startsWith('mimo-astral/')) writeFileSync(destination, withSharedFooter(withInstitutionalShell(readSource(relativePath), relativePath)));
  else writeFileSync(destination, readFileSync(sourcePath(relativePath)));
}
for (const [relativePath, document] of productPageDocuments) {
  const destination = path.join(output, relativePath);
  mkdirSync(path.dirname(destination), { recursive: true });
  writeFileSync(destination, document);
}
const generatedSitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapCanonicalUrls.map((canonical) => `  <url><loc>${canonical.replace(/&/g, '&amp;')}</loc></url>`).join('\n')}\n</urlset>\n`;
const generatedSitemapUrls = [...generatedSitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url).sort();
if (generatedSitemapUrls.length !== sitemapCanonicalUrls.length || generatedSitemapUrls.some((url, index) => url !== sitemapCanonicalUrls[index]) ||
    generatedSitemapUrls.some((url) => new URL(url).origin !== productionBase)) {
  fail('generated sitemap contains URLs outside the public canonical pages and published products');
}
writeFileSync(path.join(output, 'sitemap.xml'), generatedSitemap);

const actualOutput = listFiles(output);
const expectedOutput = [...files, ...productPageDocuments.keys()].sort();
if (actualOutput.length !== expectedOutput.length || actualOutput.some((file, index) => file !== expectedOutput[index])) {
  fail(`generated output does not match the publication allowlist (missing: ${expectedOutput.filter((file) => !actualOutput.includes(file)).join(', ') || 'none'}; extra: ${actualOutput.filter((file) => !expectedOutput.includes(file)).join(', ') || 'none'})`);
}

const internalFiles = actualOutput.filter((file) =>
  /^(?:DEPLOYMENT\.md|\.env(?:\.|$)|\.dev\.vars|auditoria-mimo\/|backups\/|artifacts\/|docs\/|emails\/|private-delivery\/|customer-data\/|contact-exports\/|contacts\/|exports\/|scripts\/|tests\/|node_modules\/|mimo-astral\/referencias_mimo_astral\/)/i.test(file) ||
  /(?:^|\/)\.git(?:\/|$)/i.test(file));
if (internalFiles.length) fail(`internal files must never be published: ${internalFiles.join(', ')}`);

const privateProductFiles = actualOutput.filter((file) => /\.(?:pdf|zip|7z|rar)$/i.test(file));
if (privateProductFiles.length) fail(`private product documents or archives must never be published: ${privateProductFiles.join(', ')}`);
for (const file of actualOutput) {
  const fullPath = path.join(output, file);
  if (hasPrivateProductArchiveSignature(fullPath)) fail(`private PDF or ZIP payload detected in public output: ${file}`);
  if (!/\.(?:html|json|xml|txt|js|css)$/i.test(file)) continue;
  const text = readFileSync(fullPath, 'utf8');
  if (/(?:href|src)\s*=\s*["'][^"']+\.(?:pdf|zip|7z|rar)(?:[?#][^"']*)?["']/i.test(text) ||
      /data:application\/(?:pdf|zip|x-7z-compressed|x-rar-compressed);base64,/i.test(text) ||
      /(?:^|[^A-Za-z0-9+/])(?:JVBERi0x|UEsDB[A-Za-z0-9+/]{8,})/.test(text)) {
    fail(`a public file links to or embeds a private product document: ${file}`);
  }
}

console.log(`Built and validated ${files.length} allowlisted files into ${output}`);
