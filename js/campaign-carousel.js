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

  const makeSlide = (campaign, index, count) => {
    const image = internalUrl(campaign.image);
    const destination = internalUrl(campaign.buttonHref);
    if (!image || !destination || typeof campaign.title !== 'string' ||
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
      sparkle.textContent = '✨';
      item.append(sparkle, document.createTextNode(` ${benefit}`));
      benefits.append(item);
    });
    const price = document.createElement('p');
    price.className = 'calendar-launch-price';
    price.append(document.createTextNode(`${campaign.price || ''} `));
    const priceNote = document.createElement('span');
    priceNote.textContent = campaign.priceNote || '';
    price.append(priceNote);
    const link = document.createElement('a');
    link.className = 'btn btn-primary calendar-launch-cta';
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

    copy.append(badge, title, description, benefits, price, link, notice, signature);
    const art = document.createElement('div');
    art.className = 'calendar-launch-art';
    const imageElement = document.createElement('img');
    imageElement.src = image.href;
    imageElement.alt = campaign.imageAlt || campaign.title;
    imageElement.loading = index === 0 ? 'eager' : 'lazy';
    imageElement.decoding = 'async';
    art.append(imageElement);
    slide.append(copy, art);
    return slide;
  };

  fetch('/data/campaigns.json')
    .then((response) => { if (!response.ok) throw new Error('Campaign data unavailable'); return response.json(); })
    .then((campaigns) => {
      if (!Array.isArray(campaigns)) throw new Error('Invalid campaign data');
      const valid = campaigns.map((campaign, index) => makeSlide(campaign, index, campaigns.length));
      if (!valid.length || valid.some((slide) => !slide)) throw new Error('Invalid campaign entry');

      let activeIndex = 0;
      const indicators = [];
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
        });
        indicators.forEach((indicator, indicatorIndex) => {
          indicator.setAttribute('aria-pressed', String(indicatorIndex === activeIndex));
        });
        if (announce && valid.length > 1) announcement.textContent = `Novidade ${activeIndex + 1} de ${valid.length}: ${campaigns[activeIndex].title}`;
      };

      slidesElement.replaceChildren(...valid);
      if (valid.length > 1) {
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
        controls.replaceChildren(previous, dots, next, announcement);
        controls.hidden = false;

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
          touchStartX = event.pointerType === 'touch' ? event.clientX : null;
        }, { passive: true });
        carousel.addEventListener('pointerup', (event) => {
          if (touchStartX === null) return;
          const distance = event.clientX - touchStartX;
          touchStartX = null;
          if (Math.abs(distance) > 48) {
            suppressSwipeClick = true;
            setActive(activeIndex + (distance < 0 ? 1 : -1));
            window.setTimeout(() => { suppressSwipeClick = false; }, 400);
          }
        }, { passive: true });
        carousel.addEventListener('pointercancel', () => { touchStartX = null; }, { passive: true });
        carousel.addEventListener('click', (event) => {
          if (!suppressSwipeClick) return;
          event.preventDefault();
          event.stopImmediatePropagation();
        }, true);
      } else {
        controls.hidden = true;
      }
      setActive(0, false);
    })
    .catch(renderFailure);
})();
