(() => {
  const carousel = document.querySelector('#campaign-carousel');
  const slidesElement = document.querySelector('#campaign-slides');
  const controls = document.querySelector('#campaign-controls');
  if (!carousel || !slidesElement || !controls) return;

  const internalUrl = (value) => {
    if (typeof value !== 'string' || !value.trim()) return null;
    try {
      const url = new URL(value, window.location.origin);
      return url.origin === window.location.origin ? url : null;
    } catch { return null; }
  };

  const renderFailure = () => {
    const message = document.createElement('p');
    message.className = 'campaign-loading';
    message.setAttribute('role', 'status');
    message.textContent = 'Não foi possível carregar as novidades. Explore os calendários no catálogo.';
    const link = document.createElement('a');
    link.className = 'btn btn-primary calendar-launch-cta';
    link.href = '/catalogo?categoria=calendarios-organizacao';
    link.textContent = 'Ver calendários';
    slidesElement.replaceChildren(message, link);
  };

  const makeSlide = (campaign, index, count, products) => {
    const imageEntries = Array.isArray(campaign.images)
      ? campaign.images
      : campaign.image ? [{ src: campaign.image, alt: campaign.imageAlt }] : [];
    const images = imageEntries.map((entry) => {
      if (!entry || typeof entry.src !== 'string') return null;
      const url = internalUrl(entry.src);
      if (!url) return null;
      return { url, alt: typeof entry.alt === 'string' ? entry.alt : campaign.title, label: typeof entry.label === 'string' ? entry.label.trim() : '' };
    });
    const destination = internalUrl(campaign.buttonHref);
    if (!images.length || images.some((image) => !image) || !destination || typeof campaign.title !== 'string' ||
        !Array.isArray(campaign.benefits) || !campaign.benefits.length) return null;

    const slide = document.createElement('article');
    slide.className = 'campaign-slide';
    slide.id = `campaign-slide-${index + 1}`;
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${index + 1} de ${count}`);
    const copy = document.createElement('div');
    copy.className = 'campaign-copy';

    const badge = document.createElement('p');
    badge.className = 'calendar-launch-badge';
    badge.textContent = campaign.badge || '';
    const title = document.createElement('h2');
    title.className = 'campaign-title';
    title.id = `campaign-title-${index + 1}`;
    title.textContent = campaign.title;
    slide.setAttribute('aria-labelledby', title.id);
    const description = document.createElement('p');
    description.className = 'calendar-launch-description';
    description.textContent = campaign.description || '';
    const benefits = document.createElement('ul');
    benefits.className = 'calendar-launch-benefits';
    campaign.benefits.forEach((benefit) => {
      const item = document.createElement('li');
      const sparkle = document.createElement('span');
      sparkle.setAttribute('aria-hidden', 'true');
      sparkle.textContent = '\u2022';
      item.append(sparkle, document.createTextNode(` ${benefit}`));
      benefits.append(item);
    });
    let price = null;
    if (typeof campaign.price === 'string' && campaign.price.trim()) {
      price = document.createElement('p');
      price.className = 'calendar-launch-price';
      price.append(document.createTextNode(`${campaign.price.trim()} `));
      const priceNote = document.createElement('span');
      priceNote.textContent = campaign.priceNote || '';
      price.append(priceNote);
    }
    const link = document.createElement('a');
    link.className = 'btn btn-primary calendar-launch-cta';
    link.dataset.mimoTouchpoint = 'launch_carousel';
    link.dataset.mimoCampaign = campaign.id || 'campaign';
    const product = products.find((item) => item.id === campaign.productId);
    const checkout = product && typeof product.checkoutUrl === 'string' && /^https:\/\/pay\.kiwify\.com\.br\/[A-Za-z0-9]+$/.test(product.checkoutUrl) ? product.checkoutUrl : null;
    if (checkout) window.MimoProductData.setKiwifyCheckoutLink(link, checkout, { productId: product.id, placement: 'launch_carousel', campaign: campaign.id });
    else link.href = destination.href;
    link.append(document.createTextNode(campaign.buttonText || 'Saiba mais'));
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = ' →';
    link.append(arrow);
    const notice = document.createElement('p');
    notice.className = 'calendar-launch-notice';
    notice.textContent = campaign.notice || '';
    const signature = document.createElement('p');
    signature.className = 'calendar-launch-signature';
    signature.textContent = campaign.signature || '';

    copy.append(badge, title, description, benefits);
    if (price) copy.append(price);
    copy.append(link, notice, signature);
    const art = document.createElement('div');
    art.className = 'calendar-launch-art';
    const mockups = document.createElement('div');
    mockups.className = 'campaign-mockups';
    images.forEach((image, imageIndex) => {
      const figure = document.createElement('figure');
      figure.className = `campaign-mockup campaign-mockup-${imageIndex + 1}`;
      const picture = document.createElement('picture');
      const responsiveSource = window.MimoProductData.responsiveImageSource(image.url.href);
      if (responsiveSource) {
        responsiveSource.sizes = '(max-width: 700px) 26vw, (max-width: 1050px) 15vw, 12vw';
        picture.append(responsiveSource);
      }
      const imageElement = document.createElement('img');
      imageElement.dataset.originalSrc = image.url.href;
      imageElement.width = 320;
      imageElement.height = 480;
      imageElement.alt = image.alt;
      imageElement.loading = 'lazy';
      imageElement.fetchPriority = 'low';
      imageElement.decoding = 'async';
      picture.append(imageElement);
      const product = imageEntries[imageIndex] && products.find((item) => item.id === imageEntries[imageIndex].productId && item.status === 'published');
      if (product) {
        const detailLink = document.createElement('a');
        detailLink.className = 'campaign-product-detail';
        detailLink.href = `/catalogo?categoria=${encodeURIComponent(product.category)}&produto=${encodeURIComponent(product.id)}`;
        detailLink.setAttribute('aria-label', `Ver detalhes de ${product.name}`);
        detailLink.append(picture);
        figure.append(detailLink);
      } else figure.append(picture);
      if (image.label) {
        const caption = document.createElement('figcaption');
        caption.textContent = image.label;
        figure.append(caption);
      }
      mockups.append(figure);
    });
    art.append(mockups);
    if (Array.isArray(campaign.themes) && campaign.themes.length) {
      const themes = document.createElement('ul');
      themes.className = 'campaign-themes';
      themes.setAttribute('aria-label', 'Temas dos calendários');
      campaign.themes.forEach((theme) => {
        if (typeof theme !== 'string' || !theme.trim()) return;
        const item = document.createElement('li');
        item.textContent = theme.trim();
        themes.append(item);
      });
      if (themes.childElementCount) art.append(themes);
    }
    slide.append(copy, art);
    return slide;
  };

  Promise.all(['/data/campaigns.json', '/data/products.json'].map((url) => fetch(url).then((response) => { if (!response.ok) throw new Error('Campaign data unavailable'); return response.json(); })))
    .then(([campaigns, products]) => {
      if (!Array.isArray(campaigns) || !Array.isArray(products)) throw new Error('Invalid campaign data');
      const valid = campaigns.map((campaign, index) => makeSlide(campaign, index, campaigns.length, products));
      if (!valid.length || valid.some((slide) => !slide)) throw new Error('Invalid campaign entry');

      let activeIndex = 0;
      const indicators = [];
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      let timer = null;
      let manuallyPaused = false;
      let userInteracting = false;
      const stopTimer = () => { if (timer) window.clearInterval(timer); timer = null; };
      const startTimer = () => {
        stopTimer();
        if (valid.length > 1 && !reduceMotion.matches && !manuallyPaused && !userInteracting && !document.hidden) timer = window.setInterval(() => setActive(activeIndex + 1, false), 6500);
      };
      const announcement = document.createElement('span');
      announcement.className = 'sr-only';
      announcement.setAttribute('aria-live', 'polite');
      announcement.setAttribute('aria-atomic', 'true');

      const setActive = (index, announce = true) => {
        activeIndex = (index + valid.length) % valid.length;
        valid.forEach((slide, slideIndex) => {
          const active = slideIndex === activeIndex;
          slide.hidden = !active;
          slide.inert = !active;
          slide.setAttribute('aria-hidden', String(!active));
          if (active) slide.querySelectorAll('img[data-original-src]').forEach((image) => {
            image.src = image.dataset.originalSrc;
            delete image.dataset.originalSrc;
          });
        });
        indicators.forEach((indicator, indicatorIndex) => {
          indicator.setAttribute('aria-pressed', String(indicatorIndex === activeIndex));
        });
        if (announce && valid.length > 1) announcement.textContent = `Novidade ${activeIndex + 1} de ${valid.length}: ${campaigns[activeIndex].title}`;
      };

      slidesElement.replaceChildren(...valid);
      if (valid.length > 1) {
        carousel.tabIndex = 0;
        const previous = document.createElement('button');
        previous.className = 'campaign-arrow campaign-previous';
        previous.type = 'button';
        previous.setAttribute('aria-label', 'Mostrar novidade anterior');
        previous.setAttribute('aria-controls', 'campaign-slides');
        previous.textContent = '‹';
        previous.addEventListener('click', () => setActive(activeIndex - 1));
        const next = document.createElement('button');
        next.className = 'campaign-arrow campaign-next';
        next.type = 'button';
        next.setAttribute('aria-label', 'Mostrar próxima novidade');
        next.setAttribute('aria-controls', 'campaign-slides');
        next.textContent = '›';
        next.addEventListener('click', () => setActive(activeIndex + 1));
        const dots = document.createElement('div');
        dots.className = 'campaign-indicators';
        dots.setAttribute('role', 'group');
        dots.setAttribute('aria-label', 'Escolher novidade');
        valid.forEach((slide, index) => {
          const indicator = document.createElement('button');
          indicator.className = 'campaign-indicator';
          indicator.type = 'button';
          indicator.setAttribute('aria-label', `Mostrar novidade ${index + 1}: ${campaigns[index].title}`);
          indicator.setAttribute('aria-controls', slide.id);
          indicator.addEventListener('click', () => setActive(index));
          indicators.push(indicator);
          dots.append(indicator);
        });
        const pause = document.createElement('button');
        pause.className = 'campaign-pause';
        pause.type = 'button';
        pause.setAttribute('aria-pressed', 'false');
        pause.textContent = reduceMotion.matches ? 'Reprodução automática desativada' : 'Pausar';
        pause.disabled = reduceMotion.matches;
        pause.addEventListener('click', () => {
          manuallyPaused = !manuallyPaused;
          pause.setAttribute('aria-pressed', String(manuallyPaused));
          pause.textContent = manuallyPaused ? 'Reproduzir' : 'Pausar';
          startTimer();
        });
        controls.replaceChildren(previous, dots, next, pause, announcement);
        controls.hidden = false;

        carousel.addEventListener('pointerenter', () => { userInteracting = true; stopTimer(); });
        carousel.addEventListener('pointerleave', () => { userInteracting = false; startTimer(); });
        carousel.addEventListener('focusin', () => { userInteracting = true; stopTimer(); });
        carousel.addEventListener('focusout', (event) => { if (!carousel.contains(event.relatedTarget)) { userInteracting = false; startTimer(); } });
        carousel.addEventListener('keydown', (event) => {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          if (event.key === 'ArrowLeft') { event.preventDefault(); setActive(activeIndex - 1); }
          else if (event.key === 'ArrowRight') { event.preventDefault(); setActive(activeIndex + 1); }
          else if (event.key === 'Home') { event.preventDefault(); setActive(0); }
          else if (event.key === 'End') { event.preventDefault(); setActive(valid.length - 1); }
        });

        let touchStartX = null;
        let suppressSwipeClick = false;
        carousel.addEventListener('pointerdown', (event) => {
          userInteracting = true; stopTimer();
          touchStartX = event.pointerType === 'touch' ? event.clientX : null;
        }, { passive: true });
        carousel.addEventListener('pointerup', (event) => {
          if (touchStartX === null) return;
          const distance = event.clientX - touchStartX;
          touchStartX = null;
          userInteracting = false; startTimer();
          if (Math.abs(distance) > 48) {
            suppressSwipeClick = true;
            setActive(activeIndex + (distance < 0 ? 1 : -1));
            window.setTimeout(() => { suppressSwipeClick = false; }, 400);
          }
        }, { passive: true });
        carousel.addEventListener('pointercancel', () => { touchStartX = null; userInteracting = false; startTimer(); }, { passive: true });
        document.addEventListener('visibilitychange', startTimer);
        reduceMotion.addEventListener?.('change', () => {
          pause.disabled = reduceMotion.matches;
          pause.textContent = reduceMotion.matches ? 'Reprodução automática desativada' : manuallyPaused ? 'Reproduzir' : 'Pausar';
          startTimer();
        });
        startTimer();
        carousel.addEventListener('click', (event) => {
          if (!suppressSwipeClick) return;
          event.preventDefault();
          event.stopImmediatePropagation();
        }, true);
      } else {
        controls.hidden = true;
        carousel.removeAttribute('tabindex');
      }
      setActive(0, false);
    })
    .catch(renderFailure);
})();
