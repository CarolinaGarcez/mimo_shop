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

  const renderFailure = (text = 'N\u00e3o foi poss\u00edvel carregar as novidades. Explore os produtos no cat\u00e1logo.') => {
    const message = document.createElement('p');
    message.className = 'campaign-loading';
    message.setAttribute('role', 'status');
    message.textContent = text;
    const link = document.createElement('a');
    link.className = 'btn btn-primary calendar-launch-cta';
    link.href = '/catalogo';
    link.textContent = 'Explorar o catálogo';
    slidesElement.replaceChildren(message, link);
  };

  const makeSlide = (campaign, index, count, products) => {
    const campaignProducts = (Array.isArray(campaign.productIds) ? campaign.productIds : [])
      .map((id) => products.find((product) => product.id === id && product.status === 'published' && product.purchaseEnabled === true && Number.isFinite(product.price) && product.price > 0 && /^https:\/\/pay\.kiwify\.com\.br\/[A-Za-z0-9]+$/.test(product.checkoutUrl)))
      .filter((product) => product && internalUrl(product.image));
    if (!campaignProducts.length) return null;
    const imageEntries = campaignProducts.map((product) => ({ src: product.image, alt: product.imageAlt || product.name, label: product.name, productId: product.id }));
    const images = imageEntries.map((entry) => {
      if (!entry || typeof entry.src !== 'string') return null;
      const url = internalUrl(entry.src);
      if (!url) return null;
      return { url, alt: typeof entry.alt === 'string' ? entry.alt : campaign.title, label: typeof entry.label === 'string' ? entry.label.trim() : '' };
    });
    const destination = internalUrl(campaign.buttonHref);
    if (!images.length || images.some((image) => !image) || !destination || typeof campaign.title !== 'string') return null;

    const slide = document.createElement('div');
    slide.className = 'campaign-slide';
    slide.dataset.campaignVariant = /^[a-z-]+$/.test(campaign.variant || '') ? campaign.variant : 'default';
    slide.dataset.campaignId = campaign.id;
    slide.dataset.campaignProductCount = String(campaignProducts.length);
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
    const price = document.createElement('p');
    price.className = 'calendar-launch-price';
    const lowestPrice = Math.min(...campaignProducts.map((product) => product.price));
    if (campaignProducts.length > 1) price.append(document.createTextNode('A partir de '));
    price.append(document.createTextNode(new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(lowestPrice)));
    const availability = document.createElement('p');
    availability.className = 'campaign-availability';
    availability.textContent = campaignProducts.length === 1 ? 'Disponível no catálogo' : `${campaignProducts.length} produtos disponíveis no catálogo`;
    const link = document.createElement('a');
    link.className = 'btn btn-primary calendar-launch-cta';
    link.dataset.mimoTouchpoint = 'launch_carousel';
    link.dataset.mimoCampaign = campaign.id || 'campaign';
    link.href = destination.href;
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

    copy.append(badge, title, description);
    if (benefits.childElementCount) copy.append(benefits);
    copy.append(price, availability, link);
    if (campaign.notice) copy.append(notice);
    if (campaign.signature) copy.append(signature);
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
        responsiveSource.sizes = '(max-width: 700px) 44vw, (max-width: 1050px) 30vw, 24vw';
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
      const product = campaignProducts[imageIndex];
      if (product) {
        const detailLink = document.createElement('a');
        detailLink.className = 'campaign-product-detail';
        detailLink.href = `/produtos/${encodeURIComponent(product.id)}/`;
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
      const now = Date.now();
      const scheduled = campaigns.filter((campaign) => {
        if (campaign?.enabled !== true) return false;
        const starts = campaign.startsAt === null ? null : Date.parse(campaign.startsAt);
        const ends = campaign.endsAt === null ? null : Date.parse(campaign.endsAt);
        return (starts === null || (Number.isFinite(starts) && starts <= now)) &&
          (ends === null || (Number.isFinite(ends) && now < ends));
      }).sort((a, b) => Number(a.order) - Number(b.order));
      const prepared = scheduled.map((campaign) => ({ campaign, slide: makeSlide(campaign, 0, scheduled.length, products) })).filter((item) => item.slide);
      const valid = prepared.map(({ slide }) => slide);
      const activeCampaigns = prepared.map(({ campaign }) => campaign);
      if (!valid.length) {
        controls.hidden = true;
        carousel.removeAttribute('tabindex');
        renderFailure('Novas campanhas chegam em breve. Enquanto isso, explore nossos produtos.');
        return;
      }
      valid.forEach((slide, index) => {
        slide.id = `campaign-slide-${index + 1}`;
        slide.setAttribute('aria-label', `${index + 1} de ${valid.length}`);
        const title = slide.querySelector('.campaign-title');
        title.id = `campaign-title-${index + 1}`;
        slide.setAttribute('aria-labelledby', title.id);
      });

      let activeIndex = -1;
      let transitionTimer = null;
      let transitionOutgoing = null;
      const indicators = [];
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      const compactViewport = window.matchMedia('(max-width: 800px)');
      let timer = null;
      let manuallyPaused = false;
      let pointerHovering = false;
      let focusWithin = false;
      const stopTimer = () => { if (timer !== null) window.clearInterval(timer); timer = null; };
      const startTimer = () => {
        stopTimer();
        if (valid.length > 1 && !reduceMotion.matches && !manuallyPaused && !pointerHovering && !focusWithin && !document.hidden) timer = window.setInterval(() => setActive(activeIndex + 1, false), 6000);
      };
      const announcement = document.createElement('span');
      announcement.className = 'sr-only';
      announcement.setAttribute('aria-live', 'polite');
      announcement.setAttribute('aria-atomic', 'true');

      // Measure every campaign at the current width once so navigation never
      // resizes the viewport while two slides crossfade.
      const stabilizeViewport = (targetSlide = null) => {
        const visibleState = valid.map((slide) => slide.hidden);
        const measuringSlides = compactViewport.matches
          ? [targetSlide ?? valid[activeIndex] ?? valid[0], ...(transitionOutgoing ? [transitionOutgoing] : [])]
          : valid;
        if (compactViewport.matches) slidesElement.style.minHeight = '0px';
        measuringSlides.forEach((slide) => { slide.hidden = false; });
        const height = Math.ceil(Math.max(...measuringSlides.map((slide) => slide.getBoundingClientRect().height)));
        slidesElement.style.minHeight = `${height}px`;
        valid.forEach((slide, index) => { slide.hidden = visibleState[index]; });
      };

      const finishTransition = () => {
        if (transitionTimer !== null) window.clearTimeout(transitionTimer);
        transitionTimer = null;
        if (transitionOutgoing) {
          transitionOutgoing = null;
        }
        valid.forEach((slide, slideIndex) => {
          const active = slideIndex === activeIndex;
          slide.hidden = !active;
          slide.inert = !active;
          slide.classList.toggle('is-active', active);
          slide.classList.remove('is-leaving');
          slide.setAttribute('aria-hidden', String(!active));
        });
        if (compactViewport.matches && activeIndex >= 0) stabilizeViewport();
      };

      const setActive = (index, announce = true) => {
        const nextIndex = (index + valid.length) % valid.length;
        if (nextIndex === activeIndex) return;
        finishTransition();
        const previous = valid[activeIndex] || null;
        activeIndex = nextIndex;
        const nextSlide = valid[activeIndex];
        const animate = previous && !reduceMotion.matches;
        if (animate) {
          nextSlide.hidden = false;
          nextSlide.inert = false;
          nextSlide.setAttribute('aria-hidden', 'false');
          nextSlide.classList.remove('is-active', 'is-leaving');
          previous.inert = true;
          previous.setAttribute('aria-hidden', 'true');
          previous.classList.remove('is-active');
          previous.classList.add('is-leaving');
          transitionOutgoing = previous;
          window.requestAnimationFrame(() => {
            nextSlide.classList.add('is-active');
          });
          transitionTimer = window.setTimeout(finishTransition, 620);
        } else {
          valid.forEach((slide, slideIndex) => {
            const active = slideIndex === activeIndex;
            slide.hidden = !active;
            slide.inert = !active;
            slide.classList.toggle('is-active', active);
            slide.classList.remove('is-leaving');
            slide.setAttribute('aria-hidden', String(!active));
          });
        }
        nextSlide.querySelectorAll('img[data-original-src]').forEach((image) => {
          image.src = image.dataset.originalSrc;
          delete image.dataset.originalSrc;
        });
        if (compactViewport.matches) stabilizeViewport(nextSlide);
        indicators.forEach((indicator, indicatorIndex) => {
          indicator.setAttribute('aria-pressed', String(indicatorIndex === activeIndex));
        });
        if (announce && valid.length > 1) announcement.textContent = `Novidade ${activeIndex + 1} de ${valid.length}: ${activeCampaigns[activeIndex].title}`;
      };

      slidesElement.replaceChildren(...valid);
      valid.forEach((slide) => {
        slide.hidden = true;
        slide.inert = true;
        slide.setAttribute('aria-hidden', 'true');
      });
      stabilizeViewport();
      window.addEventListener('resize', () => {
        window.clearTimeout(slidesElement._mimoResizeTimer);
        slidesElement._mimoResizeTimer = window.setTimeout(stabilizeViewport, 120);
      }, { passive: true });
      if (valid.length > 1) {
        carousel.tabIndex = 0;
        const previous = document.createElement('button');
        previous.className = 'campaign-arrow campaign-previous';
        previous.type = 'button';
        previous.setAttribute('aria-label', 'Mostrar novidade anterior');
        previous.setAttribute('aria-controls', 'campaign-slides');
        previous.innerHTML = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>';
        previous.addEventListener('click', () => setActive(activeIndex - 1));
        const next = document.createElement('button');
        next.className = 'campaign-arrow campaign-next';
        next.type = 'button';
        next.setAttribute('aria-label', 'Mostrar próxima novidade');
        next.setAttribute('aria-controls', 'campaign-slides');
        next.innerHTML = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>';
        next.addEventListener('click', () => setActive(activeIndex + 1));
        const dots = document.createElement('div');
        dots.className = 'campaign-indicators';
        dots.setAttribute('role', 'group');
        dots.setAttribute('aria-label', 'Escolher novidade');
        valid.forEach((slide, index) => {
          const indicator = document.createElement('button');
          indicator.className = 'campaign-indicator';
          indicator.type = 'button';
          indicator.setAttribute('aria-label', `Mostrar novidade ${index + 1}: ${activeCampaigns[index].title}`);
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
          if (!manuallyPaused) focusWithin = false;
          pause.setAttribute('aria-pressed', String(manuallyPaused));
          pause.textContent = manuallyPaused ? 'Reproduzir' : 'Pausar';
          startTimer();
        });
        controls.replaceChildren(previous, dots, next, pause, announcement);
        controls.hidden = false;

        carousel.addEventListener('pointerenter', () => { pointerHovering = true; stopTimer(); });
        carousel.addEventListener('pointerleave', () => { pointerHovering = false; startTimer(); });
        carousel.addEventListener('focusin', () => { focusWithin = true; stopTimer(); });
        carousel.addEventListener('focusout', (event) => { if (!carousel.contains(event.relatedTarget)) { focusWithin = false; startTimer(); } });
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
          pointerHovering = true; stopTimer();
          touchStartX = event.pointerType === 'touch' ? event.clientX : null;
        }, { passive: true });
        carousel.addEventListener('pointerup', (event) => {
          if (touchStartX === null) return;
          const distance = event.clientX - touchStartX;
          touchStartX = null;
          pointerHovering = false; startTimer();
          if (Math.abs(distance) > 48) {
            suppressSwipeClick = true;
            setActive(activeIndex + (distance < 0 ? 1 : -1));
            window.setTimeout(() => { suppressSwipeClick = false; }, 400);
          }
        }, { passive: true });
        carousel.addEventListener('pointercancel', () => { touchStartX = null; pointerHovering = false; startTimer(); }, { passive: true });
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
