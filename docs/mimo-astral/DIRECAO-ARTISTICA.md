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

## Implementação 16C — hierarquia tipográfica atualizada

Esta seção substitui as escolhas tipográficas anteriores das etapas 14–16 para a identidade atual do Mimo Astral. A hierarquia de aplicação é:

| Família local | Uso |
|---|---|
| Henny Penny | Títulos principais, títulos de capítulos e nomes dos signos |
| Princess Sofia | Subtítulos poéticos, frases autorais e citações |
| Bellefair | Textos editoriais, apresentações e interpretações astrais |
| Space Grotesk | Formulários, botões, navegação, informação técnica e footer |

Os arquivos WOFF2 latin e cópias integrais das licenças SIL Open Font License 1.1 estão em `assets/fonts/`. Henny Penny e Princess Sofia declaram nomes reservados; os arquivos são distribuídos originais, sem modificação, mantendo os nomes e avisos. A OFL autoriza embedding e redistribuição com o software, desde que o aviso e a licença acompanhem cada cópia. O build local inclui as fontes e licenças na allowlist. Referências oficiais: Google Fonts [`hennypenny/OFL.txt`](https://github.com/google/fonts/blob/main/ofl/hennypenny/OFL.txt), [`princesssofia/OFL.txt`](https://github.com/google/fonts/blob/main/ofl/princesssofia/OFL.txt) e [`bellefair/OFL.txt`](https://github.com/google/fonts/blob/main/ofl/bellefair/OFL.txt).

Os tokens CSS da experiência definem famílias com fallbacks serifados ou cursivos adequados. Tamanhos de títulos, subtítulos e nomes dos signos usam `clamp()`; formulários, navegação e footer mantêm Space Grotesk. A aplicação abrange capa, calculadora, resultados, Grimório, índice zodiacal e doze páginas de signos. Todos os seletores permanecem restritos às páginas Astral; nenhuma regra tipográfica é aplicada à loja principal. As logos oficiais permanecem como imagens locais sem alterações.

## Auditoria de legibilidade e responsividade — Correção visual 07

A hierarquia 16C foi preservada. A revisão CV07 calibra as regras da calculadora, da Revelação e do Grimório dentro da paleta aprovada: dourado sobre creme usa `#70552E` (6,46:1) e texto corrido sobre creme usa `#33283D` (12,94:1). Para fundos escuros, textos informativos permanecem creme; o dourado claro `#DCC197` (1,61:1 sobre creme) não é usado como texto informativo sobre superfícies claras. Formulários usam Space Grotesk com labels/controles de pelo menos 16px, textos auxiliares de 14px e foco visível. O capítulo dinâmico do Grimório possui heading nível 2 subordinado ao heading da etapa; ao alternar etapas, o heading ativo recebe nível 1.

Telas estreitas refluem a identificação do cabeçalho, navegação, capas e controles sem depender de zoom artificial. Títulos internos mantêm Young Serif e os textos de leitura Bellefair/Princess Sofia segundo a hierarquia revisada no Refinamento Artístico 01. A tela equivalente a 320px com viewport CSS de 160px é limitada pelo ajuste mínimo de viewport do Chrome headless e deve ser validada também no navegador de aprovação.

## Refinamento artístico 01 — hierarquia tipográfica revisada

| Fonte | Uso aprovado |
|---|---|
| Henny Penny | Exclusivamente o título principal **Mimo Astral** na capa |
| Princess Sofia | Subtítulo poético da capa e pequenos detalhes decorativos |
| Young Serif | Títulos internos, calculadora, resultados, nomes dos signos, biblioteca zodiacal e Grimório |
| Bellefair | Textos editoriais, interpretações e frases autorais em itálico |
| Space Grotesk | Formulários, botões, navegação, dados técnicos e footer |

A composição do título e do subtítulo da capa permanece preservada. Os títulos da calculadora, Revelação e Grimório usam Young Serif em roxo profundo, pesos regulares e quebra equilibrada; frases das cartas, do Grimório e das páginas zodiacais usam Bellefair itálico em tamanho editorial e altura de linha confortável. Não comprimir textos nem forçar uma linha para encaixe. A ação principal utiliza preenchimento dourado e texto escuro; ações secundárias permanecem contornadas ou textuais, preservando o foco visível e o contraste AA da CV07. Fontes são servidas localmente em WOFF2 com licenças OFL preservadas.

## Refinamento final 02 — recursos gráficos oficiais integrados

O pacote fornecido foi inventariado por arquivo, dimensão, formato e SHA-256. As 115 imagens ocupam 106,5 MiB. O acervo contém fundos de etapa, elementos ornamentais, ícones independentes, símbolos e constelações, doze ilustrações zodiacais, logos e referências rasterizadas. Quatro grupos foram identificados como duplicatas exatas; as cópias continuam preservadas nas referências e não são duplicadas na saída pública.

A capa utiliza o fundo oficial Nebulosa Violeta, sua variante mobile, a mandala zodiacal original, a estrela celestial e o divisor radiante. A calculadora troca para Noite Mística por estado de navegação, com variante mobile, cantoneira, Lua dourada, calendário, horário, localização e informação. A Revelação e o Grimório usam Céu Azul com imagens responsivas próprias. O Grimório apresenta a ilustração, símbolo, constelação e divisor do signo somente quando a posição está confirmada; não apresenta a arte de outro signo como substituta.

Os resultados mostram os ícones oficiais de Sol, Lua e Ascendente, além dos símbolos zodiacais, elementos, modalidades, compartilhar e novo cálculo. A biblioteca zodiacal e as doze páginas individuais recebem ilustração, símbolo, constelação, elemento e modalidade. As páginas de signos também exibem o ícone da regência tradicional documentada, identificado como referência simbólica e explicitamente separado de posições planetárias calculadas.

O footer das páginas Astral usa os logos oficiais dourados de Mimo Digital e Vira Mato sobre roxo profundo, com o selo dourado do Instagram no link Mimo Digital. A logo Vira Mato mantém o link para o perfil oficial. O favicon oficial dourado foi integrado. Os arquivos de referência, mockups e pranchas não são publicados. A loja principal e seus logos/footer não foram alterados.

As cópias de produção são otimizadas localmente em WebP qualidade 0,92, com transparência preservada quando presente; o favicon permanece PNG. Os originais continuam intactos na área de referência. O manifesto v2 registra origem, finalidade, categoria, dimensões, formato, tamanho, hash, transparência, alternativa textual e associações por signo, etapa, ícone, ornamento e marca. O build aceita apenas os caminhos explicitamente catalogados no manifesto.

Os fundos são aplicados ao elemento body conforme a etapa ativa e o breakpoint; etapas ocultas não recebem URLs de fundo. Ilustrações secundárias usam carregamento lazy. O aviso de privacidade e o aviso científico completo foram preservados em todos os footers Astral.

A lista completa dos 115 originais, suas finalidades, dimensões, destino/ausência de uso e cópias otimizadas está em INVENTARIO-ASSETS.md. Capturas locais do estado anterior e das telas atualizadas acompanham docs/mimo-astral/evidencias/refinamento-final-02/. Não foi realizado merge nem deploy.

## Refinamento final 03 — consistência institucional e acabamento

O cabeçalho e o rodapé usam a mesma estrutura visual na capa, calculadora, resultados, Grimório, biblioteca zodiacal e páginas individuais. O cabeçalho mantém a identificação Mimo Astral, contexto da página, acesso à biblioteca e retorno à loja. O rodapé usa fundo `#21162F`, logos oficiais douradas, links oficiais do Instagram das duas marcas e o divisor ornamental dourado em escala discreta. Links e créditos usam Space Grotesk em 14–16 px; os créditos permanecem exatamente `© 2026 Carolina Garcez | Desenvolvido por Vira Mato — Estúdio Criativo.`. O aviso científico completo foi mantido.

A política principal `/privacidade` não contempla o processamento local do Mimo Astral. O link permanece acessível no footer enquanto essa cobertura é uma pendência registrada em ARQUITETURA.md. A nota de processamento local está junto à calculadora; não é repetida no rodapé.
### Implementação 18 — movimento e atmosfera

Movimento ornamental restrito à capa do Mimo Astral: a mandala original gira lentamente (110 s), a lua oficial flutua com amplitude de 11 px e estrelas discretas variam de brilho sem flashes. O cursor usa a estrela dourada aprovada e mantém o cursor nativo. O rastro é pequeno, limitado e removido após a animação. A sequência de entrada revela primeiro a estrutura e depois as cartas, sem atrasar o conteúdo ou mudar o significado das posições. O usuário pode desligar os efeitos; `prefers-reduced-motion` desliga animações. Evitar intensidade ou velocidade além destes parâmetros na revisão visual.
### Implementação 19 — artes sociais personalizadas

As artes preservam a tipografia e paleta locais: Henny Penny assina Mimo Astral, Young Serif identifica signos e títulos, Bellefair acolhe a frase do Sol, Space Grotesk apresenta rótulos. Universo Místico usa a nebulosa e mandala locais; Grimório Celestial traz papel creme e ramos dourados; Céu Cósmico combina azul profundo, ilustrações e constelações oficiais. Os layouts Stories/Feed mantêm molduras e áreas de respiro sem URL/QR. A composição privilegia signos confirmados; incertezas nunca são promovidas a certezas.
# Revisão integrada final

Identidade das implementações 18/19 preservada nesta auditoria. O roteiro visual agora distingue ícones posicionais das ilustrações zodiacais e reconhece que frases autorais devem ser omitidas quando o Sol não está confirmado. Ver evidências de viewport e axe-core em `evidencias/auditoria-refinamento-final/`. A leitura visual humana continua pendente; nenhum resultado automático substitui essa aprovação.
