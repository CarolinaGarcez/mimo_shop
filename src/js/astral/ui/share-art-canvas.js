const CANVAS_FORMATS = Object.freeze({
  story: Object.freeze({ width: 1080, height: 1920, label: 'Stories' }),
  feed: Object.freeze({ width: 1080, height: 1350, label: 'Feed' }),
});

const PALETTE = Object.freeze({ ink: '#FCF6EF', gold: '#E8C982', mutedGold: '#B99A67' });
const ASSETS = Object.freeze({
  background: '/assets/astral/backgrounds/galaxia.webp',
  star: '/assets/astral/ornaments/star.webp',
  divider: '/assets/astral/ornaments/divider-diamond.webp',
});
const POSITION_META = Object.freeze([
  Object.freeze({ key: 'sun', label: 'Sol' }),
  Object.freeze({ key: 'moon', label: 'Lua' }),
  Object.freeze({ key: 'ascendant', label: 'Ascendente' }),
]);
const imageCache = new Map();

function loadImage(source) {
  if (!imageCache.has(source)) {
    imageCache.set(source, new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`Não foi possível carregar o asset local ${source}.`));
      image.src = source;
    }));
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

function positionsFor(chart, signs) {
  const byName = new Map(signs.map((sign) => [sign.name, sign]));
  return POSITION_META.map((position) => {
    const body = chart?.[position.key];
    const sign = body?.status === 'valid' && typeof body.sign === 'string' ? byName.get(body.sign) : null;
    return { ...position, sign: sign ?? null, confirmed: Boolean(sign) };
  });
}

async function prepareAssets(positions) {
  const paths = [ASSETS.background, ASSETS.star, ASSETS.divider];
  for (const position of positions) {
    paths.push(`/assets/astral/icons/${position.key}.webp`);
    if (position.sign) paths.push(`/assets/astral/symbols/${position.sign.slug}.webp`, `/assets/astral/zodiac/${position.sign.slug}.webp`);
  }
  const entries = await Promise.all([...new Set(paths)].map(async (path) => [path, await loadImage(path)]));
  return new Map(entries);
}

async function prepareFonts() {
  await document.fonts.ready;
  const faces = [
    '400 64px "Young Serif"',
    '400 50px "Henny Penny"',
    '400 38px "Bellefair"',
    '600 28px "Astral Space Grotesk"',
  ];
  await Promise.all(faces.map((face) => document.fonts.load(face)));
  if (faces.some((face) => !document.fonts.check(face))) throw new Error('As fontes da identidade Mimo Astral não terminaram de carregar.');
}

function drawFrame(context, width, height) {
  context.strokeStyle = PALETTE.gold;
  context.lineWidth = 3;
  context.strokeRect(42, 42, width - 84, height - 84);
  context.strokeStyle = 'rgba(232, 201, 130, .44)';
  context.lineWidth = 1;
  context.strokeRect(58, 58, width - 116, height - 116);
}

function drawBrand(context, width, y, assets) {
  context.textAlign = 'center';
  context.fillStyle = PALETTE.gold;
  context.font = '400 52px "Henny Penny", Georgia, serif';
  context.fillText('Mimo Astral', width / 2, y);
  context.drawImage(assets.get(ASSETS.star), width / 2 - 17, y + 24, 34, 35.3);
}

function drawHeading(context, width, { titleY, subY, dividerY }, assets) {
  context.textAlign = 'center';
  context.fillStyle = PALETTE.ink;
  context.font = '400 70px "Young Serif", Georgia, serif';
  context.fillText('Meu universo astral', width / 2, titleY, width - 180);
  context.fillStyle = PALETTE.gold;
  context.font = '400 38px "Bellefair", Georgia, serif';
  context.fillText('Existe um universo inteiro em você.', width / 2, subY, width - 180);
  context.drawImage(assets.get(ASSETS.divider), width / 2 - 150, dividerY, 300, 67.7);
}

function drawSolarArt(context, width, y, maxHeight, sunPosition, assets) {
  if (!sunPosition?.sign) return 0;
  const art = assets.get(`/assets/astral/zodiac/${sunPosition.sign.slug}.webp`);
  const scale = Math.min(maxHeight / art.naturalHeight, 560 / art.naturalWidth);
  const artWidth = art.naturalWidth * scale;
  const artHeight = art.naturalHeight * scale;
  context.save();
  context.globalAlpha = .95;
  context.drawImage(art, (width - artWidth) / 2, y, artWidth, artHeight);
  context.restore();
  return artHeight;
}

function drawPosition(context, position, x, y, width, height, assets, compact = false) {
  roundedRect(context, x, y, width, height, 24);
  context.fillStyle = 'rgba(24, 17, 39, .78)';
  context.fill();
  context.strokeStyle = 'rgba(232, 201, 130, .82)';
  context.lineWidth = 2;
  context.stroke();
  const icon = assets.get(`/assets/astral/icons/${position.key}.webp`);
  const iconSize = compact ? 54 : 68;
  context.drawImage(icon, x + 25, y + (height - iconSize) / 2, iconSize, iconSize);
  const textX = x + (compact ? 100 : 112);
  const maxTextWidth = width - (compact ? 180 : 205);
  context.textAlign = 'left';
  context.fillStyle = PALETTE.gold;
  context.font = `600 ${compact ? 22 : 25}px "Astral Space Grotesk", sans-serif`;
  context.fillText(position.label.toLocaleUpperCase('pt-BR'), textX, y + height / 2 - 9, maxTextWidth);
  context.fillStyle = position.confirmed ? PALETTE.ink : '#E9DCCB';
  context.font = `400 ${compact ? 34 : 43}px "Young Serif", Georgia, serif`;
  context.fillText(position.sign?.name ?? 'Não confirmado', textX, y + height / 2 + (compact ? 34 : 42), maxTextWidth);
  if (position.sign) {
    const symbol = assets.get(`/assets/astral/symbols/${position.sign.slug}.webp`);
    const symbolSize = compact ? 58 : 70;
    context.drawImage(symbol, x + width - symbolSize - 25, y + (height - symbolSize) / 2, symbolSize, symbolSize);
  }
}

function drawCallToAction(context, width, y, assets) {
  context.textAlign = 'center';
  context.fillStyle = PALETTE.ink;
  context.font = '400 42px "Bellefair", Georgia, serif';
  context.fillText('Descubra gratuitamente o seu.', width / 2, y, width - 160);
  context.fillStyle = PALETTE.gold;
  context.font = '600 26px "Astral Space Grotesk", sans-serif';
  context.fillText('mimo-shop.pages.dev/mimo-astral', width / 2, y + 68, width - 150);
  context.drawImage(assets.get(ASSETS.star), width / 2 - 11, y + 90, 22, 22.8);
}

function drawStory(context, width, assets, positions) {
  drawBrand(context, width, 180, assets);
  drawHeading(context, width, { titleY: 340, subY: 420, dividerY: 450 }, assets);
  const solar = positions.find((position) => position.key === 'sun');
  const artHeight = drawSolarArt(context, width, 520, 360, solar, assets);
  const firstY = artHeight ? 900 : 600;
  const cardHeight = 140;
  positions.forEach((position, index) => drawPosition(context, position, 126, firstY + index * 164, width - 252, cardHeight, assets));
  drawCallToAction(context, width, artHeight ? 1550 : 1320, assets);
}

function drawFeed(context, width, assets, positions) {
  drawBrand(context, width, 125, assets);
  drawHeading(context, width, { titleY: 245, subY: 312, dividerY: 338 }, assets);
  const solar = positions.find((position) => position.key === 'sun');
  const artHeight = drawSolarArt(context, width, 415, 245, solar, assets);
  const firstY = artHeight ? 685 : 430;
  const cardHeight = 128;
  positions.forEach((position, index) => drawPosition(context, position, 112, firstY + index * 142, width - 224, cardHeight, assets, true));
  drawCallToAction(context, width, artHeight ? 1160 : 980, assets);
}

export async function renderShareArt(canvas, { format, chart, signs }) {
  const dimensions = CANVAS_FORMATS[format];
  if (!dimensions || !Array.isArray(signs)) throw new TypeError('Formato ou signos inválidos para a arte astral.');
  await prepareFonts();
  const positions = positionsFor(chart, signs);
  const assets = await prepareAssets(positions);
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) throw new Error('Este navegador não conseguiu preparar o canvas para exportação.');
  canvas.width = dimensions.width;
  canvas.height = dimensions.height;
  coverImage(context, assets.get(ASSETS.background), canvas.width, canvas.height);
  const wash = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  wash.addColorStop(0, 'rgba(14, 12, 31, .44)');
  wash.addColorStop(.5, 'rgba(21, 17, 40, .27)');
  wash.addColorStop(1, 'rgba(12, 11, 28, .53)');
  context.fillStyle = wash;
  context.fillRect(0, 0, canvas.width, canvas.height);
  drawFrame(context, canvas.width, canvas.height);
  if (format === 'story') drawStory(context, canvas.width, assets, positions);
  else drawFeed(context, canvas.width, assets, positions);
  return Object.freeze({
    width: canvas.width,
    height: canvas.height,
    confirmedPositions: positions.filter((position) => position.confirmed).map((position) => position.key),
    unconfirmedPositions: positions.filter((position) => !position.confirmed).map((position) => position.key),
    format: dimensions.label,
  });
}

export function exportShareArtPng(canvas) {
  return new Promise((resolve, reject) => {
    if (typeof canvas?.toBlob !== 'function') {
      reject(new Error('Este navegador não oferece exportação PNG pelo canvas.'));
      return;
    }
    canvas.toBlob((blob) => {
      if (!blob || blob.type !== 'image/png' || blob.size === 0) {
        reject(new Error('O navegador não conseguiu exportar a imagem PNG.'));
        return;
      }
      resolve(blob);
    }, 'image/png');
  });
}

export const SHARE_ART_FORMATS = Object.freeze(Object.fromEntries(Object.entries(CANVAS_FORMATS).map(([key, value]) => [key, { width: value.width, height: value.height }])));
