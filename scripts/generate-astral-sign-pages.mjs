import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = JSON.parse(readFileSync(path.join(root, 'src/data/astral/signs/signs.json'), 'utf8'));
const signs = source.signs;
const products = JSON.parse(readFileSync(path.join(root, 'src/data/products.json'), 'utf8'));
const universeProduct = products.find((product) => product.id === 'mimo-astral-livro-de-colorir'
  && product.status === 'published' && product.purchaseEnabled === true
  && Number.isFinite(product.price) && product.image && existsSync(path.join(root, 'src', product.image))
  && typeof product.checkoutUrl === 'string' && product.checkoutUrl);
if (!universeProduct) throw new Error('Published Mimo Astral coloring book not found');
const origin = 'https://mimo-shop.pages.dev';
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const titleFor = (sign) => `${sign.name}: significado simbólico do signo | Mimo Astral`;
const descriptionFor = (sign) => `${sign.name}: ${sign.essence}`.slice(0, 157).trimEnd();
const money = (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
const productImageName = path.posix.basename(universeProduct.image, path.posix.extname(universeProduct.image));
const productImageDirectory = path.posix.dirname(universeProduct.image);
const productImageWidths = [320, 480, 640, 768].filter((width) => existsSync(path.join(root, 'src', productImageDirectory, 'optimized', `${productImageName}-${width}.webp`)));
const productImageSrcset = productImageWidths.map((width) => `/${productImageDirectory}/optimized/${productImageName}-${width}.webp ${width}w`).join(', ');
const signPeriods = ['21 mar \u2013 19 abr','20 abr \u2013 20 mai','21 mai \u2013 20 jun','21 jun \u2013 22 jul','23 jul \u2013 22 ago','23 ago \u2013 22 set','23 set \u2013 22 out','23 out \u2013 21 nov','22 nov \u2013 21 dez','22 dez \u2013 19 jan','20 jan \u2013 18 fev','19 fev \u2013 20 mar'];
const editorialSampleSlugs = new Set(['aries', 'aquario', 'peixes']);

function page(sign, position) {
  const index = signs.indexOf(sign);
  const period = signPeriods[index];
  const previous = signs[(index + signs.length - 1) % signs.length];
  const next = signs[(index + 1) % signs.length];
  const canonical = `${origin}/mimo-astral/signos/${sign.slug}/`;
  const title = titleFor(sign);
  const description = descriptionFor(sign);
  const breadcrumbJson = JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Mimo Astral', item: `${origin}/mimo-astral/` }, { '@type': 'ListItem', position: 2, name: 'Biblioteca zodiacal', item: `${origin}/mimo-astral/signos/` }, { '@type': 'ListItem', position: 3, name: sign.name, item: canonical }] });
  const artwork = `/assets/astral/zodiac/${sign.slug}.webp`;
  const list = (items) => `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
  const rulerSlug = ({ Sol: 'sun', Lua: 'moon', Mercúrio: 'mercurio', 'Vênus': 'venus', Marte: 'marte', 'Júpiter': 'jupiter', Saturno: 'saturno', Urano: 'urano', Netuno: 'netuno', 'Plutão': 'plutao' })[sign.traditionalRuler];
  const rulerIconPath = rulerSlug === 'sun' || rulerSlug === 'moon' ? `${rulerSlug}.webp` : `planet-${rulerSlug}.webp`;
  const interpretation = (label, text) => `<section class="astral-sign-content-section"><h2>${label}</h2><p>${escapeHtml(text)}</p></section>`;
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${canonical}">
  <link rel="icon" type="image/png" href="/assets/astral/favicon.webp">
  <link rel="stylesheet" href="/css/astral/mimo-astral.css">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${origin}/assets/images/brand/mimo/principal.webp">
  <meta property="og:image:alt" content="Mimo Astral — conteúdo simbólico sobre ${escapeHtml(sign.name)}">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${origin}/assets/images/brand/mimo/principal.webp">
  <meta name="twitter:image:alt" content="Mimo Astral — conteúdo simbólico sobre ${escapeHtml(sign.name)}">
  <script type="application/ld+json">${breadcrumbJson}</script>
  <title>${escapeHtml(title)}</title>
</head>
<body class="astral-page astral-sign-page astral-sign-${escapeHtml(sign.slug)}${editorialSampleSlugs.has(sign.slug) ? ` astral-editorial-sample astral-editorial-${escapeHtml(sign.slug)}` : ''}">
  <a class="astral-skip-link" href="#conteudo-signo">Pular para o conteúdo</a>
  <header class="astral-header">
    <a class="astral-brand" href="/mimo-astral/"><img class="astral-brand-logo" src="/assets/astral/logos/mimo-digital-gold.webp" width="782" height="706" alt="Mimo Digital"><span class="astral-brand-divider" aria-hidden="true"></span><span><strong>Mimo Astral</strong><small>Seu universo nas estrelas</small></span></a>
    <nav aria-label="Navegação do Mimo Astral">
      <a href="/mimo-astral/signos/">Biblioteca zodiacal</a>
    </nav>
    <a class="astral-store-link" href="/">Voltar à Mimo Digital</a>
  </header>
  <main id="conteudo-signo" class="astral-main astral-sign-main">
    <nav aria-label="Trilha de navegação" class="astral-sign-breadcrumb"><a href="/mimo-astral/">Mimo Astral</a><span class="astral-breadcrumb-separator" aria-hidden="true">›</span><a href="/mimo-astral/signos/">Biblioteca zodiacal</a><span class="astral-breadcrumb-separator" aria-hidden="true">›</span><span aria-current="page">${escapeHtml(sign.name)}</span></nav>
    <section class="astral-intro astral-sign-hero" aria-labelledby="sign-title">
      <p class="astral-kicker">${escapeHtml(sign.archetype)}</p>
      <h1 id="sign-title"><img class="astral-sign-symbol" src="/assets/astral/symbols/${sign.slug}.webp" width="44" height="44" alt=""> ${escapeHtml(sign.name)}</h1>
      <img class="astral-individual-sign-art" src="${artwork}" width="600" height="800" alt="Ilustração oficial de ${escapeHtml(sign.name)}" fetchpriority="high">
      <img class="astral-sign-constellation" src="/assets/astral/constellations/${sign.slug}.webp" width="220" height="120" alt="Constelação de ${escapeHtml(sign.name)}" loading="lazy" decoding="async">
      <p class="astral-lead">${escapeHtml(sign.essence)}</p>
      <dl class="astral-sign-facts">
        <div><dt>Per\u00edodo aproximado</dt><dd>${period}</dd></div>
        <div><dt>Elemento</dt><dd><img class="astral-fact-icon" src="/assets/astral/symbols/element-${({ Fogo: 'fogo', Terra: 'terra', Ar: 'ar', Água: 'agua' })[sign.element]}.webp" width="28" height="28" alt="">${escapeHtml(sign.element)}</dd></div>
        <div><dt>Modalidade</dt><dd><img class="astral-fact-icon" src="/assets/astral/symbols/modality-${({ Cardinal: 'cardinal', Fixa: 'fixa', Mutável: 'mutavel' })[sign.modality]}.webp" width="28" height="28" alt="">${escapeHtml(sign.modality)}</dd></div>
        <div><dt>Regência tradicional</dt><dd><img class="astral-fact-icon" src="/assets/astral/icons/${rulerIconPath}" width="28" height="28" alt="">${escapeHtml(sign.traditionalRuler)} <small>(referência simbólica; não é posição calculada)</small></dd></div>
        ${sign.modernRuler ? `<div><dt>Regência moderna em algumas correntes</dt><dd>${escapeHtml(sign.modernRuler)}</dd></div>` : ''}
      </dl>
      <blockquote class="astral-sign-phrase">“${escapeHtml(sign.phrase)}”</blockquote>
    </section>
    <section class="astral-results" aria-labelledby="sign-symbolism-title">
      <div class="astral-section-heading"><p class="astral-kicker">Uma leitura para explorar</p><h2 id="sign-symbolism-title">O simbolismo de ${escapeHtml(sign.name)}</h2></div>
      <div class="astral-sign-content-grid">
        <section class="astral-sign-content-section"><h2>Características simbólicas</h2>${list(sign.symbolicCharacteristics)}</section>
        <section class="astral-sign-content-section"><h2>Potencialidades</h2>${list(sign.potentialities)}</section>
        <section class="astral-sign-content-section"><h2>Desafios para contemplar</h2>${list(sign.challenges)}</section>
        <section class="astral-sign-content-section"><h2>Nos relacionamentos</h2><p>${escapeHtml(sign.relationships)}</p></section>
        <section class="astral-sign-content-section"><h2>Curiosidade</h2><p>${escapeHtml(sign.curiosities)}</p></section>
      </div>
    </section>
    <section class="astral-results" aria-labelledby="sign-placements-title">
      <div class="astral-section-heading"><p class="astral-kicker">Três pontos do mapa</p><h2 id="sign-placements-title">${escapeHtml(sign.name)} no seu mapa</h2><p>Estas são interpretações simbólicas e gerais. Explore apenas as posições que seu resultado confirmou.</p></div>
      <div class="astral-sign-interpretations">
        ${interpretation('Sol — essência', sign.interpretations.sun)}
        ${interpretation('Lua — universo emocional', sign.interpretations.moon)}
        ${interpretation('Ascendente — expressão', sign.interpretations.ascendant)}
      </div>
    </section>
    <nav class="astral-sign-pagination" aria-label="Outros signos">
      <a class="astral-button astral-button-secondary" href="/mimo-astral/signos/${previous.slug}/">← ${escapeHtml(previous.name)}</a>
      <a class="astral-button astral-button-secondary" href="/mimo-astral/signos/">Biblioteca zodiacal</a>
      <a class="astral-button" href="/mimo-astral/">Calcular meu mapa</a>
      <a class="astral-button astral-button-secondary" href="/mimo-astral/signos/${next.slug}/">${escapeHtml(next.name)} →</a>
    </nav>
    <section class="astral-results astral-sign-collection" aria-labelledby="universe-title">
      <div class="astral-sign-collection-heading"><p class="astral-kicker">Mimo Digital · Vira Mato — Estúdio Criativo</p><h2 id="universe-title">Um pouco de magia para além das estrelas</h2><p>Explore os signos e leve o universo do Mimo Astral para colorir.</p></div>
      <article class="astral-sign-product">
        <figure class="astral-sign-product-image"><img src="/${escapeHtml(universeProduct.image)}"${productImageSrcset ? ` srcset="${escapeHtml(productImageSrcset)}" sizes="(max-width: 760px) 6rem, 8.5rem"` : ''} alt="${escapeHtml(universeProduct.imageAlt || universeProduct.name)}" loading="lazy" decoding="async"></figure>
        <div class="astral-sign-product-copy"><p class="astral-kicker">Produto digital \u00b7 Mimo Digital</p><h3>${escapeHtml(universeProduct.name)}</h3><p>${escapeHtml(universeProduct.shortDescription || universeProduct.description)}</p><p class="astral-sign-product-price">${escapeHtml(money(universeProduct.price))}</p><a class="astral-sign-product-cta" href="/produtos/${escapeHtml(universeProduct.id)}/">Ver produto e comprar</a></div>
      </article>
    </section>
  </main>
  <footer class="astral-footer" aria-label="Informações institucionais do Mimo Astral">
    <div class="astral-footer-layout">
      <section class="astral-footer-area astral-footer-brand-area" aria-label="Marcas">
        <img class="astral-footer-brand astral-footer-brand-mimo" src="/assets/astral/logos/mimo-digital-gold.webp" width="782" height="706" alt="Mimo Digital" loading="lazy" decoding="async">
        <img class="astral-footer-brand astral-footer-brand-vira" src="/assets/astral/logos/vira-mato-gold.webp" width="659" height="695" alt="Vira Mato — Estúdio Criativo" loading="lazy" decoding="async">
      </section>
      <section class="astral-footer-area astral-footer-info-area" aria-label="Links, privacidade e aviso científico">
        <nav class="astral-footer-social" aria-label="Canais oficiais">
          <div class="astral-footer-link-group"><span>Mimo Digital</span><a href="https://www.instagram.com/mimodigital.studio/" target="_blank" rel="noopener noreferrer"><img class="astral-inline-icon" src="/assets/astral/icons/instagram.webp" width="20" height="20" alt="" loading="lazy" decoding="async">Instagram</a><a href="/privacidade">Privacidade Mimo Digital</a></div>
          <div class="astral-footer-link-group"><span>Vira Mato</span><a href="https://www.instagram.com/viramato.estudio/" target="_blank" rel="noopener noreferrer"><img class="astral-inline-icon" src="/assets/astral/icons/instagram.webp" width="20" height="20" alt="" loading="lazy" decoding="async">Instagram</a></div>
        </nav>
        <div class="astral-footer-divider" aria-hidden="true"><span>✦</span></div>
        <p class="astral-disclaimer">O Mimo Astral é uma ferramenta de entretenimento e exploração simbólica. Embora utilize cálculos astronômicos para determinar posições celestes, as interpretações astrológicas não possuem comprovação científica.</p>
      </section>
      <section class="astral-footer-area astral-footer-credit-area" aria-label="Créditos autorais">
        <p class="astral-footer-credits">© ${new Date().getFullYear()} Carolina Garcez | Desenvolvido por Vira Mato — Estúdio Criativo.</p>
      </section>
    </div>
  </footer>
</body>
</html>
`;
}

function indexPage() {
  const periods = ['21 mar – 19 abr', '20 abr – 20 mai', '21 mai – 20 jun', '21 jun – 22 jul', '23 jul – 22 ago', '23 ago – 22 set', '23 set – 22 out', '23 out – 21 nov', '22 nov – 21 dez', '22 dez – 19 jan', '20 jan – 18 fev', '19 fev – 20 mar'];
  const paletteValue = (value, fallback) => /^#[\da-f]{6}$/i.test(value || '') ? value : fallback;
  const canonical = `${origin}/mimo-astral/signos/`;
  const title = 'Os 12 signos do zodíaco | Mimo Astral';
  const description = 'Conheça os símbolos, elementos, modalidades e leituras astrológicas dos doze signos no Mimo Astral.';
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${description}"><link rel="canonical" href="${canonical}">
  <link rel="icon" type="image/png" href="/assets/astral/favicon.webp"><link rel="stylesheet" href="/css/astral/mimo-astral.css">
  <meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}"><meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${origin}/assets/images/brand/mimo/principal.webp"><meta property="og:image:alt" content="Mimo Astral — doze signos do zodíaco">
  <meta name="twitter:card" content="summary"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${origin}/assets/images/brand/mimo/principal.webp"><meta name="twitter:image:alt" content="Mimo Astral — doze signos do zodíaco">
  <title>${title}</title>
</head>
<body class="astral-page astral-sign-page astral-library-page">
  <a class="astral-skip-link" href="#lista-signos">Pular para os signos</a>
  <header class="astral-header"><a class="astral-brand" href="/mimo-astral/"><img class="astral-brand-logo" src="/assets/astral/logos/mimo-digital-gold.webp" width="782" height="706" alt="Mimo Digital"><span class="astral-brand-divider" aria-hidden="true"></span><span><strong>Mimo Astral</strong><small>Seu universo nas estrelas</small></span></a><nav aria-label="Navegação do Mimo Astral"><a href="/mimo-astral/signos/" aria-current="page">Biblioteca zodiacal</a></nav><a class="astral-store-link" href="/">Voltar à Mimo Digital</a></header>
  <main class="astral-main astral-sign-main">
    <section class="astral-library-intro" aria-labelledby="library-title"><p class="astral-kicker">Atlas simbólico · coleção zodiacal</p><h1 id="library-title">Os doze signos</h1><p>Doze retratos astrais para descobrir símbolos, elementos e leituras autorais — cada carta abre um novo capítulo.</p><span class="astral-library-rule" aria-hidden="true">✦</span></section>
    <section id="lista-signos" class="astral-library-gallery" aria-labelledby="all-signs-title"><div class="astral-library-heading"><h2 id="all-signs-title">A coleção</h2><p>Escolha uma carta para explorar</p></div>
      <div class="astral-sign-list">${signs.map((sign, index) => { const elementKey = ({ Fogo: 'fogo', Terra: 'terra', Ar: 'ar', Água: 'agua' })[sign.element]; const palette = sign.visualSettings?.palette || {}; return `<a class="astral-sign-list-item" href="/mimo-astral/signos/${sign.slug}/" style="--card-primary:${paletteValue(palette.primary, '#977642')};--card-secondary:${paletteValue(palette.secondary, '#b99556')};--card-tertiary:${paletteValue(palette.tertiary, '#e0ca8b')}"><span class="astral-card-topline"><span class="astral-card-number">${String(index + 1).padStart(2, '0')}</span><span class="astral-card-period">${periods[index]}</span></span><span class="astral-card-art"><img src="/assets/astral/zodiac/${sign.slug}.webp" width="1086" height="1448" alt="" loading="lazy" decoding="async"></span><span class="astral-card-caption"><span class="astral-card-title"><span class="astral-card-symbol" aria-hidden="true">${escapeHtml(sign.symbol)}</span><strong>${escapeHtml(sign.name)}</strong></span><span class="astral-card-element"><img src="/assets/astral/symbols/element-${elementKey}.webp" width="22" height="22" alt="" loading="lazy" decoding="async">${escapeHtml(sign.element)}</span><span class="astral-card-explore">Explorar signo <span aria-hidden="true">↗</span></span></span></a>`; }).join('')}
      </div><p class="astral-library-note">As datas são aproximadas; os momentos de transição podem variar conforme o ano e o horário.</p>
    </section>
  </main>  <footer class="astral-footer" aria-label="Informações institucionais do Mimo Astral">
    <div class="astral-footer-layout">
      <section class="astral-footer-area astral-footer-brand-area" aria-label="Marcas">
        <img class="astral-footer-brand astral-footer-brand-mimo" src="/assets/astral/logos/mimo-digital-gold.webp" width="782" height="706" alt="Mimo Digital" loading="lazy" decoding="async">
        <img class="astral-footer-brand astral-footer-brand-vira" src="/assets/astral/logos/vira-mato-gold.webp" width="659" height="695" alt="Vira Mato — Estúdio Criativo" loading="lazy" decoding="async">
      </section>
      <section class="astral-footer-area astral-footer-info-area" aria-label="Links e aviso científico">
        <nav class="astral-footer-social" aria-label="Canais oficiais">
          <div class="astral-footer-link-group"><span>Mimo Digital</span><a href="https://www.instagram.com/mimodigital.studio/" target="_blank" rel="noopener noreferrer"><img class="astral-inline-icon" src="/assets/astral/icons/instagram.webp" width="20" height="20" alt="" loading="lazy" decoding="async">Instagram</a><a href="/privacidade">Privacidade Mimo Digital</a></div>
          <div class="astral-footer-link-group"><span>Vira Mato</span><a href="https://www.instagram.com/viramato.estudio/" target="_blank" rel="noopener noreferrer"><img class="astral-inline-icon" src="/assets/astral/icons/instagram.webp" width="20" height="20" alt="" loading="lazy" decoding="async">Instagram</a></div>
        </nav>
        <div class="astral-footer-divider" aria-hidden="true"><span>✦</span></div>
        <p class="astral-disclaimer">O Mimo Astral é uma ferramenta de entretenimento e exploração simbólica. Embora utilize cálculos astronômicos para determinar posições celestes, as interpretações astrológicas não possuem comprovação científica.</p>
      </section>
      <section class="astral-footer-area astral-footer-credit-area" aria-label="Créditos autorais">
        <p class="astral-footer-credits">© ${new Date().getFullYear()} Carolina Garcez | Desenvolvido por Vira Mato — Estúdio Criativo.</p>
      </section>
    </div>
  </footer>
</body>
</html>
`;
}

const indexPath = path.join(root, 'src/tools/mimo-astral/signos/index.html');
mkdirSync(path.dirname(indexPath), { recursive: true });
writeFileSync(indexPath, indexPage());
for (const sign of signs) {
  const destination = path.join(root, 'src/tools/mimo-astral/signos', sign.slug, 'index.html');
  mkdirSync(path.dirname(destination), { recursive: true });
  writeFileSync(destination, page(sign));
}
process.stdout.write(`Generated sign index and ${signs.length} individual sign pages.\n`);
