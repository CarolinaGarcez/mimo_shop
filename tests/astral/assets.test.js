import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const manifest = JSON.parse(await readFile(path.join(root, 'src/data/astral/assets/manifest.json'), 'utf8'));
const signs = JSON.parse(await readFile(path.join(root, 'src/data/astral/signs/signs.json'), 'utf8')).signs;

const expectedCategoryCounts = {
  'sign-illustration': 12,
  'zodiac-symbol': 12,
  constellation: 12,
  'stage-background': 6,
  'ui-icon': 10,
  element: 4,
  modality: 3,
  'rulership-icon': 8,
  'cover-decoration': 2,
  'position-illustration': 3,
  ornament: 5,
  logo: 2,
  favicon: 1,
};

function encodedTransparency(bytes, format) {
  if (format === 'svg') {
    const source = bytes.toString('utf8');
    assert.match(source, /^<svg\b[\s\S]*<\/svg>\s*$/i, 'SVG document is complete');
    assert.match(source, /<svg\b[^>]*\bviewBox=/i, 'SVG has a scalable viewBox');
    return /(?:fill="none"|fill-opacity="0(?:\.\d+)?"|stop-opacity="0(?:\.\d+)?"|opacity="0(?:\.\d+)?")/i.test(source);
  }
  if (format === 'webp') {
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', 'WebP RIFF signature');
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', 'WebP container signature');
    let offset = 12;
    while (offset + 8 <= bytes.length) {
      const chunkType = bytes.toString('ascii', offset, offset + 4);
      const chunkLength = bytes.readUInt32LE(offset + 4);
      const chunkData = offset + 8;
      assert.ok(chunkData + chunkLength <= bytes.length, `${chunkType} chunk stays inside the WebP file`);
      if (chunkType === 'VP8X') return Boolean(bytes[chunkData] & 0x10);
      if (chunkType === 'ALPH') return true;
      offset = chunkData + chunkLength + (chunkLength & 1);
    }
    throw new Error('WebP asset does not expose a supported alpha flag.');
  }
  if (format === 'png') {
    assert.equal(bytes.toString('ascii', 1, 4), 'PNG', 'PNG signature');
    assert.equal(bytes.toString('ascii', 12, 16), 'IHDR', 'PNG IHDR chunk');
    const colorType = bytes[25];
    assert.ok([0, 2, 3, 4, 6].includes(colorType), `valid PNG color type ${colorType}`);
    return colorType === 4 || colorType === 6;
  }
  throw new Error(`Transparency decoder is not defined for ${format}.`);
}

test('version 2 local asset manifest has complete, unique, content-verified file metadata', async () => {
  assert.equal(manifest.version, 2);
  assert.ok(Array.isArray(manifest.assets));
  assert.equal(manifest.assets.length, Object.values(expectedCategoryCounts).reduce((sum, count) => sum + count, 0));
  assert.deepEqual(
    Object.fromEntries(Object.keys(expectedCategoryCounts).map((category) => [category, manifest.assets.filter((asset) => asset.category === category).length])),
    expectedCategoryCounts,
  );
  assert.equal(new Set(manifest.assets.map((asset) => asset.id)).size, manifest.assets.length, 'asset ids are unique');
  assert.equal(new Set(manifest.assets.map((asset) => asset.path)).size, manifest.assets.length, 'published paths are unique');
  assert.equal(new Set(manifest.assets.map((asset) => asset.sha256)).size, manifest.assets.length, 'published files are not duplicated');

  for (const asset of manifest.assets) {
    assert.match(asset.path, /^\/assets\/astral\/[a-z0-9/-]+\.(?:webp|png|svg)$/);
    assert.ok(!asset.path.includes('..'), `${asset.id} path cannot traverse directories`);
    assert.equal(asset.path.endsWith(`.${asset.format}`), true, `${asset.id} format matches its path`);
    assert.ok(asset.width > 0 && asset.height > 0 && asset.bytes > 0, `${asset.id} has positive dimensions and size`);
    assert.equal(typeof asset.hasTransparency, 'boolean', `${asset.id} declares transparency`);
    assert.match(asset.sha256, /^[a-f\d]{64}$/i, `${asset.id} has a SHA-256 digest`);
    assert.equal(typeof asset.altText, 'string');
    if (asset.category === 'stage-background') assert.equal(asset.altText, '', `${asset.id} is decorative CSS background without redundant alt text`);
    else assert.ok(asset.altText.trim().length > 0, `${asset.id} has descriptive alternative text`);
    assert.ok(Object.hasOwn(expectedCategoryCounts, asset.category), `${asset.id} has a known v2 category`);

    const localPath = path.join(root, 'src', asset.path.slice(1));
    const [metadata, bytes] = await Promise.all([stat(localPath), readFile(localPath)]);
    assert.equal(metadata.size, asset.bytes, `${asset.id} byte size`);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256, `${asset.id} SHA-256`);
    assert.equal(encodedTransparency(bytes, asset.format), asset.hasTransparency, `${asset.id} encoded alpha agrees with manifest`);
  }
});

test('all twelve sign records resolve to their official sign-illustration assets', () => {
  const illustrationAssets = manifest.assets.filter((asset) => asset.category === 'sign-illustration');
  const bySlug = new Map(illustrationAssets.map((asset) => [asset.sign, asset]));
  assert.equal(illustrationAssets.length, 12);
  assert.equal(bySlug.size, 12, 'each sign slug has one principal illustration');

  for (const sign of signs) {
    const asset = bySlug.get(sign.slug);
    assert.ok(asset, `missing principal illustration for ${sign.slug}`);
    assert.equal(asset.id, `sign-${sign.slug}`);
    assert.equal(asset.path, `/assets/astral/zodiac/${sign.slug}.webp`);
    assert.equal(sign.illustrationPath, asset.path.slice(1));
    assert.equal(sign.visualSettings.principalIllustration, asset.path.slice(1));
    assert.ok(asset.altText.startsWith(`${sign.name}:`), `${sign.slug} illustration alt text identifies the sign`);
    for (const color of Object.values(sign.visualSettings.palette)) assert.match(color, /^#[\da-f]{6}$/i);
    assert.equal(sign.visualSettings.palette.background.toLowerCase(), '#21162f');
  }
});

test('transparent celestial cutouts and opaque sign/background images match their encoded alpha', () => {
  const byId = new Map(manifest.assets.map((asset) => [asset.id, asset]));
  for (const id of ['symbol-aries', 'constellation-aries', 'sun-ornamental', 'moon-ornamental', 'ascendant-ornamental', 'logo-mimo-digital-gold', 'logo-vira-mato-gold', 'favicon-astral']) {
    assert.equal(byId.get(id)?.hasTransparency, true, `${id} is an isolated transparent asset`);
  }
  assert.ok(manifest.assets.filter((asset) => ['sign-illustration', 'stage-background'].includes(asset.category)).every((asset) => !asset.hasTransparency));
  assert.equal(byId.get('logo-mimo-digital-gold')?.format, 'webp');
  assert.equal(byId.get('logo-vira-mato-gold')?.format, 'webp');
  assert.equal(byId.get('portal-mandala')?.format, 'webp');
});
