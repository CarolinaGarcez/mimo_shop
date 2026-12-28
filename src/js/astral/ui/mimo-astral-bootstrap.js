(function () {
  const button = document.getElementById('start-astral-button');
  const status = document.getElementById('calculation-status');
  if (!button || !status) return;

  let loading = null;
  let pageReady = false;

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new Error('A biblioteca local de cálculo não foi carregada.'));
      document.head.append(script);
    });
  }

  button.addEventListener('click', async () => {
    if (pageReady) return;
    if (loading) return;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.dataset.originalLabel ||= button.textContent;
    button.textContent = 'Preparando sua calculadora…';
    status.textContent = 'Carregando as bibliotecas locais de cálculo…';

    loading = (async () => {
      await Promise.all([
        loadScript('/vendor/astral/astronomy-engine-2.1.19.min.js'),
        loadScript('/vendor/astral/moment-2.31.0.min.js'),
      ]);
      await loadScript('/vendor/astral/moment-timezone-0.6.6-with-data.min.js');
      if (!window.Astronomy || !window.moment?.tz) throw new Error('As bibliotecas locais de cálculo não ficaram disponíveis.');
      await import('./mimo-astral-page.js');
      pageReady = true;
    })();

    try {
      await loading;
      button.disabled = false;
      button.removeAttribute('aria-busy');
      button.textContent = button.dataset.originalLabel;
      button.click();
    } catch {
      loading = null;
      button.disabled = false;
      button.removeAttribute('aria-busy');
      button.textContent = button.dataset.originalLabel;
      status.textContent = 'Não foi possível carregar as bibliotecas locais de cálculo. Tente novamente.';
    }
  }, { once: true });
})();
