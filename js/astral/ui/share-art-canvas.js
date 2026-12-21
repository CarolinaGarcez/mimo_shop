const CANVAS_FORMATS = Object.freeze({
  story: Object.freeze({ width: 1080, height: 1920, title: 'Meu universo astral' }),
  feed: Object.freeze({ width: 1080, height: 1350, title: 'O universo que existe em mim' }),
});

const THEMES = Object.freeze({
  mystic: Object.freeze({ label: 'Universo Místico', background: '/assets/astral/backgrounds/portal-desktop.webp', overlay: 'rgba(28, 17, 44, .68)', ink: '#FCF6EF', gold: '#E4C991', card: 'rgba(27, 19, 42, .78)', style: 'mystic' }),
  grimoire: Object.freeze({ label: 'Grimório Celestial', background: null, overlay: '#F6EEDF', ink: '#34263D', gold: '#9A743B', card: 'rgba(255, 252, 245, .82)', style: 'grimoire' }),
  cosmic: Object.freeze({ label: 'Céu Cósmico', background: '/assets/astral/backgrounds/results-desktop.webp', overlay: 'rgba(18, 34, 53, .66)', ink: '#F8F3E9', gold: '#DEC58E', card: 'rgba(17, 34, 53, .78)', style: 'cosmic' }),
});

const ASSETS = Object.freeze({
  mandala: '/assets/astral/celestial/mandala-zodiacal.webp',
  logoMimo: '/assets/astral/logos/mimo-digital-gold.webp',
  branch: '/assets/astral/ornaments/branch-art-nouveau.webp',
  divider: '/assets/astral/ornaments/divider-diamond.webp',
  star: '/assets/astral/ornaments/star.webp',
});
const imageCache = new Map();
const POSITION_META = Object.freeze([
  Object.freeze({ key: 'sun', label: 'Sol', icon: '☉' }),
  Object.freeze({ key: 'moon', label: 'Lua', icon: '☾' }),
  Object.freeze({ key: 'ascendant', label: 'Ascendente', icon: '↑' }),
]);

function loadImage(source) {
  if (!imageCache.has(source)) {
    const promise = new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`Não foi possível carregar o asset local ${source}.`));
      image.src = source;
    });
    imageCache.set(source, promise);
  }
  return imageCache.get(source);
}

function coverImage(context, image, width, height) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;
  context.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
}

function roundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
}

function drawWrappedText(context, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = String(text).split(/\s+/u);
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = candidate;
  }
  if (line) lines.push(line);
  const visible = lines.slice(0, maxLines);
  if (lines.length > maxLines) {
    let last = visible[maxLines - 1];
    while (last && context.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
    visible[maxLines - 1] = `${last.trimEnd()}…`;
  }
  visible.forEach((item, index) => context.fillText(item, x, y + index * lineHeight, maxWidth));
  return visible.length;
}

function drawSharePhrase(context, text, width, y, theme) {
  const phrase = `“${text}”`;
  context.textAlign = 'center';
  context.fillStyle = theme.ink;
  context.font = 'italic 31px "Bellefair", Georgia, serif';
  drawWrappedText(context, phrase, width / 2, y, width - 300, 39, 3);
}

function positionFor(result, signsByName) {
  return POSITION_META.flatMap((meta) => {
    const body = result?.[meta.key];
    if (body?.status !== 'valid' || typeof body.sign !== 'string') return [];
    const sign = signsByName.get(body.sign);
    return sign ? [{ ...meta, sign }] : [];
  });
}

function drawFrame(context, width, height, theme) {
  context.strokeStyle = theme.gold;
  context.lineWidth = 3;
  context.strokeRect(42, 42, width - 84, height - 84);
  context.lineWidth = 1;
  context.strokeStyle = `${theme.gold}88`;
  context.strokeRect(58, 58, width - 116, height - 116);
  const corner = 92;
  for (const [x, y, sx, sy] of [[54, 54, 1, 1], [width - 54, 54, -1, 1], [54, height - 54, 1, -1], [width - 54, height - 54, -1, -1]]) {
    context.beginPath();
    context.moveTo(x, y + sy * corner);
    context.quadraticCurveTo(x, y, x + sx * corner, y);
    context.stroke();
  }
}

function drawPosition(context, item, x, y, width, height, theme, iconImage, symbolImage) {
  roundedRect(context, x, y, width, height, 24);
  context.fillStyle = theme.card;
  context.fill();
  context.strokeStyle = `${theme.gold}99`;
  context.lineWidth = 2;
  context.stroke();
  if (iconImage) context.drawImage(iconImage, x + 26, y + (height - 66) / 2, 66, 66);
  context.textAlign = 'left';
  context.fillStyle = theme.gold;
  context.font = '600 25px "Astral Space Grotesk", sans-serif';
  context.fillText(item.label.toLocaleUpperCase('pt-BR'), x + 110, y + height / 2 - 19, width - 300);
  context.fillStyle = theme.ink;
  context.font = '48px "Young Serif", Georgia, serif';
  context.fillText(item.sign.name, x + 110, y + height / 2 + 39, width - 300);
  if (symbolImage) context.drawImage(symbolImage, x + width - 106, y + (height - 66) / 2, 66, 66);
}

function drawStory(context, width, height, theme, data) {
  context.textAlign = 'center';
  context.fillStyle = theme.gold;
  context.font = '400 34px "Henny Penny", Georgia, serif';
  context.fillText('Mimo Astral', width / 2, 190);
  context.fillStyle = theme.ink;
  context.font = '400 72px "Young Serif", Georgia, serif';
  context.fillText('Meu mapa astral', width / 2, 300, 900);
  context.fillStyle = theme.gold;
  context.font = '400 28px "Astral Space Grotesk", sans-serif';
  context.fillText('Uma leitura simbólica do céu', width / 2, 360);

  if (data.mandala) {
    context.save();
    context.globalAlpha = theme.style === 'mystic' ? .10 : .06;
    context.drawImage(data.mandala, width / 2 - 300, 650, 600, 600);
    context.restore();
  }

  const items = data.positions;
  const solar = data.solarSign;
  const hasSolar = Boolean(solar?.confirmed);
  const rowHeight = items.length === 3 ? 142 : 156;
  const gap = 18;
  const otherItems = items.filter((item) => item.key !== 'sun');
  context.textAlign = 'center';
  if (!items.length) {
    context.fillStyle = theme.ink;
    context.font = '400 38px "Bellefair", Georgia, serif';
    drawWrappedText(context, 'Algumas posições não puderam ser confirmadas neste cálculo.', width / 2, 800, 780, 48, 3);
  }

  if (hasSolar && solar?.illustration) {
    const art = solar.illustration;
    const artHeight = 390;
    const artWidth = artHeight * art.naturalWidth / art.naturalHeight;
    context.save();
    context.globalAlpha = .96;
    context.drawImage(art, width / 2 - artWidth / 2, 475, artWidth, artHeight);
    context.restore();
    if (solar.constellation) {
      context.save();
      context.globalAlpha = .72;
      context.drawImage(solar.constellation, width - 286, 665, 132, 132);
      context.restore();
    }
    drawPosition(context, items.find((item) => item.key === 'sun'), 122, 875, width - 244, 146, theme, data.positionIcons.sun, data.signSymbols[solar.confirmed.slug]);
    if (solar.confirmed.phrase) {
      drawSharePhrase(context, solar.confirmed.phrase, width, 1055, theme);
    }
    const startY = otherItems.length === 2 ? 1280 : 1260;
    otherItems.forEach((item, index) => drawPosition(context, item, 122, startY + index * (rowHeight + gap), width - 244, rowHeight, theme, data.positionIcons[item.key], data.signSymbols[item.sign.slug]));
  } else {
    const totalHeight = items.length * rowHeight + Math.max(0, items.length - 1) * gap;
    const startY = Math.round(970 - totalHeight / 2);
    items.forEach((item, index) => drawPosition(context, item, 122, startY + index * (rowHeight + gap), width - 244, rowHeight, theme, data.positionIcons[item.key], data.signSymbols[item.sign.slug]));
  }

  context.fillStyle = theme.ink;
  context.font = '400 38px "Bellefair", Georgia, serif';
  context.fillText('Descubra suas estrelas', width / 2, 1700);
  context.drawImage(data.star, width / 2 - 13, 1722, 26, 27.04);
  roundedRect(context, width / 2 - 31, 1756, 62, 46, 12);
  context.fillStyle = '#2C1D39';
  context.fill();
  context.drawImage(data.logoMimo, width / 2 - 22, 1759, 44, 39.69);
}

function drawFeed(context, width, height, theme, data) {
  context.textAlign = 'center';
  context.fillStyle = theme.gold;
  context.font = '400 30px "Henny Penny", Georgia, serif';
  context.fillText('Mimo Astral', width / 2, 125);
  context.fillStyle = theme.ink;
  context.font = '400 58px "Young Serif", Georgia, serif';
  context.fillText('O céu que existe', width / 2, 210);
  context.fillText('em mim', width / 2, 275);
  if (data.mandala && theme.style !== 'grimoire') {
    context.save();
    context.globalAlpha = .06;
    context.drawImage(data.mandala, width / 2 - 230, 365, 460, 460);
    context.restore();
  }

  const items = data.positions;
  const gap = 18;
  const cardWidth = (width - 172 - gap * Math.max(0, items.length - 1)) / Math.max(items.length, 1);
  const startX = (width - (cardWidth * items.length + gap * Math.max(0, items.length - 1))) / 2;
  const solar = data.solarSign;
  const secondary = items.filter((item) => item.key !== 'sun');
  const secondaryY = solar?.confirmed ? (secondary.length === 2 ? 990 : 950) : 690;
  const secondaryCardHeight = 238;
  secondary.forEach((item, index) => {
    const x = startX + index * (cardWidth + gap);
    const y = secondaryY;
    roundedRect(context, x, y, cardWidth, secondaryCardHeight, 22);
    context.fillStyle = theme.card;
    context.fill();
    context.strokeStyle = `${theme.gold}aa`;
    context.lineWidth = 2;
    context.stroke();
    const symbol = data.signSymbols[item.sign.slug];
    if (symbol) context.drawImage(symbol, x + cardWidth / 2 - 43, y + 22, 86, 86);
    context.fillStyle = theme.gold;
    context.font = '600 23px "Astral Space Grotesk", sans-serif';
    context.fillText(item.label.toLocaleUpperCase('pt-BR'), x + cardWidth / 2, y + 137, cardWidth - 22);
    context.fillStyle = theme.ink;
    context.font = '400 35px "Young Serif", Georgia, serif';
    context.fillText(item.sign.name, x + cardWidth / 2, y + 192, cardWidth - 22);
  });

  if (solar?.confirmed) {
    if (solar.illustration) {
      const maxHeight = 390;
      const imageWidth = maxHeight * solar.illustration.naturalWidth / solar.illustration.naturalHeight;
      context.drawImage(solar.illustration, width / 2 - imageWidth / 2, 340, imageWidth, maxHeight);
    }
    if (solar.constellation) {
      context.save();
      context.globalAlpha = .82;
      context.drawImage(solar.constellation, width - 245, 455, 120, 120);
      context.restore();
    }
    context.fillStyle = theme.ink;
    const phrase = `“${solar.confirmed.phrase}”`;
    context.drawImage(data.divider, width / 2 - 145, 755, 290, 65.4);
    drawSharePhrase(context, solar.confirmed.phrase, width, 850, theme);
  } else {
    context.fillStyle = theme.gold;
    context.font = '400 34px "Bellefair", Georgia, serif';
    context.fillText('Meu céu, no meu tempo', width / 2, 850);
  }

  context.fillStyle = theme.gold;
  context.font = '400 26px "Astral Space Grotesk", sans-serif';
  context.fillText('Uma leitura simbólica do céu', width / 2, height - 72);
  roundedRect(context, width / 2 - 23, height - 60, 46, 34, 8);
  context.fillStyle = '#2C1D39';
  context.fill();
  context.drawImage(data.logoMimo, width / 2 - 16, height - 58, 32, 28.88);
}

async function prepareAssets(positions, theme) {
  const required = [ASSETS.logoMimo, ASSETS.star, ASSETS.divider];
  if (theme.style === 'mystic' || theme.style === 'cosmic') required.push(ASSETS.mandala);
  if (theme.background) required.push(theme.background);
  for (const item of positions) {
    required.push(`/assets/astral/symbols/${item.sign.slug}.webp`, `/assets/astral/icons/${item.key}.webp`);
  }
  if (positions.some((item) => item.key === 'sun')) {
    const sun = positions.find((item) => item.key === 'sun').sign;
    required.push(`/assets/astral/zodiac/${sun.slug}.webp`, `/assets/astral/constellations/${sun.slug}.webp`);
  }
  const entries = await Promise.all([...new Set(required)].map(async (path) => [path, await loadImage(path)]));
  return new Map(entries);
}

export async function renderShareArt(canvas, { format, theme: themeKey, chart, signs }) {
  const dimensions = CANVAS_FORMATS[format];
  const theme = THEMES[themeKey];
  if (!dimensions || !theme || !Array.isArray(signs)) throw new TypeError('Formato, tema ou signos inválidos para a arte astral.');
  await document.fonts.ready;
  await Promise.all([
    document.fonts.load('400 48px "Henny Penny"'),
    document.fonts.load('400 48px "Young Serif"'),
    document.fonts.load('400 36px "Bellefair"'),
    document.fonts.load('400 28px "Astral Space Grotesk"'),
  ]);
  const signsByName = new Map(signs.map((sign) => [sign.name, sign]));
  const positions = positionFor(chart, signsByName);
  const assets = await prepareAssets(positions, theme);
  const context = canvas.getContext('2d', { alpha: false });
  canvas.width = dimensions.width;
  canvas.height = dimensions.height;
  context.clearRect(0, 0, canvas.width, canvas.height);
  if (theme.background) coverImage(context, assets.get(theme.background), canvas.width, canvas.height);
  else context.fillStyle = theme.overlay, context.fillRect(0, 0, canvas.width, canvas.height);
  if (theme.background) {
    context.fillStyle = theme.overlay;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  if (theme.style === 'grimoire') {
    context.fillStyle = 'rgba(255, 250, 239, .18)';
    context.fillRect(0, 0, canvas.width, canvas.height);
    const branch = await loadImage(ASSETS.branch);
    context.save();
    context.globalAlpha = .46;
    context.drawImage(branch, 48, 86, 119.04, 144);
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
    context.drawImage(branch, 48, 86, 119.04, 144);
    context.restore();
  }
  drawFrame(context, canvas.width, canvas.height, theme);

  const solarItem = positions.find((item) => item.key === 'sun');
  const solarSign = solarItem ? {
    confirmed: solarItem.sign,
    illustration: assets.get(`/assets/astral/zodiac/${solarItem.sign.slug}.webp`),
    constellation: assets.get(`/assets/astral/constellations/${solarItem.sign.slug}.webp`),
  } : null;
  const data = {
    positions,
    solarSign,
    mandala: assets.get(ASSETS.mandala),
    logoMimo: assets.get(ASSETS.logoMimo),
    divider: assets.get(ASSETS.divider),
    star: assets.get(ASSETS.star),
    positionIcons: Object.fromEntries(positions.map((item) => [item.key, assets.get(`/assets/astral/icons/${item.key}.webp`)])),
    signSymbols: Object.fromEntries(positions.map((item) => [item.sign.slug, assets.get(`/assets/astral/symbols/${item.sign.slug}.webp`)])),
  };
  if (format === 'story') drawStory(context, canvas.width, canvas.height, theme, data);
  else drawFeed(context, canvas.width, canvas.height, theme, data);
  if (theme.style === 'grimoire') {
    const branch = await loadImage(ASSETS.branch);
    context.save();
    context.globalAlpha = .35;
    context.translate(0, canvas.height);
    context.scale(1, -1);
    context.drawImage(branch, 48, 86, 119.04, 144);
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
    context.drawImage(branch, 48, 86, 119.04, 144);
    context.restore();
  }
  return Object.freeze({ width: canvas.width, height: canvas.height, confirmedPositions: positions.map((item) => item.key), theme: theme.label, format });
}

export const SHARE_ART_THEMES = Object.freeze(Object.fromEntries(Object.entries(THEMES).map(([key, value]) => [key, value.label])));
export const SHARE_ART_FORMATS = Object.freeze(Object.fromEntries(Object.entries(CANVAS_FORMATS).map(([key, value]) => [key, { width: value.width, height: value.height }])));
