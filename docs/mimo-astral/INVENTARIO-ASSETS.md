# Inventário oficial de assets — Refinamento final 02

Inventário de 115 arquivos do pacote de referência (106.5 MiB), conferidos por SHA-256. Foram encontrados 4 grupos duplicados. Os originais permanecem separados em mimo-astral/referencias_mimo_astral/; o build publica somente as 81 cópias explicitadas no manifesto central data/astral/assets/manifest.json (aprox. 15.9 MiB), nunca o ZIP, pranchas ou referências internas.

## Contagem do acervo

| Pasta | Arquivos |
|---|---:|
| bg | 7 |
| elementos | 28 |
| icones | 51 |
| ilustrações signos | 16 |
| logos | 4 |
| mockups referencia | 9 |

## Duplicatas exatas

| SHA-256 | Arquivos | Tratamento |
|---|---|---|
| a04007f71cc2e5c1171f6756f43f0fd7dd104891a7b3a30210d78f37b5849671 | elementos/03-divisor-estrela-e-filigrana (1).png<br>elementos/03-divisor-estrela-e-filigrana.png | Uma só cópia exportável; os originais permanecem intactos. |
| b1375380d4fd52105eb118d85d88507acf57fe7de540ac467b3326ab67eff234 | elementos/08-informacao (1).png<br>elementos/08-informacao.png | Uma só cópia exportável; os originais permanecem intactos. |
| 9d67585677c33b16dd1bddf894cffe96fa69a9ca39df4ceadea5cae0ee5946f7 | ilustrações signos/Peixes Celestiais em Dança Cósmica-3.png<br>mockups referencia/Peixes Celestiais em Dança Cósmica-3.png | Uma só cópia exportável; os originais permanecem intactos. |
| 9554fdc17111e5ce00e6b77c3ea43b42fb3200db881247dbd4ab2f4b469d3aaa | ilustrações signos/Touro Dourado entre Flores Celestiais-1.png<br>mockups referencia/Touro Dourado entre Flores Celestiais-1.png | Uma só cópia exportável; os originais permanecem intactos. |

## Comparação com os assets existentes

- As 12 ilustrações oficiais substituem as cópias zodiacais já exportadas; a publicação usa WebP otimizado e mantém dimensões proporcionais.
- As seis variantes Nebulosa Violeta, Céu Azul e Noite Mística definem os fundos por etapa e viewport; o antigo bg.png não é mais aplicado.
- A mandala vetorial anterior é substituída pela mandala original do pacote. Ornamentos e glifos dourados agora são exports independentes.
- Logos coloridos/brancos continuam disponíveis para a identidade da loja/cabeçalho; o footer Astral usa versões oficiais douradas adequadas ao fundo roxo. O footer da loja não foi alterado.
- Símbolos, constelações, elementos, modalidades, ícones de posição, controles, regências, ornamentos e favicon estão catalogados e aplicados nas telas indicadas.
- Os recursos rasterizados em mockups referencia são apenas guias visuais; não são publicados nem recortados como assets.

## Arquivos do pacote

A dimensão refere-se ao original. As cópias convertidas foram otimizadas localmente em WebP qualidade 0,92, com canal alfa preservado quando presente; PNG é mantido para o favicon. “Referência” significa preservado na pasta original e ausente do build público.

### bg

| Arquivo original | Finalidade | Aplicação | Formato e dimensões | Otimização / situação |
|---|---|---|---|---|
| bg/01-nebulosa-violeta-desktop.webp | Fundo da etapa portal-desktop; CSS seleciona somente o fundo da etapa ativa. | Fundo da etapa correspondente; mobile/desktop conforme viewport | WebP, 1672 × 941 | WEBP 1672 × 941; 145.4 KiB → /assets/astral/backgrounds/portal-desktop.webp |
| bg/02-nebulosa-violeta-mobile.webp | Fundo da etapa portal-mobile; CSS seleciona somente o fundo da etapa ativa. | Fundo da etapa correspondente; mobile/desktop conforme viewport | WebP, 941 × 1672 | WEBP 941 × 1672; 142.7 KiB → /assets/astral/backgrounds/portal-mobile.webp |
| bg/03-ceu-azul-desktop.webp | Fundo da etapa results-desktop; CSS seleciona somente o fundo da etapa ativa. | Fundo da etapa correspondente; mobile/desktop conforme viewport | WebP, 1672 × 941 | WEBP 1672 × 941; 139.2 KiB → /assets/astral/backgrounds/results-desktop.webp |
| bg/04-ceu-azul-mobile.webp | Fundo da etapa results-mobile; CSS seleciona somente o fundo da etapa ativa. | Fundo da etapa correspondente; mobile/desktop conforme viewport | WebP, 941 × 1672 | WEBP 941 × 1672; 70.5 KiB → /assets/astral/backgrounds/results-mobile.webp |
| bg/05-noite-mistica-desktop.webp | Fundo da etapa calculator-desktop; CSS seleciona somente o fundo da etapa ativa. | Fundo da etapa correspondente; mobile/desktop conforme viewport | WebP, 1672 × 941 | WEBP 1672 × 941; 97.0 KiB → /assets/astral/backgrounds/calculator-desktop.webp |
| bg/06-noite-mistica-mobile.webp | Fundo da etapa calculator-mobile; CSS seleciona somente o fundo da etapa ativa. | Fundo da etapa correspondente; mobile/desktop conforme viewport | WebP, 941 × 1672 | WEBP 941 × 1672; 40.8 KiB → /assets/astral/backgrounds/calculator-mobile.webp |
| bg/bg.png | Fundo legado, substituído pelas seis variantes oficiais responsivas. | — | PNG, 1672 × 941 | Não utilizado: fundo legado; preservado como referência |

### elementos

| Arquivo original | Finalidade | Aplicação | Formato e dimensões | Otimização / situação |
|---|---|---|---|---|
| elementos/01-divisor-estrela-radiante.png | Divisor discreto de seções astral. | Capa, divisor sob a chamada | PNG, 712 × 279 | WEBP 712 × 279; 64.2 KiB → /assets/astral/ornaments/divider-star.webp |
| elementos/01-estrela-celestial.png | Estrela isolada para a capa. | Capa, detalhe de estrelas | PNG, 394 × 408 | WEBP 394 × 408; 81.3 KiB → /assets/astral/ornaments/star.webp |
| elementos/01-fogo.png | Ícone do elemento fogo nas cartas, biblioteca zodiacal e páginas individuais. | Resultados, biblioteca zodiacal e páginas individuais | PNG, 600 × 600 | WEBP 600 × 600; 152.7 KiB → /assets/astral/symbols/element-fogo.webp |
| elementos/02-divisor-fases-lunares.png | Elemento ornamental ou ilustração astrológica; conferir aplicação abaixo. | — | PNG, 683 × 284 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| elementos/02-lua-crescente.png | Elemento ornamental ou ilustração astrológica; conferir aplicação abaixo. | — | PNG, 363 × 382 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| elementos/02-terra.png | Ícone do elemento terra nas cartas, biblioteca zodiacal e páginas individuais. | Resultados, biblioteca zodiacal e páginas individuais | PNG, 600 × 600 | WEBP 600 × 600; 155.8 KiB → /assets/astral/symbols/element-terra.webp |
| elementos/03-ar.png | Ícone do elemento ar nas cartas, biblioteca zodiacal e páginas individuais. | Resultados, biblioteca zodiacal e páginas individuais | PNG, 600 × 600 | WEBP 600 × 600; 169.1 KiB → /assets/astral/symbols/element-ar.webp |
| elementos/03-divisor-estrela-e-filigrana (1).png | Elemento ornamental ou ilustração astrológica; conferir aplicação abaixo. | — | PNG, 681 × 187 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| elementos/03-divisor-estrela-e-filigrana.png | Cópia duplicada, mantida apenas na pasta de referências. | — | PNG, 681 × 187 | Duplicata exata; não exportada (duplicata exata de elementos/03-divisor-estrela-e-filigrana (1).png) |
| elementos/03-sol-celestial.png | Elemento ornamental ou ilustração astrológica; conferir aplicação abaixo. | — | PNG, 424 × 410 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| elementos/04-agua.png | Ícone do elemento agua nas cartas, biblioteca zodiacal e páginas individuais. | Resultados, biblioteca zodiacal e páginas individuais | PNG, 600 × 600 | WEBP 600 × 600; 158.3 KiB → /assets/astral/symbols/element-agua.webp |
| elementos/04-divisor-estrela.png | Elemento ornamental ou ilustração astrológica; conferir aplicação abaixo. | — | PNG, 398 × 139 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| elementos/04-divisor-losango-e-arabescos.png | Divisor ornamental do grimório e de seções editoriais. | Grimório, divisor de leitura | PNG, 723 × 163 | WEBP 723 × 163; 45.1 KiB → /assets/astral/ornaments/divider-diamond.webp |
| elementos/05-calendario.png | Ícone de calendário do campo de data. | Interface de calendário do campo de data | PNG, 400 × 400 | WEBP 400 × 400; 62.1 KiB → /assets/astral/icons/calendar.webp |
| elementos/05-fases-lunares.png | Elemento ornamental ou ilustração astrológica; conferir aplicação abaixo. | — | PNG, 402 × 106 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| elementos/06-divisor-botanico.png | Elemento ornamental ou ilustração astrológica; conferir aplicação abaixo. | — | PNG, 432 × 113 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| elementos/06-localizacao.png | Ícone de localização da busca de cidades. | Interface de localização da busca de cidades | PNG, 400 × 400 | WEBP 400 × 400; 47.7 KiB → /assets/astral/icons/location.webp |
| elementos/07-cantoneira-celestial.png | Cantoneira celeste discreta para páginas do grimório. | Calculadora e Grimório | PNG, 364 × 435 | WEBP 364 × 435; 72.3 KiB → /assets/astral/ornaments/corner-celestial.webp |
| elementos/08-informacao (1).png | Elemento ornamental ou ilustração astrológica; conferir aplicação abaixo. | — | PNG, 400 × 400 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| elementos/08-informacao.png | Ícone de informação da interface. | Interface de informação da interface | PNG, 400 × 400 | WEBP 400 × 400; 41.6 KiB → /assets/astral/icons/info.webp |
| elementos/08-ramo-dourado.png | Ramo Art Nouveau usado como detalhe pontual no grimório. | Grimório, detalhe ornamental | PNG, 372 × 450 | WEBP 372 × 450; 83.8 KiB → /assets/astral/ornaments/branch-art-nouveau.webp |
| elementos/09-compartilhar.png | Ícone para ações de compartilhamento. | Interface para ações de compartilhamento | PNG, 400 × 400 | WEBP 400 × 400; 53.9 KiB → /assets/astral/icons/share.webp |
| elementos/09-constelacao.png | Elemento ornamental ou ilustração astrológica; conferir aplicação abaixo. | — | PNG, 376 × 353 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| elementos/Lua Crescente Dourada Celestial.png | Ilustração ornamental da Lua para resultados. | Composição da capa e/ou cartas Sol, Lua e Ascendente nos resultados | PNG, 1310 × 1200 | WEBP 1310 × 1200; 492.3 KiB → /assets/astral/icons/moon-ornamental.webp |
| elementos/mandala zodiacal.png | Mandala zodiacal oficial da capa. | Capa do Mimo Astral | PNG, 1254 × 1254 | WEBP 1254 × 1254; 1082.6 KiB → /assets/astral/celestial/mandala-zodiacal.webp |
| elementos/Ramo dourado art nouveau etéreo.png | Elemento ornamental ou ilustração astrológica; conferir aplicação abaixo. | — | PNG, 1024 × 1536 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| elementos/Ícone dourado do ascendente astral.png | Ilustração oficial do Ascendente em resultados. | Composição da capa e/ou cartas Sol, Lua e Ascendente nos resultados | PNG, 1254 × 1254 | WEBP 1254 × 1254; 591.2 KiB → /assets/astral/icons/ascendant-ornamental.webp |
| elementos/Ícone Solar Dourado Ornamental.png | Ilustração ornamental dourada do Sol em resultados. | Composição da capa e/ou cartas Sol, Lua e Ascendente nos resultados | PNG, 1312 × 1199 | WEBP 1312 × 1199; 569.5 KiB → /assets/astral/icons/sun-ornamental.webp |

### icones

| Arquivo original | Finalidade | Aplicação | Formato e dimensões | Otimização / situação |
|---|---|---|---|---|
| icones/01-aries.png | Símbolo oficial de Áries para biblioteca e página individual. | Resultados, biblioteca e página individual correspondente | PNG, 352 × 352 | WEBP 352 × 352; 28.5 KiB → /assets/astral/symbols/aries.webp |
| icones/01-cardinal.png | Ícone de modalidade cardinal na biblioteca zodiacal e páginas individuais. | Resultados, biblioteca zodiacal e páginas individuais | PNG, 1254 × 1254 | WEBP 1254 × 1254; 138.9 KiB → /assets/astral/symbols/modality-cardinal.webp |
| icones/01-constelacao-aries.png | Constelação oficial de Áries para capítulos do grimório, biblioteca e página individual. | Grimório, biblioteca e página individual correspondente | PNG, 960 × 960 | WEBP 960 × 960; 32.6 KiB → /assets/astral/constellations/aries.webp |
| icones/01-gratuito.png | Ícone zodiacal, astrológico ou de interface; conferir situação abaixo. | — | PNG, 400 × 400 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| icones/01-mercurio.png | Ícone decorativo da regência tradicional documentada; não representa posição planetária calculada. | Página individual do signo; regência tradicional, sem representar posição calculada | PNG, 1254 × 1254 | WEBP 1254 × 1254; 84.9 KiB → /assets/astral/icons/planet-mercurio.webp |
| icones/01-sol.png | Ícone oficial da posição Sol.; Ícone decorativo da regência tradicional documentada; não representa posição planetária calculada. | Interface oficial da posição Sol; Página individual do signo; regência tradicional, sem representar posição calculada | PNG, 560 × 560 | WEBP 560 × 560; 128.6 KiB → /assets/astral/icons/sun.webp&lt;br>WEBP 560 × 560; 128.6 KiB → /assets/astral/icons/planet-sol.webp |
| icones/02-constelacao-touro.png | Constelação oficial de Touro para capítulos do grimório, biblioteca e página individual. | Grimório, biblioteca e página individual correspondente | PNG, 960 × 960 | WEBP 960 × 960; 63.1 KiB → /assets/astral/constellations/touro.webp |
| icones/02-fixa.png | Ícone de modalidade fixa na biblioteca zodiacal e páginas individuais. | Resultados, biblioteca zodiacal e páginas individuais | PNG, 1254 × 1254 | WEBP 1254 × 1254; 70.7 KiB → /assets/astral/symbols/modality-fixa.webp |
| icones/02-lua.png | Ícone oficial da posição Lua.; Ícone decorativo da regência tradicional documentada; não representa posição planetária calculada. | Interface oficial da posição Lua; Página individual do signo; regência tradicional, sem representar posição calculada | PNG, 560 × 560 | WEBP 560 × 560; 65.6 KiB → /assets/astral/icons/moon.webp&lt;br>WEBP 560 × 560; 65.6 KiB → /assets/astral/icons/planet-lua.webp |
| icones/02-sem-cadastro.png | Ícone zodiacal, astrológico ou de interface; conferir situação abaixo. | — | PNG, 400 × 400 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| icones/02-touro.png | Símbolo oficial de Touro para biblioteca e página individual. | Resultados, biblioteca e página individual correspondente | PNG, 352 × 352 | WEBP 352 × 352; 35.9 KiB → /assets/astral/symbols/touro.webp |
| icones/02-venus.png | Ícone decorativo da regência tradicional documentada; não representa posição planetária calculada. | Página individual do signo; regência tradicional, sem representar posição calculada | PNG, 1254 × 1254 | WEBP 1254 × 1254; 86.8 KiB → /assets/astral/icons/planet-venus.webp |
| icones/03-ascendente-asc.png | Ícone oficial da posição Ascendente. | Interface oficial da posição Ascendente | PNG, 560 × 560 | WEBP 560 × 560; 110.6 KiB → /assets/astral/icons/ascendant.webp |
| icones/03-constelacao-gemeos.png | Constelação oficial de Gêmeos para capítulos do grimório, biblioteca e página individual. | Grimório, biblioteca e página individual correspondente | PNG, 960 × 960 | WEBP 960 × 960; 66.5 KiB → /assets/astral/constellations/gemeos.webp |
| icones/03-gemeos.png | Símbolo oficial de Gêmeos para biblioteca e página individual. | Resultados, biblioteca e página individual correspondente | PNG, 352 × 352 | WEBP 352 × 352; 27.8 KiB → /assets/astral/symbols/gemeos.webp |
| icones/03-marte.png | Ícone decorativo da regência tradicional documentada; não representa posição planetária calculada. | Página individual do signo; regência tradicional, sem representar posição calculada | PNG, 1254 × 1254 | WEBP 1254 × 1254; 87.1 KiB → /assets/astral/icons/planet-marte.webp |
| icones/03-mutavel.png | Ícone de modalidade mutavel na biblioteca zodiacal e páginas individuais. | Resultados, biblioteca zodiacal e páginas individuais | PNG, 1254 × 1254 | WEBP 1254 × 1254; 100.0 KiB → /assets/astral/symbols/modality-mutavel.webp |
| icones/03-resultado-personalizado.png | Ícone zodiacal, astrológico ou de interface; conferir situação abaixo. | — | PNG, 400 × 400 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| icones/04-cancer.png | Símbolo oficial de Câncer para biblioteca e página individual. | Resultados, biblioteca e página individual correspondente | PNG, 352 × 352 | WEBP 352 × 352; 42.1 KiB → /assets/astral/symbols/cancer.webp |
| icones/04-constelacao-cancer.png | Constelação oficial de Câncer para capítulos do grimório, biblioteca e página individual. | Grimório, biblioteca e página individual correspondente | PNG, 960 × 960 | WEBP 960 × 960; 38.1 KiB → /assets/astral/constellations/cancer.webp |
| icones/04-jupiter.png | Ícone decorativo da regência tradicional documentada; não representa posição planetária calculada. | Página individual do signo; regência tradicional, sem representar posição calculada | PNG, 1254 × 1254 | WEBP 1254 × 1254; 96.5 KiB → /assets/astral/icons/planet-jupiter.webp |
| icones/05-constelacao-leao.png | Constelação oficial de Leão para capítulos do grimório, biblioteca e página individual. | Grimório, biblioteca e página individual correspondente | PNG, 960 × 960 | WEBP 960 × 960; 52.5 KiB → /assets/astral/constellations/leao.webp |
| icones/05-leao.png | Símbolo oficial de Leão para biblioteca e página individual. | Resultados, biblioteca e página individual correspondente | PNG, 352 × 352 | WEBP 352 × 352; 35.0 KiB → /assets/astral/symbols/leao.webp |
| icones/05-saturno.png | Ícone decorativo da regência tradicional documentada; não representa posição planetária calculada. | Página individual do signo; regência tradicional, sem representar posição calculada | PNG, 1254 × 1254 | WEBP 1254 × 1254; 65.4 KiB → /assets/astral/icons/planet-saturno.webp |
| icones/06-constelacao-virgem.png | Constelação oficial de Virgem para capítulos do grimório, biblioteca e página individual. | Grimório, biblioteca e página individual correspondente | PNG, 960 × 960 | WEBP 960 × 960; 56.3 KiB → /assets/astral/constellations/virgem.webp |
| icones/06-urano.png | Ícone decorativo da regência tradicional documentada; não representa posição planetária calculada. | Página individual do signo; regência tradicional, sem representar posição calculada | PNG, 1254 × 1254 | WEBP 1254 × 1254; 127.4 KiB → /assets/astral/icons/planet-urano.webp |
| icones/06-virgem.png | Símbolo oficial de Virgem para biblioteca e página individual. | Resultados, biblioteca e página individual correspondente | PNG, 352 × 352 | WEBP 352 × 352; 37.0 KiB → /assets/astral/symbols/virgem.webp |
| icones/07-constelacao-libra.png | Constelação oficial de Libra para capítulos do grimório, biblioteca e página individual. | Grimório, biblioteca e página individual correspondente | PNG, 960 × 960 | WEBP 960 × 960; 44.1 KiB → /assets/astral/constellations/libra.webp |
| icones/07-horario.png | Ícone de horário do campo de nascimento. | Interface de horário do campo de nascimento | PNG, 400 × 400 | WEBP 400 × 400; 40.1 KiB → /assets/astral/icons/time.webp |
| icones/07-libra.png | Símbolo oficial de Libra para biblioteca e página individual. | Resultados, biblioteca e página individual correspondente | PNG, 352 × 352 | WEBP 352 × 352; 30.3 KiB → /assets/astral/symbols/libra.webp |
| icones/07-netuno.png | Ícone decorativo da regência tradicional documentada; não representa posição planetária calculada. | Página individual do signo; regência tradicional, sem representar posição calculada | PNG, 1254 × 1254 | WEBP 1254 × 1254; 141.2 KiB → /assets/astral/icons/planet-netuno.webp |
| icones/08-constelacao-escorpiao.png | Constelação oficial de Escorpião para capítulos do grimório, biblioteca e página individual. | Grimório, biblioteca e página individual correspondente | PNG, 960 × 960 | WEBP 960 × 960; 57.5 KiB → /assets/astral/constellations/escorpiao.webp |
| icones/08-escorpiao.png | Símbolo oficial de Escorpião para biblioteca e página individual. | Resultados, biblioteca e página individual correspondente | PNG, 352 × 352 | WEBP 352 × 352; 33.1 KiB → /assets/astral/symbols/escorpiao.webp |
| icones/08-plutao.png | Ícone decorativo da regência tradicional documentada; não representa posição planetária calculada. | Página individual do signo; regência tradicional, sem representar posição calculada | PNG, 1254 × 1254 | WEBP 1254 × 1254; 72.7 KiB → /assets/astral/icons/planet-plutao.webp |
| icones/09-constelacao-sagitario.png | Constelação oficial de Sagitário para capítulos do grimório, biblioteca e página individual. | Grimório, biblioteca e página individual correspondente | PNG, 960 × 960 | WEBP 960 × 960; 105.7 KiB → /assets/astral/constellations/sagitario.webp |
| icones/09-sagitario.png | Símbolo oficial de Sagitário para biblioteca e página individual. | Resultados, biblioteca e página individual correspondente | PNG, 352 × 352 | WEBP 352 × 352; 23.7 KiB → /assets/astral/symbols/sagitario.webp |
| icones/10-baixar-pdf.png | Ícone zodiacal, astrológico ou de interface; conferir situação abaixo. | — | PNG, 400 × 400 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| icones/10-capricornio.png | Símbolo oficial de Capricórnio para biblioteca e página individual. | Resultados, biblioteca e página individual correspondente | PNG, 352 × 352 | WEBP 352 × 352; 33.0 KiB → /assets/astral/symbols/capricornio.webp |
| icones/10-constelacao-capricornio.png | Constelação oficial de Capricórnio para capítulos do grimório, biblioteca e página individual. | Grimório, biblioteca e página individual correspondente | PNG, 960 × 960 | WEBP 960 × 960; 63.6 KiB → /assets/astral/constellations/capricornio.webp |
| icones/11-aquario.png | Símbolo oficial de Aquário para biblioteca e página individual. | Resultados, biblioteca e página individual correspondente | PNG, 352 × 352 | WEBP 352 × 352; 35.2 KiB → /assets/astral/symbols/aquario.webp |
| icones/11-constelacao-aquario.png | Constelação oficial de Aquário para capítulos do grimório, biblioteca e página individual. | Grimório, biblioteca e página individual correspondente | PNG, 960 × 960 | WEBP 960 × 960; 62.9 KiB → /assets/astral/constellations/aquario.webp |
| icones/11-copiar-resultado.png | Ícone zodiacal, astrológico ou de interface; conferir situação abaixo. | — | PNG, 400 × 400 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| icones/12-constelacao-peixes.png | Constelação oficial de Peixes para capítulos do grimório, biblioteca e página individual. | Grimório, biblioteca e página individual correspondente | PNG, 960 × 960 | WEBP 960 × 960; 57.6 KiB → /assets/astral/constellations/peixes.webp |
| icones/12-novo-calculo.png | Ícone da ação de novo cálculo. | Interface da ação de novo cálculo | PNG, 400 × 400 | WEBP 400 × 400; 50.4 KiB → /assets/astral/icons/new-calculation.webp |
| icones/12-peixes.png | Símbolo oficial de Peixes para biblioteca e página individual. | Resultados, biblioteca e página individual correspondente | PNG, 352 × 352 | WEBP 352 × 352; 28.3 KiB → /assets/astral/symbols/peixes.webp |
| icones/13-instagram.png | Ícone do Instagram para link institucional do footer. | Link do Instagram Mimo Digital no footer Astral | PNG, 400 × 400 | WEBP 400 × 400; 49.1 KiB → /assets/astral/icons/instagram.webp |
| icones/14-loja.png | Ícone zodiacal, astrológico ou de interface; conferir situação abaixo. | — | PNG, 400 × 400 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| icones/15-favoritos.png | Ícone zodiacal, astrológico ou de interface; conferir situação abaixo. | — | PNG, 400 × 400 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| icones/16-menu-mobile.png | Ícone zodiacal, astrológico ou de interface; conferir situação abaixo. | — | PNG, 400 × 400 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| icones/favicon.png | Favicon oficial do Mimo Astral. | Favicon das páginas do Mimo Astral | PNG, 64 × 64 | PNG 64 × 64; 5.7 KiB → /assets/astral/favicon.png |
| icones/Lua crescente dourada com estrelas.png | Ícone zodiacal, astrológico ou de interface; conferir situação abaixo. | — | PNG, 1254 × 1254 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |

### ilustrações signos

| Arquivo original | Finalidade | Aplicação | Formato e dimensões | Otimização / situação |
|---|---|---|---|---|
| ilustrações signos/01-estrela-celestial.png | Ilustração oficial do signo, exportada para produção. | — | PNG, 1672 × 941 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| ilustrações signos/Aquário derramando águas cósmicas-3.png | Ilustração oficial de Aquário usada nos resultados, grimório, biblioteca e página do signo. | Resultados, Grimório, biblioteca e página individual correspondente | PNG, 1086 × 1448 | WEBP 1086 × 1448; 890.1 KiB → /assets/astral/zodiac/aquario.webp |
| ilustrações signos/Arqueira Celestial sob a Lua Dourada-3.png | Ilustração oficial de Sagitário usada nos resultados, grimório, biblioteca e página do signo. | Resultados, Grimório, biblioteca e página individual correspondente | PNG, 1086 × 1448 | WEBP 1086 × 1448; 724.7 KiB → /assets/astral/zodiac/sagitario.webp |
| ilustrações signos/Astrologia Celestial com Trigo Dourado-2.png | Ilustração oficial de Virgem usada nos resultados, grimório, biblioteca e página do signo. | Resultados, Grimório, biblioteca e página individual correspondente | PNG, 1086 × 1448 | WEBP 1086 × 1448; 691.4 KiB → /assets/astral/zodiac/virgem.webp |
| ilustrações signos/Balança Celestial em Ouro e Flores-2.png | Ilustração oficial de Libra usada nos resultados, grimório, biblioteca e página do signo. | Resultados, Grimório, biblioteca e página individual correspondente | PNG, 1086 × 1448 | WEBP 1086 × 1448; 738.8 KiB → /assets/astral/zodiac/libra.webp |
| ilustrações signos/Capricórnio Celestial em Ouro e Teal-3.png | Ilustração oficial de Capricórnio usada nos resultados, grimório, biblioteca e página do signo. | Resultados, Grimório, biblioteca e página individual correspondente | PNG, 1086 × 1448 | WEBP 1086 × 1448; 702.1 KiB → /assets/astral/zodiac/capricornio.webp |
| ilustrações signos/Caranguejo Celestial em Azul Lunar-1.png | Ilustração oficial de Câncer usada nos resultados, grimório, biblioteca e página do signo. | Resultados, Grimório, biblioteca e página individual correspondente | PNG, 1086 × 1448 | WEBP 1086 × 1448; 747.3 KiB → /assets/astral/zodiac/cancer.webp |
| ilustrações signos/Carneiro Cósmico em Ouro e Carmesim-1.png | Ilustração oficial de Áries usada nos resultados, grimório, biblioteca e página do signo. | Resultados, Grimório, biblioteca e página individual correspondente | PNG, 1086 × 1448 | WEBP 1086 × 1448; 613.3 KiB → /assets/astral/zodiac/aries.webp |
| ilustrações signos/Escorpião Dourado no Cosmos Místico-2.png | Ilustração oficial de Escorpião usada nos resultados, grimório, biblioteca e página do signo. | Resultados, Grimório, biblioteca e página individual correspondente | PNG, 1086 × 1448 | WEBP 1086 × 1448; 653.5 KiB → /assets/astral/zodiac/escorpiao.webp |
| ilustrações signos/Gêmeos Celestial em Simetria Dourada-1.png | Ilustração oficial de Gêmeos usada nos resultados, grimório, biblioteca e página do signo. | Resultados, Grimório, biblioteca e página individual correspondente | PNG, 1086 × 1448 | WEBP 1086 × 1448; 851.3 KiB → /assets/astral/zodiac/gemeos.webp |
| ilustrações signos/Leão Celestial em Ouro e Estrelas-2.png | Ilustração oficial de Leão usada nos resultados, grimório, biblioteca e página do signo. | Resultados, Grimório, biblioteca e página individual correspondente | PNG, 1086 × 1448 | WEBP 1086 × 1448; 634.4 KiB → /assets/astral/zodiac/leao.webp |
| ilustrações signos/Painel místico de sol, lua e cristais.png | Ilustração oficial do signo, exportada para produção. | — | PNG, 1024 × 1536 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| ilustrações signos/Peixes Celestiais em Dança Cósmica-3.png | Ilustração oficial de Peixes usada nos resultados, grimório, biblioteca e página do signo. | Resultados, Grimório, biblioteca e página individual correspondente | PNG, 1086 × 1448 | WEBP 1086 × 1448; 747.8 KiB → /assets/astral/zodiac/peixes.webp |
| ilustrações signos/Quatro painéis celestiais de calendário místico.png | Ilustração oficial do signo, exportada para produção. | — | PNG, 1024 × 1536 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| ilustrações signos/Quatro visões místicas sob o luar.png | Ilustração oficial do signo, exportada para produção. | — | PNG, 1024 × 1536 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| ilustrações signos/Touro Dourado entre Flores Celestiais-1.png | Ilustração oficial de Touro usada nos resultados, grimório, biblioteca e página do signo. | Resultados, Grimório, biblioteca e página individual correspondente | PNG, 1086 × 1448 | WEBP 1086 × 1448; 638.5 KiB → /assets/astral/zodiac/touro.webp |

### logos

| Arquivo original | Finalidade | Aplicação | Formato e dimensões | Otimização / situação |
|---|---|---|---|---|
| logos/logo1.webp | Variante de logo de marca; conferir compatibilidade com fundo e footer. | — | WebP, 1536 × 1024 | Comparada à logo usada pela loja; não exportada em duplicidade |
| logos/mimo-digital-dourado.png | Logo dourada oficial Mimo Digital para o footer Astral. | Footer das páginas do Mimo Astral | PNG, 782 × 706 | WEBP 782 × 706; 183.2 KiB → /assets/astral/logos/mimo-digital-gold.webp |
| logos/selo_viramato.png | Variante de logo de marca; conferir compatibilidade com fundo e footer. | — | PNG, 1287 × 1222 | Preservado como referência; não usado nesta composição para evitar excesso ou controles sem ação implementada |
| logos/vira-mato-dourado.png | Logo dourada oficial Vira Mato para o footer Astral. | Footer das páginas do Mimo Astral | PNG, 659 × 695 | WEBP 659 × 695; 150.5 KiB → /assets/astral/logos/vira-mato-gold.webp |

### mockups referencia

| Arquivo original | Finalidade | Aplicação | Formato e dimensões | Otimização / situação |
|---|---|---|---|---|
| mockups referencia/Aquário_ O Universo Fora da Caixa-2.png | Mockup ou prancha de direção artística, referência interna; não é export de produção. | — | PNG, 1199 × 1312 | Referência interna; fora do build público |
| mockups referencia/Homepage cósmica Mimo Astral-1.png | Mockup ou prancha de direção artística, referência interna; não é export de produção. | — | PNG, 1672 × 941 | Referência interna; fora do build público |
| mockups referencia/Inferno Astral_ caos cósmico elegante.png | Mockup ou prancha de direção artística, referência interna; não é export de produção. | — | PNG, 1672 × 941 | Referência interna; fora do build público |
| mockups referencia/Kit de Elementos Gráficos Mimo Astral.png | Mockup ou prancha de direção artística, referência interna; não é export de produção. | — | PNG, 1536 × 1024 | Referência interna; fora do build público |
| mockups referencia/O universo que lute.png | Mockup ou prancha de direção artística, referência interna; não é export de produção. | — | PNG, 1122 × 1402 | Referência interna; fora do build público |
| mockups referencia/Peixes Celestiais em Dança Cósmica-3.png | Mockup ou prancha de direção artística, referência interna; não é export de produção. | — | PNG, 1086 × 1448 | Referência interna; fora do build público |
| mockups referencia/Pôster Astrológico de Aquário Celestial-3.png | Mockup ou prancha de direção artística, referência interna; não é export de produção. | — | PNG, 1122 × 1402 | Referência interna; fora do build público |
| mockups referencia/Relatório Mimo Astral_ Seu Universo nas Estrelas-4.png | Mockup ou prancha de direção artística, referência interna; não é export de produção. | — | PNG, 1536 × 1024 | Referência interna; fora do build público |
| mockups referencia/Touro Dourado entre Flores Celestiais-1.png | Mockup ou prancha de direção artística, referência interna; não é export de produção. | — | PNG, 1086 × 1448 | Referência interna; fora do build público |

## Manifesto e checagens de publicação

- O manifesto v2 registra ID, origem, finalidade, categoria, caminho público, dimensões, formato, bytes, SHA-256, transparência e texto alternativo.
- O allowlist do build deriva exclusivamente de assets[]; valida caminhos, dimensões, tamanho real, unicidade e as 12 ilustrações zodiacais.
- Os fundos são atribuídos a body pela etapa ativa; os estilos desktop/mobile selecionam um fundo de cada vez, sem fundos em etapas ocultas.
- Ilustrações e constelações fora do primeiro plano usam loading=lazy; favicon e arte principal da página de signo têm prioridade visual.
- GeoNames, dados geográficos, regras e cálculos astrológicos não foram alterados. O aviso científico completo e a informação de privacidade continuam no footer Astral.
- Loja principal não modificada; sem merge ou deploy.
