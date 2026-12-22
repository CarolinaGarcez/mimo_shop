(function () {
  const status = document.getElementById('calculation-status');
  if (!window.Astronomy || !window.moment?.tz) {
    status.textContent = 'Não foi possível carregar as bibliotecas locais de cálculo. Atualize a página e tente novamente.';
    return;
  }

  import('./mimo-astral-page.js').catch(() => {
    status.textContent = 'Não foi possível iniciar a calculadora. Atualize a página e tente novamente.';
  });
})();
