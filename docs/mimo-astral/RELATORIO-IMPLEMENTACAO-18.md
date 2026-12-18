# Mimo Astral — Implementação 18

## Escopo

Camada de animações e interação decorativa da rota `/mimo-astral/`, isolada na classe `.astral-home-page`. Não foram alterados cálculos astronômicos, dados comerciais, produtos, preços, checkout ou a loja principal.

## Inventário antes da alteração

- Já existiam os assets oficiais da mandala, lua, estrela dourada, artes e constelações rasterizadas dos doze signos.
- As etapas Portal, Calculadora, Revelação e Grimório já eram exclusivas via `hidden`, com histórico, foco e rolagem controlados.
- Botões já tinham estados de foco, hover e transição; o Grimório já tinha virada 3D, faces frontal/traseira, teclado, gesto horizontal por toque, bloqueio de repetição e caminho sem animação para movimento reduzido.
- Não existiam cursor mágico, rastro, fundo com estrelas cintilantes, animação da mandala/lua, entrada animada de etapas/resultados ou controle do usuário para efeitos decorativos.

## Alterações

- Cursor de estrela oficial e rastro dourado em ponteiro não touch. Partículas têm limite simultâneo (12 desktop/5 viewport estreito), expiram em 650 ms e são removidas ao ocultar a aba ou desligar efeitos. O overlay usa `pointer-events: none`.
- 34 estrelas de baixo contraste, com tamanhos e fases variados; movimento pausado quando a aba fica inativa.
- Mandala roda em ciclo linear de 110 segundos; lua flutua 11 px em ciclo de 6 segundos.
- Transição de etapa, revelação sequencial das cartas Sol/Lua/Ascendente e entrada de arte/constelação oficial. Não há atribuição de signos novos; os estados incertos/indisponíveis seguem o conteúdo existente.
- Botão acessível para ativar/desativar efeitos, com preferência local. `prefers-reduced-motion` desliga os efeitos em movimento; botões preservam foco e ganham resposta de toque sem deslocamento de layout.
- O cálculo já era real e síncrono/local: o botão desabilitado agora mostra indicador CSS enquanto calcula; nenhuma espera artificial foi introduzida.

## Validação e limitações

- `npm run test:astral`: 114 testes; 108 passaram e 6 falharam em validações de manifesto/assets e conteúdo/páginas zodiacais (`asset manifest`, `sign records`, transparência/assets celestiais, metadados de signo, páginas/ilustrações e `sign content`). Esses pontos não foram modificados nesta implementação; a falha é registrada para investigação própria.
- `node scripts/build-pages.mjs --out-dir backups/mimo-astral-preview-18c`: passou, 480 arquivos na allowlist. A allowlist recebeu o fundo oficial `galaxia.webp`, referenciado pelo CSS mas ausente do build; isso eliminou os 404 na captura.
- `node --check js/astral/ui/mimo-astral-page.js`: passou.
- Captura Chrome desktop 1280×800 e viewport mobile: 67 quadros reais na gravação dos efeitos; nenhuma exceção/erro de console ou resposta HTTP 4xx. `scrollWidth` igual ao viewport mobile. Ver `evidencias/implementacao-18/validacao-efeitos.json` e `efeitos-desktop.gif`.
- Browser QA confirmou uma etapa ativa, 34 estrelas, rotação de 110 s, cursor visível com máximo de 3 partículas observadas, cursor oculto no touch, animações desligadas com movimento reduzido, transição para Calculadora, cálculo local mostrando as três posições e abertura do Grimório.
- QA da virada: 117 quadros; frente/trás, navegação por teclado, bloqueio de controles durante giro, limites das páginas, movimento reduzido e gesto touch passaram. `browserErrors` vazio e largura rolável móvel 390 px.

Como as constelações são rasterizadas, recebem opacidade/brilho progressivos e não animação de linhas individuais. A virada 3D do Grimório já existia e foi preservada; a revisão manual com leitor de tela e aprovação visual humana permanecem pendentes. Preview local: `http://127.0.0.1:8818/mimo-astral/`. Nenhum deploy ou merge foi realizado.

## Arquivos desta implementação

- `mimo-astral/index.html`
- `scripts/build-pages.mjs` (inclusão explícita do fundo já referenciado)
- `docs/mimo-astral/evidencias/implementacao-18/efeitos-desktop.gif`
- `docs/mimo-astral/evidencias/implementacao-18/validacao-efeitos.json`
- `scripts/qa/capture-astral-implementation-18.mjs`
- `scripts/qa/capture-astral-grimoire-turn-18.mjs`
- `docs/mimo-astral/evidencias/implementacao-18/virada-grimorio.gif`
- `docs/mimo-astral/evidencias/implementacao-18/validacao-grimorio.json`
- `js/astral/ui/mimo-astral-page.js`
- `css/astral/mimo-astral.css`
- `docs/mimo-astral/RELATORIO-IMPLEMENTACAO-18.md`
- Documentação geral Astral: `DIRECAO-ARTISTICA.md`, `ARQUITETURA.md`, `ROADMAP.md`, `CHANGELOG.md`, `PENDENCIAS.md`.
