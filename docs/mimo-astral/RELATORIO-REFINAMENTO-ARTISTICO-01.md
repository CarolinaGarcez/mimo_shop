# Mimo Astral — Refinamento artístico 01

## Escopo

Branch `feature/calculadora-astral`. O ajuste preserva a capa aprovada e todas as correções CV07. Atualiza a tipografia apenas em páginas Astral; não modifica a loja principal, cálculos ou controlador de etapas. Fontes WOFF2 e licenças OFL permanecem locais. Build local atualizado em `backups/mimo-astral-preview-16b`; sem merge ou deploy.

## Mudanças

- Henny Penny ficou exclusiva do título principal “Mimo Astral” na capa; Princess Sofia permanece no subtítulo poético e detalhes ornamentais.
- Young Serif foi aplicada aos títulos internos, aos títulos “Onde sua história começa”, “A Revelação” e “Seu Grimório Astral”, aos nomes dos signos e à biblioteca.
- Frases das cartas, do Grimório e das páginas zodiacais usam Bellefair itálica. Textos editoriais continuam em Bellefair regular e a interface em Space Grotesk.
- Corrigidos espaçamento, quebras equilibradas e largura do título da calculadora. Ações agora distinguem principal preenchida dourada de secundárias contornadas/textuais.
- O CSS preserva tipografia, contraste AA, footer, navegação e responsividade CV07.

## Verificação

- Fontes locais conferidas no navegador: Henny Penny, Princess Sofia, Young Serif, Bellefair e Space Grotesk.
- Young Serif computada nos títulos da calculadora (48px), Revelação (46px), Grimório (46px), páginas individuais e biblioteca.
- Bellefair itálica computada nas frases do Grimório (23px/36px) e nas frases das páginas dos signos (23px/36px).
- axe-core: 422 scans em quatro etapas, biblioteca e 12 páginas zodiacais — zero violações.
- Sem erros de console ou overflow horizontal; histórico e navegação continuam aprovados.
- O cenário de cartas usou hora desconhecida e deliberadamente não apresentou frases autorais nas posições não confirmadas; portanto, as frases das cartas não foram amostradas nessa rodada. Sua regra CSS está no escopo dos resultados e o Grimório/signos foram verificados visualmente e por estilo computado.
- Screenshots: 124 arquivos de viewport/etapas/rotas, mais relatório JSON. O conjunto antes inclui 71 imagens de CV07 para referência; as capturas depois incluem as mesmas configurações e as doze páginas zodiacais.

## Capturas antes/depois

Antes (CV07): [`1440×900 calculadora`](evidencias/correcao-visual-07/antes/1440x900-zoom100-calculadora.png), [`resultados`](evidencias/correcao-visual-07/antes/1440x900-zoom100-resultados.png), [`Grimório`](evidencias/correcao-visual-07/antes/1440x900-zoom100-grimorio.png), [`biblioteca zodiacal antes`](evidencias/correcao-visual-03/antes/1440-biblioteca-signos.png), [`capa`](evidencias/correcao-visual-07/antes/1440x900-zoom100-capa.png).

Depois (Refinamento Artístico 01): [`calculadora`](evidencias/refinamento-artistico-01/depois/1440x900-zoom100-calculadora.png), [`resultados`](evidencias/refinamento-artistico-01/depois/1440x900-zoom100-resultados.png), [`Grimório`](evidencias/refinamento-artistico-01/depois/1440x900-zoom100-grimorio.png), [`signo de Áries`](evidencias/refinamento-artistico-01/depois/1440x900-zoom100-pagina-signo-aries.png), [`capa preservada`](evidencias/refinamento-artistico-01/depois/1440x900-zoom100-capa.png), [`calculadora mobile`](evidencias/refinamento-artistico-01/depois/390x844-zoom100-calculadora.png).

Dados completos: [`validacao-browser.json`](evidencias/refinamento-artistico-01/depois/validacao-browser.json). Preview local: http://127.0.0.1:8814/mimo-astral/.

A implementação aguarda aprovação visual definitiva.