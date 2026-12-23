<?php
if (isset($_GET['fixture-frame'])) {
  header('Content-Type: text/html; charset=utf-8');
  echo '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"></head><body></body></html>';
  exit;
}
?><!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>QA local do carrossel - Mimo Digital</title>
  <style>
    :root { color-scheme: light; font: 14px/1.45 system-ui, sans-serif; color: #24152a; background: #fffaf2; }
    body { margin: 0; }
    header { position: sticky; z-index: 2; top: 0; padding: 12px 16px; background: #fffaf2; border-bottom: 1px solid #ddd2dc; }
    h1 { margin: 0 0 4px; font-size: 18px; }
    p { margin: 4px 0; }
    #result { display: block; max-height: 30vh; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; }
    #page { display: block; width: 100vw; height: 78vh; border: 0; background: white; }
    button { margin-top: 6px; padding: 7px 12px; }
  </style>
</head>
<body>
  <header>
    <h1>Verificao local do carrossel</h1>
    <p>Usa a pgina e os scripts atuais com fixtures temporrias. No altera campanhas comerciais.</p>
    <button id="run" type="button">Executar novamente</button>
    <output id="result" role="status" aria-live="polite">Preparando fixtures...</output>
  </header>
  <iframe id="page" title="Prvia isolada da pgina inicial para QA"></iframe>
  <script>
    const frame = document.querySelector('#page');
    const output = document.querySelector('#result');
    const runButton = document.querySelector('#run');
    const qaTrace = [];
    const trace = (phase, details = {}) => {
      const entry = { at: new Date().toISOString(), phase, ...details };
      qaTrace.push(entry);
      output.dataset.lastPhase = phase;
    };
    window.__mimoCampaignQaTrace = qaTrace;
    window.addEventListener('message', (event) => {
      if (event.data?.source === 'mimo-campaign-qa') trace(event.data.phase, event.data.details ?? {});
    });
    frame.addEventListener('load', () => {
      trace('iframe-load-event', { readyState: frame.contentDocument?.readyState });
      frame.contentWindow?.addEventListener('error', (event) => trace('iframe-error', { message: event.message, source: event.filename, line: event.lineno }));
      frame.contentWindow?.addEventListener('unhandledrejection', (event) => trace('iframe-unhandled-rejection', { reason: String(event.reason) }));
    });
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const assert = (condition, message) => { if (!condition) throw new Error(message); };
    const escapeScriptJson = (value) => JSON.stringify(value)
      .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');

    async function loadSourceData() {
      trace('source-fetch-start');
      const [pageResponse, campaignResponse, productResponse] = await Promise.all([
        fetch('/index.html'), fetch('/data/campaigns.json'), fetch('/data/products.json'),
      ]);
      trace('source-fetch-complete', { statuses: [pageResponse.status, campaignResponse.status, productResponse.status] });
      if (![pageResponse, campaignResponse, productResponse].every((response) => response.ok)) {
        throw new Error('Sirva a raiz do repositrio e confirme que index.html e os arquivos data/ esto acessveis.');
      }
      return {
        page: await pageResponse.text(),
        campaigns: await campaignResponse.json(),
        products: await productResponse.json(),
      };
    }

    function makeFixtures(count, sourceCampaigns, products) {
      if (count === 0) return [];
      const seed = sourceCampaigns[0] || {
        badge: 'FIXTURE DE TESTE',
        title: 'Campanha de teste',
        description: 'Contedo temporrio usado somente nesta verificao local.',
        benefits: ['Fixture local'],
        buttonText: 'Abrir catlogo',
        buttonHref: '/catalogo',
        images: [{ src: products[0]?.image, alt: 'Imagem local usada como fixture', label: 'Teste' }],
      };
      return Array.from({ length: count }, (_, index) => {
        const fixture = JSON.parse(JSON.stringify(seed));
        fixture.id = `qa-campaign-${index + 1}`;
        fixture.title = `Fixture local ${index + 1} de ${count}`;
        fixture.buttonHref = '/catalogo';
        return fixture;
      });
    }

    function installFixtures(page, campaigns, products, reducedMotion) {
      const payload = escapeScriptJson({ campaigns, products, reducedMotion });
      const setup = `<script>
        (() => {
          const fixture = ${payload};
          window.__mimoQaFixture = fixture;
          const trace = (phase, details = {}) => parent.postMessage({ source: 'mimo-campaign-qa', phase, details }, '*');
          trace('fixture-bootstrap-start', { campaigns: fixture.campaigns.length, products: fixture.products.length, reducedMotion: fixture.reducedMotion });
          const originalPromiseCatch = Promise.prototype.catch;
          Promise.prototype.catch = function(onRejected) {
            return originalPromiseCatch.call(this, error => {
              trace('promise-rejection-caught', { message: String(error), stack: error?.stack });
              return typeof onRejected === 'function' ? onRejected(error) : Promise.reject(error);
            });
          };
          window.addEventListener('error', event => trace('iframe-runtime-error', { message: event.message, source: event.filename, line: event.lineno }));
          window.addEventListener('unhandledrejection', event => trace('iframe-runtime-rejection', { reason: String(event.reason) }));
          document.addEventListener('load', event => { if (event.target?.tagName === 'SCRIPT') trace('script-load', { src: event.target.src }); }, true);
          document.addEventListener('DOMContentLoaded', () => {
            trace('fixture-dom-content-loaded', { readyState: document.readyState });
            const host = document.querySelector('#campaign-slides');
            if (host) new MutationObserver(() => trace('carousel-dom-mutation', { children: host.children.length, slides: host.querySelectorAll('.campaign-slide').length, text: host.innerText.slice(0, 120) })).observe(host, { childList: true, subtree: true });
          });
          const originalFetch = window.fetch.bind(window);
          window.fetch = (input, options) => {
            const url = new URL(typeof input === 'string' ? input : input.url, document.baseURI);
            if (url.pathname === '/data/campaigns.json') { trace('fixture-fetch-intercept', { path: url.pathname, count: fixture.campaigns.length }); return Promise.resolve(new Response(JSON.stringify(fixture.campaigns), { headers: { 'Content-Type': 'application/json' } })); }
            if (url.pathname === '/data/products.json') { trace('fixture-fetch-intercept', { path: url.pathname, count: fixture.products.length }); return Promise.resolve(new Response(JSON.stringify(fixture.products), { headers: { 'Content-Type': 'application/json' } })); }
            trace('fixture-fetch-pass-through', { path: url.pathname });
            return originalFetch(input, options);
          };
          const nativeMatchMedia = window.matchMedia.bind(window);
          window.matchMedia = (query) => query === '(prefers-reduced-motion: reduce)'
            ? { media: query, matches: fixture.reducedMotion, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return true; } }
            : nativeMatchMedia(query);
          let nextTimerId = 1;
          window.__mimoQaTimers = [];
          window.setInterval = (callback, delay) => {
            const timer = { id: nextTimerId++, callback, delay, active: true };
            window.__mimoQaTimers.push(timer);
            return timer.id;
          };
          window.clearInterval = (id) => {
            const timer = window.__mimoQaTimers.find((entry) => entry.id === id);
            if (timer) timer.active = false;
          };
        })();
      <\/script>`;
      const injectionPoint = '<script defer src="js/store/products/product-data.js"><\/script>';
      if (!page.includes(injectionPoint)) throw new Error('No encontrei o ponto atual de inicializao na pgina inicial.');
      trace('fixture-html-injected', { injectionPointFound: page.includes(injectionPoint), htmlBytes: page.length });
      const siteBase = new URL('/', window.location.href).href;
      return page.replace('<head>', `<head><base href="${siteBase}">`).replace(injectionPoint, `${setup}\n  ${injectionPoint}`);
    }

    async function waitUntilRendered(doc, expectedCount) {
      const deadline = Date.now() + 7000;
      const slideHost = doc.querySelector('#campaign-slides');
      const win = doc.defaultView;
      while (Date.now() < deadline) {
        const slides = doc.querySelectorAll('.campaign-slide');
        const failed = slideHost?.querySelector('[role="status"]') && slideHost.children.length > 1;
        if (expectedCount === 0 ? failed : slides.length === expectedCount) return;
        await wait(50);
      }
      const campaign = win.__mimoQaFixture?.campaigns?.[0];
      const state = {
        expectedCount,
        documentReadyState: doc.readyState,
        slideCount: doc.querySelectorAll('.campaign-slide').length,
        slideHostChildren: slideHost?.children.length ?? null,
        carouselPresent: Boolean(doc.querySelector('#campaign-carousel')),
        controlsHidden: doc.querySelector('#campaign-controls')?.hidden ?? null,
        statusText: slideHost?.querySelector('[role="status"]')?.textContent ?? null,
        frameOrigin: win.location.origin,
        frameBaseUri: doc.baseURI,
        frameSandbox: win.frameElement?.getAttribute('sandbox') ?? null,
        parentOrigin: win.parent.location.origin,
        parentDocumentAccess: (() => { try { return win.parent.document.title; } catch (error) { return String(error); } })(),
        productData: { type: typeof win.MimoProductData, checkoutSetter: typeof win.MimoProductData?.setKiwifyCheckoutLink, responsiveImageSource: typeof win.MimoProductData?.responsiveImageSource },
        fixtureCampaign: campaign && { id: campaign.id, title: campaign.title, titleType: typeof campaign.title, destination: campaign.buttonHref, resolvedDestinationOrigin: (() => { try { return new URL(campaign.buttonHref, win.location.origin).origin; } catch (error) { return String(error); } })(), benefitsArray: Array.isArray(campaign.benefits), benefitsCount: campaign.benefits?.length, imageCount: campaign.images?.length, imageSources: campaign.images?.map(image => { let resolvedOrigin; try { resolvedOrigin = new URL(image.src, win.location.origin).origin; } catch (error) { resolvedOrigin = String(error); } return { src: image.src, srcType: typeof image.src, resolvedOrigin, productId: image.productId, validProduct: win.__mimoQaFixture.products.some(product => product.id === image.productId) }; }) },
        errors: win.__mimoQaErrors ?? [],
      };
      win.parent.postMessage({ source: 'mimo-campaign-qa', phase: 'carousel-render-timeout', details: state }, '*');
      throw new Error('Carousel render timeout: ' + JSON.stringify(state));
    }

    function visibleSlideIndex(slides) {
      return slides.findIndex((slide) => !slide.hidden && slide.getAttribute('aria-hidden') === 'false');
    }

    function checkAccessibility(doc, carousel, slides, controls) {
      assert(carousel.getAttribute('role') === 'region', 'A regio do carrossel perdeu o role region.');
      assert(carousel.getAttribute('aria-roledescription') === 'carrossel', 'Falta aria-roledescription no carrossel.');
      assert(Boolean(carousel.getAttribute('aria-label')?.trim()), 'O carrossel precisa de um nome acessvel.');
      slides.forEach((slide, index) => {
        assert(slide.getAttribute('role') === 'group', `Slide ${index + 1} precisa ser um grupo acessvel.`);
        assert(slide.getAttribute('aria-roledescription') === 'slide', `Slide ${index + 1} precisa indicar que  um slide.`);
        assert(slide.getAttribute('aria-label') === `${index + 1} de ${slides.length}`, `Rtulo de posio incorreto no slide ${index + 1}.`);
        const titleId = slide.getAttribute('aria-labelledby');
        assert(titleId && doc.getElementById(titleId), `Slide ${index + 1} no referencia seu ttulo.`);
        const active = index === visibleSlideIndex(slides);
        assert(slide.inert === !active, `Estado inert incorreto no slide ${index + 1}.`);
        assert(slide.getAttribute('aria-hidden') === String(!active), `Estado aria-hidden incorreto no slide ${index + 1}.`);
      });
      if (slides.length <= 1) {
        assert(controls.hidden, 'Controles devem ficar ocultos para zero ou uma campanha.');
        return;
      }
      assert(!controls.hidden, 'Controles devem aparecer quando h mais de uma campanha.');
      const buttons = [...controls.querySelectorAll('button')];
      assert(buttons.length === slides.length + 3, 'Controles no correspondem  quantidade atual de campanhas.');
      buttons.forEach((button) => {
        assert(Boolean(button.getAttribute('aria-label')?.trim() || button.textContent.trim()), 'Botao sem nome acessivel.');
        const controlledId = button.getAttribute('aria-controls');
        if (controlledId) assert(doc.getElementById(controlledId), 'Um controle aponta para um elemento inexistente.');
        else assert(button.classList.contains('campaign-pause'), 'Um controle de navegacao precisa apontar para o carrossel ou slide.');
      });
      assert(controls.querySelector('[role="group"][aria-label]'), 'Os indicadores precisam de um grupo nomeado.');
      assert(controls.querySelector('[aria-live="polite"][aria-atomic="true"]'), 'Falta regio de anncio acessvel.');
    }

    async function checkResponsive(frameElement) {
      const originalWidth = frameElement.style.width;
      const checks = [];
      for (const width of [360, 390, 768, 1440]) {
        frameElement.style.width = `${width}px`;
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const doc = frameElement.contentDocument;
        checks.push({
          width,
          viewport: frameElement.contentWindow.innerWidth,
          documentWidth: doc.documentElement.scrollWidth,
          noHorizontalOverflow: doc.documentElement.scrollWidth <= doc.documentElement.clientWidth + 1,
        });
      }
      frameElement.style.width = originalWidth;
      return checks;
    }

    async function runScenario(source, count, reducedMotion = false) {
      const fixtureCampaigns = makeFixtures(count, source.campaigns, source.products);
      trace('scenario-start', { count, reducedMotion, fixtureTitles: fixtureCampaigns.map(campaign => campaign.title) });
      const bootstrapLoaded = new Promise((resolve) => frame.addEventListener('load', resolve, { once: true }));
      frame.src = `${location.pathname}?fixture-frame=1`;
      await bootstrapLoaded;
      const win = frame.contentWindow;
      const doc = frame.contentDocument;
      doc.open();
      win.history.replaceState(null, '', '/');
      win.__mimoQaErrors = [];
      win.addEventListener('error', (event) => trace('iframe-document-error', { message: event.message, filename: event.filename, line: event.lineno, column: event.colno, error: String(event.error) }));
      const fixtureHtml = installFixtures(source.page, fixtureCampaigns, source.products, reducedMotion);
      doc.write(fixtureHtml);
      doc.close();
      const readinessDeadline = Date.now() + 5000;
      while (Date.now() < readinessDeadline && (!win.__mimoQaFixture || typeof win.MimoProductData !== 'object')) await wait(25);
      assert(win.__mimoQaFixture && typeof win.MimoProductData === 'object', `Fixture same-origin did not initialize: origin=${win.location.origin}, fixture=${typeof win.__mimoQaFixture}, productData=${typeof win.MimoProductData}, readyState=${doc.readyState}, errors=${JSON.stringify(win.__mimoQaErrors ?? [])}.`);
      trace('iframe-document-loaded', { count, reducedMotion, readyState: doc.readyState, href: win.location.href, origin: win.location.origin, baseURI: doc.baseURI, baseHref: doc.querySelector('base')?.href });
      win.addEventListener('error', event => win.__mimoQaErrors.push({ message: event.message, source: event.filename, line: event.lineno }));
      win.addEventListener('unhandledrejection', event => win.__mimoQaErrors.push({ reason: String(event.reason) }));
      await waitUntilRendered(doc, count);
      await wait(80);
      const carousel = doc.querySelector('#campaign-carousel');
      const controls = doc.querySelector('#campaign-controls');
      let slides = [...doc.querySelectorAll('.campaign-slide')];
      assert(carousel?.getAttribute('role') === 'region', 'A regio do carrossel perdeu o role region.');
      assert(carousel?.getAttribute('aria-roledescription') === 'carrossel', 'Falta aria-roledescription no carrossel.');
      assert(Boolean(carousel?.getAttribute('aria-label')?.trim()), 'O carrossel precisa de um nome acessvel.');
      if (count === 0) {
        assert(slides.length === 0, 'O cenrio sem campanhas no deve renderizar slides.');
        assert(controls.hidden, 'Os controles devem ficar ocultos sem campanhas.');
        assert(doc.querySelector('#campaign-slides [role="status"]'), 'O estado sem campanhas deve informar a situao.');
        return { campaigns: count, result: 'passou', state: 'fallback acessvel; controles ocultos', responsive: await checkResponsive(frame) };
      }

      checkAccessibility(doc, carousel, slides, controls);
      assert(visibleSlideIndex(slides) === 0, 'O primeiro slide deve iniciar ativo.');
      const activeImages = [...slides[0].querySelectorAll('img')];
      await Promise.all(activeImages.map((image) => new Promise((resolve) => {
        if (image.complete && image.naturalWidth > 0) return resolve();
        image.addEventListener('load', resolve, { once: true });
        image.addEventListener('error', resolve, { once: true });
        image.loading = 'eager';
        image.scrollIntoView({ block: 'center' });
      })));
      const imageResults = activeImages.map((image) => ({ src: image.currentSrc || image.src, complete: image.complete, naturalWidth: image.naturalWidth, alt: image.alt }));
      assert(imageResults.length > 0 && imageResults.every((image) => image.complete && image.naturalWidth > 0), `Imagens do slide ativo no renderizaram: ${JSON.stringify(imageResults)}`);
      const cta = slides[0].querySelector('.calendar-launch-cta');
      assert(cta && new URL(cta.href).origin === win.location.origin, 'CTA principal ausente ou fora do domnio local.');
      const productLinks = [...slides[0].querySelectorAll('.campaign-product-detail')];
      const publishedProductImages = source.campaigns[0]?.productIds?.filter((id) => source.products.some((product) => product.id === id && product.status === 'published' && product.purchaseEnabled === true)).length ?? 0;
      assert(productLinks.length === publishedProductImages && productLinks.every((link) => link.href.includes('/produtos/') && link.getAttribute('aria-label')?.startsWith('Ver detalhes de ')), `Product detail links mismatch: ${productLinks.map(link => link.href)}`);
      if (count === 1) {
        assert(!carousel.hasAttribute('tabindex'), 'Um nico slide no deve tornar o carrossel focvel como controle.');
        return { campaigns: count, result: 'passou', state: 'slide nico; sem controles', responsive: await checkResponsive(frame) };
      }

      const next = controls.querySelector('.campaign-next');
      const previous = controls.querySelector('.campaign-previous');
      const indicators = [...controls.querySelectorAll('.campaign-indicator')];
      const pause = controls.querySelector('.campaign-pause');
      assert(next && previous && pause && indicators.length === count, 'Faltam controles para a quantidade de slides.');
      next.click();
      assert(visibleSlideIndex(slides) === 1, 'O boto seguinte no avanou um slide.');
      previous.click();
      assert(visibleSlideIndex(slides) === 0, 'O boto anterior no retornou ao primeiro slide.');
      indicators[count - 1].click();
      assert(visibleSlideIndex(slides) === count - 1, 'O indicador no selecionou o slide esperado.');
      assert(indicators[count - 1].getAttribute('aria-pressed') === 'true', 'O indicador ativo no informa seu estado.');
      carousel.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
      assert(visibleSlideIndex(slides) === 0, 'A tecla Home no selecionou o primeiro slide.');
      carousel.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'End', bubbles: true }));
      assert(visibleSlideIndex(slides) === count - 1, 'A tecla End no selecionou o ltimo slide.');
      carousel.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
      assert(visibleSlideIndex(slides) === count - 2, 'A seta esquerda no navegou pelo carrossel.');
      carousel.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      assert(visibleSlideIndex(slides) === count - 1, 'A seta direita no navegou pelo carrossel.');
      carousel.dispatchEvent(new win.PointerEvent('pointerdown', { pointerType: 'touch', clientX: 300, bubbles: true }));
      carousel.dispatchEvent(new win.PointerEvent('pointerup', { pointerType: 'touch', clientX: 220, bubbles: true }));
      assert(visibleSlideIndex(slides) === 0, 'O gesto de deslizar no avanou ciclicamente.');
      await wait(420);

      const activeTimers = () => win.__mimoQaTimers.filter((timer) => timer.active && timer.delay === 6000);
      if (reducedMotion) {
        assert(pause.disabled, 'Com movimento reduzido, o controle de autoplay deve ficar desativado.');
        assert(activeTimers().length === 0, 'Autoplay no deve iniciar com movimento reduzido.');
      } else {
        assert(activeTimers().length > 0, 'Autoplay no agendou a navegao no intervalo esperado.');
        const before = visibleSlideIndex(slides);
        activeTimers().slice(-1)[0].callback();
        assert(visibleSlideIndex(slides) === (before + 1) % count, 'A navegao automtica no mudou o slide.');
        pause.click();
        assert(pause.getAttribute('aria-pressed') === 'true' && activeTimers().length === 0, `Pausar no interrompeu o autoplay: pressed=${pause.getAttribute('aria-pressed')}, timers=${JSON.stringify(win.__mimoQaTimers)}.`);
        pause.click();
        assert(pause.getAttribute('aria-pressed') === 'false', 'Reproduzir nao desfez a pausa manual.');
        carousel.dispatchEvent(new win.FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
        assert(activeTimers().length > 0, 'Ao sair o foco do carrossel, o autoplay nao foi retomado.');
      }
      slides = [...doc.querySelectorAll('.campaign-slide')];
      checkAccessibility(doc, carousel, slides, controls);
      return {
        campaigns: count,
        reducedMotion,
        result: 'passou',
        state: 'setas, indicadores, teclado, gesto, imagens, links de produto, acessibilidade e autoplay verificados',
        imageResults,
        productLinks: productLinks.map((link) => ({ href: link.href, label: link.getAttribute('aria-label') })),
        responsive: await checkResponsive(frame),
      };
    }

    async function runAll() {
      runButton.disabled = true;
      output.textContent = 'Executando cenarios locais...';
      try {
        trace('run-start');
        const source = await loadSourceData();
        trace('source-parsed', { campaignCount: source.campaigns.length, productCount: source.products.length });
        const results = [];
        for (const [count, reduced] of [[0, false], [1, false], [2, false], [5, false], [2, true]]) {
          results.push(await runScenario(source, count, reduced));
        }
        const responsiveFailures = results.flatMap((result) => result.responsive || [])
          .filter((check) => !check.noHorizontalOverflow);
        output.textContent = JSON.stringify({
          sourceCampaigns: source.campaigns.length,
          fixturesChangedCommercialData: false,
          scenarios: results,
          responsiveFailures,
          overall: responsiveFailures.length ? 'revisar overflow responsivo' : 'aprovado',
        }, null, 2);
        trace('result-written', { scenarioCount: results.length });
        parent.postMessage({ source: 'mimo-campaign-qa', phase: 'fixture-result', details: JSON.parse(output.textContent) }, '*');
      } catch (error) {
        output.textContent = JSON.stringify({ overall: 'falhou', error: String(error), stack: error?.stack }, null, 2);
        trace('fixture-caught-error', { error: String(error), stack: error?.stack });
        parent.postMessage({ source: 'mimo-campaign-qa', phase: 'fixture-result', details: JSON.parse(output.textContent) }, '*');
      } finally {
        runButton.disabled = false;
      }
    }

    runButton.addEventListener('click', runAll);
    runAll();
  </script>
</body>
</html>
