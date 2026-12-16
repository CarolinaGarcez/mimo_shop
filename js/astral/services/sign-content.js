const SIGNS_PATH = '/data/astral/signs/signs.json';
const PRODUCTS_PATH = '/data/products.json';

function normalizedText(value) {
  return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
}

export function createAstralContentService({ fetchImpl = globalThis.fetch?.bind(globalThis) } = {}) {
  if (typeof fetchImpl !== 'function') throw new TypeError('A Fetch API is required to load local Mimo Astral content.');
  let signsPromise;
  let productsPromise;

  function loadSigns() {
    if (!signsPromise) {
      signsPromise = fetchImpl(SIGNS_PATH)
        .then(async (response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return response.json();
        })
        .then((data) => {
          if (!Array.isArray(data.signs) || data.signs.length !== 12) throw new Error('Invalid local sign data.');
          return data.signs;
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
            return product.status === 'published' && product.purchaseEnabled === true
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

  return Object.freeze({ loadSigns, loadCollectionProducts });
}
