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
  const list = (items) => `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
  const ruler = sign.modernRuler
    ? `${sign.traditionalRuler} (tradicional); ${sign.modernRuler} (regência moderna em algumas correntes)`
    : `${sign.traditionalRuler} (tradicional)`;
  const interpretation = (label, text) => `<section class="astral-sign-content-section"><h2>${label}</h2><p>${escapeHtml(text)}</p></section>`;
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${canonical}">
  <link rel="icon" type="image/webp" href="/assets/img/logo/logo1.webp">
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
    <a class="astral-brand" href="/mimo-astral/" aria-label="Mimo Astral, início"><span><strong>Mimo Astral</strong><small>Seu universo nas estrelas</small></span></a>
    <nav aria-label="Navegação do Mimo Astral">
      <a href="/mimo-astral/">Calculadora</a>
      <a href="/mimo-astral/signos/">Todos os signos</a>
    </nav>
  </header>
  <main id="conteudo-signo" class="astral-main astral-sign-main">
    <nav aria-label="Navegação estrutural" class="astral-sign-breadcrumb"><a href="/mimo-astral/">Mimo Astral</a><span aria-hidden="true"> / </span><a href="/mimo-astral/signos/">Signos</a><span aria-hidden="true"> / </span><span aria-current="page">${escapeHtml(sign.name)}</span></nav>
    <section class="astral-intro astral-sign-hero" aria-labelledby="sign-title">
      <p class="astral-kicker">${escapeHtml(sign.archetype)}</p>
      <h1 id="sign-title"><span aria-hidden="true">${escapeHtml(sign.symbol)}</span> ${escapeHtml(sign.name)}</h1>
      <p class="astral-lead">${escapeHtml(sign.essence)}</p>
      <dl class="astral-sign-facts">
        <div><dt>Elemento</dt><dd>${escapeHtml(sign.element)}</dd></div>
        <div><dt>Modalidade</dt><dd>${escapeHtml(sign.modality)}</dd></div>
        <div><dt>Regência</dt><dd>${escapeHtml(ruler)}</dd></div>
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
  <footer class="astral-footer">
    <p class="astral-disclaimer">O Mimo Astral é uma ferramenta de entretenimento e exploração simbólica. Embora utilize cálculos astronômicos para determinar posições celestes, as interpretações astrológicas não possuem comprovação científica.</p>
    <p>Uma criação da Mimo Digital, desenvolvida pelo Vira Mato — Estúdio Criativo.</p>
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
  <link rel="icon" type="image/webp" href="/assets/img/logo/logo1.webp"><link rel="stylesheet" href="/css/astral/mimo-astral.css">
  <meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}"><meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${origin}/assets/img/logo/principal.webp"><meta property="og:image:alt" content="Mimo Astral — doze signos do zodíaco">
  <meta name="twitter:card" content="summary"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${origin}/assets/img/logo/principal.webp"><meta name="twitter:image:alt" content="Mimo Astral — doze signos do zodíaco">
  <title>${title}</title>
</head>
<body class="astral-page astral-sign-page">
  <a class="astral-skip-link" href="#lista-signos">Pular para os signos</a>
  <header class="astral-header"><a class="astral-brand" href="/mimo-astral/"><span><strong>Mimo Astral</strong><small>Seu universo nas estrelas</small></span></a><nav aria-label="Navegação do Mimo Astral"><a href="/mimo-astral/">Calculadora</a></nav></header>
  <main class="astral-main astral-sign-main">
    <section class="astral-intro astral-sign-hero"><p class="astral-kicker">Um zodíaco para explorar</p><h1>Os doze signos</h1><p class="astral-lead">Símbolos, elementos, modalidades e interpretações autorais para acompanhar sua curiosidade.</p><p>As leituras são possibilidades simbólicas, não diagnósticos nem afirmações científicas sobre personalidade.</p></section>
    <section id="lista-signos" class="astral-results" aria-labelledby="all-signs-title"><div class="astral-section-heading"><h2 id="all-signs-title">Escolha um signo</h2></div>
      <div class="astral-sign-list">${signs.map((sign) => `<a class="astral-sign-list-item" href="/mimo-astral/signos/${sign.slug}/"><span aria-hidden="true">${escapeHtml(sign.symbol)}</span><strong>${escapeHtml(sign.name)}</strong><small>${escapeHtml(sign.element)} · ${escapeHtml(sign.modality)}</small></a>`).join('')}
      </div>
    </section>
  </main>
  <footer class="astral-footer"><p class="astral-disclaimer">O Mimo Astral é uma ferramenta de entretenimento e exploração simbólica. Embora utilize cálculos astronômicos para determinar posições celestes, as interpretações astrológicas não possuem comprovação científica.</p></footer>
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
