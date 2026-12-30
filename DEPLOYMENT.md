# Operação, publicação e rollback

Este guia descreve os comandos disponíveis no repositório e as verificações que faço antes de publicar a Mimo Digital. Os valores atuais do painel Cloudflare — projeto, branch de produção, domínio e integração ativa — precisam ser confirmados no próprio painel; não ficam definidos aqui.

## Build local

Com Node.js instalado, na raiz do repositório:

```powershell
npm ci
npm run test:astral
node scripts/build-pages.mjs
```

O build oficial recria `public/` e valida os dados de produto, páginas, imagens, redirects, CSP e allowlist. `public/` é saída gerada e não deve ser editada à mão.

Para uma saída de revisão separada:

```powershell
node scripts/build-pages.mjs --out-dir dist --replace-existing
```

Esse comando substitui somente a saída temporária `dist/`, não os arquivos-fonte nem `public/`.

## Servidor local e preview

Para testar a saída com Wrangler e as regras do Cloudflare Pages:

```powershell
npx --yes wrangler pages dev public --ip 127.0.0.1
```

O terminal informa a URL local. Para servir o build isolado, use `dist` no lugar de `public`. O Wrangler pode ser baixado para o cache local pelo `npx`; não é dependência persistente do projeto.

O auxiliar `node scripts/serve-pages-local.mjs` aceita `PAGES_ROOT` (padrão `public`) e `PORT` (padrão `8788`). Ele serve arquivos estáticos, mas não aplica `_headers` ou `_redirects`, nem reproduz o status e a página 404 do runtime Pages. Use Wrangler para validar essas regras.

No preview, confiro home, catálogo, páginas publicadas, produtos “Em breve”, páginas legais, Mimo Astral, links internos, console, rede, cabeçalhos, redirects e uma URL inexistente. A última deve retornar status 404 e o conteúdo de `404.html` no runtime Pages.

## Preparação da publicação

Antes de iniciar, verifico o estado local e o commit:

```powershell
git status --short --branch
git branch --show-current
git rev-parse HEAD
git diff --check
npm run test:astral
node scripts/build-pages.mjs
```

Reviso o diff e a saída gerada. Confiro que `public/data/products.json` não inclui rascunhos, que itens `coming-soon` não têm checkout e que produtos publicados com compra habilitada mantêm preço e URL confirmados. Também verifico `public/_headers`, `public/_redirects`, sitemap e arquivos inesperados. Relatórios temporários, capturas, credenciais e arquivos privados ficam fora da saída.

## Publicação no Cloudflare Pages

O repositório não informa se a publicação atual usa integração Git ou upload manual. No painel, confirmo o projeto correto, branch de produção, comando `node scripts/build-pages.mjs`, diretório de saída `public/` e política de preview antes de seguir o fluxo já configurado.

Se houver integração Git, verifico branch e SHA do deployment de preview e de produção no painel. Se o processo for manual, uso o método já adotado pela equipe e confiro o diretório publicado. Não presumo nome de projeto, token ou domínio. Após a publicação, verifico o SHA, as rotas principais, os cabeçalhos e os recursos essenciais.

## Rollback

1. Identifico no painel o deployment afetado e o último deployment de produção confirmado como válido.
2. Se a opção de rollback do painel estiver disponível, confiro o destino antes de acioná-la e confirmo o deployment resultante.
3. Se a recuperação for feita pelo Git, preparo `git revert <sha-do-commit-defeituoso>` em uma branch apropriada. Rodo testes e build, reviso o preview e sigo o processo de publicação configurado.
4. Confirmo o SHA e verifico novamente as rotas e recursos essenciais.

Não reescrevo o histórico nem uso force push para recuperar uma versão. Guardo as informações do deployment e do commit para a investigação.

## Produtos, campanhas e Astral

O processo de cadastro está em [`GUIA-CADASTRO-PRODUTOS.md`](GUIA-CADASTRO-PRODUTOS.md). O build não altera ofertas da Kiwify; confirmo preço e checkout antes de habilitar compra.

Campanhas são mantidas em `src/data/campaigns.json`; banners e mockups ficam em `src/assets/images/`. Ao adicionar asset direto usado pela página ou campanha, confiro a allowlist `sourceFiles` em `scripts/build-pages.mjs`.

Para manter o Mimo Astral, altero a fonte adequada em `src/tools/mimo-astral/`, `src/js/astral/`, `src/css/astral/`, `src/data/astral/` ou `src/assets/astral/`. Preservo as páginas de signos aprovadas, identidade visual, algoritmos e tratamento de incertezas. Valido com `npm run test:astral`, build e preview desktop/mobile. Não uso a saída gerada em `public/` como fonte de edição.

## Arquivos e configurações do Pages

`_headers` e `_redirects` na raiz entram na allowlist de publicação. O build confere alguns aspectos estáticos, mas só o preview Pages demonstra o comportamento no runtime. Confiro CSP, cabeçalhos de segurança, redirects antigos e rotas bloqueadas no preview.

O sitemap público é `/sitemap.xml`. A propriedade e a verificação do Search Console são administradas fora do repositório. Não adiciono um token de verificação sem o valor real fornecido para a propriedade correta; o envio do sitemap também depende de acesso e autorização.

## Checklist de conferência do Cloudflare Pages

Preencher no painel do projeto correto antes de criar/avaliar um preview. Os valores reais não são registrados neste repositório e nenhuma configuração externa deve ser alterada por esta lista.

| Verificação | Valor observado / confirmação | Conferido |
|---|---|---|
| Nome do projeto Pages e domínio associado | A preencher no painel | [ ] |
| Método de publicação (Git ou upload) | A confirmar | [ ] |
| Repositório conectado, se houver | A confirmar | [ ] |
| Branch de produção | A confirmar | [ ] |
| Branch/commit usado no preview | A confirmar no deployment | [ ] |
| Build command | `node scripts/build-pages.mjs` | [ ] |
| Diretório de saída | `public/` | [ ] |
| Build watch paths e variáveis de ambiente | Conferir no painel; registrar somente as não secretas necessárias | [ ] |
| Deploy automático e branches que o acionam | A confirmar | [ ] |
| URL e status do preview | A preencher após autorização/criação | [ ] |
| Preview impedido de indexação (header/meta/controle disponível) | Verificar resposta real; não presumir | [ ] |
| Domínio de produção não substituído pelo preview | Confirmar | [ ] |
| `_headers`, CSP e políticas de segurança | Conferir headers servidos pelo preview | [ ] |
| `_redirects`, rota 404 e redirects antigos | Percorrer no runtime Pages | [ ] |
| Rotas sitemap, produtos, Astral e assets essenciais | Verificar no preview | [ ] |
| Console, rede, formulário Brevo e navegação externa | Testar sem submissão real | [ ] |
| Lighthouse mobile do catálogo e LCP | Três corridas comparáveis, registrar mediana | [ ] |
| Responsável e data da conferência | A preencher | [ ] |

Não criar, promover ou publicar deployment como parte do preenchimento. A conferência remota depende de acesso ao painel e de autorização para disponibilizar o preview.
