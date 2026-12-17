const MANIFEST_PATH = '/data/astral/assets/manifest.json';

export function createAstralAssetCatalog({ fetchImpl = globalThis.fetch?.bind(globalThis) } = {}) {
  if (typeof fetchImpl !== 'function') throw new TypeError('A Fetch API is required to load local Mimo Astral assets.');
  let manifestPromise;

  function loadManifest() {
    if (!manifestPromise) {
      manifestPromise = fetchImpl(MANIFEST_PATH)
        .then(async (response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return response.json();
        })
        .then((manifest) => {
          if (manifest.version !== 2 || !Array.isArray(manifest.assets)) throw new Error('Invalid local Mimo Astral asset manifest.');
          const ids = new Set();
          for (const asset of manifest.assets) {
            if (!asset || typeof asset.id !== 'string' || ids.has(asset.id) ||
                typeof asset.path !== 'string' || !asset.path.startsWith('/assets/astral/') ||
                !Number.isInteger(asset.width) || !Number.isInteger(asset.height) ||
                !Number.isInteger(asset.bytes) || typeof asset.hasTransparency !== 'boolean') {
              throw new Error('Invalid entry in local Mimo Astral asset manifest.');
            }
            ids.add(asset.id);
          }
          return Object.freeze(manifest.assets.map((asset) => Object.freeze({ ...asset })));
        })
        .catch((error) => {
          manifestPromise = undefined;
          throw error;
        });
    }
    return manifestPromise;
  }

  async function getById(id) {
    const assets = await loadManifest();
    return assets.find((asset) => asset.id === id) ?? null;
  }

  async function getSignIllustration(slug) {
    const assets = await loadManifest();
    return assets.find((asset) => asset.sign === slug) ?? null;
  }

  async function getNamedAsset(group, key) {
    const manifest = await loadManifest();
    const id = manifest[group]?.[key];
    return typeof id === 'string' ? getById(id) : null;
  }

  return Object.freeze({ loadManifest, getById, getSignIllustration, getNamedAsset });
}
