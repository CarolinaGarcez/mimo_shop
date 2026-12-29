(() => {
  'use strict';

  const dialog = document.querySelector('[data-gallery-dialog]');
  const stage = document.querySelector('[data-gallery-stage]');
  const caption = document.querySelector('[data-gallery-caption]');
  const thumbGroup = document.querySelector('.product-detail-gallery-thumbnails');
  if (!dialog || !stage || !thumbGroup) return;

  const thumbs = [...thumbGroup.querySelectorAll('[data-gallery-thumb]')];
  const entries = thumbs.map((thumb) => ({
    picture: thumb.querySelector('picture'),
    alt: thumb.dataset.galleryAlt || document.querySelector('.product-detail-gallery-stage img')?.alt || '',
    caption: thumb.dataset.galleryCaption || '',
  }));
  const viewerStage = dialog.querySelector('[data-gallery-viewer-stage]');
  const viewerImage = dialog.querySelector('[data-gallery-viewer-image]');
  const viewerCaption = dialog.querySelector('[data-gallery-viewer-caption]');
  const position = dialog.querySelector('[data-gallery-position]');
  const viewerThumbs = dialog.querySelector('[data-gallery-viewer-thumbnails]');
  const openButton = document.querySelector('[data-gallery-open]');
  let selected = 0;
  let returnFocus = null;
  let touchStartX = null;

  const renderSelected = (index) => {
    selected = (index + entries.length) % entries.length;
    const picture = entries[selected].picture.cloneNode(true);
    const image = picture.querySelector('img');
    if (image) image.alt = entries[selected].alt;
    stage.replaceChildren(picture);
    caption.textContent = entries[selected].caption;
    thumbs.forEach((thumb, thumbIndex) => {
      const active = thumbIndex === selected;
      thumb.classList.toggle('is-active', active);
      thumb.setAttribute('aria-pressed', String(active));
    });
  };

  const renderViewer = (index) => {
    selected = (index + entries.length) % entries.length;
    const picture = entries[selected].picture.cloneNode(true);
    const image = picture.querySelector('img');
    if (image) image.alt = entries[selected].alt;
    viewerImage.replaceChildren(picture);
    viewerCaption.textContent = entries[selected].caption;
    position.textContent = `${selected + 1} de ${entries.length}`;
    [...viewerThumbs.querySelectorAll('[data-gallery-index]')].forEach((thumb, thumbIndex) => {
      const active = thumbIndex === selected;
      thumb.classList.toggle('is-active', active);
      thumb.setAttribute('aria-pressed', String(active));
    });
  };

  viewerThumbs.replaceChildren(...thumbs.map((thumb) => thumb.cloneNode(true)));
  thumbGroup.addEventListener('click', (event) => {
    const thumb = event.target.closest('[data-gallery-thumb]');
    if (thumb) renderSelected(Number(thumb.dataset.galleryIndex));
  });

  openButton?.addEventListener('click', () => {
    returnFocus = document.activeElement;
    renderViewer(selected);
    dialog.showModal();
    dialog.querySelector('[data-gallery-close]').focus();
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      dialog.close();
      return;
    }
    const control = event.target.closest('[data-gallery-close], [data-gallery-previous], [data-gallery-next], [data-gallery-thumb]');
    if (!control) return;
    if (control.matches('[data-gallery-close]')) dialog.close();
    else if (control.matches('[data-gallery-previous]')) renderViewer(selected - 1);
    else if (control.matches('[data-gallery-next]')) renderViewer(selected + 1);
    else renderViewer(Number(control.dataset.galleryIndex));
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      renderViewer(selected - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      renderViewer(selected + 1);
    }
  });

  viewerStage.addEventListener('pointerdown', (event) => {
    touchStartX = event.pointerType === 'touch' ? event.clientX : null;
  }, { passive: true });
  viewerStage.addEventListener('pointerup', (event) => {
    if (touchStartX === null) return;
    const delta = event.clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(delta) < 45) return;
    renderViewer(selected + (delta < 0 ? 1 : -1));
  }, { passive: true });
  dialog.addEventListener('close', () => {
    if (returnFocus?.isConnected) returnFocus.focus();
    returnFocus = null;
  });

  // Keep the server-rendered primary image in place on the initial paint. It
  // carries the responsive preload and high fetch priority; replacing it with
  // the lazy thumbnail clone delays LCP. Thumbnail and dialog interactions
  // still replace the stage through renderSelected/renderViewer.
})();
