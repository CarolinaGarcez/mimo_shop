# Guia de cadastro de produtos

Eu cadastro os produtos em `src/data/products.json` e uso apenas campos previstos em `src/data/products.schema.json`.

## Estados

- `status: "draft"` e `purchaseEnabled: false`: produto em preparação, exibido como **Em breve** no catálogo, sem página pública nem oferta estruturada.
- `status: "published"` e `purchaseEnabled: true`: produto disponível para compra, com página individual e checkout.
- Para retirar um produto do catálogo, uso `status: "draft"` e `purchaseEnabled: false`.

Hoje o sistema não separa rascunho interno de “Em breve” público. Portanto, mantenho os produtos incompletos em draft e confirmo essa ambiguidade antes de criar um terceiro estado.

## Como cadastro

1. Escolho um `id` único em kebab-case.
2. Preencho `name`, `category`, `description`, `image`, `status` e `featured`.
3. Adiciono `shortDescription`, `fullDescription`, `kitContents`, `format`, `dimensions`, `pageCount`, `fileCount`, `printInstructions` e `deliveryMethod` somente quando confirmados.
4. Coloco as imagens públicas em `src/assets/images/products/`, usando nomes minúsculos em kebab-case e WebP. O mockup principal vai em `image`; as prévias autorizadas vão em `previewImages`.
5. Informo o checkout Kiwify em `checkoutUrl`, exatamente como recebido. Nunca publico PDFs completos ou materiais exclusivos de compradores.
6. Deixo `purchaseEnabled` como `false` até conferir imagem, descrição, preço, checkout e informações comerciais.
7. Para publicar, mudo `status` para `published`, ativo `purchaseEnabled`, confirmo o checkout e executo o build.
8. Para destacar um lançamento, uso `featured: true` somente quando o produto já estiver publicado e incluído na campanha aprovada.

## Categorias

Uso `cartoes-digitais`, `livros-infantis`, `livros-colorir`, `calendarios-organizacao`, `calendarios-mesa` ou `planners-organizacao`. Reutilizo subcategorias existentes e não crio categorias duplicadas.

## Padrão visual de imagens

Eu preservo a arte original e preparo o mockup em WebP, mantendo a proporção atual do card (4:3 como referência), sem cortar informações. Recomendo largura de 1200 px ou mais para a imagem principal, variantes otimizadas de 320, 480, 640 e 768 px, qualidade WebP entre 78 e 84 e tamanho preferencial abaixo de 400 KB por variante. Uso texto alternativo descritivo, sem repetir “imagem de”.

## Créditos

Quando o layout ou a página do produto exigir autoria, uso: **Criação e desenvolvimento: Carolina Garcez. Produção criativa: Vira Mato — Estúdio Criativo. Comercialização: Mimo Digital.** Não duplico créditos nem altero logos oficiais.

## Exemplo válido

```json
{
  "id": "produto-exemplo",
  "name": "Produto Exemplo",
  "shortDescription": "Uma descrição curta e confirmada.",
  "description": "Descrição comercial confirmada do produto.",
  "fullDescription": "Detalhes confirmados sobre o produto e seu uso.",
  "category": "planners-organizacao",
  "image": "assets/images/products/planners/produto-exemplo.webp",
  "imageAlt": "Mockup do Produto Exemplo.",
  "previewImages": [],
  "kitContents": ["Arquivo digital em PDF"],
  "price": 14.9,
  "format": "PDF digital",
  "checkoutUrl": "https://pay.kiwify.com.br/EXEMPLO",
  "purchaseEnabled": false,
  "status": "draft",
  "featured": false
}
```

## Validação

Eu executo `node scripts/build-pages.mjs` e `node --test tests/astral/*.test.js`. Também confiro o card, o preço, o estado, as imagens, o checkout e a página individual no preview local antes de publicar.
