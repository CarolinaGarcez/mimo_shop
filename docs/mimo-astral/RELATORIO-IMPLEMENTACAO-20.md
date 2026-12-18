# Mimo Astral — Implementação 20: estabilização técnica

## Escopo e resultado

Estabilização dos contratos dos testes e correção localizada da mandala. Não houve reformulação visual nem funcionalidade nova. A implementação ficou restrita ao Mimo Astral; loja principal, sitemap, URLs públicas, merge e deploy não foram alterados.

## As seis falhas auditadas

As seis falhas vinham de expectativas que descreviam uma versão anterior dos assets/HTML, incompatível com a arquitetura integrada. Os testes foram atualizados para validar o contrato atual com verificações explícitas; nenhuma expectativa foi removida ou enfraquecida.

1. **Unicidade e metadados do manifesto.** O teste esperava manifesto v1 e 18 assets, enquanto a produção usa v2 com 79 entradas. Agora valida categorias e contagens atuais, IDs/caminhos/hash únicos, caminhos seguros, dimensões, bytes e SHA-256 recalculado dos arquivos.
2. **Associação das ilustrações.** A associação por slug podia ser confundida por símbolos/constelações que compartilham slugs. O teste resolve somente a categoria sign-illustration e verifica os doze vínculos oficiais.
3. **Metadados de transparência.** A expectativa antiga usava IDs e flags declarativas obsoletas. A transparência agora é verificada nos bytes codificados (alpha VP8X em WebP e color type em PNG), junto à categoria. Fundos decorativos podem ter texto alternativo vazio; os demais assets exigem descrição.
4. **Schema dos metadados dos signos.** O schema atual tem oito campos: palette, principalIllustration, background, graphicElements, shareArt, elementIcon, modalityIcon e rulerIcon. O teste valida campos e referências locais ao manifesto.
5. **Estrutura das páginas zodiacais.** As páginas renderizam a imagem oficial do símbolo com alt vazio e nome visível. O teste confere o HTML gerado, ilustração e conteúdo nas doze páginas e na biblioteca.
6. **Identificador do ícone comercial/posicional.** As posições usam sun-ornamental, moon-ornamental e ascendant-ornamental, na categoria position-illustration. Sol e Lua compartilham os ícones UI sun.webp/moon.webp; gerador e importador preservam o contrato sem aliases binários duplicados.

## Mandala em 390 px

A mandala excedia sua área decorativa em aproximadamente 7 px por causa da dimensão transformada. No breakpoint mobile, largura e altura foram reduzidas em 14 px e a imagem centralizada, preservando quadrado, proporção e animação sem overflow global. Medição Chromium: área de arte 342 px, mandala renderizada cerca de 336,9 px e scrollWidth/clientWidth do pai 342/342.

## Validação registrada

- Build local: 479 arquivos allowlisted validados.
- npm run test:astral: 114 aprovados, zero falhas e zero skips.
- npm audit: zero vulnerabilidades.
- git diff --check: passou; avisos de normalização CRLF são informativos.
- QA Chromium de compartilhamento: seis PNGs Stories/Feed, doze signos, posições incertas/horário desconhecido, compartilhamento cancelado/fallback, download e legenda; sem erros do navegador ou requisições falhas.
- Axe-core 4.14.1: 18 cenários, zero violações e zero erros de navegador.

## Limitação de arquivos e aprovação

assets/astral/icons/planet-sol.webp e planet-lua.webp permanecem na origem, sem referência no manifesto/build. A remoção física foi adiada; o preview não inclui esses arquivos. Revisão visual humana continua necessária. Nenhum merge, deploy ou link público foi criado.
