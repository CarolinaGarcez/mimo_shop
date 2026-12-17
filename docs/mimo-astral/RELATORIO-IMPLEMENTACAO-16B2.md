# Relatório — Implementação 16B.2

**Branch:** `feature/calculadora-astral`  
**Estado:** preview local reconstruído em `backups/mimo-astral-preview-16b`; aguardando avaliação visual. Sem merge, commit ou deploy.

## Diagnóstico e diferenças em relação à versão anterior

Os commits anteriores traziam uma capa e uma apresentação inicial de resultados, mas não a navegação por telas independentes. A fonte efetivamente servida é `mimo-astral/index.html`, com `css/astral/mimo-astral.css` e bootstrap `js/astral/ui/mimo-astral-bootstrap.js` que carrega `js/astral/ui/mimo-astral-page.js`. As páginas individuais são geradas por `scripts/generate-astral-sign-pages.mjs`. Em B.2, a navegação anterior/rolagem foi ajustada para cada estado e capítulo focar o título e reposicionar o conteúdo; o `hidden` tem regra `display:none !important` no escopo Astral.

| Antes | Agora |
|---|---|
| Capa, formulário e conteúdo apareciam em sequência na mesma página; a navegação dependia de rolagem. | Um controlador central mantém uma única etapa visível entre Portal, Origem, Revelação e Grimório. O CTA substitui a capa pelo formulário. |
| Formulário era um painel longo e pouco editorial. | Cartão de livro creme com duas áreas no desktop e coluna única no celular; largura medida dentro da faixa solicitada (720–880px). |
| Lista de cidades ocupava espaço ainda sem busca. | Comboboxes acessíveis fechados até digitação; cidades continuam vindo do catálogo GeoNames local. |
| Conteúdo do resultado repetia detalhes técnicos. | Três cartas ilustradas priorizam a leitura breve; detalhes do cálculo ficam recolhidos e as interpretações completas no Grimório. |
| Índice e páginas individuais tinham identidade separada e não exibiam as artes da mesma forma. | Biblioteca com doze cartas oficiais e páginas individuais com arte correspondente, header e footer unificados. |
| Footer da experiência tinha marcas pequenas, desalinhadas no desktop e pouco legíveis sobre o fundo. | Footer roxo escuro compartilhado com marcas, créditos, redes, privacidade e aviso científico completo; responsivo e no fluxo do documento. |

## Erros observados, causas e correções

- **Etapas e scroll:** a versão anterior não tinha controlador e âncoras apenas deslocavam a página. A interface agora alterna `hidden`, foca heading e reposiciona scroll, também em `popstate` e capítulos.
- **Largura calculadora:** o contêiner do cartão tinha limite editorial, mas o item ocupava a coluna inteira do grid do conteúdo. Foi aplicada coluna explícita e limite máximo ao cartão; o QA verifica 720–880px no desktop.
- **Footer e marcas:** logos estavam na mesma linha horizontal das demais áreas e assets com lazy loading/dimensões incompletas apareciam vazios ou parcialmente cortados. Corrigido o grid de três áreas no desktop, empilhamento no mobile, dimensões do asset Mimo na página principal e removido lazy loading das marcas nos sign pages.
- **Validador do build de signos:** bloqueava qualquer imagem zodiacal no HTML individual. Agora aceita apenas a ilustração oficial correspondente ao signo, checada contra o manifesto, e valida as doze no índice.
- **Roteiros de QA antigos:** uma asserção ainda esperava 640px, outra contava a estrutura DOM anterior do Grimório e o roteiro do histórico comparava identificadores visuais internos em inglês com IDs HTML em português. Essas verificações foram atualizadas. Capturas anteriores também foram produzidas por um servidor antigo; a evidência abaixo aponta ao servidor vinculado ao build novo.
- **Automação secundária de rotas:** o roteiro estendido para biblioteca/signos ainda tem uma falha de sincronização ao clicar no campo manual logo após o seletor de país ser recriado. Isso é falha do roteiro, não evidência de falha do motor. A captura principal passou em desktop e mobile. A biblioteca e página individual foram abertas e inspecionadas em desktop, com assets e créditos íntegros; a automação mobile dessas rotas permanece pendente e não declaro esse aspecto aprovado.

## Arquivos modificados

- Interface: `mimo-astral/index.html`, `css/astral/mimo-astral.css`, `js/astral/ui/mimo-astral-page.js`, `js/astral/ui/city-picker.js`.
- Signos/build: `scripts/generate-astral-sign-pages.mjs`, `scripts/build-pages.mjs`, `mimo-astral/signos/index.html` e as doze páginas em `mimo-astral/signos/*/index.html`.
- Testes e docs: `tests/astral/sign-content.test.js`, `docs/mimo-astral/ARQUITETURA.md`, `CHANGELOG.md`, `ROADMAP.md`, `RELATORIO-IMPLEMENTACAO-16.md` e este relatório.
- Automação browser: `scripts/qa/capture-astral-implementation-16b.mjs` e `scripts/qa/capture-astral-implementation-16b2.mjs`.

Nenhum arquivo de produto, preço, checkout, loja principal, redirects ou sitemap foi alterado. O motor astronômico e a base geográfica foram preservados.

## Evidências e verificações

Screenshots da página principal: `docs/mimo-astral/evidencias/implementacao-16b2/` — capa, calculadora, resultados, Grimório e footer em 1440×1000 e 390×844. O footer é capturado com a rolagem posicionada no fim do documento; as outras telas também usam captura dedicada. Há capturas desktop extras da biblioteca zodiacal e da página de Touro, antes da correção final dos logos; os templates foram regenerados e o build final passou depois da correção. O roteiro principal grava `validacao-browser.json` e erros de console.

- `npm run test:astral`: **114 passaram, 0 falhas**.
- `npm audit --omit=dev`: **0 vulnerabilidades**.
- Build Pages allowlisted: **410 arquivos**, em `backups/mimo-astral-preview-16b`.
- QA Chrome desktop/mobile: uma etapa visível por vez; conteúdo oculto com altura zero; fluxo CTA/cálculo/Grimório/retorno/edição; país/cidade, Escape e seleção; capítulos e foco; histórico; sem overflow mobile ou erros no console. A largura desktop da calculadora foi medida dentro de 720–880px.
- `git diff --check`: aprovado, com alertas apenas de normalização CRLF em arquivos de documentação.
- Teste comercial automatizado não foi executado: o helper exige PHP para um endpoint `.php`; não modifiquei checkout nem os arquivos comerciais.

## Abrir o preview

```powershell
$env:PAGES_ROOT = (Resolve-Path 'backups/mimo-astral-preview-16b').Path
$env:PORT = '8792'
node scripts/serve-pages-local.mjs
```

Acesse `http://127.0.0.1:8792/mimo-astral/`. Esta entrega não declara aprovação de design. Aguardo sua avaliação visual antes de avançar.

