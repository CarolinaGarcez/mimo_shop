# Mimo Digital

Sou Carolina Garcez, criadora da Mimo Digital e da Vira Mato — Estúdio Criativo. Este repositório reúne a loja de produtos digitais autorais e o Mimo Astral. Mantenho aqui os dados, textos, imagens e código que geram o site.

## Começar

Requisitos: Node.js e npm. Na raiz do projeto:

```powershell
npm ci
npm run test:astral
node scripts/build-pages.mjs
```

O build oficial valida as fontes e recria `public/`, a pasta de publicação do Cloudflare Pages. Não edite arquivos gerados dentro de `public/`.

Para servir a saída localmente com as regras do Pages:

```powershell
npx --yes wrangler pages dev public --ip 127.0.0.1
```

O comando informa o endereço local. O Wrangler pode ser obtido pelo `npx` sem entrar nas dependências do projeto. Para uma saída isolada de revisão, gere e sirva `dist/`:

```powershell
node scripts/build-pages.mjs --out-dir dist --replace-existing
npx --yes wrangler pages dev dist --ip 127.0.0.1
```

`dist/` é temporária e ignorada pelo Git. O servidor auxiliar `node scripts/serve-pages-local.mjs` também pode servir arquivos, mas não simula `_headers`, `_redirects` nem o status e a página 404 do Pages.

## Onde encontro cada coisa

- `src/pages/`: páginas principais, catálogo, contato e páginas legais.
- `src/templates/`: modelos usados para gerar páginas de produto.
- `src/tools/mimo-astral/`: portal e páginas da biblioteca de signos.
- `src/data/products.json`: cadastro de produtos; formato em `src/data/products.schema.json`.
- `src/data/campaigns.json`: conteúdo dos banners de campanha e seus destinos.
- `src/data/homepage.json`: destaques e categorias da página inicial.
- `src/assets/images/`: marca, banners, campanhas, mockups e imagens de produtos.
- `src/data/astral/`, `src/js/astral/`, `src/css/astral/` e `src/assets/astral/`: dados, lógica, estilos e ilustrações do Mimo Astral.
- `scripts/build-pages.mjs`: valida dados e referências, monta a allowlist e gera `public/`.
- `scripts/qa/`: ferramentas de verificação; capturas e relatórios de execução ficam fora do repositório.
- `_headers` e `_redirects`: regras aplicadas pelo Cloudflare Pages.

## Produtos

O passo a passo de cadastro está em [`GUIA-CADASTRO-PRODUTOS.md`](GUIA-CADASTRO-PRODUTOS.md). Os estados têm usos diferentes:

- `draft`: preparo interno; não aparece como produto no catálogo público.
- `coming-soon`: aparece no catálogo como **Em breve**, sem compra e sem página individual publicada.
- `published`: gera página individual. A compra só é habilitada quando `purchaseEnabled` é `true` e preço e checkout foram confirmados.

Preços e checkout vêm dos dados confirmados da oferta. Confiro ambos no painel Kiwify e não disponibilizo arquivos reservados a compradores como imagens de prévia.

## Imagens, banners e campanhas

Preservo os arquivos autorais e organizo imagens em `src/assets/images/` conforme seu uso. Mockups e prévias de produto ficam sob `products/`; banners e suas variantes ficam sob `backgrounds/`. Os caminhos cadastrados precisam corresponder a arquivos existentes e incluídos na publicação. Consulte o guia de produtos para as regras das variantes responsivas.

Para atualizar uma campanha, edito `src/data/campaigns.json`: título, imagens, benefícios e destino do catálogo devem representar a campanha aprovada. Se o banner ou a imagem não for um asset de produto já incluído pelo cadastro, atualizo também a allowlist `sourceFiles` de `scripts/build-pages.mjs`. Depois executo o build e confiro a página inicial e o catálogo em desktop e mobile.

## Mimo Astral

O portal e as 12 páginas individuais têm conteúdo e ilustrações próprios. Para uma alteração, começo pelos arquivos correspondentes em `src/tools/mimo-astral/`, `src/js/astral/`, `src/css/astral/`, `src/data/astral/` ou `src/assets/astral/`. Não edito a saída gerada em `public/`. As páginas de signo aprovadas, identidade visual, tratamento de horário desconhecido e incerto e cálculos devem ser preservados. Alterações no gerador precisam manter os testes astronômicos.

Validação habitual:

```powershell
npm run test:astral
node scripts/build-pages.mjs
npx --yes wrangler pages dev public --ip 127.0.0.1
```

No preview, confiro o fluxo completo em desktop e mobile, navegação por teclado, estados de movimento, grimório, compartilhamento e console. Antes de mudar lógica astronômica, revejo os testes em `tests/astral/` e as referências oficiais usadas pelo projeto.

## Publicação e recuperação

O build local não publica o site. Antes de publicar, confirmo no painel Cloudflare Pages a integração ativa, branch de produção, comando e diretório de build e política de preview. O repositório não registra o estado atual do painel. Faço a revisão do diff, dos testes, do build e do preview conforme [`DEPLOYMENT.md`](DEPLOYMENT.md); não presumo projeto, branch ou credenciais.

Em caso de problema, identifico o deployment e o commit correspondentes. A recuperação pode usar a opção de rollback do painel, se disponível e confirmada, ou um commit de reversão com `git revert` em branch apropriada. Não reescrevo o histórico.

## Trabalho local e arquivos temporários

Antes de trocar de branch ou sincronizar, verifico `git status --short --branch` e preservo alterações locais existentes. Não uso `git add -A` sem revisar o que será incluído. Relatórios de auditoria, capturas, vídeos e pacotes de evidência ficam em `%TEMP%` ou outra pasta de trabalho fora da raiz do projeto; não os copio para `src/`, `public/` nem para o Git.

O build, o servidor local e os testes não precisam de dados pessoais de clientes. Credenciais, exports e arquivos privados ficam fora do repositório e da saída pública.
