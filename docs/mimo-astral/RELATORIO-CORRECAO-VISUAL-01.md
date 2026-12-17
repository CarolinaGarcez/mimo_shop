# Mimo Astral — Correção visual 01

## Resultado da auditoria

A branch ativa é `feature/calculadora-astral`. O diagnóstico confirmou que a página usa `/css/astral/mimo-astral.css`; o CSS global da loja principal não é carregado nas páginas Astral. Os estilos de texto não usavam `transform: scale()` nem `zoom`; opacidade dos elementos auditados era 1 e a raiz computava 16 px. O problema vinha de regras responsivas e editoriais antigas com maior especificidade que as regras de tipografia mais recentes.

Antes da correção, na viewport desktop de 1440 px, a capa computava 96 px, títulos das páginas dos signos 80 px, H1 de resultados 54,4 px, frases autorais 15,2 px, parágrafos editoriais 18 px, labels 15,04 px, navegação 14,08 px e footer de 13,12–14,08 px. O subtítulo da capa e o aviso de privacidade herdavam Bellefair, em vez das famílias previstas para cada papel.

A folha de estilos Astral agora limita a escala dos títulos Henny Penny, aplica Princess Sofia apenas nos trechos poéticos, mantém Bellefair nos textos editoriais com line-height 1,6, e estabelece Space Grotesk e tamanhos mínimos apropriados para controles, navegação e informações auxiliares. Os estilos permanecem limitados a `.astral-home-page` e `.astral-sign-page`. Não houve alteração em cálculos, navegação, conteúdo de produtos ou CSS da loja.

## Contraste WCAG AA

Razões calculadas com a fórmula WCAG para cores sólidas nos fundos informados:

| Texto | Sobre creme `#FCF6EF` | Sobre cósmico `#21162F` |
|---|---:|---:|
| Dourado suave `#70552E` | **6,46:1 — AA** | 2,48:1 — não usar |
| Texto corrido `#33283D` | **12,94:1 — AA** | 1,24:1 — não usar |
| Roxo profundo `#21162F` | **16,03:1 — AA** | 1,00:1 — não usar |
| Dourado `#DCC197` da paleta | 1,61:1 — não usar | **9,93:1 — AA** |
| `#9B7A43` anterior | 3,72:1 — falha para texto comum | 4,31:1 — falha para texto comum |
| `#8E7140` anterior | 4,27:1 — falha para texto comum | 3,76:1 — falha para texto comum |
| `#82663C` anterior | **5,00:1 — AA** | 3,21:1 — falha para texto comum |

Assim, dourados claros são mantidos como texto somente sobre o fundo cósmico escuro, enquanto textos sobre creme usam os tons escuros de leitura. Na capa, descrição e privacidade foram ajustadas para `#FCF6EF` sobre o fundo cósmico (16,03:1); no creme, texto corrido permanece `#33283D` e dourado usa `#70552E`. A avaliação considera combinações sólidas listadas; ilustrações e fundos fotográficos podem exigir conferência perceptual local.

## Verificação e evidências

A captura automatizada verificou fontes carregadas, tamanhos, cores, opacidade, transform, zoom, dimensões e largura dos containers; percorreu as quatro etapas e duas páginas Zodiacais (biblioteca e Touro) em desktop/celular e viewport estreitada equivalente ao reflow de zoom a 200%. Foram geradas 36 capturas depois e 18 capturas antes. As quatro etapas ocultas continuam sem área de layout. Os assets das páginas verificadas carregaram, os créditos aparecem uma única vez e o console não registrou erros.

A simulação de 200% foi feita reduzindo a largura CSS pela metade (desktop 1440→720; celular 390→195), sem usar zoom artificial no site. Isso verifica reflow, mas não substitui a interação manual com o controle de zoom do navegador em um dispositivo físico.

- Antes: [capa desktop](evidencias/correcao-visual-01/antes/desktop-capa.png), [calculadora desktop](evidencias/correcao-visual-01/antes/desktop-calculadora.png), [resultados desktop](evidencias/correcao-visual-01/antes/desktop-resultados.png), [signo Touro desktop](evidencias/correcao-visual-01/antes/desktop-pagina-signo-touro.png).
- Depois: [capa desktop](evidencias/correcao-visual-01/depois/desktop-100-capa.png), [calculadora desktop](evidencias/correcao-visual-01/depois/desktop-100-calculadora.png), [resultados desktop](evidencias/correcao-visual-01/depois/desktop-100-resultados.png), [grimório desktop](evidencias/correcao-visual-01/depois/desktop-100-grimorio.png), [capa celular](evidencias/correcao-visual-01/depois/mobile-100-capa.png), [calculadora celular](evidencias/correcao-visual-01/depois/mobile-100-calculadora.png), [layout estreito (200%)](evidencias/correcao-visual-01/depois/mobile-200-capa.png).
- Relatórios computados: [antes](evidencias/correcao-visual-01/antes/validacao-browser.json) e [depois](evidencias/correcao-visual-01/depois/validacao-browser.json).
- Build local para revisão: `backups/mimo-astral-preview-cv01-approvedraft`; preview: http://127.0.0.1:8801/mimo-astral/.

Build validado (416 arquivos), `npm run test:astral` (114 passaram, 0 falharam) e `git diff --check` concluídos. Nenhum merge ou deploy foi realizado. Esta versão aguarda aprovação visual.


