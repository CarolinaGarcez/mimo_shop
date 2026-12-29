import test from 'node:test';
import assert from 'node:assert/strict';
import { exportShareArtPng, renderShareArt, SHARE_ART_FORMATS } from '../../src/js/astral/ui/share-art-canvas.js';

function createCanvasEnvironment() {
  const loadedImages = [];
  const drawCalls = [];
  const loadedFonts = [];
  const textCalls = [];
  const context = {
    beginPath() {}, roundRect() {}, fill() {}, fillRect() {}, stroke() {}, strokeRect() {}, fillText(text) { textCalls.push(String(text)); }, save() {}, restore() {},
    drawImage(...args) { drawCalls.push(args); },
    createLinearGradient() { return { addColorStop() {} }; },
  };
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => context,
  };
  const originalImage = globalThis.Image;
  const originalDocument = globalThis.document;
  globalThis.Image = class {
    constructor() { this.naturalWidth = 1086; this.naturalHeight = 1448; }
    set src(value) { this._src = value; loadedImages.push(value); this.onload?.(); }
    get src() { return this._src; }
  };
  globalThis.document = {
    fonts: {
      ready: Promise.resolve(),
      async load(face) { loadedFonts.push(face); return [{ family: face }]; },
      check: () => true,
    },
  };
  return {
    canvas, loadedImages, drawCalls, loadedFonts, textCalls,
    restore() {
      if (originalImage === undefined) delete globalThis.Image;
      else globalThis.Image = originalImage;
      if (originalDocument === undefined) delete globalThis.document;
      else globalThis.document = originalDocument;
    },
  };
}

const signs = [
  { name: 'Áries', slug: 'aries' },
  { name: 'Touro', slug: 'touro' },
];

test('share art uses the requested Stories and Feed pixel dimensions', async (t) => {
  const env = createCanvasEnvironment();
  t.after(env.restore);
  const emptyChart = { sun: { status: 'unavailable' }, moon: { status: 'unavailable' }, ascendant: { status: 'unavailable' } };
  const story = await renderShareArt(env.canvas, { format: 'story', chart: emptyChart, signs });
  assert.deepEqual(SHARE_ART_FORMATS.story, { width: 1080, height: 1920 });
  assert.equal(story.width, 1080);
  assert.equal(story.height, 1920);
  assert.ok(env.loadedImages.includes('/assets/astral/backgrounds/galaxia.webp'));
  for (const position of ['sun', 'moon', 'ascendant']) assert.ok(env.loadedImages.includes(`/assets/astral/icons/${position}.webp`));
  const feed = await renderShareArt(env.canvas, { format: 'feed', chart: emptyChart, signs });
  assert.deepEqual(SHARE_ART_FORMATS.feed, { width: 1080, height: 1350 });
  assert.equal(feed.width, 1080);
  assert.equal(feed.height, 1350);
});

test('only confirmed signs load as dynamic artwork and indeterminate positions stay unconfirmed', async (t) => {
  const env = createCanvasEnvironment();
  t.after(env.restore);
  const chart = {
    sun: { status: 'valid', sign: 'Áries' },
    moon: { status: 'uncertain', sign: 'Touro' },
    ascendant: { status: 'unavailable' },
  };
  const rendered = await renderShareArt(env.canvas, { format: 'feed', chart, signs });
  assert.deepEqual(rendered.confirmedPositions, ['sun']);
  assert.deepEqual(rendered.unconfirmedPositions, ['moon', 'ascendant']);
  assert.ok(env.loadedImages.includes('/assets/astral/zodiac/aries.webp'));
  assert.ok(env.loadedImages.includes('/assets/astral/symbols/aries.webp'));
  assert.ok(!env.loadedImages.includes('/assets/astral/zodiac/touro.webp'));
  const solarArtCall = env.drawCalls.find(([image]) => image.src === '/assets/astral/zodiac/aries.webp');
  assert.ok(solarArtCall);
  assert.ok(Math.abs(solarArtCall[3] / solarArtCall[4] - 1086 / 1448) < .001);
  assert.ok(env.textCalls.includes('Não confirmado'));
  assert.ok(!env.textCalls.some((text) => /1990|santos|03:45/i.test(text)));
});

test('loads the local galactic background and every identity font before drawing', async (t) => {
  const env = createCanvasEnvironment();
  t.after(env.restore);
  await renderShareArt(env.canvas, { format: 'story', chart: {}, signs });
  assert.deepEqual(env.loadedFonts.map((face) => face.match(/"([^"]+)"/)?.[1]), [
    'Young Serif', 'Henny Penny', 'Bellefair', 'Astral Space Grotesk',
  ]);
});

test('PNG export accepts a nonempty image/png blob and rejects unsupported or empty export', async () => {
  const valid = { toBlob(callback, mime) { assert.equal(mime, 'image/png'); callback(new Blob(['png'], { type: 'image/png' })); } };
  const blob = await exportShareArtPng(valid);
  assert.equal(blob.type, 'image/png');
  assert.ok(blob.size > 0);
  await assert.rejects(exportShareArtPng({}), /não oferece exportação PNG/);
  await assert.rejects(exportShareArtPng({ toBlob(callback) { callback(null); } }), /não conseguiu exportar/);
});
