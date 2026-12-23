# Guia de cadastro de produtos

Eu mantenho o catálogo em `src/data/products.json`. O formato aceito está em `src/data/products.schema.json`, e o build confere os dados e os arquivos de imagem antes de gerar o site.

## Estados de publicação

- `draft`: rascunho interno. Não aparece como produto no catálogo público.
- `coming-soon`: produto anunciado no catálogo como **Em breve**. Não recebe checkout nem página individual de produto.
- `published`: produto lançado e com página individual. Para permitir compra, também preciso definir `purchaseEnabled: true` e confirmar preço e checkout.

Para tirar um item do público, altero seu estado de acordo com a decisão: `draft` para voltar à preparação interna; `coming-soon` para manter o anúncio sem compra. Não apago registros ou IDs sem conferir links, campanhas e rotas dependentes.

## Cadastro

1. Escolho um `id` único em kebab-case. Ele participa da rota `/produtos/<id>/`; preservo IDs já usados.
2. Preencho os campos obrigatórios do schema: `id`, `name`, `category`, `description`, `image`, `status` e `featured`.
3. Uso uma categoria aceita pelo schema e reutilizo as existentes. Não crio grafias ou categorias duplicadas.
4. Informo `imageAlt` com uma descrição objetiva do mockup. Acrescento `previewImages` somente para imagens autorizadas e que não revelem os arquivos completos entregues após a compra.
5. Preencho preço, conteúdo do kit, formato, dimensões, quantidade de páginas ou arquivos, instruções, entrega e licença somente com dados confirmados nos arquivos e na oferta.
6. Enquanto preparo o cadastro, mantenho `status: "draft"` e `purchaseEnabled: false`. Para anunciar sem compra, uso `coming-soon`. Para lançar, confirmo a oferta e só então uso `published` e habilito a compra.
7. Confiro preço e URL oficial no painel Kiwify. Copio `checkoutUrl` como recebido; os parâmetros de atribuição são acrescentados pelo site.
8. Rodo o build e confiro o estado no catálogo, a página individual quando publicada, o preço, o checkout e as imagens no preview.

Não registro informações de produto por inferência. Se um dado opcional ainda não foi confirmado, deixo o campo de fora.

## Exemplo de rascunho

Este é apenas um modelo didático. Substituo os textos e o caminho de imagem por dados reais antes de salvar. O cadastro permanece interno até mudar de estado:

```json
{
  "id": "produto-exemplo",
  "name": "Nome confirmado do produto",
  "category": "livros-colorir",
  "description": "Descrição confirmada do produto.",
  "image": "assets/images/products/coloring-books/produto-exemplo-mockup.webp",
  "imageAlt": "Mockup do produto Exemplo",
  "previewImages": [],
  "kitContents": [],
  "status": "draft",
  "featured": false,
  "purchaseEnabled": false
}
```

O exemplo não representa produto, oferta, preço ou checkout reais. Campos comerciais só entram quando confirmados.

## Imagens e mockups

Preservo os originais autorais. Organizo imagens em `src/assets/images/products/` por tipo de produto, por exemplo `cards/`, `coloring-books/`, `calendars/` e `planners/`. Uso nomes minúsculos em kebab-case e WebP para as imagens de catálogo. O caminho em `image` deve existir e começar por `assets/images/products/`.

Os produtos usam variantes responsivas organizadas na pasta `optimized/` da respectiva categoria. O build valida os arquivos referenciados pelo catálogo; não renomeio apenas o original nem adiciono caminhos inexistentes. Para banners de campanha, sigo a seção de campanhas abaixo e a allowlist do build.

O mockup representa o produto sem substituir os arquivos entregues ao comprador. Mantenho o texto alternativo útil e não repito “imagem de”. Evito inserir textos, selos ou informações comerciais no mockup que não façam parte da arte aprovada.

## Banners e campanhas

As campanhas ficam em `src/data/campaigns.json`. Cada registro precisa manter ID, título, ao menos uma imagem existente, benefícios e destino do catálogo iniciado por `/catalogo`. A estrutura existente admite `images` para várias imagens ou `image` no formato usado pelos registros legados.

Para atualizar um banner, substituo ou acrescento o arquivo em `src/assets/images/`, atualizo a referência da campanha e confiro que o asset entra na allowlist `sourceFiles` de `scripts/build-pages.mjs` quando não for incluído dinamicamente como imagem de produto. Reviso texto, texto alternativo, benefícios, links e compatibilidade mobile. Se a campanha citar preço ou característica, confiro o dado com a oferta confirmada.

## Busca e compartilhamento

Não há campos SEO separados no registro. O nome alimenta o título da página; a descrição usada para busca e compartilhamento segue a disponibilidade de `fullDescription`, `description` e `shortDescription`. O build gera canonical, Open Graph, Twitter Cards e dados estruturados. Escrevo nome e descrição para informar o produto com clareza, sem acrescentar promessas não confirmadas.

## Checklist antes de lançar

- ID único e categoria aceita;
- descrição, conteúdo e características conferidos no material original;
- mockup correto, texto alternativo e prévias autorizadas;
- variantes responsivas e allowlist válidas;
- preço e checkout verificados no painel Kiwify;
- estado `published` e `purchaseEnabled: true` somente para oferta pronta;
- página, card, preço, links e imagens conferidos no preview;
- build aprovado.

Para validar:

```powershell
node scripts/build-pages.mjs
npm run test:astral
npx --yes wrangler pages dev public --ip 127.0.0.1
```

O processo de preview, publicação e rollback está em [`DEPLOYMENT.md`](DEPLOYMENT.md). O build não publica o site por si só.
