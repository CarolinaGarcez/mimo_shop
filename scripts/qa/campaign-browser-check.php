<?php
?><!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>QA local do carrossel — Mimo Digital</title>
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
    <h1>Verificação local do carrossel</h1>
    <p>Usa a página e os scripts atuais com fixtures temporárias. Não altera campanhas comerciais.</p>
    <button id="run" type="button">Executar novamente</button>
    <output id="result" role="status" aria-live="polite">Preparando fixtures…</output>
  </header>
  <iframe id="page" title="Prévia isolada da página inicial para QA"></iframe>
  <script>
    const frame = document.querySelector('#page');
    const output = document.querySelector('#result');
    const runButton = document.querySelector('#run');
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const assert = (condition, message) => { if (!condition) throw new Error(message); };
    const escapeScriptJson = (value) => JSON.stringify(value)
      .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');

    async function loadSourceData() {
      const [pageResponse, campaignResponse, productResponse] = await Promise.all([
        fetch('/index.html'), fetch('/data/campaigns.json'), fetch('/data/products.json'),
      ]);
      if (![pageResponse, campaignResponse, productResponse].every((response) => response.ok)) {
        throw new Error('Sirva a raiz do repositório e confirme que index.html e os arquivos data/ estão acessíveis.');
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
        description: 'Conteúdo temporário usado somente nesta verificação local.',
        benefits: ['Fixture local'],
        buttonText: 'Abrir catálogo',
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
      const setup = `<base href="/"><script>
        (() => {
          const fixture = ${payload};
          const originalFetch = window.fetch.bind(window);
          window.fetch = (input, options) => {
            const url = new URL(typeof input === 'string' ? input : input.url, document.baseURI);
            if (url.pathname === '/data/campaigns.json') return Promise.resolve(new Response(JSON.stringify(fixture.campaigns), { headers: { 'Content-Type': 'application/json' } }));
            if (url.pathname === '/data/products.json') return Promise.resolve(new Response(JSON.stringify(fixture.products), { headers: { 'Content-Type': 'application/json' } }));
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
      const injectionPoint = '<script defer src="js/product-data.js"><\/script>';
      if (!page.includes(injectionPoint)) throw new Error('Não encontrei o ponto atual de inicialização na página inicial.');
      return page.replace(injectionPoint, `${setup}\n  ${injectionPoint}`);
    }

    async function waitUntilRendered(doc, expectedCount) {
      const deadline = Date.now() + 7000;
      while (Date.now() < deadline) {
        const slides = doc.querySelectorAll('.campaign-slide');
        const slideHost = doc.querySelector('#campaign-slides');
        const failed = slideHost?.querySelector('[role="status"]') && slideHost.children.length > 1;
        if (expectedCount === 0 ? failed : slides.length === expectedCount) return;
        await wait(50);
      }
      throw new Error(`O carrossel não concluiu a renderização para ${expectedCount} campanha(s).`);
    }

    function visibleSlideIndex(slides) {
      return slides.findIndex((slide) => !slide.hidden && slide.getAttribute('aria-hidden') === 'false');
    }

    function checkAccessibility(doc, carousel, slides, controls) {
      assert(carousel.getAttribute('role') === 'region', 'A região do carrossel perdeu o role region.');
      assert(carousel.getAttribute('aria-roledescription') === 'carrossel', 'Falta aria-roledescription no carrossel.');
      assert(Boolean(carousel.getAttribute('aria-label')?.trim()), 'O carrossel precisa de um nome acessível.');
      slides.forEach((slide, index) => {
        assert(slide.getAttribute('role') === 'group', `Slide ${index + 1} precisa ser um grupo acessível.`);
        assert(slide.getAttribute('aria-roledescription') === 'slide', `Slide ${index + 1} precisa indicar que é um slide.`);
        assert(slide.getAttribute('aria-label') === `${index + 1} de ${slides.length}`, `Rótulo de posição incorreto no slide ${index + 1}.`);
        const titleId = slide.getAttribute('aria-labelledby');
        assert(titleId && doc.getElementById(titleId), `Slide ${index + 1} não referencia seu título.`);
        const active = index === visibleSlideIndex(slides);
        assert(slide.inert === !active, `Estado inert incorreto no slide ${index + 1}.`);
        assert(slide.getAttribute('aria-hidden') === String(!active), `Estado aria-hidden incorreto no slide ${index + 1}.`);
      });
      if (slides.length <= 1) {
        assert(controls.hidden, 'Controles devem ficar ocultos para zero ou uma campanha.');
        return;
      }
      assert(!controls.hidden, 'Controles devem aparecer quando há mais de uma campanha.');
      const buttons = [...controls.querySelectorAll('button')];
      assert(buttons.length === slides.length + 3, 'Controles não correspondem à quantidade atual de campanhas.');
      buttons.forEach((button) => {
        assert(Boolean(button.getAttribute('aria-label')?.trim()), 'Há um botão do carrossel sem nome acessível.');
        const controlledId = button.getAttribute('aria-controls');
        assert(controlledId && doc.getElementById(controlledId), 'Um controle aponta para um elemento inexistente.');
      });
      assert(controls.querySelector('[role="group"][aria-label]'), 'Os indicadores precisam de um grupo nomeado.');
      assert(controls.querySelector('[aria-live="polite"][aria-atomic="true"]'), 'Falta região de anúncio acessível.');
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
      const loaded = new Promise((resolve) => frame.addEventListener('load', resolve, { once: true }));
      frame.srcdoc = installFixtures(source.page, fixtureCampaigns, source.products, reducedMotion);
      await loaded;
      const win = frame.contentWindow;
      const doc = frame.contentDocument;
      await waitUntilRendered(doc, count);
      await wait(80);
      const carousel = doc.querySelector('#campaign-carousel');
      const controls = doc.querySelector('#campaign-controls');
      let slides = [...doc.querySelectorAll('.campaign-slide')];
      assert(carousel?.getAttribute('role') === 'region', 'A região do carrossel perdeu o role region.');
      assert(carousel?.getAttribute('aria-roledescription') === 'carrossel', 'Falta aria-roledescription no carrossel.');
      assert(Boolean(carousel?.getAttribute('aria-label')?.trim()), 'O carrossel precisa de um nome acessível.');
      if (count === 0) {
        assert(slides.length === 0, 'O cenário sem campanhas não deve renderizar slides.');
        assert(controls.hidden, 'Os controles devem ficar ocultos sem campanhas.');
        assert(doc.querySelector('#campaign-slides [role="status"]'), 'O estado sem campanhas deve informar a situação.');
        return { campaigns: count, result: 'passou', state: 'fallback acessível; controles ocultos', responsive: await checkResponsive(frame) };
      }

      checkAccessibility(doc, carousel, slides, controls);
      assert(visibleSlideIndex(slides) === 0, 'O primeiro slide deve iniciar ativo.');
      if (count === 1) {
        assert(!carousel.hasAttribute('tabindex'), 'Um único slide não deve tornar o carrossel focável como controle.');
        return { campaigns: count, result: 'passou', state: 'slide único; sem controles', responsive: await checkResponsive(frame) };
      }

      const next = controls.querySelector('.campaign-next');
      const previous = controls.querySelector('.campaign-previous');
      const indicators = [...controls.querySelectorAll('.campaign-indicator')];
      const pause = controls.querySelector('.campaign-pause');
      assert(next && previous && pause && indicators.length === count, 'Faltam controles para a quantidade de slides.');
      next.click();
      assert(visibleSlideIndex(slides) === 1, 'O botão seguinte não avançou um slide.');
      previous.click();
      assert(visibleSlideIndex(slides) === 0, 'O botão anterior não retornou ao primeiro slide.');
      indicators[count - 1].click();
      assert(visibleSlideIndex(slides) === count - 1, 'O indicador não selecionou o slide esperado.');
      assert(indicators[count - 1].getAttribute('aria-pressed') === 'true', 'O indicador ativo não informa seu estado.');
      carousel.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
      assert(visibleSlideIndex(slides) === 0, 'A tecla Home não selecionou o primeiro slide.');
      carousel.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'End', bubbles: true }));
      assert(visibleSlideIndex(slides) === count - 1, 'A tecla End não selecionou o último slide.');
      carousel.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
      assert(visibleSlideIndex(slides) === count - 2, 'A seta esquerda não navegou pelo carrossel.');
      carousel.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      assert(visibleSlideIndex(slides) === count - 1, 'A seta direita não navegou pelo carrossel.');
      carousel.dispatchEvent(new win.PointerEvent('pointerdown', { pointerType: 'touch', clientX: 300, bubbles: true }));
      carousel.dispatchEvent(new win.PointerEvent('pointerup', { pointerType: 'touch', clientX: 220, bubbles: true }));
      assert(visibleSlideIndex(slides) === 0, 'O gesto de deslizar não avançou ciclicamente.');

      const activeTimers = () => win.__mimoQaTimers.filter((timer) => timer.active && timer.delay === 6500);
      if (reducedMotion) {
        assert(pause.disabled, 'Com movimento reduzido, o controle de autoplay deve ficar desativado.');
        assert(activeTimers().length === 0, 'Autoplay não deve iniciar com movimento reduzido.');
      } else {
        assert(activeTimers().length > 0, 'Autoplay não agendou a navegação no intervalo esperado.');
        const before = visibleSlideIndex(slides);
        activeTimers().slice(-1)[0].callback();
        assert(visibleSlideIndex(slides) === (before + 1) % count, 'A navegação automática não mudou o slide.');
        pause.click();
        assert(pause.getAttribute('aria-pressed') === 'true' && activeTimers().length === 0, 'Pausar não interrompeu o autoplay.');
        pause.click();
        assert(pause.getAttribute('aria-pressed') === 'false' && activeTimers().length > 0, 'Reproduzir não retomou o autoplay.');
      }
      slides = [...doc.querySelectorAll('.campaign-slide')];
      checkAccessibility(doc, carousel, slides, controls);
      return {
        campaigns: count,
        reducedMotion,
        result: 'passou',
        state: 'setas, indicadores, teclado, gesto, acessibilidade e autoplay verificados',
        responsive: await checkResponsive(frame),
      };
    }

    async function runAll() {
      runButton.disabled = true;
      output.textContent = 'Executando cenários locais…';
      try {
        const source = await loadSourceData();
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
      } catch (error) {
        output.textContent = JSON.stringify({ overall: 'falhou', error: String(error), stack: error?.stack }, null, 2);
      } finally {
        runButton.disabled = false;
      }
    }

    runButton.addEventListener('click', runAll);
    runAll();
  </script>
</body>
</html>
