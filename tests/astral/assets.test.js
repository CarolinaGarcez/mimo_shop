import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const manifest = JSON.parse(await readFile(path.join(root, 'data/astral/assets/manifest.json'), 'utf8'));
const signs = JSON.parse(await readFile(path.join(root, 'data/astral/signs/signs.json'), 'utf8')).signs;

test('local astral asset manifest has safe paths and complete file metadata', async () => {
  assert.equal(manifest.version, 1);
  assert.equal(manifest.assets.length, 18);
  assert.equal(new Set(manifest.assets.map((asset) => asset.id)).size, manifest.assets.length);
  const hashes = new Set();
  for (const asset of manifest.assets) {
    assert.match(asset.path, /^\/assets\/astral\/[a-z0-9/-]+\.(?:webp|png|svg)$/);
    assert.ok(asset.path.endsWith(`.${asset.format}`));
    assert.ok(asset.width > 0 && asset.height > 0 && asset.bytes > 0);
    assert.equal(typeof asset.hasTransparency, 'boolean');
    assert.ok(typeof asset.altText === 'string');
    const localPath = path.join(root, asset.path.slice(1));
    const [metadata, bytes] = await Promise.all([stat(localPath), readFile(localPath)]);
    assert.equal(metadata.size, asset.bytes, `${asset.id} byte size`);
    const hash = createHash('sha256').update(bytes).digest('hex');
    assert.ok(!hashes.has(hash), `${asset.id} duplicates another published asset`);
    hashes.add(hash);
  }
});

test('all twelve sign records resolve to the matching published illustration', () => {
  const bySlug = new Map(manifest.assets.filter((asset) => asset.sign).map((asset) => [asset.sign, asset]));
  assert.equal(bySlug.size, 12);
  for (const sign of signs) {
    const asset = bySlug.get(sign.slug);
    assert.ok(asset, `missing illustration for ${sign.slug}`);
    assert.equal(sign.illustrationPath, asset.path.slice(1));
    assert.equal(sign.visualSettings.principalIllustration, asset.path.slice(1));
    assert.ok(asset.altText.length > 20);
    for (const color of Object.values(sign.visualSettings.palette)) assert.match(color, /^#[\da-f]{6}$/i);
    assert.equal(sign.visualSettings.palette.background.toLowerCase(), '#21162f');
  }
});

test('isolated celestial elements preserve real transparency and photo backgrounds remain opaque', () => {
  const byId = new Map(manifest.assets.map((asset) => [asset.id, asset]));
  assert.equal(byId.get('sol').hasTransparency, true);
  assert.equal(byId.get('lua').hasTransparency, true);
  assert.equal(byId.get('galaxia').hasTransparency, false);
  assert.ok(manifest.assets.filter((asset) => asset.sign).every((asset) => !asset.hasTransparency));
  assert.equal(byId.get('mimo-digital').format, 'webp');
  assert.equal(byId.get('vira-mato').format, 'png');
  assert.equal(byId.get('mandala-zodiacal').format, 'svg');
});
