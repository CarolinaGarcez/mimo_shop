import { createAstralAssetCatalog } from './asset-catalog.js';

const SIGNS_PATH = '/data/astral/signs/signs.json';
const PRODUCTS_PATH = '/data/products.json';
const ASTRAL_PRODUCT_IDS = Object.freeze([
  'mimo-astral-livro-de-colorir',
  'jardim-cosmico',
  'calendario-poster-2027-universo-mistico',
  'calendario-mesa-2027-universo-mistico',
]);

function normalizedText(value) {
  return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
}

export function createAstralContentService({ fetchImpl = globalThis.fetch?.bind(globalThis) } = {}) {
  if (typeof fetchImpl !== 'function') throw new TypeError('A Fetch API is required to load local Mimo Astral content.');
  let signsPromise;
  let productsPromise;
  const assetCatalog = createAstralAssetCatalog({ fetchImpl });

  function loadSigns() {
    if (!signsPromise) {
      signsPromise = fetchImpl(SIGNS_PATH)
        .then(async (response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return response.json();
        })
        .then(async (data) => {
          if (!Array.isArray(data.signs) || data.signs.length !== 12) throw new Error('Invalid local sign data.');
          return Promise.all(data.signs.map(async (sign) => {
            const illustration = await assetCatalog.getSignIllustration(sign.slug);
            if (!illustration || sign.illustrationPath !== illustration.path.slice(1) ||
                sign.visualSettings?.principalIllustration !== sign.illustrationPath) {
              throw new Error(`Missing approved local illustration for sign ${sign.slug}.`);
            }
            return Object.freeze({ ...sign, illustrationAsset: illustration });
          }));
        })
        .catch((error) => {
          signsPromise = undefined;
          throw error;
        });
    }
    return signsPromise;
  }

  function loadCollectionProducts() {
    if (!productsPromise) {
      productsPromise = fetchImpl(PRODUCTS_PATH)
        .then(async (response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return response.json();
        })
        .then((products) => {
          if (!Array.isArray(products)) throw new Error('Invalid local product data.');
          return products.filter((product) => {
            const catalogText = normalizedText([
              product.name, product.shortDescription, product.description, product.fullDescription,
            ].join(' '));
            return product.status === 'published' && product.purchaseEnabled === true && product.category === 'calendarios-organizacao'
              && typeof product.id === 'string' && catalogText.includes('universo mistico');
          });
        })
        .catch((error) => {
          productsPromise = undefined;
          throw error;
        });
    }
    return productsPromise;
  }

  function loadAstralProducts() {
    return fetchImpl(PRODUCTS_PATH)
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((products) => {
        if (!Array.isArray(products)) throw new Error('Invalid local product data.');
        const byId = new Map(products.map((product) => [product.id, product]));
        return ASTRAL_PRODUCT_IDS.flatMap((id) => {
          const product = byId.get(id);
          if (!product || !['published', 'coming-soon'].includes(product.status) ||
              (product.status === 'published' && product.purchaseEnabled !== true) ||
              (product.status === 'coming-soon' && product.purchaseEnabled !== false) ||
              !Number.isFinite(product.price) || product.price < 0 ||
              typeof product.image !== 'string' || !product.image.startsWith('assets/images/products/') ||
              (product.status === 'published' && (typeof product.checkoutUrl !== 'string' || !product.checkoutUrl))) return [];
          return [product];
        });
      });
  }

  async function loadPositionAssets() {
    const [sun, moon, ascendant] = await Promise.all([
      assetCatalog.getById('sun-ornamental'),
      assetCatalog.getById('moon-ornamental'),
      assetCatalog.getById('ascendant-ornamental'),
    ]);
    if (!sun || !moon || !ascendant) throw new Error('Missing approved local celestial assets.');
    return Object.freeze({ sun, moon, ascendant });
  }

  return Object.freeze({ loadSigns, loadCollectionProducts, loadAstralProducts, loadPositionAssets });
}
