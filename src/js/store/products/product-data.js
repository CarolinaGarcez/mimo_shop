(() => {
  const ATTRIBUTION_STORAGE_KEY = 'mimo:kiwify-attribution:v1';
  const TOUCHPOINT_STORAGE_KEY = 'mimo:kiwify-touchpoint:v1';
  const SESSION_MAX_AGE = 2 * 60 * 60 * 1000;
  const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  const VALUE_PATTERN = /^[a-z0-9][a-z0-9._~-]{0,79}$/i;
  const SAFE_PLACEMENTS = new Set([
    'hero_banner', 'launch_carousel', 'home_showcase', 'catalog', 'product_detail',
    'header_catalog', 'footer_catalog', 'instagram_bio', 'newsletter', 'campaign',
  ]);
  let memoryAttribution = null;
  let memoryTouchpoint = null;

  const validValue = (value) => {
    if (typeof value !== 'string') return null;
    const normalized = value.trim();
    if (!VALUE_PATTERN.test(normalized) || /\d{8,}/.test(normalized) || /@/.test(normalized)) return null;
    return normalized;
  };

  const safeStorageRead = (key) => {
    try { return window.sessionStorage.getItem(key); } catch { return null; }
  };

  const safeStorageWrite = (key, value) => {
    try { window.sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* session storage may be unavailable */ }
  };

  const readValidUtms = (search) => {
    const params = new URLSearchParams(search || '');
    const utms = {};
    UTM_KEYS.forEach((key) => {
      const value = params.getAll(key).map(validValue).find(Boolean);
      if (value) utms[key] = value;
    });
    return utms;
  };

  const readSavedAttribution = () => {
    try {
      const saved = JSON.parse(safeStorageRead(ATTRIBUTION_STORAGE_KEY) || 'null');
      if (!saved || !Number.isFinite(saved.updatedAt) || Date.now() - saved.updatedAt > SESSION_MAX_AGE) return null;
      const utms = {};
      UTM_KEYS.forEach((key) => { const value = validValue(saved.utms?.[key]); if (value) utms[key] = value; });
      return { utms, source: validValue(saved.source), medium: validValue(saved.medium), updatedAt: saved.updatedAt };
    } catch { return null; }
  };

  const sourceFromReferrer = () => {
    let hostname = '';
    try {
      const referrer = document.referrer;
      if (!referrer) return { source: 'direct', medium: 'none' };
      const parsed = new URL(referrer);
      if (parsed.origin === window.location.origin) return { source: 'mimo_digital', medium: 'owned' };
      hostname = parsed.hostname.toLowerCase().replace(/^www\./, '');
    } catch { return { source: 'direct', medium: 'none' }; }

    const sourceMap = [
      [/^(?:instagram\.com|l\.instagram\.com)$/, ['instagram', 'social']],
      [/^(?:facebook\.com|m\.facebook\.com|fb\.com)$/, ['facebook', 'social']],
      [/^(?:tiktok\.com|vm\.tiktok\.com)$/, ['tiktok', 'social']],
      [/^(?:pinterest\.com|pin\.it)$/, ['pinterest', 'social']],
      [/^(?:youtube\.com|youtu\.be)$/, ['youtube', 'social']],
      [/^(?:google\.[a-z.]+)$/, ['google', 'organic']],
      [/^(?:bing\.com)$/, ['bing', 'organic']],
      [/^(?:mail\.google\.com|outlook\.live\.com)$/, ['email', 'email']],
    ];
    const match = sourceMap.find(([pattern]) => pattern.test(hostname));
    if (match) return { source: match[1][0], medium: match[1][1] };
    return { source: 'referral', medium: 'referral' };
  };

  const getAttribution = () => {
    const currentUtms = readValidUtms(window.location.search);
    const saved = readSavedAttribution();
    if (Object.keys(currentUtms).length) {
      const inferred = sourceFromReferrer();
      const attribution = {
        utms: currentUtms,
        source: currentUtms.utm_source || inferred.source,
        medium: currentUtms.utm_medium || inferred.medium,
        updatedAt: Date.now(),
      };
      memoryAttribution = attribution;
      safeStorageWrite(ATTRIBUTION_STORAGE_KEY, attribution);
      return attribution;
    }
    if (saved) { memoryAttribution = saved; return saved; }
    if (memoryAttribution && Date.now() - memoryAttribution.updatedAt <= SESSION_MAX_AGE) return memoryAttribution;
    const inferred = sourceFromReferrer();
    const attribution = { utms: {}, ...inferred, updatedAt: Date.now() };
    memoryAttribution = attribution;
    safeStorageWrite(ATTRIBUTION_STORAGE_KEY, attribution);
    return attribution;
  };

  const readTouchpoint = () => {
    try {
      const saved = JSON.parse(safeStorageRead(TOUCHPOINT_STORAGE_KEY) || 'null');
      if (!saved || !Number.isFinite(saved.updatedAt) || Date.now() - saved.updatedAt > SESSION_MAX_AGE) return null;
      const placement = SAFE_PLACEMENTS.has(saved.placement) ? saved.placement : null;
      const campaign = validValue(saved.campaign);
      return placement ? { placement, campaign, updatedAt: saved.updatedAt } : null;
    } catch { return null; }
  };

  const rememberTouchpoint = (placement, campaign = '') => {
    if (!SAFE_PLACEMENTS.has(placement)) return false;
    const touchpoint = { placement, campaign: validValue(campaign), updatedAt: Date.now() };
    memoryTouchpoint = touchpoint;
    safeStorageWrite(TOUCHPOINT_STORAGE_KEY, touchpoint);
    return true;
  };

  const buildKiwifyCheckoutUrl = (checkoutUrl, options = {}) => {
    if (typeof checkoutUrl !== 'string' || !checkoutUrl.trim()) return null;
    let url;
    try { url = new URL(checkoutUrl); } catch { return null; }
    if (url.protocol !== 'https:' || !(url.hostname === 'kiwify.com.br' || url.hostname.endsWith('.kiwify.com.br'))) return null;

    const productId = validValue(options.productId);
    const placement = SAFE_PLACEMENTS.has(options.placement) ? options.placement : 'product_detail';
    const touchpoint = readTouchpoint() || memoryTouchpoint;
    const explicitCampaign = validValue(options.campaign);
    const context = getAttribution();
    const incomingUtms = readValidUtms(window.location.search);
    const baseUtms = readValidUtms(url.search);
    const utms = { ...baseUtms, ...context.utms, ...incomingUtms };
    const campaign = utms.utm_campaign || explicitCampaign || touchpoint?.campaign || 'always_on';
    const source = utms.utm_source || context.source || 'direct';
    const medium = utms.utm_medium || context.medium || (source === 'direct' ? 'none' : 'referral');
    const content = utms.utm_content || placement;

    url.searchParams.set('utm_source', source);
    url.searchParams.set('utm_medium', medium);
    url.searchParams.set('utm_campaign', campaign);
    url.searchParams.set('utm_content', content);
    if (utms.utm_term) url.searchParams.set('utm_term', utms.utm_term);
    url.searchParams.set('s1', productId || 'unknown_product');
    url.searchParams.set('s2', placement);
    url.searchParams.set('s3', explicitCampaign || touchpoint?.campaign || touchpoint?.placement || campaign);
    return url.href;
  };

  const setKiwifyCheckoutLink = (anchor, checkoutUrl, options = {}) => {
    if (!anchor || typeof anchor.setAttribute !== 'function') return null;
    const taggedUrl = buildKiwifyCheckoutUrl(checkoutUrl, options);
    if (!taggedUrl) return null;
    anchor.href = taggedUrl;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    return taggedUrl;
  };

  const initializeCommerceAttribution = () => {
    document.querySelectorAll('a[data-mimo-buy]').forEach((anchor) => {
      setKiwifyCheckoutLink(anchor, anchor.dataset.checkoutUrl || anchor.href, {
        productId: anchor.dataset.productId,
        placement: anchor.dataset.mimoPlacement,
        campaign: anchor.dataset.mimoCampaign,
      });
    });
  };

  document.addEventListener('click', (event) => {
    const link = event.target?.closest?.('a[data-mimo-touchpoint]');
    if (!link) return;
    rememberTouchpoint(link.dataset.mimoTouchpoint, link.dataset.mimoCampaign || '');
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initializeCommerceAttribution, { once: true });
  else initializeCommerceAttribution();

  const safeImageUrl = (value) => {
    if (typeof value !== 'string' || !value.trim()) return null;
    try {
      const url = new URL(value.trim(), window.location.href);
      return ['https:', 'http:'].includes(url.protocol) && url.origin === window.location.origin ? url : null;
    } catch { return null; }
  };

  const isDisplayable = (product) => {
    if (!product || !['published', 'coming-soon', 'draft'].includes(product.status) || typeof product.id !== 'string' || !product.id.trim() ||
        typeof product.name !== 'string' || !product.name.trim() ||
        typeof (product.shortDescription || product.description) !== 'string' || !(product.shortDescription || product.description).trim() ||
        (product.price !== undefined && (typeof product.price !== 'number' || !Number.isFinite(product.price) || product.price <= 0)) ||
        typeof product.category !== 'string' || !product.category.trim() ||
        (product.kitContents !== undefined && (!Array.isArray(product.kitContents) || product.kitContents.some((item) => typeof item !== 'string')))) return false;
    return true;
  };

  const responsiveImageSource = (image, widths = [320, 640, 960]) => {
    const url = safeImageUrl(image);
    if (!url || !url.pathname.startsWith('/assets/images/')) return null;
    const relative = url.pathname.slice('/assets/images/'.length);
    const extension = relative.lastIndexOf('.');
    if (extension < 0) return null;
    const base = relative.slice(0, extension);
    const separator = base.lastIndexOf('/');
    const directory = separator >= 0 ? base.slice(0, separator) : '';
    const filename = separator >= 0 ? base.slice(separator + 1) : base;
    const optimizedBase = directory ? `${directory}/optimized/${filename}` : `optimized/${filename}`;
    const srcset = widths.map((width) => `${url.origin}/assets/images/${optimizedBase}-${width}.webp ${width}w`).join(', ');
    const source = document.createElement('source');
    source.type = 'image/webp';
    source.srcset = srcset;
    return source;
  };

  const productCategoryNames = Object.freeze({
    'cartoes-digitais': 'Cartões digitais',
    'livros-colorir': 'Livros de colorir',
    'livros-infantis': 'Livros infantis',
    'calendarios-organizacao': 'Calendários pôster',
    'calendarios-mesa': 'Calendários de mesa',
    'planners-organizacao': 'Planners e organização',
    personalizados: 'Personalizados',
  });

  const catalogImageOverrides = Object.freeze({
    'mimo-organiza-minha-vida-em-ordem': 'assets/images/products/planners/catalog-minha-vida-em-ordem-square.webp',
    'calendario-mesa-2027-universo-mistico': 'assets/images/products/calendars/catalog-calendario-mesa-universo-mistico-2027-square.webp',
  });

  const createEditorialCard = (product, { className = 'editorial-product-card', categoryLabel = '', placement = 'catalog', headingTag = 'h3' } = {}) => {
    if (!isDisplayable(product)) return null;
    const article = document.createElement('article');
    article.className = className;
    article.dataset.productId = product.id;
    const detailsUrl = `/produtos/${encodeURIComponent(product.id)}/`;
    const figure = document.createElement('figure');
    figure.className = 'editorial-product-media';
    const image = document.createElement('img');
    image.alt = product.imageAlt || product.name;
    image.loading = 'lazy';
    image.decoding = 'async';
    const catalogOverride = placement === 'catalog' ? catalogImageOverrides[product.id] : null;
    const imageUrl = safeImageUrl(catalogOverride || product.image);
    if (imageUrl) {
      if (catalogOverride) {
        image.width = 640;
        image.height = 640;
      }
      image.src = imageUrl.href;
      const picture = document.createElement('picture');
      const source = responsiveImageSource(imageUrl.href, catalogOverride ? [320, 480, 640] : [320, 480, 640, 768]);
      if (source) {
        source.sizes = catalogOverride
          ? '(max-width: 380px) 88vw, (max-width: 560px) 42vw, (max-width: 759px) 44vw, (max-width: 1280px) 30vw, 22vw'
          : '(max-width: 560px) 88vw, (max-width: 900px) 44vw, (max-width: 1280px) 30vw, 23vw';
        picture.append(source);
      }
      picture.append(image);
      if (product.status === 'published') {
        const link = document.createElement('a');
        link.className = 'editorial-product-image-link';
        link.href = detailsUrl;
        link.setAttribute('aria-label', `Ver ${product.name}`);
        link.append(picture);
        figure.append(link);
      } else figure.append(picture);
    } else {
      const placeholder = document.createElement('div');
      placeholder.className = 'editorial-product-placeholder';
      placeholder.textContent = 'Prévia em preparação';
      figure.append(placeholder);
    }

    const body = document.createElement('div');
    body.className = 'editorial-product-copy';
    const eyebrow = document.createElement('p');
    eyebrow.className = 'editorial-product-eyebrow';
    eyebrow.textContent = product.collection || categoryLabel || productCategoryNames[product.category] || product.category;
    const title = document.createElement(headingTag === 'h2' ? 'h2' : 'h3');
    title.className = 'editorial-product-title';
    if (product.status === 'published') {
      const link = document.createElement('a');
      link.href = detailsUrl;
      link.textContent = product.name;
      title.append(link);
    } else title.textContent = product.name;
    body.append(eyebrow, title);

    if (typeof product.shortDescription === 'string' && product.shortDescription.trim()) {
      const description = document.createElement('p');
      description.className = 'editorial-product-description';
      description.textContent = product.shortDescription.trim();
      body.append(description);
    }

    const bottom = document.createElement('div');
    bottom.className = 'editorial-product-bottom';
    const meta = document.createElement('div');
    meta.className = 'editorial-product-meta';
    const price = document.createElement('p');
    price.className = 'editorial-product-price';
    price.textContent = typeof product.price === 'number'
      ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)
      : '';
    const status = document.createElement('span');
    status.className = `editorial-product-status${product.status === 'coming-soon' ? ' is-coming-soon' : ''}`;
    status.textContent = product.status === 'coming-soon' ? 'Em breve' : 'Disponível';
    meta.append(price, status);
    const action = product.status === 'published' ? document.createElement('a') : document.createElement('button');
    action.className = 'editorial-product-action';
    action.textContent = product.status === 'published' ? 'Ver produto' : 'Em breve';
    if (product.status === 'published') {
      action.href = detailsUrl;
      action.dataset.mimoTouchpoint = placement;
      action.dataset.mimoCampaign = product.id;
    } else {
      action.type = 'button';
      action.disabled = true;
    }
    const actions = document.createElement('div');
    actions.className = 'editorial-product-actions';
    actions.append(action);
    const checkout = product.status === 'published' && product.purchaseEnabled === true
      ? buildKiwifyCheckoutUrl(product.checkoutUrl, { productId: product.id, placement, campaign: product.id })
      : null;
    if (checkout) {
      const buy = document.createElement('a');
      buy.className = 'editorial-product-buy';
      buy.textContent = 'Comprar';
      buy.dataset.mimoBuy = '';
      buy.dataset.productId = product.id;
      buy.dataset.mimoPlacement = placement;
      buy.dataset.mimoCampaign = product.id;
      buy.href = checkout;
      buy.target = '_blank';
      buy.rel = 'noopener noreferrer';
      actions.append(buy);
    }
    bottom.append(meta, actions);
    body.append(bottom);
    article.append(figure, body);
    return article;
  };

  window.MimoProductData = Object.freeze({
    displayable: (products) => (Array.isArray(products) ? products : []).filter(isDisplayable),
    createEditorialCard,
    hasPreview: (product) => Boolean(safeImageUrl(product?.image) || (Array.isArray(product?.previewImages) && product.previewImages.some(safeImageUrl))),
    responsiveImageSource,
    buildKiwifyCheckoutUrl,
    setKiwifyCheckoutLink,
    rememberTouchpoint,
    digitalDeliveryNote: 'Arquivo digital; nenhum item f\u00edsico ser\u00e1 enviado.'
  });
})();
