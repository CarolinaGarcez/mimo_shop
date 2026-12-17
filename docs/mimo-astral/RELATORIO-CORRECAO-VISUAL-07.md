# Mimo Astral — Correção visual 07

## Escopo e ambiente

- Branch: `feature/calculadora-astral`.
- Preview: `backups/mimo-astral-preview-16b` — reconstruído com 416 arquivos allowlisted; validação do build concluída.
- URL local: http://127.0.0.1:8814/mimo-astral/.
- Nenhum merge ou deploy foi feito. Produtos, preços, checkout, identidade visual ou footer da loja principal não foram alterados.
- Capturas e dados brutos: [`evidencias/correcao-visual-07/depois`](evidencias/correcao-visual-07/depois/).

## Diagnóstico, causas e correções

1. **Contraste e tipografia.** Auditoria do build encontrou regras douradas claras em texto de superfícies creme, texto de ação de contraste insuficiente, campos/labels pequenos e algumas regras antigas aplicadas a uma versão anterior dos headings do Grimório. Corrigido dourado de leitura para `#70552E` sobre creme (6,46:1), texto editorial para `#33283D` sobre creme (12,94:1), ação dourada escura, mínimo de 16px em labels e campos, auxiliares a partir de 14px; o capítulo dinâmico passou a h2 e ganhou estilos coerentes. Cores decorativas claras permanecem apenas em superfícies escuras e não são recomendadas para texto informativo sobre creme.
2. **Ordem e nome acessível dos headings.** `axe-core` encontrou headings fora de ordem no Grimório e incompatibilidade de nome do link de marca em versões anteriores. Corrigido heading de capítulo; título da etapa ativa é h1, etapas inativas h2; removido rótulo ARIA redundante que ocultava conteúdo visível.
3. **Reflow em 320px/zoom equivalente 200%.** O cabeçalho tinha grid e mínimos intrínsecos que comprimiam logo, slogan e link externo. Regra mobile agora empilha as áreas e reorganiza a identificação da marca em grade interna, permitindo quebra natural sem truncar conteúdo.
4. **Autocomplete e teclado.** Verificados Escape, ArrowDown e Enter em países e cidades, fechamento após seleção, lista inicialmente recolhida, detalhe do local selecionado, validação vazia e horário desconhecido. Eventos Escape também são cobertos em keyup para resiliência no ciclo de teclado utilizado.
5. **Histórico.** Estado inicial era implicitamente nulo e causava divergência com o modelo de quatro etapas. Agora há estado-base explícito para Portal; a auditoria confirmou Voltar/Avançar ao alternar capa/calculadora e calculadora/resultados.

## Resultados da auditoria automatizada e manual

- axe-core 4.14.1: **422 scans**, zero violações reportadas (etapas Astral, biblioteca zodiacal e 12 páginas individuais em 14 viewports/escala).
- Tamanhos: 1920×1080, 1440×900, 1366×768, 1280×800, 768×1024, 390×844 e largura 320; cada medida auditada a 100% e equivalente CSS a 200%.
- Fontes locais carregadas: Henny Penny, Princess Sofia, Bellefair e Space Grotesk.
- Sem erros de console; nenhuma etapa oculta ocupou espaço; sem nodes recortados ou overflow horizontal nas medições registradas.
- Histórico do navegador: aprovado para Voltar/Avançar.
- Interação por teclado: autocomplete de país/cidade, Escape e seleção; aprovado.
- Cartas: três posições, uma ilustração por carta, detalhes técnicos recolhidos, incerteza e indisponibilidade visíveis.
- Testes astronômicos existentes: `npm run test:astral` — **114 passaram, 0 falharam**.
- Build: `node scripts/build-pages.mjs --out-dir backups/mimo-astral-preview-16b --replace-existing` — validou e gerou 416 arquivos allowlisted.

### Modelo de zoom e pendência de validação

O navegador headless recebeu viewport CSS com metade da dimensão solicitada e `deviceScaleFactor: 2`, aproximação reproduzível de 200%. Não alteramos artificialmente `zoom` ou `transform` no documento. Em 320px/200%, Chrome ajustou a viewport CSS efetiva de 160px para aproximadamente 170px por seu limite intrínseco; o relatório guarda a largura efetivamente medida. A confirmação final em zoom real do navegador e em dispositivo móvel físico permanece parte da aprovação visual humana.

Nenhuma outra pendência técnica foi observada nesta rodada. Os screenshots têm altura de viewport (não página inteira); as páginas longas continuam acessíveis por rolagem vertical.

## Evidências principais

- Antes: [`evidencias/correcao-visual-07/antes`](evidencias/correcao-visual-07/antes/).
- Depois — capa desktop: [`1440x900-zoom100-capa.png`](evidencias/correcao-visual-07/depois/1440x900-zoom100-capa.png).
- Depois — calculadora mobile: [`390x844-zoom100-calculadora.png`](evidencias/correcao-visual-07/depois/390x844-zoom100-calculadora.png).
- Depois — capa extrema: [`320x700-zoom200-capa.png`](evidencias/correcao-visual-07/depois/320x700-zoom200-capa.png).
- Depois — resultados: [`1440x900-zoom100-resultados.png`](evidencias/correcao-visual-07/depois/1440x900-zoom100-resultados.png).
- Depois — Grimório: [`1440x900-zoom100-grimorio.png`](evidencias/correcao-visual-07/depois/1440x900-zoom100-grimorio.png).
- Depois — signo de Áries: [`1440x900-zoom100-pagina-signo-aries.png`](evidencias/correcao-visual-07/depois/1440x900-zoom100-pagina-signo-aries.png).
- Resumo e medidas: [`validacao-browser.json`](evidencias/correcao-visual-07/depois/validacao-browser.json).
- Roteiro executável do browser QA: [`capture-astral-correction-visual-07.mjs`](../../scripts/qa/capture-astral-correction-visual-07.mjs).

## Aprovação

Preview local aguardando aprovação visual definitiva. Nenhum merge na `main` nem deploy foi realizado.