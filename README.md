# Mimo Digital

## Auditoria técnica do Mimo Astral — Implementação 12

O relatório de estabilização e o roteiro de 32 comparações manuais de Ascendente estão em `docs/mimo-astral/RELATORIO-ESTABILIZACAO-IMPLEMENTACAO-12.md` e `docs/mimo-astral/ASCENDENTE-CASOS-REFERENCIA-MANUAL.md`. O código da loja e seus dados comerciais foram preservados. Consulte esses documentos para comandos locais, resultados e limitações.

## Executar e auditar o Mimo Astral localmente

Na raiz do repositório, em PowerShell, instale as versões do lock e gere uma saída isolada para revisão:

```powershell
npm ci
npm run test:astral
npm audit
node scripts/build-pages.mjs --out-dir backups/mimo-astral-audit-local
$env:PAGES_ROOT = (Resolve-Path 'backups/mimo-astral-audit-local').Path
node scripts/serve-pages-local.mjs
```

Escolha outro nome caso a pasta de saída já exista. Abra `http://127.0.0.1:8788/mimo-astral/`. O servidor local serve a raiz e rotas sem extensão, mas não aplica `_headers`/`_redirects` do Cloudflare. Os resultados da Implementacao 11 estão em `docs/mimo-astral/RELATORIO-AUDITORIA-IMPLEMENTACAO-11.md`.



Sou estudante de Análise e Desenvolvimento de Sistemas, desenvolvedora e criadora da Mimo Digital, uma loja de produtos digitais autorais da Vira Mato — Estúdio Criativo. Desenvolvi a loja para reunir em um só lugar materiais criativos que faço, apresentar cada produto com clareza e facilitar o caminho até a compra.

O site é estático: as páginas são feitas com HTML, CSS e JavaScript, e as informações do catálogo ficam em arquivos JSON. O projeto é publicado no Cloudflare Pages. Este README explica como mantenho os produtos e preparo a saída do site.

## Estrutura do projeto

- Arquivos HTML na raiz: páginas da loja, catálogo, contato, entrega digital, privacidade, termos e página 404.
- `css/`: estilos do site.
- `js/`: catálogo, carrossel de campanhas, funções compartilhadas e integrações do site.
- `data/products.json`: produtos, preços, imagens, conteúdo e links de checkout.
- `data/campaigns.json`: campanhas e imagens exibidas no carrossel.
- `data/homepage.json`: conteúdo configurável da página inicial.
- `data/products.schema.json`: formato esperado para os registros de produto.
- `assets/img/`: imagens originais usadas pelo site, logos, ilustrações e fotografia.
- `assets/img/optimized/`: versões WebP responsivas usadas em produtos e áreas específicas.
- `assets/fonts/`: fontes locais e respectivas licenças.
- `templates/product-page.html`: modelo das páginas de produto.
- `scripts/build-pages.mjs`: valida as fontes e gera as páginas individuais e a saída pública.
- `scripts/qa/`: ferramentas auxiliares de verificação.
- `public/`: saída regenerável do build; não edito manualmente nem incluo no Git.
- `_headers` e `_redirects`: regras do Cloudflare Pages para cabeçalhos e redirecionamentos.
- `README.md` e `DEPLOYMENT.md`: instruções de desenvolvimento e publicação.

O repositório guarda os arquivos versionados e seu histórico de commits. A pasta local pode conter alterações ainda não commitadas e arquivos ignorados pelo Git. `public/` é a saída gerada para conferência local ou publicação; o script a reconstrói a partir dos arquivos permitidos. Ela não substitui o código-fonte.

## Executar localmente

Preciso do Node.js instalado. Na raiz do projeto, gero o site e inicio a prévia local do Cloudflare Pages:

```powershell
node scripts/build-pages.mjs
npx wrangler pages dev public --ip 127.0.0.1
```

O Wrangler pode pedir para baixar sua ferramenta na primeira execução. O modo `pages dev` serve a pasta gerada localmente; não publica o site. Para uma visualização estática simples, também posso usar:

```powershell
python -m http.server 4173 --directory public
```

O servidor Python não aplica as regras de `_headers` e `_redirects` do Cloudflare Pages.

O build aceita uma saída isolada dentro de `backups/`, desde que o destino ainda não exista:

```powershell
node scripts/build-pages.mjs --out-dir backups/mimo-digital-build-review
```

Esse comando não substitui `public/`. A pasta de destino precisa ser nova e ficar dentro de `backups/`.

## Cadastrar ou atualizar um produto

1. Abro `data/products.json` e sigo o formato de `data/products.schema.json` e dos produtos já cadastrados.
2. Informo um `id` único, nome, descrições, categoria, preço numérico, caminho de imagem e texto alternativo.
3. Para incluir imagens adicionais, uso `previewImages`. Para informar itens entregues, uso `kitContents`. Só preencho `format`, `dimensions`, `fileCount`, `pageCount`, `printInstructions`, `deliveryMethod` ou `usageLicense` quando os materiais reais do produto confirmarem esses dados. Campos opcionais sem informação confirmada ficam de fora do registro.
4. Coloco a URL oficial do checkout em `checkoutUrl`, habilito a compra com `purchaseEnabled: true` apenas quando o produto estiver pronto e uso `status: "published"` para exibi-lo.
5. Confiro a oferta e o preço no painel Kiwify. O site não altera o valor da oferta na Kiwify.
6. Executo o build e confiro a página em `/produtos/<id>/`.

Para pausar a exibição, altero o estado do produto seguindo os valores e as regras já usados no catálogo. Não apago nem substituo IDs existentes sem verificar as rotas, campanhas e links que dependem deles.

### Exemplo de cadastro

Este é um modelo didático para um rascunho, não um produto real. Substituo os textos entre sinais de menor e maior e o caminho da imagem pelos dados e arquivos confirmados antes de salvar. Para publicar, também preciso definir o preço e o checkout reais:

```json
{
  "id": "produto-exemplo",
  "name": "Nome confirmado do produto",
  "category": "livros-colorir",
  "description": "Descrição confirmada do produto.",
  "image": "assets/img/produtos/exemplo/mockup.png",
  "imageAlt": "Descrição objetiva do mockup",
  "previewImages": [],
  "kitContents": [],
  "format": "<formato confirmado>",
  "dimensions": "<dimensões confirmadas>",
  "printInstructions": "<orientações confirmadas>",
  "deliveryMethod": "<forma de entrega confirmada>",
  "usageLicense": "<licença confirmada>",
  "status": "draft",
  "featured": false,
  "purchaseEnabled": false
}
```

Os textos entre sinais de menor e maior e o caminho da imagem são marcadores; substituo-os antes de usar o registro. O modelo fica como rascunho sem preço nem checkout. Para publicar, informo o preço confirmado e o checkout Kiwify. Se houver contagem de páginas ou arquivos, incluo `pageCount` ou `fileCount` com um inteiro positivo comprovado; se não houver informação confirmada, omito o campo. O caminho da imagem precisa apontar para um arquivo existente e ter as variantes responsivas exigidas pelo build. Campos não usados podem ser omitidos.

Não há campos separados de SEO no registro. A página usa `name` para o título e `fullDescription`, `description` ou `shortDescription` (nessa ordem) para a descrição de busca e compartilhamento. O build gera canonical, Open Graph, Twitter Cards e dados estruturados a partir dessas informações.

### Checklist comercial

Antes de publicar um produto, confiro:

- nome, categoria e descrição revisados;
- preço e checkout correspondentes à oferta atual no painel Kiwify;
- mockup correto, texto alternativo e prévias autorizadas, sem disponibilizar o produto pago por inteiro;
- formato, dimensões, páginas, arquivos e conteúdo conferidos nos arquivos originais;
- instruções de impressão, forma de entrega e licença incluídas somente quando confirmadas;
- informações `name` e descrição adequadas para busca e compartilhamento;
- `status`, `purchaseEnabled` e `featured` compatíveis com a decisão de publicação;
- JSON, caminhos de imagens, variantes responsivas, página gerada e build validados.

### Preços e checkouts

O preço e o link do botão de compra vêm de `data/products.json`. Atualizo `price` e `checkoutUrl` com os dados confirmados no painel Kiwify. Se o preço também aparecer em descrições ou campanhas, atualizo esses textos para manter a informação coerente. Depois confiro o preço renderizado, a página individual e o destino do botão.

`js/product-data.js` acrescenta dados de atribuição aos links Kiwify. Por isso, guardo em `checkoutUrl` a URL oficial recebida da plataforma, sem criar parâmetros por conta própria.

### Imagens

Guardo os originais em `assets/img/produtos/` e preservo os arquivos autorais. No JSON, uso caminhos relativos à raiz do projeto, por exemplo `assets/img/produtos/...`. Para uma imagem de produto, o build procura versões WebP responsivas em `assets/img/optimized/` nas larguras 320, 480, 640 e 768 pixels; os nomes seguem o caminho da imagem original com o sufixo da largura. Uma imagem nova precisa ter os arquivos necessários presentes para que o build passe.

Imagens usadas diretamente por páginas ou campanhas também precisam constar na lista `sourceFiles` de `scripts/build-pages.mjs`. Para produtos, o build acrescenta as imagens indicadas no catálogo e suas variantes responsivas à lista final. Não adiciono materiais internos ou imagens que não devam ser públicas à allowlist.

### Campanhas

Cadastro campanhas em `data/campaigns.json`. Cada campanha precisa ter um ID, título, pelo menos uma imagem existente e permitida, benefícios e um destino iniciado por `/catalogo`. Posso usar `images` para uma campanha com várias imagens, incluindo os dados de cada produto relacionado, ou o campo `image` no formato compatível com os dados existentes. O build confere campos, caminhos e produtos associados. Mantenho preços, benefícios e características alinhados com a oferta real.

## Build e organização

Para validar e gerar o site, executo:

```powershell
node scripts/build-pages.mjs
```

O script valida os dados, as imagens, os caminhos locais, as páginas, os dados estruturados, os redirects, a CSP e a composição final da allowlist. Em seguida, recria `public/`. Se o build falhar, leio a mensagem, corrijo o arquivo de origem e executo novamente. Não corrijo o resultado editando arquivos dentro de `public/`.

Mantenho o código e os materiais necessários nas pastas correspondentes, uso nomes claros e evito cópias de imagens ou builds antigos. Antes de remover qualquer material autoral ou de produto, verifico sua finalidade, referências e possibilidade de recuperação. Arquivos privados e credenciais ficam fora do repositório e da saída pública.

## Trabalhar pelo Codex na nuvem e sincronizar

Quando trabalho em uma sessão do Codex na nuvem, confiro primeiro a branch e as alterações existentes:

```powershell
git status --short
git branch --show-current
```

Faço as alterações na branch de trabalho, executo o build e reviso cada diff. Para levar commits da branch compartilhada para o computador, salvo ou guardo com segurança qualquer trabalho local ainda não commitado e então atualizo a branch correspondente:

```powershell
git fetch origin
git switch main
git pull --ff-only origin main
git status --short
```

Se o trabalho estiver em outra branch, troco `main` pelo nome dessa branch. Antes de sincronizar mudanças do computador para a nuvem, faço commit apenas dos arquivos que revisei e envio a branch correspondente ao remoto configurado. Não misturo alterações locais pendentes nem uso `git add -A` sem conferir o que será incluído.

As alterações no repositório não publicam necessariamente o site. O comportamento depende da integração e das opções configuradas no Cloudflare Pages; sigo o fluxo de preview e publicação descrito em `DEPLOYMENT.md`.

## Publicação

Antes de publicar, reviso a branch, o commit, os arquivos alterados e o conteúdo de `public/`. A publicação exige que eu confirme o projeto e o ambiente corretos no Cloudflare Pages. Os passos de preview, verificação em produção e recuperação estão em [`DEPLOYMENT.md`](DEPLOYMENT.md).
