const fs = require('node:fs');
const indexPath = 'mimo-astral/signos/index.html';
let html = fs.readFileSync(indexPath, 'utf8');
const glyphs = { Áries:'♈', Touro:'♉', Gêmeos:'♊', Câncer:'♋', Leão:'♌', Virgem:'♍', Libra:'♎', Escorpião:'♏', Sagitário:'♐', Capricórnio:'♑', Aquário:'♒', Peixes:'♓' };
html = html.replace(/<span class="astral-card-title"><img class="astral-index-symbol"[^>]*><strong>([^<]+)<\/strong><\/span>/g, (_, name) => `<span class="astral-card-title"><span class="astral-card-symbol" aria-hidden="true">${glyphs[name]}</span><strong>${name}</strong></span>`);
fs.writeFileSync(indexPath, html);
const genPath='scripts/generate-astral-sign-pages.mjs'; let gen=fs.readFileSync(genPath,'utf8');
gen=gen.replace('<span class="astral-card-title"><img class="astral-index-symbol" src="/assets/astral/symbols/${sign.slug}.webp" width="36" height="36" alt="" loading="lazy" decoding="async"><strong>${escapeHtml(sign.name)}</strong></span>', '<span class="astral-card-title"><span class="astral-card-symbol" aria-hidden="true">${escapeHtml(sign.symbol)}</span><strong>${escapeHtml(sign.name)}</strong></span>');
fs.writeFileSync(genPath,gen);
