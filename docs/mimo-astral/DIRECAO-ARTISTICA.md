# Direção artística registrada — Mimo Astral

## Implementação 16 — resultados personalizados

Foi localizada a prancha `Relatório Mimo Astral_ Seu Universo nas Estrelas-4.png`, com páginas editoriais e cartões centrais de Sol/Lua/Ascendente. Ela é uma referência de hierarquia e vocabulário visual, não um mockup web responsivo; o PDF permanece fora do escopo. Os resultados adotam cards cósmicos escuros com moldura sutil dourada, artes oficiais sem corte, tipografia local e superfícies claras para o resumo. As cores dos signos entram como acentos subordinados à paleta Astral.

Cada arte única fica em área própria com `object-fit: contain`; listas de signos possíveis recebem miniaturas explicitamente rotuladas como incertas. O Ascendente sem resultado não ganha ilustração substituta e mantém o glifo textual `ASC`. Detalhes simbólicos adicionais usam disclosure nativo de teclado. Não há controle de compartilhamento ainda; os cards têm marcadores estruturais para futura composição de artes, sem expor ações inativas. Aprovação da composição web e das capturas continua pendente.

Este registro descreve a direção presente nos mockups fornecidos. Ele prepara a próxima etapa e não implementa o layout, componentes ou animações.

## Sistema visual aprovado

| Token | Cor |
|---|---|
| Roxo cósmico profundo | `#21162F` |
| Lilás astral | `#C9AFE9` |
| Dourado lunar | `#DCC197` |
| Creme | `#FCF6EF` |

- Títulos e destaques editoriais: Young Serif.
- Texto de interface e leitura: Space Grotesk.
- Os arquivos WOFF2 e licenças OFL já estão localmente em `assets/fonts/`; não há chamada de fonte externa necessária nem duplicação para a área Astral.
- Sensação geral: mística, celeste e sofisticada, com contraste entre o fundo escuro e textos claros.

## Composição observada

- **Apresentação desktop:** moldura fina dourada; navegação no topo; título, subtítulo e chamada principal à esquerda; mandala zodiacal grande à direita; estrelas e nuvens cósmicas no fundo. O rodapé do mockup assina as duas marcas.
- **Página de signo:** nome e arquétipo em destaque, ilustração em posição dominante, seguida por dados de elemento/modalidade/regência e blocos de conteúdo. A prancha de Aquário mostra cards, frase em destaque e curiosidades.
- **Relatório editorial:** páginas verticais claras com filetes ornamentais, títulos serifados, pequenos glifos e cards roxos. A imagem é referência conceitual; não autoriza implementar PDF, que permanece fora do escopo.
- **Pôster social:** composição vertical centrada em uma arte zodiacal, moldura dourada, frase autoral e dados simbólicos. Só Aquário está representado.
- **Prancha de elementos:** reúne mandala, ícones, glifos, botões e ornamentos em uma única imagem achatada. Não é fonte de arquivos individuais nem será dividida nesta etapa.

## Hierarquia e espaçamento

Os mockups usam margens externas generosas, grupos de conteúdo separados por respiro, linhas douradas finas e cards delimitados por bordas claras. Títulos serifados estabelecem o ponto de entrada; subtítulos cursivos e frases têm destaque secundário; texto de leitura usa fonte sem serifa e largura mais contida. Os mockups são referências rasterizadas, então não permitem extrair medidas CSS exatas. Os espaçamentos numéricos devem ser definidos e testados na implementação visual.

## Elementos decorativos e movimento futuro

Estrelas e partículas, arcos orbitais, fases da Lua, linhas de constelação e folhagens aparecem incorporados ao fundo, às artes zodiacais e à prancha. A organização atual mantém os assets autônomos existentes como arquivos separados para suportar fundos e ilustrações de Sol/Lua. A mandala, os ícones de Ascendente, os botões e os ornamentos da prancha não são independentes; solicitar fontes separadas antes de animá-los. Nenhuma animação, cursor ou transição foi implementada.

## Responsividade e marcas

Não foi fornecido mockup mobile nem tela do formulário. O layout para telas estreitas deve ser validado com a proprietária na futura etapa, sem inferir dimensões a partir de imagens desktop.

Os logos avulsos são preservados byte a byte: Mimo Digital em lótus e magenta/creme; selo do Vira Mato em folhas, verde-escuro. O mockup da homepage apresenta símbolo estelar e raposa, que não estão disponíveis como arquivos isolados. Confirmar a variante visual antes de posicionar marcas na página; não recortar os símbolos da captura.

## Implementação 14 — capa aplicada

A capa segue a composição horizontal do mockup desktop: identificação e chamada à esquerda, círculo zodiacal à direita, fundo galáctico e moldura dourada fina. O cabeçalho combina o logotipo oficial da Mimo Digital com nome/subtítulo Astral e navegação funcional. A versão responsiva estreita empilha texto, mandala e conceitos; é uma adaptação inicial, pois não há mockup mobile.

O círculo zodiacal é um SVG geométrico criado nesta implementação com divisões, filetes, pontos e os doze glifos. Ele não foi extraído da prancha nem é uma arte independente entregue/aprovada pela direção artística; o centro recebe as artes locais oficiais do Sol e da Lua. A imagem mantém a mandala separada do fundo. O símbolo de Ascendente na breve apresentação é tipográfico (`ASC`) e não uma ilustração definitiva.

Foram aplicados os tokens aprovados e fontes locais Young Serif/Space Grotesk. A capa apresenta os textos de identificação aprovados, o aviso de privacidade e as descrições simbólicas de Sol, Lua e Ascendente. O rodapé usa as duas marcas oficiais sem recoloração, URLs públicas verificadas da loja e do estúdio, créditos e aviso obrigatório. As cores/tipografia são escopadas à página principal; páginas de signo ficam fora do redesenho desta etapa.

As animações seguem reservadas para a Implementação 18. Nesta etapa há apenas rolagem suave e uma transição discreta no botão, desativadas via `prefers-reduced-motion`.

## Implementação 15 — calculadora

Não foi encontrado mockup da calculadora. A seção foi desenhada como continuação da identidade já aprovada: superfície creme de baixo contraste visual com o fundo roxo da capa, filetes dourados finos, acentos lilás, títulos Young Serif e campos Space Grotesk. Hierarquia direta: título/subtítulo, aviso de privacidade, data e hora em colunas, opção de hora desconhecida e localização. Campos de localização manual e cidade ficam em fluxo responsivo; no celular os controles se empilham.

Os ornamentos se limitam a um filete e um pequeno glifo decorativo. Cor, texto, labels, foco, seleção, erros e estados de carregamento apoiam a leitura. Não foram adicionados ícones ilustrados ou animações de revelação. A busca local continua no seletor existente, e o aviso de hora desconhecida aparece junto à caixa marcada.

A estilização preserva a estrutura da seção Resultados. Links de resultado receberam apenas cor escura para legibilidade sobre a superfície clara; não houve redesenho de cards ou mudança no conteúdo. Horários ambíguos seguem expostos em opções UTC independentes, sem escolha automática ou novo controle de seleção.
