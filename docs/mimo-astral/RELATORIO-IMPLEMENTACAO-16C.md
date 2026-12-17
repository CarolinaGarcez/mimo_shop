# Relatório — Identidade tipográfica 16C

**Branch:** `feature/calculadora-astral`  
**Preview:** `backups/mimo-astral-preview-16c`  
**Status:** pronto para avaliação visual; sem merge, commit ou deploy.

## Hierarquia implementada

- **Henny Penny:** títulos principais e de capítulos, títulos das cartas e nomes dos signos.
- **Princess Sofia:** subtítulos poéticos, frases autorais e citações.
- **Bellefair:** apresentações, textos editoriais e interpretações astrais.
- **Space Grotesk:** campos, labels, botões, navegação, dados técnicos, avisos e footer.

A hierarquia se aplica à capa, calculadora, resultados, Grimório, biblioteca dos signos e às doze páginas individuais por meio da folha Astral compartilhada. Tamanhos e entrelinhas editoriais são responsivos com `clamp()`; há fallbacks serifados/cursivos. As regras ficam sob as classes Astral, mantendo os estilos da loja e os logos oficiais intactos.

## Fontes e licença

Os três WOFF2 foram obtidos das folhas oficiais Google Fonts, sem modificação, na variante Latin usada pelo conteúdo português. Cada família tem uma cópia da sua SIL Open Font License 1.1 no repositório e na saída do build: `assets/fonts/OFL-henny-penny.txt`, `OFL-princess-sofia.txt` e `OFL-bellefair.txt`. As licenças permitem embedding e redistribuição junto ao software com avisos/licenças preservados. Henny Penny e Princess Sofia têm nomes reservados; os binários originais são servidos com seus nomes originais.

Arquivos adicionados:

- `assets/fonts/henny-penny-latin.woff2`
- `assets/fonts/princess-sofia-latin.woff2`
- `assets/fonts/bellefair-latin.woff2`
- Licenças SIL OFL 1.1 das três famílias.

Fontes oficiais das licenças: [Henny Penny](https://github.com/google/fonts/blob/main/ofl/hennypenny/OFL.txt), [Princess Sofia](https://github.com/google/fonts/blob/main/ofl/princesssofia/OFL.txt) e [Bellefair](https://github.com/google/fonts/blob/main/ofl/bellefair/OFL.txt).

## Preview e evidências

Capturas em `docs/mimo-astral/evidencias/implementacao-16c/`:

- Quatro etapas e footer Astral em desktop 1440×1000 e celular 390×844.
- Biblioteca de doze signos e página individual de Touro, também em desktop e celular, cada uma com captura própria do footer.
- `validacao-browser.json` registra fontes carregadas, 12 cartas, logos, imagens, overflow e erros de console.

## Verificações

- `npm run test:astral`: 114 passaram, 0 falhas.
- `npm audit --omit=dev`: 0 vulnerabilidades.
- Build Pages local: 416 arquivos allowlisted, com fontes e licenças locais incluídas.
- Chrome: Henny Penny, Princess Sofia e Bellefair carregam; etapas seguem exclusivas; sem erro de console, imagem quebrada ou overflow nos viewports registrados.
- A lógica astronômica, rotas, footer/identidade da loja e navegação por etapas não foram alterados nesta atualização tipográfica.

Para abrir: `http://127.0.0.1:8793/mimo-astral/`. O preview foi reconstruído localmente; a aprovação visual continua pendente.
