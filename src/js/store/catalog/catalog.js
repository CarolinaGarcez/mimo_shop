(() => {
  const grid = document.querySelector('#catalog-grid');
  if (!grid) return;

  const search = document.querySelector('#catalog-search');
  const subcategoryWrap = document.querySelector('#catalog-subcategory-wrap');
  const subcategory = document.querySelector('#catalog-subcategory');
  const count = document.querySelector('#catalog-result-count');
  const clearButton = document.querySelector('#catalog-clear');
  const error = document.querySelector('#catalog-error');
  const dialog = document.querySelector('#product-preview');
  const categoryNames = {
    'cartoes-digitais': 'Cart\u00f5es',
    'livros-colorir': 'Livros de colorir',
    'calendarios-organizacao': 'Calend\u00e1rios'
  };
  const subcategoryOptions = {
    'cartoes-digitais': [{ value: 'natal', label: 'Natal' }],
    'livros-colorir': [
      { value: 'infantil', label: 'Infantil' },
      { value: 'antiestresse', label: 'Adulto' }
    ]
  };
  const categoryButtons = [...document.querySelectorAll('[data-category]')];
  const normalize = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').trim();
  const safeCheckout = (value) => {
    if (typeof value !== 'string' || !value.trim()) return null;
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && (url.hostname === 'kiwify.com.br' || url.hostname.endsWith('.kiwify.com.br')) ? url.href : null;
    } catch { return null; }
  };
  const getState = () => {
    const params = new URLSearchParams(location.search);
    return {
      category: categoryNames[params.get('categoria')] ? params.get('categoria') : 'all',
      subcategory: params.get('subcategoria') || '',
      search: params.get('busca') || ''
    };
  };
  const requestedProductId = new URLSearchParams(location.search).get('produto');
  let state = getState();
  let products = [];
  let publishedProductCount = 0;
  let returnFocus = null;
  let previousBodyOverflow = '';
  let requestedProductOpened = false;

  const setSubcategoryOptions = () => {
    const options = subcategoryOptions[state.category] || [];
    subcategoryWrap.hidden = options.length === 0;
    subcategory.replaceChildren(new Option('Todas', ''));
    options.forEach((option) => subcategory.add(new Option(option.label, option.value)));
    if (options.some((option) => option.value === state.subcategory)) subcategory.value = state.subcategory;
    else state.subcategory = '';
  };

  const syncUrl = (historyMethod = 'replaceState') => {
    const params = new URLSearchParams();
    if (state.category !== 'all') params.set('categoria', state.category);
    if (state.subcategory) params.set('subcategoria', state.subcategory);
    if (state.search.trim()) params.set('busca', state.search.trim());
    if (requestedProductId && !requestedProductOpened) params.set('produto', requestedProductId);
    const query = params.toString();
    history[historyMethod](null, '', `${location.pathname}${query ? `?${query}` : ''}`);
  };

  const matches = (product) => {
    if (!['published', 'draft'].includes(product.status)) return false;
    if (state.category !== 'all' && product.category !== state.category) return false;
    if (state.subcategory && product.subcategory !== state.subcategory) return false;
    const query = normalize(state.search);
    if (!query) return true;
    return normalize([
      product.name,
      product.shortDescription,
      product.description,
      product.fullDescription,
      product.category,
      product.subcategory
    ].filter(Boolean).join(' ')).includes(query);
  };

  const makeBuyControl = (product, className = 'catalog-buy', placement = 'catalog') => {
    const checkout = product.purchaseEnabled === true ? safeCheckout(product.checkoutUrl) : null;
    if (!checkout) {
      const button = document.createElement('button');
      button.className = `${className} is-disabled`;
      button.type = 'button';
      button.disabled = true;
      button.textContent = 'Em breve';
      return button;
    }
    const link = document.createElement('a');
    link.className = className;
    window.MimoProductData.setKiwifyCheckoutLink(link, checkout, { productId: product.id, placement });
    link.textContent = 'Comprar';
    return link;
  };

  const productDetailsLink = (product, className = 'catalog-details-link') => {
    if (product.status !== 'published') {
      const button = document.createElement('button');
      button.className = `${className} is-disabled`;
      button.type = 'button';
      button.disabled = true;
      button.textContent = 'Pagina em preparacao';
      return button;
    }
    const link = document.createElement('a');
    link.className = className;
    link.href = `/produtos/${encodeURIComponent(product.id)}/`;
    link.textContent = 'Ver detalhes';
    link.setAttribute('aria-label', `Ver detalhes de ${product.name}`);
    return link;
  };

  const createImage = (src, alt, className) => {
    const image = document.createElement('img');
    image.src = src;
    image.alt = alt || '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.className = className || '';
    image.addEventListener('error', () => {
      const placeholder = document.createElement('div');
      placeholder.className = 'catalog-image-placeholder';
      placeholder.setAttribute('role', 'img');
      placeholder.setAttribute('aria-label', alt || 'Imagem indisponível');
      placeholder.textContent = 'Prévia oficial em preparação';
      image.replaceWith(placeholder);
    }, { once: true });
    return image;
  };

  const openPreview = (product, trigger) => {
    returnFocus = trigger;
    const productSubcategory = (subcategoryOptions[product.category] || []).find((option) => option.value === product.subcategory)?.label;
    document.querySelector('#preview-category').textContent = `${categoryNames[product.category] || ''}${productSubcategory ? ` · ${productSubcategory}` : ''}`;
    document.querySelector('#preview-title').textContent = product.name;
    document.querySelector('#preview-description').textContent = product.fullDescription || product.description || product.shortDescription || '';
    document.querySelector('#preview-price').textContent = typeof product.price === 'number'
      ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)
      : '';
    const kit = document.querySelector('#preview-kit');
    kit.replaceChildren(...(Array.isArray(product.kitContents) ? product.kitContents : []).filter((item) => typeof item === 'string' && item.trim()).map((item) => {
      const li = document.createElement('li'); li.textContent = item.trim(); return li;
    }));
    const format = document.querySelector('#preview-format');
    const fileDetails = [
      typeof product.format === 'string' && product.format.trim() ? `Formato: ${product.format.trim()}` : '',
      typeof product.dimensions === 'string' && product.dimensions.trim() ? `Dimensões: ${product.dimensions.trim()}` : '',
      Number.isInteger(product.pageCount) && product.pageCount > 0 ? `${product.pageCount} páginas` : '',
      Number.isInteger(product.fileCount) && product.fileCount > 0 ? `${product.fileCount} arquivos` : '',
      typeof product.printInstructions === 'string' && product.printInstructions.trim() ? `Impressão: ${product.printInstructions.trim()}` : '',
      typeof product.deliveryMethod === 'string' && product.deliveryMethod.trim() ? `Entrega: ${product.deliveryMethod.trim()}` : '',
      typeof product.usageLicense === 'string' && product.usageLicense.trim() ? `Licença: ${product.usageLicense.trim()}` : '',
    ].filter(Boolean);
    format.hidden = fileDetails.length === 0;
    format.textContent = fileDetails.join(' · ');
    const gallery = document.querySelector('#preview-gallery');
    const images = [product.image, ...(Array.isArray(product.previewImages) ? product.previewImages : [])].filter(Boolean);
    gallery.replaceChildren();
    if (images.length) images.forEach((src, index) => gallery.append(createImage(src, index === 0 ? product.imageAlt || product.name : `${product.name}, imagem de prévia ${index}`, 'preview-image')));
    else {
      const placeholder = document.createElement('div');
      placeholder.className = 'catalog-image-placeholder preview-placeholder';
      placeholder.textContent = 'Prévia oficial em preparação';
      gallery.append(placeholder);
    }
    const buy = document.querySelector('#preview-buy');
    buy.replaceChildren(makeBuyControl(product, 'catalog-buy preview-buy-button'));
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    dialog.querySelector('.product-preview-close').focus();
  };

  const render = (historyMethod = 'replaceState') => {
    setSubcategoryOptions();
    categoryButtons.forEach((button) => {
      const selected = button.dataset.category === state.category;
      button.setAttribute('aria-pressed', String(selected));
    });
    search.value = state.search;
    subcategory.value = state.subcategory;
    const results = products.filter(matches);
    count.textContent = `${results.length} ${results.length === 1 ? 'produto encontrado' : 'produtos encontrados'}`;
    clearButton.disabled = state.category === 'all' && !state.subcategory && !state.search;
    grid.replaceChildren();
    if (!results.length) {
      const empty = document.createElement('div');
      empty.className = 'catalog-empty';
      const heading = document.createElement('h2');
      const message = document.createElement('p');
      if (publishedProductCount === 0) {
        heading.textContent = 'Nenhum produto publicado';
        message.textContent = 'Novos mimos estarão disponíveis em breve.';
      } else if (products.length === 0) {
        heading.textContent = 'Produtos em preparação';
        message.textContent = 'As prévias, os arquivos e o checkout estarão disponíveis quando os produtos estiverem prontos para compra.';
      } else {
        heading.textContent = 'Nenhum mimo por aqui';
        message.textContent = 'Tente buscar por outro termo ou limpar os filtros para ver os produtos disponíveis.';
      }
      empty.append(heading, message);
      grid.append(empty);
      syncUrl(historyMethod);
      return;
    }
    results.forEach((product) => {
      const card = document.createElement('article');
      card.className = 'catalog-card';
      card.dataset.productId = product.id;
      const media = document.createElement('div'); media.className = 'catalog-card-media';
      if (product.image) {
        const imageLink = document.createElement('a');
        imageLink.href = `/produtos/${encodeURIComponent(product.id)}/`;
        imageLink.setAttribute('aria-label', `Ver detalhes de ${product.name}`);
        imageLink.append(createImage(product.image, product.imageAlt || product.name, 'catalog-card-image'));
        media.append(imageLink);
      }
      else {
        const placeholder = document.createElement('div');
        placeholder.className = 'catalog-image-placeholder';
        placeholder.textContent = 'Prévia oficial em preparação';
        media.append(placeholder);
      }
      const body = document.createElement('div'); body.className = 'catalog-card-body';
      const category = document.createElement('p'); category.className = 'catalog-card-category';
      const subcategoryLabel = (subcategoryOptions[product.category] || []).find((option) => option.value === product.subcategory)?.label;
      category.textContent = `${categoryNames[product.category] || ''}${subcategoryLabel ? ` · ${subcategoryLabel}` : ''}`;
      const title = document.createElement('h2'); const titleLink = productDetailsLink(product, 'catalog-title-link'); titleLink.textContent = product.name; title.append(titleLink);
      const description = document.createElement('p'); description.className = 'catalog-card-description'; description.textContent = product.shortDescription || product.description;
      const digitalNote = document.createElement('p'); digitalNote.className = 'catalog-card-kit'; digitalNote.textContent = window.MimoProductData.digitalDeliveryNote;
      const contents = document.createElement('p'); contents.className = 'catalog-card-kit';
      contents.textContent = Array.isArray(product.kitContents) ? product.kitContents.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim()).join(' · ') : '';
      const files = document.createElement('p'); files.className = 'catalog-card-kit catalog-card-files';
      files.textContent = [
        typeof product.format === 'string' && product.format.trim() ? `Formato: ${product.format.trim()}` : '',
        typeof product.dimensions === 'string' && product.dimensions.trim() ? `Dimensões: ${product.dimensions.trim()}` : '',
        Number.isInteger(product.pageCount) && product.pageCount > 0 ? `${product.pageCount} páginas` : '',
        Number.isInteger(product.fileCount) && product.fileCount > 0 ? `${product.fileCount} arquivos` : '',
      ].filter(Boolean).join(' · ');
      const price = document.createElement('p'); price.className = 'catalog-card-price';
      price.textContent = typeof product.price === 'number' ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price) : '';
      const actions = document.createElement('div'); actions.className = 'catalog-card-actions';
      actions.append(productDetailsLink(product));
      actions.append(makeBuyControl(product));
      body.append(category, title, description, digitalNote);
      if (contents.textContent && !normalize(description.textContent).includes(normalize(contents.textContent))) body.append(contents);
      if (files.textContent) body.append(files);
      body.append(price, actions);
      card.append(media, body);
      grid.append(card);
    });
    syncUrl(historyMethod);
    if (!requestedProductOpened && requestedProductId) {
      const product = results.find((item) => item.id === requestedProductId);
      const trigger = product && grid.querySelector(`[data-product-id="${CSS.escape(product.id)}"] .catalog-preview-button`);
      if (product && trigger) {
        requestedProductOpened = true;
        openPreview(product, trigger);
      }
    }
  };

  categoryButtons.forEach((button) => button.addEventListener('click', () => {
    state.category = button.dataset.category;
    state.subcategory = '';
    render('pushState');
  }));
  search.addEventListener('input', () => { state.search = search.value; render(); });
  subcategory.addEventListener('change', () => { state.subcategory = subcategory.value; render('pushState'); });
  clearButton.addEventListener('click', () => { state = { category: 'all', subcategory: '', search: '' }; render('pushState'); search.focus(); });
  addEventListener('popstate', () => { state = getState(); render(); });
  dialog.querySelector('.product-preview-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    document.body.style.overflow = previousBodyOverflow;
    returnFocus?.focus();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),[tabindex]:not([tabindex="-1"])')];
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });

  fetch(new URL('/data/products.json', window.location.origin))
    .then((response) => { if (!response.ok) throw new Error('Catalog unavailable'); return response.json(); })
    .then(async (data) => {
      const eligible = Array.isArray(data) ? data.filter((product) => product && ['published', 'draft'].includes(product.status) && typeof product.id === 'string' && typeof product.name === 'string') : [];
      publishedProductCount = eligible.filter((product) => product.status === 'published').length;
      products = window.MimoProductData.displayable(eligible);
      error.hidden = true;
      if (requestedProductId && products.some((product) => product.id === requestedProductId)) {
        location.replace(`/produtos/${encodeURIComponent(requestedProductId)}/`);
        return;
      }
      render();
    })
    .catch(() => {
      error.hidden = false;
      count.textContent = '';
      grid.replaceChildren();
    });
})();
