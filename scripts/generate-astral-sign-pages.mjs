import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = JSON.parse(readFileSync(path.join(root, 'data/astral/signs/signs.json'), 'utf8'));
const signs = source.signs;
const products = JSON.parse(readFileSync(path.join(root, 'data/products.json'), 'utf8'));
const universeProduct = products.find((product) => product.id === 'calendario-poster-2027-universo-mistico' && product.status === 'published' && product.purchaseEnabled === true);
if (!universeProduct) throw new Error('Published Universo Místico catalog item not found');
const origin = 'https://mimo-shop.pages.dev';
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const titleFor = (sign) => `${sign.name}: significado simbólico do signo | Mimo Astral`;
const descriptionFor = (sign) => `${sign.name}: ${sign.essence}`.slice(0, 157).trimEnd();

function page(sign, position) {
  const index = signs.indexOf(sign);
  const previous = signs[(index + signs.length - 1) % signs.length];
  const next = signs[(index + 1) % signs.length];
  const canonical = `${origin}/mimo-astral/signos/${sign.slug}/`;
  const title = titleFor(sign);
  const description = descriptionFor(sign);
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
  <link rel="icon" type="image/png" href="/assets/astral/favicon.png">
  <link rel="stylesheet" href="/css/astral/mimo-astral.css">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${origin}/assets/img/logo/principal.webp">
  <meta property="og:image:alt" content="Mimo Astral — conteúdo simbólico sobre ${escapeHtml(sign.name)}">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${origin}/assets/img/logo/principal.webp">
  <meta name="twitter:image:alt" content="Mimo Astral — conteúdo simbólico sobre ${escapeHtml(sign.name)}">
  <title>${escapeHtml(title)}</title>
</head>
<body class="astral-page astral-sign-page">
  <a class="astral-skip-link" href="#conteudo-signo">Pular para o conteúdo</a>
  <header class="astral-header">
    <a class="astral-brand" href="/mimo-astral/"><img class="astral-brand-logo" src="/assets/astral/logos/mimo-digital-gold.webp" width="782" height="706" alt="Mimo Digital"><span class="astral-brand-divider" aria-hidden="true"></span><span><strong>Mimo Astral</strong><small>Seu universo nas estrelas</small></span></a>
    <nav aria-label="Navegação do Mimo Astral">
      <span class="astral-step-indicator">${escapeHtml(sign.name)}</span>
      <a href="/mimo-astral/signos/">Universo dos signos</a>
    </nav>
    <a class="astral-store-link" href="/">Voltar à Mimo Digital</a>
  </header>
  <main id="conteudo-signo" class="astral-main astral-sign-main">
    <nav aria-label="Navegação estrutural" class="astral-sign-breadcrumb"><a href="/mimo-astral/">Mimo Astral</a><span aria-hidden="true"> / </span><a href="/mimo-astral/signos/">Signos</a><span aria-hidden="true"> / </span><span aria-current="page">${escapeHtml(sign.name)}</span></nav>
    <section class="astral-intro astral-sign-hero" aria-labelledby="sign-title">
      <p class="astral-kicker">${escapeHtml(sign.archetype)}</p>
      <h1 id="sign-title"><img class="astral-sign-symbol" src="/assets/astral/symbols/${sign.slug}.webp" width="44" height="44" alt=""> ${escapeHtml(sign.name)}</h1>
      <img class="astral-individual-sign-art" src="${artwork}" width="600" height="800" alt="Ilustração oficial de ${escapeHtml(sign.name)}" fetchpriority="high">
      <img class="astral-sign-constellation" src="/assets/astral/constellations/${sign.slug}.webp" width="220" height="120" alt="Constelação de ${escapeHtml(sign.name)}" loading="lazy" decoding="async">
      <p class="astral-lead">${escapeHtml(sign.essence)}</p>
      <dl class="astral-sign-facts">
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
      <a class="astral-button" href="/mimo-astral/">Calcular meu mapa</a>
      <a class="astral-button astral-button-secondary" href="/mimo-astral/signos/${next.slug}/">${escapeHtml(next.name)} →</a>
    </nav>
    <section class="astral-results astral-sign-collection" aria-labelledby="universe-title">
      <div class="astral-section-heading"><p class="astral-kicker">Da Mimo Digital</p><h2 id="universe-title">Coleção Universo Místico</h2><p>Leve um pouco desse universo para o seu espaço.</p><a class="astral-button" href="/produtos/${escapeHtml(universeProduct.id)}/">Conheça ${escapeHtml(universeProduct.name)}</a></div>
    </section>
  </main>
  <footer class="astral-footer" aria-label="Informações institucionais do Mimo Astral">
    <div class="astral-footer-layout">
      <section class="astral-footer-area astral-footer-brand-area" aria-label="Marcas">
        <a class="astral-footer-brand astral-footer-brand-mimo" href="/" aria-label="Mimo Digital — retornar à loja"><img src="/assets/astral/logos/mimo-digital-gold.webp" width="782" height="706" alt="Mimo Digital" loading="lazy" decoding="async"></a>
        <a class="astral-footer-brand astral-footer-brand-vira" href="https://www.instagram.com/viramato.estudio/" target="_blank" rel="noopener noreferrer" aria-label="Vira Mato — Estúdio Criativo no Instagram"><img src="/assets/astral/logos/vira-mato-gold.webp" width="659" height="695" alt="Vira Mato — Estúdio Criativo" loading="lazy" decoding="async"></a>
      </section>
      <section class="astral-footer-area astral-footer-info-area" aria-label="Links, privacidade e aviso científico">
        <nav class="astral-footer-social" aria-label="Redes sociais e privacidade"><a href="https://www.instagram.com/mimodigital.studio/" target="_blank" rel="noopener noreferrer"><img class="astral-inline-icon" src="/assets/astral/icons/instagram.webp" width="20" height="20" alt="" loading="lazy" decoding="async">Instagram Mimo Digital</a><a href="https://www.instagram.com/viramato.estudio/" target="_blank" rel="noopener noreferrer"><img class="astral-inline-icon" src="/assets/astral/icons/instagram.webp" width="20" height="20" alt="" loading="lazy" decoding="async">Instagram Vira Mato</a><a href="/privacidade">Política de Privacidade</a></nav>
        <img class="astral-footer-divider" src="/assets/astral/ornaments/divider-diamond.webp" width="660" height="56" alt="" loading="lazy" decoding="async">
        <p class="astral-disclaimer">O Mimo Astral é uma ferramenta de entretenimento e exploração simbólica. Embora utilize cálculos astronômicos para determinar posições celestes, as interpretações astrológicas não possuem comprovação científica.</p>
      </section>
      <section class="astral-footer-area astral-footer-credit-area" aria-label="Créditos autorais">
        <p class="astral-footer-credits">© 2026 Carolina Garcez | Desenvolvido por Vira Mato — Estúdio Criativo.</p>
      </section>
    </div>
  </footer>
</body>
</html>
`;
}

function indexPage() {
  const canonical = `${origin}/mimo-astral/signos/`;
  const title = 'Os 12 signos do zodíaco | Mimo Astral';
  const description = 'Conheça os símbolos, elementos, modalidades e leituras astrológicas dos doze signos no Mimo Astral.';
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${description}"><link rel="canonical" href="${canonical}">
  <link rel="icon" type="image/png" href="/assets/astral/favicon.png"><link rel="stylesheet" href="/css/astral/mimo-astral.css">
  <meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}"><meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${origin}/assets/img/logo/principal.webp"><meta property="og:image:alt" content="Mimo Astral — doze signos do zodíaco">
  <meta name="twitter:card" content="summary"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${origin}/assets/img/logo/principal.webp"><meta name="twitter:image:alt" content="Mimo Astral — doze signos do zodíaco">
  <title>${title}</title>
</head>
<body class="astral-page astral-sign-page">
  <a class="astral-skip-link" href="#lista-signos">Pular para os signos</a>
  <header class="astral-header"><a class="astral-brand" href="/mimo-astral/"><img class="astral-brand-logo" src="/assets/astral/logos/mimo-digital-gold.webp" width="782" height="706" alt="Mimo Digital"><span class="astral-brand-divider" aria-hidden="true"></span><span><strong>Mimo Astral</strong><small>Seu universo nas estrelas</small></span></a><nav aria-label="Navegação do Mimo Astral"><span class="astral-step-indicator">Biblioteca zodiacal</span><a href="/mimo-astral/signos/" aria-current="page">Universo dos signos</a></nav><a class="astral-store-link" href="/">Voltar à Mimo Digital</a></header>
  <main class="astral-main astral-sign-main">
    <section class="astral-intro astral-sign-hero"><p class="astral-kicker">Um zodíaco para explorar</p><h1>Os doze signos</h1><p class="astral-lead">Símbolos, elementos, modalidades e interpretações autorais para acompanhar sua curiosidade.</p><p>As leituras são possibilidades simbólicas, não diagnósticos nem afirmações científicas sobre personalidade.</p></section>
    <section id="lista-signos" class="astral-results" aria-labelledby="all-signs-title"><div class="astral-section-heading"><h2 id="all-signs-title">Escolha um signo</h2></div>
      <div class="astral-sign-list">${signs.map((sign) => `<a class="astral-sign-list-item" href="/mimo-astral/signos/${sign.slug}/"><img src="/assets/astral/zodiac/${sign.slug}.webp" width="1086" height="1448" alt="" loading="lazy" decoding="async"><img class="astral-index-symbol" src="/assets/astral/symbols/${sign.slug}.webp" width="36" height="36" alt="" loading="lazy" decoding="async"><img class="astral-index-constellation" src="/assets/astral/constellations/${sign.slug}.webp" width="90" height="48" alt="" loading="lazy" decoding="async"><strong>${escapeHtml(sign.name)}</strong><small><img src="/assets/astral/symbols/element-${({ Fogo: 'fogo', Terra: 'terra', Ar: 'ar', Água: 'agua' })[sign.element]}.webp" width="22" height="22" alt="" loading="lazy" decoding="async">${escapeHtml(sign.element)} · <img src="/assets/astral/symbols/modality-${({ Cardinal: 'cardinal', Fixa: 'fixa', Mutável: 'mutavel' })[sign.modality]}.webp" width="22" height="22" alt="" loading="lazy" decoding="async">${escapeHtml(sign.modality)}</small></a>`).join('')}
      </div>
    </section>
  </main>
  <footer class="astral-footer" aria-label="Informações institucionais do Mimo Astral">
    <div class="astral-footer-layout">
      <section class="astral-footer-area astral-footer-brand-area" aria-label="Marcas">
        <a class="astral-footer-brand astral-footer-brand-mimo" href="/" aria-label="Mimo Digital — retornar à loja"><img src="/assets/astral/logos/mimo-digital-gold.webp" width="782" height="706" alt="Mimo Digital" loading="lazy" decoding="async"></a>
        <a class="astral-footer-brand astral-footer-brand-vira" href="https://www.instagram.com/viramato.estudio/" target="_blank" rel="noopener noreferrer" aria-label="Vira Mato — Estúdio Criativo no Instagram"><img src="/assets/astral/logos/vira-mato-gold.webp" width="659" height="695" alt="Vira Mato — Estúdio Criativo" loading="lazy" decoding="async"></a>
      </section>
      <section class="astral-footer-area astral-footer-info-area" aria-label="Links e aviso científico">
        <nav class="astral-footer-social" aria-label="Redes sociais e privacidade"><a href="https://www.instagram.com/mimodigital.studio/" target="_blank" rel="noopener noreferrer"><img class="astral-inline-icon" src="/assets/astral/icons/instagram.webp" width="20" height="20" alt="" loading="lazy" decoding="async">Instagram Mimo Digital</a><a href="https://www.instagram.com/viramato.estudio/" target="_blank" rel="noopener noreferrer"><img class="astral-inline-icon" src="/assets/astral/icons/instagram.webp" width="20" height="20" alt="" loading="lazy" decoding="async">Instagram Vira Mato</a><a href="/privacidade">Política de Privacidade</a></nav>
        <img class="astral-footer-divider" src="/assets/astral/ornaments/divider-diamond.webp" width="660" height="56" alt="" loading="lazy" decoding="async">
        <p class="astral-disclaimer">O Mimo Astral é uma ferramenta de entretenimento e exploração simbólica. Embora utilize cálculos astronômicos para determinar posições celestes, as interpretações astrológicas não possuem comprovação científica.</p>
      </section>
      <section class="astral-footer-area astral-footer-credit-area" aria-label="Créditos autorais">
        <p class="astral-footer-credits">© 2026 Carolina Garcez | Desenvolvido por Vira Mato — Estúdio Criativo.</p>
      </section>
    </div>
  </footer>
</body>
</html>
`;
}

const indexPath = path.join(root, 'mimo-astral/signos/index.html');
mkdirSync(path.dirname(indexPath), { recursive: true });
writeFileSync(indexPath, indexPage());
for (const sign of signs) {
  const destination = path.join(root, 'mimo-astral/signos', sign.slug, 'index.html');
  mkdirSync(path.dirname(destination), { recursive: true });
  writeFileSync(destination, page(sign));
}
process.stdout.write(`Generated sign index and ${signs.length} individual sign pages.\n`);
