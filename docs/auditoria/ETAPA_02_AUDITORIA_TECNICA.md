# Mimo Digital 2.0 — Auditoria técnica, etapa 02

**Data:** 15/12/2026  
**Branch auditada:** `audit/mimo-digital-etapa-02`  
**Commit local:** `235cd83f9bb05b4ac6619bb7d420bcf6847206bb`  
**Referência remota consultada:** `origin/main` em `a872dbc0e924ce4e892aeff9c4d941cf9141b053`

## Resultado

**Aprovado com ressalvas para validação em navegador e conferência do painel Cloudflare.** As verificações estáticas, o build local, as páginas públicas consultadas e as respostas de disponibilidade dos checkouts passaram. Não encontrei defeito técnico confirmado que justifique alterar o código nesta auditoria. Esta auditoria não autoriza publicação.

## Estado do repositório

- A branch foi criada sobre o commit local aprovado `235cd83`.
- Após atualizar as referências remotas, a branch está **um commit à frente e nenhum atrás** de `origin/main`.
- Havia quatro arquivos modificados e não commitados antes da auditoria: `DEPLOYMENT.md`, `js/catalog.js`, `js/main.js` e `scripts/qa/campaign-browser-check.php`. Foram preservados sem alterações nesta etapa.
- A branch não foi enviada ao GitHub. Não houve merge nem deploy.
- O commit local anterior à branch contém, entre outras alterações aprovadas, as atualizações de documentação, catálogo/schema/build e layout aprovado, além da remoção das 16 cópias de imagens idênticas documentadas na solicitação anterior.
- O build regenerou `public/`, que é ignorada pelo Git. O relatório está em `docs/`, também ignorada e bloqueada pelos redirects; ambos ficam fora da allowlist de publicação.

## Verificações executadas

| Verificação | Resultado |
| --- | --- |
| `node scripts/build-pages.mjs` | Passou; gerou e validou 114 arquivos permitidos. |
| JSON de produtos, schema, campanhas e homepage | Os quatro arquivos foram interpretados sem erro. |
| `node --check` nos arquivos `.js` e `.mjs` de `js/` e `scripts/` | Passou nos cinco arquivos encontrados. |
| `php -l scripts/qa/campaign-browser-check.php` | Sem erros de sintaxe. |
| `git diff --check` | Passou. Git apenas avisou sobre conversão de finais de linha LF/CRLF em dois arquivos. |
| Allowlist, rotas, páginas de produtos, SEO e dados estruturados | Validados pelo build. Os dez produtos publicados e suas páginas geradas foram validados. |
| CSP, hash do script inline, headers e redirects | Validados pelas verificações do build. |
| Rotas públicas por HTTP GET | Homepage, catálogo, páginas institucionais, dados JSON, sitemap e robots responderam 200 e incluíram CSP. |
| Dez páginas individuais em produção | Todas responderam 200. |
| Dez URLs de checkout Kiwify | Todas responderam 200 a uma requisição HEAD. Isso confirma disponibilidade HTTP, não uma transação nem os dados atuais de cada oferta. |
| Caminhos internos consultados em produção | `DEPLOYMENT.md`, scripts, schema, `.git` e `.env` responderam com redirect 302, conforme as regras consultadas. Nenhum conteúdo desses arquivos foi solicitado no corpo da resposta. |

## Carrossel de campanhas

O helper `scripts/qa/campaign-browser-check.php` corresponde à estrutura atual da home: injeta fixtures em memória antes da inicialização do código atual e não altera campanhas ou produtos comerciais. Cobre 0, 1, 2 e 5 campanhas; setas, indicadores, teclado, gesto de deslizar, autoplay, pausa, movimento reduzido, atributos de acessibilidade e larguras de 360, 390, 768 e 1440 px.

A sintaxe PHP passou. **Os cenários do helper não foram executados em navegador**, pois Chromium/Chrome/Edge/Firefox, Playwright e Lighthouse não estão disponíveis neste ambiente. Portanto, não declaro aprovados o comportamento visual real, o overflow observado pelo navegador, nem os gestos reais de toque. Para concluir essa parte, o helper pode ser servido como documentado em `DEPLOYMENT.md`, usando `php -S 127.0.0.1:4173 -t .`, e aberto em um navegador com suporte atual. Esse helper verifica o carrossel, não todo o catálogo.

## Verificação de produção e limites

As requisições foram somente de leitura. A disponibilidade HTTP das rotas públicas e dos checkouts foi observada em 15/12/2026. Não foram enviados formulários, iniciadas compras ou alterados dados externos.

Não foi possível consultar a configuração do projeto no painel Cloudflare nem provar qual commit exato está ativo. Os redirects e a CSP foram conferidos nos arquivos do repositório e a resposta pública incluiu CSP; isso não substitui uma revisão das configurações da conta Pages e dos headers efetivamente aplicados em cada deployment. Também não foram executados testes reais do Brevo, Lighthouse ou fluxos completos de checkout. Nenhuma compra de teste foi efetuada.

## Arquivos e alterações

**Alterados durante esta auditoria:** nenhum arquivo de código, dado comercial ou configuração existente. A branch foi criada e o build regenerou somente a pasta local ignorada `public/`. Este relatório é o artefato interno solicitado em `docs/auditoria/ETAPA_02_AUDITORIA_TECNICA.md`.

**Alterações pendentes preservadas:**

- `DEPLOYMENT.md`
- `js/catalog.js`
- `js/main.js`
- `scripts/qa/campaign-browser-check.php`

**Removidos durante esta auditoria:** nenhum arquivo. As 16 remoções anteriores já estão no commit local-base e não foram repetidas.

## Pendências para aprovação de publicação

1. Executar o helper de campanhas em navegador real e revisar os tamanhos indicados, incluindo celular.
2. Conferir no painel Cloudflare Pages o projeto, o deployment que será publicado, os headers e redirects ativos e a política de publicação manual/automática.
3. Validar a inscrição no Brevo em ambiente controlado sem expor dados de clientes.
4. Se a aprovação incluir teste ponta a ponta de compra, confirmar com a proprietária como fazê-lo sem concluir uma compra real. A resposta HTTP 200 sozinha não valida o checkout.
5. Revisar o diff final da branch antes de qualquer publicação.

**A auditoria não executou push, merge ou deploy.**
