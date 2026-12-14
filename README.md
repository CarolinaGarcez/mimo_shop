# Mimo Digital

Loja estática de produtos digitais, publicada no Cloudflare Pages a partir de `main`. O site usa HTML, CSS, JavaScript e os dados centralizados em `data/`.

## Executar localmente

Requer Node.js 20 ou superior e não instala dependências.

```powershell
node scripts/build-pages.mjs
python -m http.server 4173 --directory public
```

Abra `http://localhost:4173/`. Interrompa o servidor com `Ctrl+C`.

Para gerar uma saída isolada e preservar `public/`:

```powershell
node scripts/build-pages.mjs --out-dir backups/mimo-digital-2-final-candidate/build-review
```

O destino precisa ser novo e ficar dentro de `backups/`.

## Cadastrar ou atualizar produto

Edite `data/products.json`, mantendo um objeto por produto e os campos definidos em `data/products.schema.json`. Confirme nome, descrições, categoria, preço aprovado, mockup, prévias, formato, conteúdo, quantidade de arquivos, URL real da Kiwify, `purchaseEnabled` e `status`. Produtos sem link ou dados comerciais confirmados devem ficar indisponíveis e fora do catálogo público. O build gera as páginas individuais em `/produtos/<id>/`; não edite páginas geradas manualmente.

Para atualizar preço, altere `price` e todas as descrições/campanhas que repetem esse valor. Confirme a consistência com o checkout da Kiwify antes de publicar.

## Campanhas e imagens

Edite `data/campaigns.json`. Mantenha os IDs dos produtos relacionados corretos e use somente imagens finais existentes em `assets/img/produtos/`. Preserve originais; imagens responsivas otimizadas ficam em `assets/img/optimized/` e precisam seguir os caminhos e larguras usados pelo build.

## Links da Kiwify e UTMs

Use a URL de checkout oficial fornecida no painel da Kiwify em `checkoutUrl`. O script `js/product-data.js` acrescenta UTMs à saída para compra. Não invente links, parâmetros comerciais ou valores. Relacione os pedidos aprovados às UTMs nos relatórios da Kiwify.

## Gerar e validar build

```powershell
node scripts/build-pages.mjs
```

O build verifica dados, imagens, rotas, canonicals, sitemap, JSON-LD, CSP, headers, redirects e a allowlist. A saída local fica em `public/` e não deve ser adicionada ao Git.

## Publicar uma atualização com segurança

1. Confira `git status --short` e revise cada diff.
2. Adicione explicitamente apenas os arquivos aprovados.
3. Crie uma branch de preview fora de `main` e envie-a somente depois de confirmar no painel que a branch não dispara produção.
4. Valide o preview e o SHA do deployment.
5. Faça merge em `main` e envie para produção somente com autorização expressa.

Veja [DEPLOYMENT.md](DEPLOYMENT.md) para rotas e procedimentos detalhados de validação.

## Recuperação

Preserve o SHA do commit e do deployment aprovado. Se uma publicação autorizada falhar, use o rollback do Cloudflare Pages para o último deployment bem-sucedido ou crie um commit `git revert <sha>` e valide-o primeiro em preview. Não reescreva o histórico nem use force push.
