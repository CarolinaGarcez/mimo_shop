# Relatório — Implementação 14: capa e identidade visual

**Branch:** `feature/calculadora-astral`

**Data:** 16/12/2026

**Estado:** capa implementada e verificada localmente; aguardando aprovação visual. Sem merge ou deploy.

## Entrega

A página `/mimo-astral/` passou a seguir a direção visual aprovada: fundo galáctico local, moldura dourada, cabeçalho Astral com marca oficial da Mimo Digital, apresentação em coluna à esquerda e mandala zodiacal separada à direita. Inclui o título/tagline, identificação da experiência gratuita, chamada e texto aprovados, CTA para `#calculadora`, nota de privacidade e conceitos breves de Sol, Lua e Ascendente. O rodapé inclui as marcas oficiais, créditos, perfis confirmados e o aviso obrigatório sobre astrologia.

A apresentação, formulário e resultados continuam como três seções na mesma página. A alteração visual da calculadora/resultados se restringe a cores, fontes, bordas e superfícies sob `.astral-home-page`; formulário, motor, eventos, conteúdo, estados e cálculos não foram alterados. O CSS da loja e os estilos das páginas dos signos não receberam a identidade desta capa.

## Assets e marcas

- Fundo `galaxia.webp` e ícones locais fornecidos do Sol e da Lua.
- Mandala zodiacal em SVG geométrico local com doze divisões e glifos tipográficos. Foi criada nesta implementação, em vez de recortar a prancha. Não é apresentada como arte entregue nem como aprovação final de uma ilustração independente.
- Logotipo oficial fornecido da Mimo Digital no cabeçalho e rodapé.
- Selo oficial fornecido do Vira Mato no rodapé. A imagem original não teve proporção, cor ou desenho alterados; o CSS coloca o selo escuro sobre base creme para leitura.
- Fontes locais Young Serif e Space Grotesk com arquivos OFL existentes. Sem CDN ou dependências adicionadas.
- Manifesto atualizado para 18 itens; o build valida e publica o novo SVG pelo manifesto.

O glifo `ASC` é tipográfico porque não existe um ícone oficial isolado de Ascendente. Os elementos não foram retirados dos mockups rasterizados. Os handles usados são `@mimodigital.studio`, confirmado no HTML/JSON-LD da loja, e `@viramato.estudio`, indicado pela responsável.

## Comparação com o mockup desktop

| Aspecto | Referência | Implementação e diferença registrada |
|---|---|---|
| Composição | Texto à esquerda; mandala grande à direita; fundo cósmico | Mesma organização. A mandala foi construída com círculos e glifos e recebe os assets reais de Sol/Lua no centro. |
| Moldura e cores | Filetes dourados e roxo escuro | Aplicados com a paleta aprovada, moldura externa e filete interno da capa. |
| Marca | Mockup mostra símbolos de estrela e raposa | Substituídos pelas marcas oficiais fornecidas, conforme instrução; não foram recortados símbolos do mockup. |
| Tipografia | Título serifado amplo e textos claros | Young Serif e Space Grotesk locais. O título fica em uma linha no desktop; quebra de linha é permitida em telas estreitas. |
| Botão e ornamentos | Contorno luminoso decorativo e detalhes editoriais | Botão dourado preenchido e filete horizontal discreto. O brilho/ornamento animado permanece futuro; nenhum cursor, rastro ou rotação foi iniciado. |
| Conteúdo inferior | Faixa curta de benefícios e créditos | A faixa foi substituída nesta seção pelos três conceitos solicitados; os créditos completos estão no rodapé abaixo das seções funcionais. |
| Responsividade | Não há mockup mobile | Adaptação inicial empilhada, testada nos tamanhos requeridos e adicionais. Precisa de aprovação visual, pois não há referência mobile. |

As medidas do mockup rasterizado são referência visual, não especificação de pixel. A captura desktop final (1440 × 900) mostra a capa e os três conceitos dentro da primeira tela. O notebook (1280 × 800) mantém a composição lado a lado; o tablet (768 × 1024) e o celular empilham conteúdo e mandala sem rolagem horizontal. As telas estreitas naturalmente exigem rolagem vertical para ver a mandala/conteúdo completo.

## Capturas e evidências

Arquivos internos em `evidencias/implementacao-14/`:

- `desktop-1440x900.png`
- `notebook-1280x800.png`
- `tablet-768x1024.png`
- `celular-390x844.png`
- Capturas diagnósticas adicionais em 320 × 800, 360 × 800 e 1024 × 768.
- `validacao-browser.json` — medidas do hero, viewport, estado das imagens/fontes, CTA, seções, cálculo de navegador e erros de console.

O build exclui `docs/`; as evidências ficam fora da publicação. O Chrome headless confirmou as imagens carregadas, fontes locais disponíveis, três seções, ausência de overflow horizontal e zero erros JavaScript/console nos sete viewports registrados. O foco do link de salto foi alcançado por teclado. O clique do CTA navegou para a seção da calculadora. O formulário com entrada manual fictícia chegou a apresentar os três resultados reais.

## Testes e limitações

- `npm run test:astral`: 114 testes aprovados.
- `npm audit --omit=dev`: zero vulnerabilidades conhecidas reportadas.
- Build Cloudflare local: 410 arquivos allowlisted; SVG presente no manifesto. Documentação, capturas, referências, scripts, testes e `node_modules` não entram na publicação.
- QA original de campanha da loja repetiu a falha preexistente para fixture de uma campanha (“O carrossel não concluiu a renderização para 1 campanha(s)”), já registrada como reprodutível em `main` nas auditorias 11–13. Não foram editados arquivos de catálogo, produto, preço, campanha ou checkout.
- Chrome headless não equivale a teste físico; não houve avaliação manual com leitor de tela nem validação de headers no edge Cloudflare.
- A comparação externa do Ascendente permanece obrigatória antes do lançamento e não foi afetada por esta etapa.
- A mandala construída e o `ASC` tipográfico precisam de revisão visual. Os efeitos previstos para a Implementação 18 não foram implementados.

## Como abrir a prévia

```powershell
node scripts/build-pages.mjs --out-dir backups/astral-preview
$env:PAGES_ROOT = (Resolve-Path 'backups/astral-preview').Path
node scripts/serve-pages-local.mjs
```

Abra `http://127.0.0.1:8788/mimo-astral/`. Para regenerar as capturas do Chrome headless, sirva o build em `8788` e execute `node scripts/qa/capture-astral-implementation-14.mjs`.

Nenhum dado de nascimento de usuário foi salvo; o cálculo browser usado foi fictício e transitório. A loja, os assets fonte originais, lógica astronômica, testes preexistentes e estrutura comercial foram preservados. Sem merge ou deploy.
