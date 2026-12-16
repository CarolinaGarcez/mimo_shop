# Publicação no Cloudflare Pages

## Implementação 12 — saída de revisão local

A saída isolada validada foi `backups/mimo-astral-impl12-audit-browser` (390 arquivos allowlisted e páginas de produto geradas). Documentação, testes, fixtures e `node_modules/` foram excluídos. Essa validação é local e não confirma os headers efetivos do edge. Não houve deploy; consulte `docs/mimo-astral/RELATORIO-ESTABILIZACAO-IMPLEMENTACAO-12.md`.

## Prévia local do Mimo Astral

Para gerar e servir uma revisão sem publicar, siga os comandos em `docs/mimo-astral/README.md`. O `scripts/serve-pages-local.mjs` agora resolve `/` e rotas `.html` sem extensão. Essa prévia não reproduz os headers/redirects do edge; faça a validação Cloudflare somente em um preview autorizado.



Este documento descreve como preparo, confiro e publico a Mimo Digital. Nenhuma alteração no Git ou na pasta local deve ser entendida como publicação concluída: o estado efetivo só é confirmado no deployment do Cloudflare Pages e na URL pública.

## Repositório, pasta local e saída pública

- **Repositório:** contém os arquivos versionados e o histórico de commits. O remoto configurado neste projeto é `CarolinaGarcez/mimo_shop`; a branch padrão local é `main`. A configuração de produção no painel Cloudflare deve ser conferida separadamente.
- **Pasta local:** é a cópia de trabalho no computador ou ambiente do Codex. Pode conter alterações não commitadas e arquivos locais ignorados pelo Git. `git status --short` mostra o estado rastreado e não rastreado, mas não lista tudo o que o `.gitignore` exclui.
- **`public/`:** é regenerada por `node scripts/build-pages.mjs`, ignorada pelo Git e formada apenas pelos arquivos aprovados na allowlist do script, mais as páginas de produto geradas. Não é o repositório inteiro e não deve ser editada manualmente.

Quando o Pages está ligado ao Git, ele pode executar o build a partir de uma branch. Quando envio um diretório com Wrangler, a saída `public/` já precisa ter sido gerada localmente. Antes de publicar, identifico qual desses fluxos está configurado para o projeto.

## Configuração do projeto Pages

Os valores correspondentes ao projeto no código são:

- Repositório: `CarolinaGarcez/mimo_shop`.
- Diretório raiz do projeto: `/`.
- Comando de build: `node scripts/build-pages.mjs`.
- Diretório de saída: `public`.
- URL canônica usada pelo build: `https://mimo-shop.pages.dev`.

O repositório não contém uma configuração versionada do painel. Em **Workers & Pages → mimo-shop → Settings → Builds & deployments**, confirmo a conexão, o diretório raiz, o comando, a saída e a branch de produção efetivamente selecionada. `main` é a branch local padrão, mas não presumo que esteja selecionada no Pages nem que builds automáticos estejam habilitados.

Se a integração Git estiver ativa, verifico no painel quais branches geram preview e qual branch publica produção. Se não estiver ativa, posso solicitar um deployment pelo Wrangler. Não trato um `git push` como prova de que houve build ou publicação.

## Build e allowlist

Executo o build na raiz do repositório:

```powershell
node scripts/build-pages.mjs
```

O script valida os dados dos produtos e campanhas, as imagens referenciadas, as páginas e canonicals, o sitemap, JSON-LD, links e âncoras locais, redirects e regras relacionadas à publicação. A saída final precisa corresponder à allowlist. O script recria somente `public/`; não remove fontes, materiais internos ou arquivos privados fora dessa pasta.

Arquivos novos não passam a ser públicos só por estarem no repositório. Páginas e recursos adicionados precisam ser incluídos na allowlist do build e ter suas referências validadas. Para um produto, as imagens declaradas no catálogo e suas variantes responsivas são incluídas pelo próprio script. Materiais internos, credenciais e arquivos de recuperação não devem entrar na allowlist.

## Headers, CSP e redirects

`_headers` e `_redirects` são copiados para `public/` e aplicados pelo runtime do Cloudflare Pages. A configuração atual de `_headers` inclui:

- Content Security Policy com origem própria e permissões específicas para Google Fonts e Brevo.
- `base-uri`, `object-src`, `frame-ancestors`, `form-action`, `script-src`, `style-src`, `font-src`, `img-src` e `connect-src` restritos ao necessário.
- Um hash SHA-256 que autoriza o bloco inline de configuração do Brevo.
- HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` e `Permissions-Policy`.

Se o bloco inline do Brevo mudar, atualizo o hash CSP correspondente em `_headers` e rodo o build. Não amplio diretivas ou origens sem uma necessidade concreta e sem conferir o recurso no navegador.

`_redirects` protege caminhos de arquivos internos e redireciona para a página 404 certos caminhos privados ou não publicados. A regra para `assets/img/inspiracao/Guia-Visual.png` é intencional. Não removo regras de proteção só porque os arquivos não estão na saída pública.

## Fluxo seguro de preview e publicação

1. Confiro `git status --short`, a branch atual e os diffs. Não incluo mudanças alheias à publicação.
2. Executo o build e testo a saída localmente.
3. Confirmo no painel se a integração Git e os previews por branch estão ativos. Se estiverem, uso uma branch de preview e verifico que seu deployment não é produção.
4. Se não houver preview automático, posso enviar a saída já validada para uma branch de preview usando Wrangler. Isso exige autenticação Cloudflare local e não deve receber credenciais em comandos, documentação ou commits:

   ```powershell
   npx wrangler pages deploy public --project-name mimo-shop --branch docs-preview
   ```

   `docs-preview` é o nome de uma branch de preview de exemplo; uso uma branch não configurada como produção. Confiro no resultado do Wrangler e no painel o deployment e a URL criados.
5. Na URL de preview, confiro páginas, imagens, filtros, carrossel, checkout e respostas dos caminhos protegidos, conforme a seção de validação abaixo.
6. Para publicar, confirmo a branch de produção configurada no painel. Com Git integrado, só envio o commit aprovado a essa branch se a configuração indicar que isso inicia a produção. Com publicação manual, faço um novo build e só então executo o deploy autorizado para a branch de produção. Não uso o comando de preview para publicar a produção.

Exemplo do comando manual de produção, somente depois de confirmação explícita do deployment e da branch de produção correta:

```powershell
npx wrangler pages deploy public --project-name mimo-shop --branch main
```

Esse comando pode publicar em produção se `main` for a branch de produção do projeto. Antes de executá-lo, reconfirmo a conta, o projeto, a branch, a saída atualizada e a autorização para publicar.

## Validar o preview e o site publicado

Uso a URL exata informada pelo deployment, sem assumir que a URL de preview seja a de produção. Em PowerShell, defino a URL do ambiente que estou verificando:

```powershell
$siteUrl = "https://URL-DO-DEPLOYMENT"
curl.exe -i "$siteUrl/"
curl.exe -i "$siteUrl/catalogo"
curl.exe -i "$siteUrl/produtos/mulheres-tecnologia/"
curl.exe -i "$siteUrl/data/products.json"
curl.exe -i "$siteUrl/assets/img/logo/logo1.webp"
curl.exe -i "$siteUrl/robots.txt"
curl.exe -i "$siteUrl/sitemap.xml"
curl.exe -i "$siteUrl/rota-que-nao-existe"
curl.exe -i "$siteUrl/DEPLOYMENT.md"
curl.exe -i "$siteUrl/scripts/build-pages.mjs"
curl.exe -i "$siteUrl/.git/config"
```

As páginas e os recursos publicados devem responder com sucesso. A URL inexistente deve mostrar a página 404. Caminhos internos são tratados pelos redirects de proteção e podem responder com redirecionamento para `/404.html`; verifico o `Location` e o resultado final em vez de presumir um status único. Arquivos internos, configuração Git e fontes do build não devem ser servidos como conteúdo público. A regra especial do Guia Visual deve redirecionar para a página 404.

Confiro os cabeçalhos da resposta inicial de uma página com `curl.exe -i "$siteUrl/"`: CSP, HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` e `Permissions-Policy`. O build local não simula o runtime Pages e, portanto, não substitui esta verificação HTTP.

No navegador, testo em larguras de celular e desktop: menu, busca e filtros do catálogo, páginas dos produtos, imagens, carrossel, links de checkout e ausência de erros de CSP ou recursos mistos. Confiro a URL final dos botões Kiwify sem concluir uma compra.

### Conferir newsletter/Brevo

O formulário da página inicial é servido pelo Brevo; o script externo só é carregado quando o formulário se aproxima da tela ou recebe foco. No preview:

1. Abro as ferramentas de desenvolvimento do navegador e a aba Network.
2. Levo o formulário à tela e confirmo que os recursos do Brevo carregam sem erro de rede ou bloqueio de CSP.
3. Confiro validação do formato do e-mail e do consentimento obrigatório sem enviar dados reais.
4. Se for necessário validar o envio completo, uso um endereço de teste controlado e autorizado, verifico a resposta de sucesso ou erro e trato a remoção do contato de teste conforme as regras da conta Brevo.

Não copio para o repositório chaves, tokens ou dados de contatos. Se alterar o bloco inline de configuração, atualizo o hash CSP e repito o build e as verificações de preview.

## Confirmar qual versão está efetivamente publicada

No painel, abro o deployment que atende ao domínio público e confirmo:

- ambiente de produção, estado bem-sucedido e domínio associado;
- branch e commit SHA mostrados pelo Cloudflare, quando a publicação veio do Git;
- que o commit coincide com a versão aprovada localmente (`git rev-parse HEAD`) e com o histórico do repositório;
- que a URL do deployment responde com os arquivos e cabeçalhos esperados.

Em publicação direta pelo Wrangler, registro o ID e a URL retornados pelo deployment e o commit local cujo `public/` foi enviado. A saída de um build, um push ou um deployment de preview, isoladamente, não prova que a produção foi atualizada.

## Recuperar uma versão segura

Não faço rollback só porque um deployment antigo aparece como bem-sucedido. Primeiro confirmo que o conteúdo daquele deployment foi gerado a partir de uma versão conhecida e não expunha arquivos internos. Não uso como recuperação um deployment antigo sem essa comprovação.

Se houver um deployment anterior comprovadamente seguro, posso usar a opção de rollback do Pages depois de confirmar no painel o projeto, o ambiente e o conteúdo daquele deployment. Depois verifico novamente os cabeçalhos, redirects, páginas e arquivos internos.

Se não houver deployment anterior comprovado, recupero o código a partir de um commit revisado e seguro ou crio um commit corretivo com `git revert <sha>` para uma alteração específica. Reconstruo `public/`, rodo a validação, envio primeiro para preview e publico o commit corretivo somente após aprová-lo. Não reescrevo o histórico, não uso force push e não envio um artefato privado sem revalidá-lo.

## Teste auxiliar do carrossel

`scripts/qa/campaign-browser-check.php` é uma página auxiliar local; ela não faz parte da allowlist e não deve ser publicada. Posso servi-la com o servidor PHP na raiz do repositório:

```powershell
php -S 127.0.0.1:4173 -t .
```

Depois abro `http://127.0.0.1:4173/scripts/qa/campaign-browser-check.php` em um navegador. O helper injeta fixtures em memória dentro de iframes da página inicial; não altera `data/campaigns.json` nem os produtos comerciais. Ele verifica zero, uma, duas e cinco campanhas, navegação por setas e indicadores, teclado, gesto de deslizar, autoplay e pausa, preferência por movimento reduzido, atributos de acessibilidade e overflow em larguras de 360, 390, 768 e 1440 pixels. A quantidade comercial atual não limita os cenários. O helper não testa filtros do catálogo, envio do Brevo ou checkout.
