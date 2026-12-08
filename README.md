# Mimo Digital

Loja estática de produtos digitais da Mimo Digital. O site usa HTML, CSS, JavaScript e dados JSON, com publicação no Cloudflare Pages.

## Estrutura

- `index.html` e demais páginas: páginas públicas.
- `css/`, `js/` e `data/`: estilos, comportamento, catálogo e campanhas.
- `assets/img/`: logo, ilustrações e imagens comerciais.
- `scripts/build-pages.mjs`: valida e monta a saída pública por allowlist.
- `public/`: saída gerada localmente; não versionar nem editar manualmente.
- `DEPLOYMENT.md`: configuração de publicação, validação e recuperação.
- Arquivo privado fora do repositório: materiais históricos e o artefato seguro ficam nas categorias correspondentes de `Mimo_Digital_Arquivo`.

## Ambiente local

Requer Node.js. Na raiz do repositório:

```powershell
node scripts/build-pages.mjs
npx wrangler pages dev public --ip 127.0.0.1
```

O Wrangler serve o build em um endereço local indicado no terminal. Não precisa de autenticação Cloudflare para testar localmente.

## Produtos e mockups

Cadastre produtos em `data/products.json`, respeitando `data/products.schema.json`. Para publicar um produto, confirme nome, preço, disponibilidade, link Kiwify e caminho da imagem com a proprietária. Coloque mockups comerciais em `assets/img/produtos/`, preservando os originais e sem deformar a arte. Prefira nomes ASCII sem espaços. Imagens novas só entram no site quando forem referenciadas pelos dados/código e adicionadas explicitamente à allowlist em `scripts/build-pages.mjs`.

## Campanhas

Cadastre campanhas ativas em `data/campaigns.json`, com imagem existente, benefícios verdadeiros e destino válido no catálogo. O build valida o formato e a presença dos arquivos permitidos.

## Build seguro

Execute:

```powershell
node scripts/build-pages.mjs
```

O script recria `public/` a partir da allowlist e interrompe o build se fontes, dados, imagens, rotas protegidas ou hash CSP não passarem nas verificações. Não copie o repositório inteiro para publicação e não adicione `public/` ao Git.

## Publicação

Consulte `DEPLOYMENT.md` antes de publicar. Revise a branch e o SHA, valide o build e o conteúdo do artefato, confirme o projeto/branch corretos no Wrangler e obtenha autorização explícita antes de qualquer comando de produção. Não use `git add -A` em uma árvore com materiais locais.

## Recuperação segura

O artefato corretivo de 51 arquivos, seu manifesto SHA-256 e estas instruções de recuperação estão no arquivo privado, em `03 — Recuperação segura/prod-artifact-etapa01_7-20261208`. O artefato inclui o redirecionamento de `assets/img/inspiracao/Guia-Visual.png` para `/404.html`. Antes de reutilizar, valide todos os hashes e confirme a conta Cloudflare, o projeto `mimo-shop`, a branch `main` e a autorização para publicar. O procedimento completo está em `DEPLOYMENT.md`.

## Arquivo privado

`Mimo_Digital_Arquivo` fica fora do repositório e da saída pública. Use suas oito categorias numeradas para organizar relatórios, backups, recuperação, propostas, capturas, builds, materiais originais e documentação histórica. Não armazene tokens, credenciais ou estado de autenticação nesse arquivo.
