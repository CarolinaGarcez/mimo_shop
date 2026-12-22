import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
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
  'assets/images/brand/mimo/principal.webp',
  'assets/images/products/cards/natal-em-aquarela-mockup.webp',
  'assets/images/products/cards/natal-em-aquarela-preview.webp',
  'assets/images/products/cards/natal-biscoitinhos-mockup.webp',
  'assets/images/products/cards/natal-biscoitinhos-preview.webp',
  'assets/images/products/cards/natal-13-esperanca-mockup.webp',
  'assets/images/products/cards/natal-13-esperanca-preview.webp',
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
  'assets/images/brand/mimo/optimized/logo1-320.webp',
  'assets/images/brand/mimo/optimized/logo1-480.webp',
  'assets/images/brand/mimo/optimized/logo1-640.webp',
  'assets/images/eu/carol.webp',
  'assets/images/products/calendars/optimized/calendario-alma-praiana-2027-320.webp',
  'assets/images/products/calendars/optimized/calendario-alma-praiana-2027-640.webp',
  'assets/images/products/calendars/optimized/calendario-alma-praiana-2027-960.webp',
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
  'assets/images/products/cards/optimized/natal-13-esperanca-mockup-320.webp',
  'assets/images/products/cards/optimized/natal-13-esperanca-mockup-640.webp',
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
const responsiveProductImages = [...new Set(productImageRecords.map((product) => product?.image).filter(Boolean))]
  .flatMap((image) => {
    const base = image.replace(/^assets\/images\//, '').replace(/\.[^.]+$/, '');
    const directory = base.slice(0, base.lastIndexOf('/'));
    const filename = base.slice(base.lastIndexOf('/') + 1);
    return responsiveWidths.map((width) => `assets/images/${directory}/optimized/${filename}-${width}.webp`);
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

function readSource(relativePath) {
  return readFileSync(sourcePath(relativePath), 'utf8');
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
for (const campaign of campaigns) {
  const campaignImages = Array.isArray(campaign?.images)
    ? campaign.images.map((image) => image?.src)
    : [campaign?.image];
  if (!campaign || typeof campaign.id !== 'string' || typeof campaign.title !== 'string' ||
      !campaignImages.length || campaignImages.some((image) => typeof image !== 'string') || !Array.isArray(campaign.benefits) ||
      typeof campaign.buttonHref !== 'string' || !campaign.buttonHref.startsWith('/catalogo')) {
    fail('every campaign must provide an id, title, at least one image, benefits and a catalog destination');
  }
  for (const image of campaignImages) {
    if (!/^assets\/images\/products\/[A-Za-z0-9._/-]+$/.test(image) ||
        !hasExactSourcePath(image)) {
      fail(`campaign image for ${campaign.id} must point to an existing asset included in the publication allowlist`);
    }
  }
  if (campaign.themes !== undefined && (!Array.isArray(campaign.themes) || campaign.themes.some((theme) => typeof theme !== 'string' || !theme.trim()))) {
    fail(`themes for ${campaign.id} must be a list of non-empty labels`);
  }
}

let products;
try {
  products = JSON.parse(readSource('data/products.json'));
} catch {
  fail('data/products.json is not valid JSON');
}
if (!Array.isArray(products) || products.length < 10) fail('data/products.json must contain at least the ten approved products');
const productIds = new Set();

// Product image paths are assigned dynamically by the homepage and catalog.
// Validate every record so adding a product cannot silently publish a missing
// or unapproved asset.
for (const product of products) {
  if (!product || typeof product !== 'object') fail('every product record must be an object');
  if (typeof product.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.id) || productIds.has(product.id)) fail(`product id ${product.id ?? 'unknown'} must be unique and URL-safe`);
  productIds.add(product.id);
  for (const field of ['dimensions', 'printInstructions', 'deliveryMethod', 'usageLicense']) {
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
  }
}

const expectedProducts = new Map([
  ['natal-em-aquarela', { name: 'Kit Natal em Aquarela \u2014 10 Cart\u00f5es Digitais', price: 14.9, category: 'cartoes-digitais', subcategory: 'natal', checkoutUrl: 'https://pay.kiwify.com.br/uiqNrZi' }],
  ['os-biscoitos', { name: 'Kit Natal Biscoitinhos \u2014 10 Cart\u00f5es Digitais', price: 14.9, category: 'cartoes-digitais', subcategory: 'natal', checkoutUrl: 'https://pay.kiwify.com.br/8NNTQpx' }],
  ['kit-13', { name: 'Kit Natal 13 esperan\u00e7a \u2014 10 Cart\u00f5es Digitais', price: 14.9, category: 'cartoes-digitais', subcategory: 'natal', checkoutUrl: 'https://pay.kiwify.com.br/VO93vv0' }],
  ['a-luz-do-primeiro-natal', { name: 'Kit Natal A Luz do Primeiro Natal \u2014 10 Cart\u00f5es Digitais', price: 14.9, category: 'cartoes-digitais', subcategory: 'natal', checkoutUrl: 'https://pay.kiwify.com.br/iVHpCQc' }],
  ['mulheres-tecnologia', { name: 'Mulheres que Coloriram a Tecnologia \u2014 Livro de Colorir Educativo', price: 19.9, category: 'livros-colorir', subcategory: 'infantil', checkoutUrl: 'https://pay.kiwify.com.br/nAochtS', image: 'assets/images/products/coloring-books/mulheres-tecnologia-mockup.webp' }],
  ['jardim-cosmico', { name: 'Jardim C\u00f3smico \u2014 Livro de Colorir para Adultos', price: 14.9, category: 'livros-colorir', subcategory: 'antiestresse', checkoutUrl: 'https://pay.kiwify.com.br/eo73Ptj' }],
  ['natal-das-pequenas-coisas', { name: 'O Natal das Pequenas Coisas \u2014 Livro de Colorir com Hist\u00f3ria', price: 14.9, category: 'livros-colorir', subcategory: 'infantil', checkoutUrl: 'https://pay.kiwify.com.br/8KzU6kb' }],
  ['calendario-poster-2027-brasilidades', { name: 'Calend\u00e1rio P\u00f4ster 2027 \u2014 Brasilidades', price: 9.9, category: 'calendarios-organizacao', checkoutUrl: 'https://pay.kiwify.com.br/bLpKxSS' }],
  ['calendario-poster-2027-alma-praiana', { name: 'Calend\u00e1rio P\u00f4ster 2027 \u2014 Alma Praiana', price: 9.9, category: 'calendarios-organizacao', checkoutUrl: 'https://pay.kiwify.com.br/xciZ379' }],
  ['calendario-poster-2027-universo-mistico', { name: 'Calend\u00e1rio P\u00f4ster 2027 \u2014 Universo M\u00edstico', price: 9.9, category: 'calendarios-organizacao', checkoutUrl: 'https://pay.kiwify.com.br/74oKUjM' }],
]);
for (const [id, expected] of expectedProducts) {
  const matches = products.filter((product) => product?.id === id);
  if (matches.length !== 1) fail(`expected one product record for ${id}`);
  const [product] = matches;
  const cards = (product.kitContents ?? []).join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (product.name !== expected.name || product.category !== expected.category ||
      (expected.subcategory && product.subcategory !== expected.subcategory) || product.checkoutUrl !== expected.checkoutUrl ||
      product.purchaseEnabled !== true || product.price !== expected.price ||
      (expected.image && product.image !== expected.image)) {
    fail(`price, category, subcategory, checkout and enabled purchase state must match the approved data for ${id}`);
  }
  if (typeof product.image !== 'string' || !Array.isArray(product.previewImages)) {
    fail(`image and previewImages fields for ${id} must use the published product schema`);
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
for (const scriptFile of ['js/store/catalog/catalog.js', 'js/main.js', 'js/store/products/product-data.js']) {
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
  if ([...html.matchAll(/<title\b[^>]*>[\s\S]*?<\/title>/gi)].length !== 1) fail(`${page} must have one page title`);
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
  const canonicalMatch = html.match(/<link\b[^>]*\brel="canonical"[^>]*\bhref="([^"]+)"/i);
  if (canonicalMatch?.[1] !== canonical) fail(`canonical URL is missing or inconsistent in ${page}`);
  if (metaContent('og:url') !== canonical) fail(`og:url does not match the canonical URL in ${page}`);
}

for (const [page, canonical] of canonicalPages) assertSeoMetadata(readSource(page), page, canonical);

const productPageTemplate = readSource('templates/product-page.html');
const homepageHtml = readSource('index.html');
const productPages = products.filter((product) => product.status === 'published' && product.purchaseEnabled === true && typeof product.checkoutUrl === 'string' && product.checkoutUrl);
if (productPages.length < 10) fail('the ten approved products with enabled purchases are required');
const dynamicCanonicalPages = productPages.map((product) => [
  `produtos/${product.id}/index.html`, `${productionBase}/produtos/${product.id}/`, product,
]);
const dynamicRoutes = new Map(dynamicCanonicalPages.map(([page, , product]) => [`/produtos/${product.id}/`, page]));
const publishedOutputPaths = new Set([...files, ...dynamicCanonicalPages.map(([page]) => page)]);
const staticPageShell = homepageHtml;
const headerStart = staticPageShell.indexOf('<header class="site-header home-header">');
const headerEnd = staticPageShell.indexOf('</header>', headerStart) + '</header>'.length;
const footerStart = staticPageShell.indexOf('<footer id="contato" class="site-footer footer-v2">');
const footerEnd = staticPageShell.indexOf('</footer>', footerStart) + '</footer>'.length;
if (headerStart < 0 || headerEnd < '</header>'.length || footerStart < 0 || footerEnd < '</footer>'.length) fail('approved homepage header/footer could not be reused for product pages');
const productHeader = staticPageShell.slice(headerStart, headerEnd).replace(/href="#([^\"]+)"/g, 'href="/#$1"').replace(/src="assets\//g, 'src="/assets/');
const productFooter = staticPageShell.slice(footerStart, footerEnd).replace(/href="#([^\"]+)"/g, 'href="/#$1"').replace(/src="assets\//g, 'src="/assets/');
const htmlEscape = (value) => String(value ?? '').replace(/[&<>\"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const jsonEscape = (value) => JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
const money = (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
const productCategoryLabels = { 'cartoes-digitais': 'Cartões digitais', 'livros-colorir': 'Livros de colorir', 'calendarios-organizacao': 'Calendários e organização', personalizados: 'Personalizados' };
const productPageDocuments = new Map();
for (const [outputPath, canonical, product] of dynamicCanonicalPages) {
  const description = [product.fullDescription, product.description, product.shortDescription]
    .find((value) => typeof value === 'string' && value.trim());
  if (!description || typeof product.name !== 'string' || typeof product.price !== 'number' || typeof product.image !== 'string' || !product.image) {
    fail(`published product ${product.id} is missing indexable sales information or its main mockup`);
  }
  const galleryPaths = [product.image, ...(product.previewImages ?? [])]
    .filter((imagePath) => typeof imagePath === 'string' && imagePath.trim());
  const gallery = galleryPaths.map((imagePath, index) => {
    const extension = path.extname(imagePath);
    const imageBase = imagePath.slice(0, -extension.length);
    const variants = [320, 640, 960].map((width) => `assets/images/${imageBase.slice('assets/images/'.length)}-${width}.webp`)
      .filter((variant) => files.includes(variant) && hasExactSourcePath(variant));
    const responsiveSource = variants.length
      ? `<source type="image/webp" srcset="${variants.map((variant) => `/${variant} ${variant.match(/-(\d+)\.webp$/)[1]}w`).join(', ')}" sizes="(max-width: 800px) 100vw, 55vw">`
      : '';
    return `<figure class="product-detail-gallery-item${index === 0 ? ' is-primary' : ''}"><picture>${responsiveSource}<img src="/${htmlEscape(imagePath)}" alt="${htmlEscape(index === 0 ? (typeof product.imageAlt === 'string' && product.imageAlt.trim() ? product.imageAlt.trim() : product.name) : `${product.name} — prévia ${index}`)}" ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture><figcaption>${index === 0 ? 'Mockup oficial' : `Prévia ${index}`}</figcaption></figure>`;
  }).join('');
  const kitContents = (product.kitContents ?? []).filter((item) => typeof item === 'string' && item.trim());
  const contents = kitContents.length ? `<section class="product-detail-section"><h2>O que vem no arquivo</h2><ul>${kitContents.map((item) => `<li>${htmlEscape(item.trim())}</li>`).join('')}</ul></section>` : '';
  const fileDetails = [
    typeof product.format === 'string' && product.format.trim() ? product.format.trim() : '',
    typeof product.dimensions === 'string' && product.dimensions.trim() ? `Dimensões: ${product.dimensions.trim()}` : '',
    Number.isInteger(product.pageCount) && product.pageCount > 0 ? `${product.pageCount} páginas` : '',
    Number.isInteger(product.fileCount) && product.fileCount > 0 ? `${product.fileCount} arquivos` : '',
  ].filter(Boolean);
  const format = fileDetails.length ? `<section class="product-detail-section"><h2>Formato, dimensões e arquivos</h2><p>${fileDetails.map(htmlEscape).join(' · ')}</p></section>` : '';
  const related = productPages.filter((other) => other.id !== product.id && other.category === product.category).slice(0, 3);
  const relatedHtml = related.length ? `<section class="product-related" aria-labelledby="product-related-title"><h2 id="product-related-title">Você também pode gostar</h2><div class="product-related-grid">${related.map((other) => `<a class="product-related-card" href="/produtos/${encodeURIComponent(other.id)}/"><img src="/${htmlEscape(other.image)}" alt="" loading="lazy" decoding="async"><span>${htmlEscape(other.name)}</span><strong>${money(other.price)}</strong></a>`).join('')}</div></section>` : '';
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
  const usage = `<section class="product-detail-section"><h2>Orientações de utilização</h2>${printInstructions}${usageLicense}<p>As condições aplicáveis estão nos <a href="/termos">Termos de Uso</a>.</p></section>`;
  const productSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product', name: product.name, description,
        image: galleryPaths.map((imagePath) => `${productionBase}/${imagePath}`),
        brand: { '@type': 'Brand', name: 'Mimo Digital' },
        offers: { '@type': 'Offer', url: checkout.href, priceCurrency: 'BRL', price: product.price.toFixed(2), availability: 'https://schema.org/InStock' },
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
    '{{TITLE}}': htmlEscape(title), '{{DESCRIPTION}}': htmlEscape(description), '{{CANONICAL}}': canonical,
    '{{IMAGE}}': `${productionBase}/${htmlEscape(product.image)}`, '{{HEADER}}': productHeader,
    '{{IMAGE_ALT}}': htmlEscape(product.imageAlt || product.name),
    '{{CATEGORY}}': htmlEscape(productCategoryLabels[product.category] || product.category), '{{NAME}}': htmlEscape(product.name),
    '{{PRICE}}': htmlEscape(money(product.price)), '{{DESCRIPTION_HTML}}': htmlEscape(description), '{{GALLERY}}': gallery,
    '{{CONTENTS}}': contents, '{{FORMAT}}': format, '{{DELIVERY}}': delivery, '{{USAGE}}': usage, '{{RELATED}}': relatedHtml,
    '{{CHECKOUT}}': htmlEscape(checkout.href), '{{ID}}': htmlEscape(product.id), '{{FOOTER}}': productFooter,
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
  const blocks = parseJsonLd(html, outputPath);
  const entries = blocks.flatMap((block) => block['@graph'] ?? [block]);
  const schemaProduct = entries.find((entry) => entry['@type'] === 'Product');
  const offer = schemaProduct?.offers;
  const breadcrumb = entries.find((entry) => entry['@type'] === 'BreadcrumbList');
  if (schemaProduct?.name !== product.name || schemaProduct?.description !== (product.fullDescription || product.description || product.shortDescription) ||
      offer?.price !== product.price.toFixed(2) || offer?.priceCurrency !== 'BRL' || offer?.url !== product.checkoutUrl ||
      offer?.availability !== 'https://schema.org/InStock' || !breadcrumb || breadcrumb.itemListElement?.length !== 3 ||
      entries.some((entry) => ['AggregateRating', 'Review'].includes(entry['@type']))) {
    fail(`Product, Offer or BreadcrumbList structured data does not match confirmed catalog information for ${product.id}`);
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
    .filter(([page]) => !page.startsWith('mimo-astral/'))
    .filter(([page]) => !/\bnoindex\b/i.test(readSource(page).match(/<meta\b[^>]*name="robots"[^>]*content="([^"]+)"/i)?.[1] ?? ''))
    .map(([, canonical]) => canonical),
  ...dynamicCanonicalPages.map(([, canonical]) => canonical),
].sort();
if (new Set(sitemapCanonicalUrls).size !== sitemapCanonicalUrls.length) fail('public canonical URLs must be unique before sitemap generation');
if (sitemapCanonicalUrls.some((url) => new URL(url).pathname.startsWith('/mimo-astral/'))) {
  fail('all Mimo Astral pages must remain out of the production sitemap until launch approval');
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

if (!customOutput && output !== path.join(root, 'public')) fail('refusing to clean an unexpected output directory');
if (!customOutput || (replaceTemporaryBuild && output === path.join(root, 'dist'))) {
  rmSync(output, { recursive: true, force: true });
}
mkdirSync(output, { recursive: true });
for (const relativePath of files) {
  const destination = path.join(output, relativePath);
  mkdirSync(path.dirname(destination), { recursive: true });
  writeFileSync(destination, readFileSync(sourcePath(relativePath)));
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
  /^(?:DEPLOYMENT\.md|\.env(?:\.|$)|\.dev\.vars|auditoria-mimo\/|backups\/|artifacts\/|docs\/|emails\/|scripts\/|tests\/|node_modules\/|mimo-astral\/referencias_mimo_astral\/)/i.test(file) ||
  /(?:^|\/)\.git(?:\/|$)/i.test(file));
if (internalFiles.length) fail(`internal files must never be published: ${internalFiles.join(', ')}`);

console.log(`Built and validated ${files.length} allowlisted files into ${output}`);
