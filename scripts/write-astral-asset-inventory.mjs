import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const archive = JSON.parse(fs.readFileSync(path.join(root, 'docs/mimo-astral/evidencias/refinamento-final-02/inventario-zip.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'data/astral/assets/manifest.json'), 'utf8'));
const sources = new Map();
for (const asset of manifest.assets) {
  const source = asset.source.replace('mimo-astral/referencias_mimo_astral/', '');
  const list = sources.get(source) || [];
  list.push(asset);
  sources.set(source, list);
}
const duplicateNames = new Map();
for (const group of archive.duplicates) for (const file of group.files) duplicateNames.set(file, group.files[0] === file ? 'original' : `duplicata exata de ${group.files[0]}`);
const safe = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('|', '&#124;');
function purpose(file) {
  const used = sources.get(file);
  if (used?.length) return used.map((asset) => asset.purpose).join('; ');
  if (file.startsWith('mockups referencia/')) return 'Mockup ou prancha de direção artística, referência interna; não é export de produção.';
  if (file === 'bg/bg.png') return 'Fundo legado, substituído pelas seis variantes oficiais responsivas.';
  if (duplicateNames.get(file)?.startsWith('duplicata exata')) return 'Cópia duplicada, mantida apenas na pasta de referências.';
  if (file.startsWith('bg/')) return 'Fundo original de etapa responsivo.';
  if (file.startsWith('ilustrações signos/')) return 'Ilustração oficial do signo, exportada para produção.';
  if (file.startsWith('icones/')) return 'Ícone zodiacal, astrológico ou de interface; conferir situação abaixo.';
  if (file.startsWith('elementos/')) return 'Elemento ornamental ou ilustração astrológica; conferir aplicação abaixo.';
  if (file.startsWith('logos/')) return 'Variante de logo de marca; conferir compatibilidade com fundo e footer.';
  return 'Recurso gráfico da coleção.';
}
function application(asset) {
  switch (asset.category) {
    case 'sign-illustration': return 'Resultados, Grimório, biblioteca e página individual correspondente';
    case 'zodiac-symbol': return 'Resultados, biblioteca e página individual correspondente';
    case 'constellation': return 'Grimório, biblioteca e página individual correspondente';
    case 'stage-background': return 'Fundo da etapa correspondente; mobile/desktop conforme viewport';
    case 'ui-icon':
      if (asset.id === 'icon-instagram') return 'Link do Instagram Mimo Digital no footer Astral';
      if (['icon-sun', 'icon-moon'].includes(asset.id)) return `${asset.purpose.replace(/\.$/, '')}; compartilhado como referência decorativa da regência tradicional, sem indicar posição calculada`;
      return asset.purpose.replace('Ícone', 'Interface').replace(/\.$/, '');
    case 'element': return 'Resultados, biblioteca zodiacal e páginas individuais';
    case 'modality': return 'Resultados, biblioteca zodiacal e páginas individuais';
    case 'rulership-icon': return 'Página individual do signo; regência tradicional, sem representar posição calculada';
    case 'cover-decoration': return 'Capa do Mimo Astral';
    case 'position-illustration': return 'Composição da capa e/ou cartas Sol, Lua e Ascendente nos resultados';
    case 'ornament': return asset.id === 'corner-celestial' ? 'Calculadora e Grimório' : asset.id === 'branch-art-nouveau' ? 'Grimório, detalhe ornamental' : asset.id === 'divider-diamond' ? 'Grimório, divisor de leitura' : asset.id === 'divider-star' ? 'Capa, divisor sob a chamada' : 'Capa, detalhe de estrelas';
    case 'logo': return 'Footer das páginas do Mimo Astral';
    case 'favicon': return 'Favicon das páginas do Mimo Astral';
    default: return '—';
  }
}
function status(file, assets) {
  if (assets.length) return `Em produção: ${assets.map((asset) => asset.path).join(', ')}`;
  if (file.startsWith('mockups referencia/')) return 'Referência interna; fora do build público';
  if (duplicateNames.get(file)?.startsWith('duplicata exata')) return `Duplicata exata; não exportada (${duplicateNames.get(file)})`;
  if (file === 'bg/bg.png') return 'Não utilizado: fundo legado; preservado como referência';
  if (file.startsWith('logos/') && file === 'logos/logo1.webp') return 'Comparada à logo usada pela loja; não exportada em duplicidade';
  return 'Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada';
}
const folders = new Map();
for (const asset of archive.assets) { const folder = asset.name.split('/')[0]; folders.set(folder, (folders.get(folder) || 0) + 1); }
const productionBytes = manifest.assets.reduce((total, asset) => total + asset.bytes, 0);
let md = '# Inventário oficial de assets — Refinamento final 02\n\n';
md += `Inventário de ${archive.fileCount} arquivos do pacote de referência (${(archive.totalBytes / 1048576).toFixed(1)} MiB), conferidos por SHA-256. Foram encontrados ${archive.duplicates.length} grupos duplicados. Os originais permanecem separados em mimo-astral/referencias_mimo_astral/; o build publica somente as ${manifest.assets.length} cópias explicitadas no manifesto central data/astral/assets/manifest.json (aprox. ${(productionBytes / 1048576).toFixed(1)} MiB), nunca o ZIP, pranchas ou referências internas.\n\n`;
md += '## Contagem do acervo\n\n| Pasta | Arquivos |\n|---|---:|\n';
for (const [folder, count] of [...folders].sort((a, b) => a[0].localeCompare(b[0]))) md += `| ${safe(folder)} | ${count} |\n`;
md += '\n## Duplicatas exatas\n\n| SHA-256 | Arquivos | Tratamento |\n|---|---|---|\n';
for (const group of archive.duplicates) md += `| ${group.sha256} | ${group.files.map(safe).join('<br>')} | Uma só cópia exportável; os originais permanecem intactos. |\n`;
md += '\n## Comparação com os assets existentes\n\n';
md += '- As 12 ilustrações oficiais substituem as cópias zodiacais já exportadas; a publicação usa WebP otimizado e mantém dimensões proporcionais.\n';
md += '- As seis variantes Nebulosa Violeta, Céu Azul e Noite Mística definem os fundos por etapa e viewport; o antigo bg.png não é mais aplicado.\n';
md += '- A mandala vetorial anterior é substituída pela mandala original do pacote. Ornamentos e glifos dourados agora são exports independentes.\n';
md += '- Logos coloridos/brancos continuam disponíveis para a identidade da loja/cabeçalho; o footer Astral usa versões oficiais douradas adequadas ao fundo roxo. O footer da loja não foi alterado.\n';
md += '- Símbolos, constelações, elementos, modalidades, ícones de posição, controles, regências, ornamentos e favicon estão catalogados e aplicados nas telas indicadas.\n';
md += '- Os recursos rasterizados em mockups referencia são apenas guias visuais; não são publicados nem recortados como assets.\n\n';
md += '## Arquivos do pacote\n\nA dimensão refere-se ao original. As cópias convertidas foram otimizadas localmente em WebP qualidade 0,92, com canal alfa preservado quando presente; PNG é mantido para o favicon. “Referência” significa preservado na pasta original e ausente do build público.\n\n';
for (const folder of [...new Set(archive.assets.map((asset) => asset.name.split('/')[0]))].sort()) {
  const rows = archive.assets.filter((asset) => asset.name.split('/')[0] === folder);
  md += `### ${safe(folder)}\n\n| Arquivo original | Finalidade | Aplicação | Formato e dimensões | Otimização / situação |\n|---|---|---|---|---|\n`;
  for (const row of rows) {
    const linked = sources.get(row.name) || [];
    const dimensions = row.width && row.height ? `${row.format}, ${row.width} × ${row.height}` : row.format;
    const optimization = linked.length ? linked.map((asset) => `${asset.format.toUpperCase()} ${asset.width} × ${asset.height}; ${(asset.bytes / 1024).toFixed(1)} KiB → ${asset.path}`).join('<br>') : status(row.name, linked);
    md += `| ${safe(row.name)} | ${safe(purpose(row.name))} | ${linked.length ? safe(linked.map(application).join('; ')) : '—'} | ${safe(dimensions)} | ${safe(optimization)} |\n`;
  }
  md += '\n';
}
md += '## Manifesto e checagens de publicação\n\n';
md += '- O manifesto v2 registra ID, origem, finalidade, categoria, caminho público, dimensões, formato, bytes, SHA-256, transparência e texto alternativo.\n';
md += '- O allowlist do build deriva exclusivamente de assets[]; valida caminhos, dimensões, tamanho real, unicidade e as 12 ilustrações zodiacais.\n';
md += '- Os fundos são atribuídos a body pela etapa ativa; os estilos desktop/mobile selecionam um fundo de cada vez, sem fundos em etapas ocultas.\n';
md += '- Ilustrações e constelações fora do primeiro plano usam loading=lazy; favicon e arte principal da página de signo têm prioridade visual.\n';
md += '- GeoNames, dados geográficos, regras e cálculos astrológicos não foram alterados. O aviso científico completo e a informação de privacidade continuam no footer Astral.\n';
md += '- Loja principal não modificada; sem merge ou deploy.\n';
fs.writeFileSync(path.join(root, 'docs/mimo-astral/INVENTARIO-ASSETS.md'), md);
console.log(`Wrote INVENTARIO-ASSETS.md (${archive.fileCount} source files; ${manifest.assets.length} production assets)`);
