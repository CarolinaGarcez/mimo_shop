# Mimo Digital

Loja estática de produtos digitais da Mimo Digital, publicada no Cloudflare Pages. O site usa HTML, CSS, JavaScript e dados centralizados em `data/`.

## Estrutura

- Páginas públicas: arquivos HTML da raiz e rotas geradas para produtos.
- `css/`, `js/`, `scripts/` e `templates/`: estilos, comportamento, build, QA e modelo das páginas de produto.
- `assets/`: fontes, logos, ilustrações, imagens comerciais e originais dos produtos.
- `data/`: catálogo, campanhas, configuração da página inicial e esquema de produtos.
- `scripts/build-pages.mjs`: valida e monta a saída pública por allowlist.
- `public/`: saída gerada localmente; não versionar nem editar manualmente.
- `DEPLOYMENT.md`: configuração, validação e recuperação da publicação.
- `Mimo_Digital_Arquivo`: arquivo privado, fora do repositório, para materiais históricos e o artefato seguro de recuperação.

## Ambiente local

Requer Node.js 20 ou superior. Na raiz do repositório:

```powershell
node scripts/build-pages.mjs
npx wrangler pages dev public --ip 127.0.0.1
```

O Wrangler fornece uma prévia local mais próxima do Cloudflare Pages e não exige autenticação para esse uso. Como alternativa para uma conferência estática simples:

```powershell
python -m http.server 4173 --directory public
```

O servidor Python não reproduz redirects nem headers do Cloudflare Pages.

Para gerar uma saída isolada sem substituir `public/`, use um destino novo dentro de `backups/`:

```powershell
node scripts/build-pages.mjs --out-dir backups/mimo-digital-build-review
```

## Produtos, mockups e links Kiwify

Edite `data/products.json`, respeitando `data/products.schema.json`. Confirme nome, descrições, categoria, preço aprovado, mockup, prévias, formato, conteúdo, quantidade de arquivos, URL real da Kiwify, `purchaseEnabled` e `status`. Produtos sem link ou dados comerciais confirmados devem ficar indisponíveis e fora do catálogo público. O build gera páginas individuais em `/produtos/<id>/`; não edite páginas geradas manualmente.

Use em `checkoutUrl` a URL oficial fornecida no painel da Kiwify. `js/product-data.js` acrescenta UTMs aos links de compra. Não invente links, parâmetros comerciais ou valores. Para alterar preço, atualize também descrições e campanhas que repitam esse valor e confira a consistência com o checkout da Kiwify.

Coloque mockups comerciais em `assets/img/produtos/`, preservando os originais e sem deformar a arte. Imagens novas só entram no site quando referenciadas pelos dados ou código e adicionadas explicitamente à allowlist em `scripts/build-pages.mjs`. Imagens otimizadas ficam em `assets/img/optimized/` e devem seguir os caminhos e larguras usados pelo build.

## Campanhas

Edite `data/campaigns.json`, mantendo os IDs dos produtos relacionados corretos. Use imagens existentes, benefícios confirmados e destino válido no catálogo. O build valida o formato e a presença dos arquivos permitidos.

## Build seguro

Execute:

```powershell
node scripts/build-pages.mjs
```

O script recria `public/` a partir da allowlist e verifica dados, imagens, rotas protegidas, canonicals, sitemap, JSON-LD, CSP, headers, redirects e demais regras de publicação. Não copie o repositório inteiro para publicação nem adicione `public/` ao Git.

## Publicação

Consulte `DEPLOYMENT.md` antes de publicar. Revise o estado do Git, cada diff e o SHA; adicione somente arquivos aprovados; valide o build e o artefato; confirme o projeto e a branch corretos no Wrangler. A branch `main` pode iniciar a publicação de produção quando estiver configurada como branch de produção no Cloudflare Pages. Obtenha autorização explícita antes de qualquer publicação em produção. Não use `git add -A` em uma árvore com materiais locais.

## Recuperação segura

O artefato corretivo de 51 arquivos, seu manifesto SHA-256 e as instruções detalhadas ficam no arquivo privado, em `03 — Recuperação segura/prod-artifact-etapa01_7-20261208`. O artefato inclui o redirecionamento de `assets/img/inspiracao/Guia-Visual.png` para `/404.html`. Antes de reutilizá-lo, valide todos os hashes e confirme a conta Cloudflare, o projeto `mimo-shop`, a branch `main` e a autorização para publicar. Preserve o SHA do commit e do deployment aprovado. Em caso de falha após publicação autorizada, use o rollback do Cloudflare Pages para o deployment bem-sucedido ou crie um commit `git revert <sha>` e valide-o primeiro em preview. Não reescreva o histórico nem use force push.

## Arquivo privado

`Mimo_Digital_Arquivo` fica fora do repositório e da saída pública. Use suas categorias numeradas para organizar relatórios, recuperação, propostas, capturas, builds, materiais originais e documentação histórica. Não armazene tokens, credenciais ou estado de autenticação nesse arquivo.
