# Relatório — auditoria integrada do refinamento final

**Projeto:** Mimo Astral — `CarolinaGarcez/mimo_shop`  
**Branch:** `feature/calculadora-astral`  
**Data:** 18/12/2026  
**Resultado:** preview local disponível para revisão. Lançamento bloqueado pelas pendências abaixo; aguarda aprovação visual humana e autorização expressa.

## Resumo executivo

As Implementações 18 e 19 permanecem isoladas da loja principal. O build de revisão foi reconstruído em `backups/mimo-astral-preview-16b` com 481 arquivos permitidos. A auditoria encontrou e corrigiu a inclusão indevida da rota Astral no sitemap e uma falha axe no nome acessível da marca nas páginas zodiacais. A suíte astral passou em 108/114 verificações; seis falhas de contrato de assets/conteúdo permanecem em arquivos fora da diff atual e também existem na base da branch. A regressão automatizada do carrossel da loja falhou para uma campanha em fixture local. A política principal de privacidade ainda não descreve a ferramenta.

Não houve merge, deploy, publicação, link novo na loja, alteração de produto/preço/checkout, nem inclusão pública do Astral no sitemap. A revisão visual humana continua pendente.

## Ambiente e artefato

- Windows, PowerShell, Node.js 26.14.0, npm; Chrome headless local.
- Preview final: `http://127.0.0.1:8822/mimo-astral/` — servido por `scripts/serve-pages-local.mjs` com raiz no diretório de preview.
- Build: `node scripts/build-pages.mjs --out-dir backups/mimo-astral-preview-16b --replace-existing` — **passou**, 481 arquivos da allowlist; diretório contém 491 arquivos após páginas/saídas geradas.
- O sitemap gerado não contém `/mimo-astral/`. As páginas Astral de revisão continuam no artefato local.
- A política `privacidade.html` está presente no build e alcançável pelo link do footer Astral.
- Não foram encontrados ZIPs originais, referências internas, mockups Astral, relatórios ou scripts de QA no build. Mockups de produtos publicados são ativos regulares da loja e permanecem conforme a allowlist.

## Testes executados

| Verificação | Resultado |
| --- | --- |
| `npm run test:astral` | **108 passaram, 6 falharam, 114 total** |
| `npm audit --json` | **0 vulnerabilidades**; 4 dependências de produção e 1 de desenvolvimento |
| Build local exato em `backups/mimo-astral-preview-16b` | **Passou**; repetido após a correção do sitemap e após regenerar as páginas zodiacais |
| `node scripts/generate-astral-sign-pages.mjs` | **Passou**; índice e 12 páginas regenerados |
| Axe-core 4.14.1 atual, viewport CSS 1440 × 900 | **17 varreduras, 0 violações**: quatro etapas, biblioteca e doze signos |
| QA de compartilhamento no build final | **Passou**: seis PNG, doze signos, dados incertos, cópia, download, compartilhamento simulado, cancelamento/fallback, fontes e celular; zero erros de browser e respostas 4xx |
| Evidência da Implementação 18 | Sem erros de browser/requisições reportados; quatro etapas, efeitos, movimento reduzido, toque/teclado e virada do Grimório registrados |
| `node scripts/qa/run-campaign-browser-check.mjs http://127.0.0.1:8788/scripts/qa/campaign-browser-check.php` | **Falhou**: o carrossel não concluiu a renderização para uma campanha de teste. Sem alteração no código da loja nesta auditoria |
| `git diff --check` | Sem erros de whitespace; Git alerta apenas normalização CRLF/LF no documento de arquitetura |

## Achados e correções

### Corrigidos

1. **Sitemap incluía a página principal Astral.** O gerador filtrava as páginas individuais de signos, mas deixava `/mimo-astral/`. `scripts/build-pages.mjs` agora omite toda a família `/mimo-astral/` e valida a regra antes da geração.
2. **Nome acessível da marca nas páginas zodiacais.** A etiqueta ARIA do link sobrescrevia seu nome derivado do conteúdo e axe sinalizou `label-content-name-mismatch` como sério. Removi a etiqueta redundante de `scripts/generate-astral-sign-pages.mjs`, regenerei o índice e as 12 páginas e repeti as 17 varreduras: zero violações.
3. **Roteiro CV07 desatualizado.** Ajustei a contagem para distinguir ícones de posição e arte, permitir omissão correta de frase sem Sol confirmado e incluir 1024 px e 375 px.

### Falhas e pendências reais

- **Seis testes Astral falham em `tests/astral/assets.test.js` e `tests/astral/sign-content.test.js`:** unicidade/metadata do manifesto; associação esperada das ilustrações; metadata de transparência; schema de metadados dos signos; estrutura esperada das páginas zodiacais; id do ícone comercial. Nenhum desses arquivos de dados/teste foi alterado nesta diff. Os mesmos contratos incompatíveis já constam na branch base `main`/HEAD, portanto são falhas preexistentes, não introduzidas pelas Implementações 18/19. O build atual ainda valida caminhos, existência, tamanho dos assets e geração das páginas; isso não substitui corrigir os seis contratos antes de aprovar o projeto.
- **Carrossel da loja:** o fixture browser acusa timeout de renderização para uma campanha. O código da homepage, campanhas, catálogo e dados comerciais não foi editado; classificado como falha preexistente a revisar separadamente.
- **Privacidade:** a política principal explica newsletter, contatos e fornecedores, mas não descreve o processamento local de data, hora e localização pelo Mimo Astral, o descarte de resultados, a preferência de efeitos gravada em `localStorage` nem o compartilhamento externo iniciado pela pessoa. A página permanece acessível. Não foi editada devido à restrição de preservar a loja principal; atualizar a política é requisito antes de publicação.
- **Validação externa do Ascendente:** segue pendente. A comparação algébrica e os testes unitários não substituem resultados independentes reproduzíveis. Não declarar precisão externa certificada.
- **Responsividade/zoom completo:** capturas e QA de implementação existentes cobrem desktop e celular, e a auditoria CV07 anterior documenta 422 varreduras sem violações em 14 combinações. A tentativa de repetir a matriz completa nesta rodada foi interrompida: Chrome headless falhou ao capturar a tela em alta escala e a execução seguinte não concluiu. A nova matriz não é apresentada como completa. O resultado axe atual, separado, cobre 17 telas a 1440 × 900 CSS px/100%. As simulações de 200% do CV07 são viewport reduzida com deviceScaleFactor 2, não zoom real do navegador.
- **Overflow decorativo:** evidência da I18 mediu a mandala cerca de 7 px além da borda em viewport 390 px; o `scrollWidth` permaneceu 390 px e não houve rolagem horizontal. Registrar para revisão visual, sem regressão funcional observada.

## Identidade, assets e navegação

- A inspeção de fontes/font-face e a validação da Implementação 19 confirmam carregamento local das fontes da composição. O HTML Astral e documentos auditados decodificam como UTF-8 sem U+FFFD nem sequências de mojibake.
- Hierarquia verificada nas evidências: Henny Penny na marca principal; Young Serif nos títulos; Bellefair itálico nas frases; Space Grotesk funcional; Princess Sofia em detalhes autorizados.
- Build allowlist valida os assets referenciados quanto a caminho seguro, presença e tamanho. A suíte de dados de assets continua com as falhas detalhadas acima; qualidade semântica/metadata final desses itens permanece bloqueadora.
- Navegação em quatro etapas, volta/edição, cartas e virada 3D têm evidência browser das implementações 18/19. QA I18 registra 34 estrelas, movimento reduzido, troca de etapas, três cartas, virada anterior/próxima, teclado, swipe e ausência de erros/requisições falhas.
- Créditos conferidos literalmente: `© 2026 Carolina Garcez | Desenvolvido por Vira Mato — Estúdio Criativo.` Aviso científico, marcas e links institucionais permanecem presentes.

## Compartilhamento e evidências

- As seis artes usam fixture sintética identificada, nunca dados de pessoa real; PNGs exatos de 1080 × 1920 (Stories) e 1080 × 1350 (Feed). A verificação inclui doze signos, nomes longos, Sol/Lua incertos e Ascendente indisponível. Posições não confirmadas são omitidas.
- Prévia e exportação usam o mesmo Canvas local. Foram testados download PNG, cópia da legenda, `navigator.canShare` simulado, cancelamento e fallback sem compartilhamento de arquivo. Nenhuma chamada externa foi feita pela geração; ação de compartilhamento do sistema depende do navegador e só ocorre após clique.
- Evidências: `evidencias/implementacao-18/efeitos-desktop.gif`, `virada-grimorio.gif`, `grimorio-mobile.png`, `validacao-efeitos.json`, `validacao-grimorio.json`; seis PNGs e `validacao-compartilhamento.json` em `evidencias/implementacao-19/`; `evidencias/auditoria-refinamento-final/axe-current.json`.
- `RELATORIO-CORRECAO-VISUAL-07.md` registra comparação anterior: axe-core 4.14.1, 422 scans e zero violações. Nesta rodada, axe voltou a cobrir as 17 rotas/etapas indicadas acima; a cobertura responsiva automatizada completa permaneceu incompleta pelas limitações de captura documentadas.

## Arquivos modificados nesta auditoria

- Build/geração: `scripts/build-pages.mjs`, `scripts/generate-astral-sign-pages.mjs`; páginas Astral geradas em `mimo-astral/signos/`.
- QA: `scripts/qa/capture-astral-final-axe.mjs` e ajustes em `scripts/qa/capture-astral-correction-visual-07.mjs`.
- Registro: este relatório e atualizações em `ROADMAP.md`, `CHANGELOG.md`, `DIRECAO-ARTISTICA.md`, `ARQUITETURA.md`, `PENDENCIAS.md`, `DECISOES.md`.
- Alterações da implementação 18/19 permanecem locais em CSS/UI/Canvas/HTML/allowlist e seus relatórios/evidências. `privacidade.html`, homepage da loja, catálogo, produtos, preços, checkout, campanhas, `sitemap.xml`, `robots.txt`, headers e redirects de origem não foram alterados.

## Critérios de aprovação e lançamento

1. Aprovação visual humana deste preview, inclusive celular, Grimório, efeitos e seis artes sociais.
2. Resolver ou formalmente aceitar os seis contratos de assets/conteúdo falhos; repetir toda a suíte Astral sem esconder resultados.
3. Atualizar e revisar a política de privacidade para refletir funcionamento e limites reais antes de publicação.
4. Concluir comparação externa reproduzível do Ascendente; manter a ressalva até evidência suficiente.
5. Revisar a falha do carrossel no fluxo próprio da loja sem mascará-la no teste do Astral.
6. Completar a matriz responsiva/zoom e revisão manual de foco, leitura assistiva, contraste e animações.
7. Obter autorização expressa de lançamento. Este relatório e o preview não autorizam merge, deploy ou publicação.

## Comandos para reprodução

```powershell
node scripts/generate-astral-sign-pages.mjs
node scripts/build-pages.mjs --out-dir backups/mimo-astral-preview-16b --replace-existing
$env:PAGES_ROOT = (Resolve-Path 'backups/mimo-astral-preview-16b').Path
$env:PORT = '8822'
node scripts/serve-pages-local.mjs
```

Para as verificações: `npm run test:astral`, `npm audit`, `node scripts/qa/run-campaign-browser-check.mjs http://127.0.0.1:8788/scripts/qa/campaign-browser-check.php`; axe atual: `node scripts/qa/capture-astral-final-axe.mjs` com `AXE_PATH` apontando ao bundle axe-core 4.14.1.

## Estado do Git

Branch `feature/calculadora-astral`; base da branch igual a `main` no commit de trabalho. Alterações de auditoria e Implementações 18/19 estão somente no working tree, sem commit, merge ou deploy. A revisão visual humana e autorização de lançamento estão pendentes.

## Revalidação final da auditoria

A captura integrada antiga `evidencias/auditoria-refinamento-final/validacao-parcial.json` e suas imagens são saídas incompletas de tentativas interrompidas por falha do Chrome headless; elas não são usadas como critério de aceite. Para acessibilidade atual, consulte `axe-current.json`; para screenshots/gravações completas das interações, consulte as evidências das Implementações 18 e 19.
