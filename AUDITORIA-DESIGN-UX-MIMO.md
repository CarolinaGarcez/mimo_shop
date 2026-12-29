# AUDITORIA DE DESIGN, UI E UX — MIMO DIGITAL

**Data:** 28/12/2026  
**Repositório:** `mimo_shop`  
**Branch:** `main`  
**HEAD auditado:** `f575cf51e3b90bbd121422a243c4dd6db5ff594c`  
**Estado do working tree:** sujo antes desta auditoria; continha alterações não commitadas das implementações 31–34 em build, QA, Mimo Astral, catálogo e templates, além da atualização do relatório consolidado. Esta auditoria criou somente este arquivo.  
**Build auditado:** saída local `public/`, gerada pelo build oficial em 28/12/2026: 537 arquivos allowlisted (553 arquivos na árvore publicada), com 16 páginas individuais de produto. Não houve deploy.

## Resumo executivo

O projeto tem direção autoral reconhecível. A loja mistura creme, ameixa e rosa, ilustrações e mockups próprios, enquanto o Mimo Astral assume um universo escuro, dourado e editorial. As duas frentes têm personalidade, e a ponte entre elas é clara. Em desktop, a home, o catálogo e a página de produto apresentam boa hierarquia e materiais visuais convincentes. O Astral é o sistema visual mais distintivo do conjunto.

A maturidade é desigual. A evidência de capturas a 390 px mostra conteúdo cortado à direita na faixa de aviso e em áreas textuais/controles da home, catálogo, página de produto e Mimo Astral. A estrutura de tokens existe, mas convive com valores locais e uma folha astral muito extensa, com regras e camadas de sobrescrita. As páginas individuais também dependem de uma ficha técnica mais completa: o catálogo publicado atual não preenche `technicalDetails` e há variação no conteúdo de previews e itens incluídos.

**Parecer de design:** identidade autoral madura, com revisão responsiva prioritária. Não há evidência que justifique um redesign geral. A próxima rodada indicada é manutenção focada em recortes mobile, consistência de informação comercial e redução da fragilidade das camadas CSS.

**Parecer de UX:** experiência clara para descoberta em desktop, porém ainda não madura para aprovação plena em mobile. Filtros e ordenação, teclado/foco manual e zoom real de 200% não foram validados nesta auditoria.

## Escopo e método

Auditei o build gerado em `public/`, a fonte de catálogo e signos, os templates e folhas CSS/JS relacionados. Revisei capturas Chromium de viewport 1440×1000 e 390×844 para home, catálogo, produto representativo, portal Astral, biblioteca dos signos, Áries e privacidade. As capturas foram mantidas fora do repositório em `%TEMP%\mimo-design-audit-34` (14 arquivos PNG: sete rotas × desktop/mobile).

Também considerei a evidência automatizada existente da Implementação 34: build oficial, 114 testes astronômicos, axe-core 4.14.1 nos estados Astral e fluxos de calculadora, revelação, Grimório e exportação PNG. Axe zero não substitui inspeção manual. Não fiz compra, não enviei formulário e não li PDFs comerciais.

A matriz completa de nove larguras não foi executada nesta auditoria. As afirmações de layout abaixo se limitam às capturas nomeadas e à leitura do CSS. Nenhuma imagem de evidência foi copiada para este relatório; os nomes e a pasta temporária estão listados em “Capturas”.

## Inventário visual e de produto

### Rotas no build

- Home `/` e catálogo `/catalogo`.
- Dezesseis páginas de produtos publicados em `/produtos/<id>/`.
- Mimo Astral `/mimo-astral/`.
- Biblioteca `/mimo-astral/signos/` e doze páginas individuais: Áries, Touro, Gêmeos, Câncer, Leão, Virgem, Libra, Escorpião, Sagitário, Capricórnio, Aquário e Peixes.
- Institucionais: `/privacidade`, `/termos`, `/entrega-digital`, `/contato`; página 404.
- O cadastro Minha Vida em Ordem permanece rascunho sem página pública. A allowlist exclui diretórios internos, materiais de QA, documentos privados e artefatos de trabalho.

### Templates, assets e estados

- A loja usa `src/css/tokens.css`, `src/css/styles.css` e `src/css/homepage-v2.css`, scripts de dados de produto/catálogo/carrossel e um template compartilhado de produto. A marca emprega Space Grotesk e Young Serif com ilustração de logo em rosa/ameixa.
- O Astral usa `src/css/astral/mimo-astral.css`, `mimo-astral-bootstrap.js`, `mimo-astral-page.js`, serviços astronômicos e de cidade, imagens celestes/ilustrações dos signos e fontes Space Grotesk, Henny Penny, Princess Sofia, Bellefair e Young Serif.
- Estados relevantes: foco/hover/disabled, filtros vazios e aplicados, modal de prévia de produto, slides do carrossel e pausa, calculadora inválida, conhecida e desconhecida, revelação com efeitos/redução de movimento, sete páginas do Grimório, compartilhamento e download PNG.
- A saída tem 16 produtos publicados, todos com imagem principal, preço e link de checkout no cadastro; não significa que preço ou disponibilidade nos checkouts externos foram confirmados. O rascunho tem preço cadastrado, mas sem imagem, sem previews e com compra desabilitada.

## Notas gerais por marca

A escala usa 0–10. As notas avaliam o material efetivamente observado, não intenção futura. A nota de responsividade reflete as capturas 390/1440 e os limites de cobertura descritos; não certifica toda a matriz.

| Critério | Mimo Digital | Mimo Astral | Fundamentação resumida |
|---|---:|---:|---|
| Identidade visual | 8,1 | 8,7 | Sistemas cromáticos e ilustrações distinguíveis; Astral tem assinatura celeste particularmente forte. |
| Originalidade | 7,8 | 8,6 | Loja combina repertório autoral, colagem e produtos próprios; Astral constrói metáfora visual completa, além de um tema de cores. |
| Direção de arte | 8,0 | 8,8 | Boa direção de mockups e ambiente. Astral integra fundo, mandala, símbolos e arte editorial. |
| Tipografia | 7,5 | 7,4 | Display expressiva e adequada à marca; títulos longos e fontes ornamentais exigem mais contenção, sobretudo em telas estreitas. |
| Composição | 7,7 | 7,8 | Desktop equilibrado; evidência mobile indica corte lateral e perde a composição. |
| Hierarquia visual | 7,7 | 7,6 | Chamadas principais e preços aparecem com clareza; páginas densas e tipografia grande competem em alguns estados. |
| Consistência | 7,6 | 8,0 | Loja mantém um sistema coerente com variações de campanha; Astral é consistente entre portal, biblioteca e página de signo. |
| Qualidade das imagens | 8,2 | 8,8 | Mockups de leitura rápida e ilustrações astrais de forte impacto. Não foi inspecionado visualmente cada asset comercial. |
| UI | 7,5 | 7,8 | Componentes reconhecíveis e controles nomeados; recortes mobile enfraquecem a interação observada. |
| UX | 6,9 | 7,2 | Fluxos têm intenção clara, mas descoberta/interação mobile precisa de validação e correção. |
| Usabilidade | 6,8 | 6,9 | Conteúdo e botões principais são fáceis de localizar em desktop; filtros, teclado, foco e zoom não tiveram validação manual completa. |
| Acessibilidade | 7,2 | 7,7 | Evidência axe do Astral sem violações; axe não avalia totalmente clipping, teclado real, zoom nem leitor de tela. Não há matriz axe atual de toda a loja nesta auditoria. |
| Responsividade | 6,0 | 5,9 | Capturas a 390 px exibem cortes em conteúdo. Faltam as outras sete larguras e zoom real. |
| Animações | 7,0 | 7,4 | Movimento apoia a narrativa; a matriz funcional atual do carrossel não foi executada nesta etapa. |
| Experiência emocional | 8,1 | 8,7 | A loja comunica acolhimento e presente; Astral oferece progressão e ritual próprios. |
| Manutenção do design system | 6,0 | 5,4 | Tokens são uma base útil, mas há muitas regras locais, breakpoints e sobrescritas; a folha Astral passa de 2.800 linhas. |
| **Design geral** | **7,6** | **7,9** | Média editorial dos critérios observados, com responsividade e manutenção pesando contra a aprovação. |
| **UX geral** | **6,8** | **7,0** | A experiência está estruturada; evidência mobile e validação manual incompletas impedem nota maior. |

## Home Mimo Digital — leitura por seção

| Seção | Nota | Avaliação |
|---|---:|---|
| Cabeçalho | 8,0 | Logo legível, navegação agrupada por intenção e CTA de loja. No recorte mobile a marca permanece reconhecível, mas a faixa superior de aviso e chamadas mostram corte à direita. |
| Menu | 7,4 | Rótulos simples (“Produtos”, “Categorias”, “Lançamentos”, “Sobre a Mimo”). A captura não prova comportamento por teclado, menu aberto ou tratamento de foco. |
| Banner principal | 8,5 desktop / 6,0 mobile | Composição de texto e mockups comunica rapidamente a proposta. Em desktop há equilíbrio de massa; a captura de 390 px mostra CTA e linha de aviso próximos da borda/cortados, além de imagem parcialmente fora da área visível. |
| Letreiro animado | 7,0 | Ajuda a criar ritmo e personalidade; depende de duração/pausa para não competir com o conteúdo. O estado não foi capturado nem testado nesta rodada; redução de movimento da homepage não foi atestada aqui. |
| Carrossel de lançamentos/campanhas | 7,0 (evidência parcial) | O componente reserva papel importante para produtos e campanhas. A matriz de carrossel não concluiu por bloqueio da rota fixture; não atribuo nota de funcionamento nem confirmo autoplay nesta auditoria. |
| Banner Mimo Astral | 8,0 | Faz ponte entre marcas com um destino reconhecível; avaliar a transição de fundo no scroll real requer captura mais ampla. |
| Transições de fundos | 7,2 | Paleta e motivos da marca sustentam a mudança de seção, mas as transições podem acumular texturas e bordas no fluxo longo. |
| Categorias | 7,8 | A taxonomia cobre cartões, livros e organização; chamadas ilustradas ajudam a exploração. Não testei cada destino nesta rodada. |
| Escolhidos com carinho | 7,6 | Área útil para curadoria, mas precisa continuar claramente distinta do catálogo e da campanha para evitar repetição. |
| Cards de produto | 7,5 | Mockups fortes e preços legíveis em desktop; a quarta coluna pode conter bastante conteúdo e reduz espaço de título. Alt text e estados precisam validação item a item. |
| Personalizados | 7,8 | Selo e CTA dão visibilidade a um serviço diferenciado. Processo, prazo e expectativa devem ser fáceis de encontrar na jornada. |
| Apresentação da Carol | 7,5 | O componente humaniza o estúdio e dá contexto autoral. Avaliação visual completa e conteúdo em mobile não foram capturados. |
| Cartinhas do Ateliê | 7,4 | Traz uma camada editorial/afetiva coerente; é secundária e pode alongar a página se a hierarquia entre conteúdo e compra não estiver controlada. |
| Rodapé | 7,2 | Reúne produto, contato e políticas; volume de links tende a ser denso. Captura de rodapé não feita para a loja nesta etapa. |

**Evidência visual:** `home-desktop.png` e `home-mobile.png`. No desktop, a composição tipográfica tem personalidade e o produto central da colagem é claro. No mobile, texto de aviso superior e partes das CTAs chegam ao limite direito, e a colagem ocupa uma área longa abaixo da dobra. Classifico como achado visual da captura 390 px, ainda sem varredura dos nove breakpoints.

## Catálogo

**Nota: 7,0.** Em desktop, o painel de busca/filtros está separado dos cards, aproveita a largura e apresenta contagem, ordenação e limpeza sem competir com o título. A grade de quatro colunas dá boa presença aos mockups. A imagem com área interna mais vazia mostra que a proporção uniforme não garante preenchimento visual uniforme em todos os assets.

Em 390 px, os chips de categoria formam uma linha que continua além do viewport e a captura corta controles/conteúdo à direita. Busca e ordenação parecem dimensionadas para largura maior do que a disponível. Isso reduz descoberta e pode esconder alternativas. Não foi executada interação de busca, filtro, ordenação ou estado vazio nesta auditoria; a evidência é visual.

O build inclui 16 produtos publicados: quatro cartões, cinco livros de colorir, três calendários-pôster, dois calendários de mesa e dois planners. “Minha Vida em Ordem” não aparece porque é rascunho. Os 17 registros da fonte estão preservados. Preços são dados declarados, não conferência externa.

## Páginas individuais de produto

**Template: nota 7,4.** A captura de Planner Semanal em desktop tem imagem dominante, breadcrumb, nome, descrição, disponibilidade, preço e CTA em sequência adequada. A ficha técnica e o conteúdo do arquivo ficam abaixo da dobra, e os dados atuais têm pouca padronização. Em mobile, o breadcrumb e o título longo aparecem cortados à direita na captura de 390 px. Essa observação precisa ser tratada antes de considerar o template aprovado para telas estreitas.

Os scores abaixo avaliam completude de apresentação no build: imagem, previews, descrição, itens incluídos e campos estruturados. Não são auditorias editoriais de cada arquivo fonte comercial e não usam PDFs. O mesmo template visual é compartilhado; assim, diferenças decorrem principalmente do cadastro e do conteúdo observado.

| Página / produto | Nota | Evidência específica |
|---|---:|---|
| `natal-em-aquarela` — Kit Natal em Aquarela | 7,6 | Imagem, uma prévia e descrição cadastradas; ficha técnica estruturada ausente. |
| `os-biscoitos` — Kit Natal Biscoitinhos | 7,6 | Imagem, uma prévia e descrição; ficha técnica estruturada ausente. |
| `kit-13` — Kit Natal 13 Esperança | 7,0 | Imagem e descrição; nenhuma prévia no cadastro. |
| `a-luz-do-primeiro-natal` — A Luz do Primeiro Natal | 7,6 | Imagem, uma prévia e descrição; ficha técnica estruturada ausente. |
| `mulheres-tecnologia` — Mulheres que Coloriram a Tecnologia | 7,1 | Imagem e descrição; duas linhas incluídas, sem prévia registrada. |
| `jardim-cosmico` — Jardim Cósmico | 7,7 | Imagem, prévia e cinco itens de conteúdo; ficha técnica estruturada ausente. |
| `natal-das-pequenas-coisas` — O Natal das Pequenas Coisas | 7,3 | Imagem, prévia e dois itens; ficha técnica estruturada ausente. |
| `calendario-poster-2027-brasilidades` — Calendário Pôster Brasilidades | 7,0 | Imagem e cinco itens; sem prévia cadastrada e sem ficha técnica estruturada. |
| `calendario-poster-2027-alma-praiana` — Calendário Pôster Alma Praiana | 7,0 | Imagem e cinco itens; sem prévia cadastrada e sem ficha técnica estruturada. |
| `calendario-poster-2027-universo-mistico` — Calendário Pôster Universo Místico | 7,0 | Imagem e cinco itens; sem prévia cadastrada e sem ficha técnica estruturada. |
| `a-sementinha-que-nao-tinha-pressa` — A Sementinha que Não Tinha Pressa | 7,0 | Imagem, descrição e quatro itens; ficha técnica estruturada ausente. |
| `planner-de-mesa-essencial` — Planner de Mesa Essencial | 7,1 | Imagem, descrição e três itens; sem preview cadastrado. |
| `calendario-mesa-2027-universo-mistico` — Calendário de Mesa Universo Místico | 7,2 | Imagem, descrição e cinco itens; sem preview cadastrado. |
| `calendario-mesa-2027-alma-praiana` — Calendário de Mesa Alma Praiana | 6,7 | Imagem e descrição; nenhum item incluído informado no cadastro atual. |
| `planner-semanal-mimo-organiza` — Planner Semanal | 7,3 | Mockup principal forte e descrição clara; sem preview adicional estruturado. |
| `mimo-astral-livro-de-colorir` — Mimo Astral | 7,6 | Imagem e dez itens de conteúdo; sem preview adicional estruturado. |

### Páginas institucionais

| Página | Nota | Avaliação |
|---|---:|---|
| Privacidade | 7,5 | Hierarquia de título/índice/seções ajuda leitura e consulta. A maturidade do texto sobre tratamento de fotos depende da confirmação operacional da proprietária; não avalio adequação jurídica. |
| Termos de Uso | 7,4 | Sumário e seções numeradas dão referência; a densidade jurídica torna a leitura menos leve. |
| Entrega Digital | 7,7 | Fluxo numerado compra→acesso→download é fácil de entender; links com produto ajudam prevenção de dúvida. |
| Contato | 7,8 | Chamada clara, opções e FAQ aproximam atendimento e encomenda. Não foi testado o envio de contato. |
| 404 | 7,3 | A mensagem orienta que a página não existe, mas a eficácia depende das rotas de retorno e da composição capturada, não revisadas em viewport nesta rodada. |

## Mimo Astral — avaliação independente

**Portal: 8,4.** A mandala é memorável, tem boa escala em desktop e concentra a assinatura visual. Fundo noturno e dourado sustenta a promessa. O conjunto de fontes dá atmosfera, porém o número de famílias ornamentais pode prejudicar leitura em textos extensos. A captura mobile de 390 px mostra título, parágrafos e controles cortados na lateral; o desktop é composto e legível.

**Calculadora: 7,4.** A progressão tem títulos de etapa, campos rotulados, instrução para horário desconhecido e localização avançada. Isso reduz incerteza sem encher o portal inicial de campos. Estados de validação e não confirmação são importantes e foram exercitados funcionalmente na implementação anterior; a inspeção manual de conforto, foco real, leitor de tela e zoom não foi concluída.

**Revelação: 8,2.** Os três glifos e as imagens zodiacais oferecem impacto emocional e diferenciação. A hierarquia posição→arte→signo→interpretação é compreensível. Desktop está equilibrado na captura de estado completo. O mobile mantém sequência de leitura, mas exige espaço vertical e tem corte lateral na navegação/cabeçalho; não atribuo aprovação responsiva.

**Grimório: 8,0.** Sete páginas, ilustração e texto dão sensação de livro personalizado; setas/progresso indicam posição. Teste automatizado anterior percorreu ida/volta, mas avaliação de conforto editorial de cada página não foi feita com leitura humana completa. Movimento e textos decorativos precisam continuar subordinados à leitura, especialmente em mobile.

**Compartilhamento: 7,8.** Prévia, PNG, legenda, opção nativa e retorno dão alternativa funcional. Arte produzida localmente e sem data/local de nascimento é uma decisão de UX e privacidade forte. A interface nativa deve ser julgada pelo comportamento da plataforma; este relatório não interpreta sua janela como defeito do site.

**Biblioteca: 7,9.** Doze cartas dão unidade e um caminho de exploração direto. As ilustrações apoiam reconhecimento, mas a captura mobile indica corte lateral do título/cabeçalho e de parte da composição. As doze rotas têm template consistente; distinção individual está nas ilustrações, frases e atributos.

### Notas individuais dos signos

As notas são de página gerada (conteúdo cadastrado + template compartilhado); apenas Áries teve captura visual nesta auditoria. As outras 11 rotas foram confirmadas no build e na evidência funcional/axe da rodada anterior, mas não tiveram captura individual aqui. Não atribuo essas notas como aprovação visual independente de cada ilustração.

| Signo | Nota | Elemento de personalidade observado |
|---|---:|---|
| Áries | 7,8 | Chama/início, cardinal e retrato de carneiro; página capturada. Letra capitular e frase manuscrita diminuem legibilidade em trechos. |
| Touro | 7,5 | Continuidade, terra e cuidado; frase e atributos distinguem a leitura. |
| Gêmeos | 7,5 | Ideias, perguntas e circulação; conteúdo mantém coerência com Ar/Mutável. |
| Câncer | 7,6 | Memória, pertencimento e marés; metáfora acolhedora. |
| Leão | 7,6 | Criação e expressão solar; linguagem própria, sem romper o template. |
| Virgem | 7,6 | Discernimento e atenção aos detalhes; bom encaixe editorial para o arquétipo. |
| Libra | 7,5 | Relações, perspectivas e equilíbrio dinâmico; abordagem menos estereotipada. |
| Escorpião | 7,7 | Profundidade e transformação; diferenciação temática forte. |
| Sagitário | 7,5 | Busca de sentido e horizonte; narrativa coerente com movimento e liberdade. |
| Capricórnio | 7,6 | Estrutura e construção ao longo do tempo; boa correspondência entre atributos e frase. |
| Aquário | 7,5 | Imaginação coletiva e alternativas de vida; boa individualização textual. |
| Peixes | 7,5 | Sonho, marés e compaixão; identidade poética consistente. |

## Design system e arquitetura visual

**Nota: 5,7.** `tokens.css` oferece cores, tipografia, espaços, raios, sombra e container; a base é útil. Contudo, `homepage-v2.css` redefine uma paleta local, e `mimo-astral.css` contém mais de 2.800 linhas e centenas de declarações específicas, sucessões de breakpoints e regras de acabamento tardias. Há fontes repetidas e uso pontual de `!important`, sinais de que a identidade é mantida por camadas de exceção em vez de um mapa visual consolidado.

Isto não torna o design visual ruim: boa parte das exceções sustenta fidelidade aprovada, especialmente no Astral. O risco é regressão e custo de ajuste em 2027. Recomendação P2 é inventariar regras realmente ativas e unificar tokens por marca sem nivelar as identidades. Não é uma recomendação de redesign.

Padrões de foco existem em áreas do Astral e estão documentados no CSS. A cobertura não foi lida exaustivamente em todos os componentes nem exercitada manualmente. Em cores, ameixa/creme e dourado/noite funcionam visualmente nos exemplos; estados desabilitados e textos pequenos precisam uma verificação de contraste calculada, não só julgamento de captura.

## Jornadas simuladas

| Jornada | O que funciona | Fricção / risco observado |
|---|---|---|
| Primeira visita | Banner define o que a loja vende e indica “Ver produtos”/“Quero personalizar”. | Aviso e chamadas cortados em viewport mobile capturado podem reduzir compreensão e ação. |
| Procurar planner | Catálogo tem filtro “Planners e organização”, busca e ordenação; dois planners publicados. | O terceiro planner é rascunho e não aparece; chips e campo parecem ultrapassar a largura de 390 px. |
| Procurar presente digital | Categorias e mockups orientam o tipo de arquivo. | A pessoa precisa abrir detalhes para entender formato, quantidade e impressão; dados de ficha não têm uniformidade. |
| Livro de colorir | Cards mostram arte forte; descrição e conteúdo aparecem na página do produto. | Várias páginas não têm previews cadastrados, apesar de compra habilitada. |
| Chegada direta ao produto | Breadcrumb, mockup, estado, preço e CTA aparecem no hero. | Breadcrumb e heading são longos; na captura mobile, parte deles fica cortada. |
| Usar calculadora Astral | CTA abre fluxo progressivo; opção de horário desconhecido e local manual dão contexto. | A superfície mobile mostra corte lateral; teclado/foco, zoom real e leitor de tela não foram conferidos. |
| Compartilhar resultado | PNG/legenda e alternativa nativa estão disponíveis sem incluir dados de nascimento na arte. | Variação de suporte do sistema deve ser comunicada com precisão; não promete publicação automática. |
| Encomendar personalizado | CTA e contato estão visíveis na hierarquia da loja. | A jornada completa de briefing, prazos e envio não foi testada; confirmar o que o botão comunica antes de concluir. |

## Acessibilidade e usabilidade: evidência separada

- **Automatizado:** axe-core 4.14.1 não encontrou violações nos 18 estados Astral da Implementação 34. A cobertura inclui portal/calculadora/revelação/Grimório/biblioteca e signos, com estados enumerados no arquivo `docs/mimo-astral/evidencias/auditoria-refinamento-final/axe-current.json`.
- **Funcional anteriormente verificado:** calculadora conhecida/desconhecida, fluxo de Grimório, diálogo e download PNG; redução de movimento em estados Astral. Não é prova de conformidade total.
- **Visual/manualmente pendente:** contraste de todo texto pequeno/disabled, navegação de teclado real em loja e Astral, anel de foco em todos os componentes, zoom real de 200%, leitor de tela e comportamento responsivo nas nove larguras.
- **Risco visual observado:** cortes à direita nas capturas mobile. axe não costuma detectar texto que permanece no DOM mas fica visualmente cortado.

## Cinco maiores acertos

1. A Mimo Digital tem paleta e direção de arte próprias; não se parece com a página padrão de um tema genérico.
2. Mockups e ilustrações tornam produtos diferentes reconhecíveis sem exigir leitura longa.
3. Mimo Astral transforma cálculo em jornada narrativa, em vez de só exibir dados.
4. A ponte entre marcas (Mimo Digital, Mimo Organiza, Mimo Astral e Vira Mato) é legível e mantém autonomia visual.
5. Dados locais, build allowlisted e estados privados sustentam uma separação clara entre material público e interno.

## Cinco principais problemas

1. **Mobile com conteúdo cortado nas capturas de 390 px**: home, catálogo, página de produto, portal e biblioteca/Áries exibem elementos que avançam para além da borda visível.
2. **Informação de produto inconsistente**: todos os 16 cadastros publicados estão sem `technicalDetails` estruturado; alguns não têm preview e um calendário não registra itens incluídos.
3. **Hierarquia pode ficar tipograficamente pesada**: títulos longos em display, fontes manuscritas e pequenas descrições competem em algumas composições.
4. **CSS de manutenção frágil**: tokens convivem com muitos ajustes locais e sobrescritas, elevando risco de quebra transversal.
5. **Cobertura de comportamento incompleta**: nesta auditoria, filtro/ordenação, campanha, teclado/foco e zoom não foram integralmente validados.

## Elementos a preservar

- Identidade ameixa/creme/rosa e a linguagem de colagem e mockup da Mimo Digital.
- Mandala, atmosfera noturna/dourada, ilustrações zodiacais autorais e arquitetura narrativa do Mimo Astral.
- Diferenciação visual de Mimo Organiza, Mimo Astral e Vira Mato dentro do ecossistema.
- Composição aprovada e conteúdo das doze páginas zodiacais, interpretações, cálculo e states de horário desconhecido.
- Privacidade local da revelação e alternativas de compartilhamento/download.

## Prioridades de recomendação

| Prioridade | Recomendação | Por que importa | Natureza |
|---|---|---|---|
| P0 | Nenhum bloqueio P0 de design foi confirmado nesta auditoria. | Não há evidência de falha que exija congelar o projeto por dano grave. | — |
| P1 | Corrigir e validar recortes em 390 px antes de aprovar mobile; depois executar exatamente as nove larguras. | Títulos, avisos, campos e controles precisam permanecer visíveis e operáveis. | Indispensável |
| P1 | Completar ficha e previews dos produtos conforme informação comercial confirmada; não inferir especificações. | A pessoa precisa saber o que compra e o que receberá. | Indispensável para a compra; depende da proprietária |
| P1 | Revalidar teclado, foco e zoom real de 200% na loja e Astral. | axe zero não substitui interação manual. | Indispensável para aprovação UX/acessibilidade |
| P2 | Concluir QA de filtro/ordenação e campanha em fixture servida fora da rota protegida. | Não há evidência suficiente da jornada de descoberta. | Indispensável para parecer funcional |
| P2 | Consolidar tokens e documentar regras efetivas/breakpoints sem remover tratamentos aprovados. | Reduz custo de manutenção e regressão em 2027. | Manutenção |
| P2 | Uniformizar breadcrumbs, limites de títulos e escala de texto em cards/páginas. | Reduz densidade e overflow para nomes extensos. | UX e manutenção |
| P3 | Ajustar detalhes decorativos de transição, ornamentos e ritmo de textos longos após estabilidade. | Polimento de preferência; não deve preceder os cortes e dados ausentes. | Estética opcional |

## Capturas e rastreabilidade

Capturas feitas para esta auditoria, temporárias e fora do repositório: `%TEMP%\mimo-design-audit-34\`.

- Home: [desktop](C:/Users/MARIACAROLINAGARCEZA/AppData/Local/Temp/mimo-design-audit-34/home-desktop.png), [mobile](C:/Users/MARIACAROLINAGARCEZA/AppData/Local/Temp/mimo-design-audit-34/home-mobile.png).
- Catálogo: [desktop](C:/Users/MARIACAROLINAGARCEZA/AppData/Local/Temp/mimo-design-audit-34/catalog-desktop.png), [mobile](C:/Users/MARIACAROLINAGARCEZA/AppData/Local/Temp/mimo-design-audit-34/catalog-mobile.png).
- Planner Semanal: [desktop](C:/Users/MARIACAROLINAGARCEZA/AppData/Local/Temp/mimo-design-audit-34/product-desktop.png), [mobile](C:/Users/MARIACAROLINAGARCEZA/AppData/Local/Temp/mimo-design-audit-34/product-mobile.png).
- Portal Astral: [desktop](C:/Users/MARIACAROLINAGARCEZA/AppData/Local/Temp/mimo-design-audit-34/astral-desktop.png), [mobile](C:/Users/MARIACAROLINAGARCEZA/AppData/Local/Temp/mimo-design-audit-34/astral-mobile.png).
- Biblioteca: [desktop](C:/Users/MARIACAROLINAGARCEZA/AppData/Local/Temp/mimo-design-audit-34/library-desktop.png), [mobile](C:/Users/MARIACAROLINAGARCEZA/AppData/Local/Temp/mimo-design-audit-34/library-mobile.png).
- Áries: [desktop](C:/Users/MARIACAROLINAGARCEZA/AppData/Local/Temp/mimo-design-audit-34/aries-desktop.png), [mobile](C:/Users/MARIACAROLINAGARCEZA/AppData/Local/Temp/mimo-design-audit-34/aries-mobile.png).
- Privacidade: [desktop](C:/Users/MARIACAROLINAGARCEZA/AppData/Local/Temp/mimo-design-audit-34/privacy-desktop.png), [mobile](C:/Users/MARIACAROLINAGARCEZA/AppData/Local/Temp/mimo-design-audit-34/privacy-mobile.png).
Capturas anteriores de estados Astral em `%TEMP%\mimo-17-1-final\` incluem `desktop-revelacao-completa.png`, `mobile-revelacao-completa.png`, páginas de Grimório, horário desconhecido e compartilhamento. Foram usadas como evidência de estado, não como screenshot representativo da capa.

## Parecer profissional final

- **Transmite profissionalismo?** Sim em desktop, sobretudo pela direção de arte consistente, qualidade de mockups e estrutura de produto. O corte mobile e a inconsistência de fichas impedem parecer de alta maturidade em todos os dispositivos.
- **Tem identidade própria?** Sim. A combinação de paleta, logo, colagem e linguagem de presente criativo distingue Mimo Digital; Astral possui diferencial visual forte.
- **É autoral ou template?** A direção e os assets são autorais; a estrutura de páginas usa padrões familiares de loja, o que é adequado. Não parece dependente de um template genérico sem edição.
- **Cinco acertos e cinco problemas:** detalhados acima.
- **O que deve ficar intocável?** Itens listados em “Elementos a preservar”, especialmente composição aprovada, mandala e identidade das marcas.
- **Melhorias indispensáveis:** resolver cortes mobile; completar dados visíveis de produto com dados confirmados; concluir teclado/foco/zoom e QA de descoberta.
- **Preferências estéticas:** ajustes de microtransição e ornamento são secundários.
- **Maduro para lançamento?** A direção de arte está madura em desktop; a aprovação visual/UX integral para lançamento fica pendente até verificar/corrigir os cortes mobile e cobrir interações não realizadas. Aprovação comercial e autorização de publicação são pareceres separados.
- **Novo redesign ou manutenção?** Manutenção focada. Não recomendo redesign geral nem alterações nas áreas já aprovadas.

**Limitação central:** este parecer é do build local e do estado de working tree informado. Não atesta aparência em produção, dados de checkout externos, revisão jurídica, leitor de tela, zoom real ou todos os breakpoints.

## Implementação 40 — validação final de lançamento

**Data:** 29/12/2026. **Build:** 539 arquivos allowlisted; 17 páginas de produto publicadas. Sem deploy.

### Notas anteriores e atuais

| Nota anterior (auditoria de 28/12) | Atual | Evidência desta rodada |
|---|---:|---|
| Identidade visual: Mimo 8,1 / Astral 8,7 | Mantida | Revisão funcional e de rotas não substitui avaliação visual comparativa de todas as páginas. |
| UX: Mimo 6,9 / Astral 7,2 | Mantida | Astral percorreu fluxos principais em 1440 e 390 px; busca, filtros, ordenação e carrosséis da loja não receberam matriz completa. |
| Acessibilidade: Mimo 7,2 / Astral 7,7 | Mantida | Axe 4.14.1 sem violações em 44 estados de Astral/signos. Teclado foi exercitado em pontos do fluxo, sem inspeção manual completa em todos os componentes. |
| Responsividade: Mimo 6,0 / Astral 5,9 | Mantida | Varredura geométrica: 333 combinações, 37 rotas × nove larguras, sem overflow horizontal. Ainda não cobre recortes internos nem zoom real de 200%. |

### Evidência atual e limites

- As 37 rotas do sitemap responderam HTTP 200 após redirecionamentos esperados. Build/allowlist passou. Não encontrei PDF em `public/`.
- Em Chromium, portal/revelação, estados com efeitos desligados/reduzidos, horário desconhecido, ingresso incerto, Grimório de sete páginas, compartilhamento e PNG passaram em desktop 1440 e mobile 390. As 13 rotas da biblioteca/signos passaram em ambos os tamanhos; sem imagens quebradas ou overflow horizontal. Axe não reportou violações nos 44 estados.
- A suíte astronômica passou 114/114; a suíte completa atual passou 118/118.
- O relatório antigo de overflow em 99 combinações é evidência histórica de um conjunto menor de rotas. Não foi refeito como matriz de 9 larguras para todas as páginas publicadas.
- A tentativa de usar o runner visual da Implementação 38 encontrou seletores de localização manual que não existem no HTML atual. Isso é incompatibilidade do runner antigo, não defeito funcional reproduzido no produto; os fluxos atuais foram cobertos pelo runner 17-1.
- Uma varredura axe adicional nas 37 rotas a 390 e 1440 px produziu uma detecção de contraste no Astral desktop. Uma verificação focalizada posterior não reproduziu a detecção; registrar como resultado intermitente/inconclusivo, não como correção comprovada.

### Parecer visual/UX

Os achados anteriores de identidade e direção de arte permanecem. A experiência Astral recebeu evidência funcional atual mais ampla, mas nenhuma nota foi elevada: continuam pendentes a inspeção visual de recortes internos, zoom real de 200% e varredura manual abrangente de foco/teclado. A geometria sem overflow passou nas 333 combinações; houve uma detecção axe de contraste no portal desktop que não se repetiu na verificação focalizada. Parecer visual de lançamento: **pendente da revisão manual e da resolução da detecção intermitente**, sem novo defeito de clipping horizontal reproduzido.

## Implementação 41 — performance mobile

Sem mudança na identidade visual nem nas notas de design/UX. O catálogo mantém o HTML estático na primeira renderização e os scripts passam a `defer`; a galeria conserva o mockup prioritário até uma ação da pessoa. O novo mockup de Minha Vida em Ordem recebeu variantes WebP responsive com o original preservado. Busca, filtro, ordenação e troca de miniatura passaram na regressão Chromium; os 118 testes permaneceram aprovados.

Lighthouse: CLS 0 em todos os cenários. LCP do catálogo foi de 4,183 s para 4,219 s; o percentil mediano dos 17 produtos foi de 3,842 s para 3,908 s, com resultados por página entre −548 ms e +146 ms. A meta de 2,5 s não foi atingida. O catálogo continua com LCP atribuído ao contêiner textual e CSS bloqueante; páginas de produto continuam com LCP no mockup, agora descoberto e priorizado. Não elevo notas nem proponho redesign. A manutenção visual preserva a composição, cores e tipografia aprovadas.

## Implementação 42 — encerramento de design e UX

**Data:** 29/12/2026. Revisão em Chromium local. Sem alterações no produto.

| Nota anterior | Atual | Evidência comparativa |
|---|---:|---|
| Identidade visual Mimo 8,1 / Astral 8,7 | Mantida | Capturas da arte de compartilhamento em 1440 e 390 confirmam a paleta, tipografia, mockups e moldura aprovadas; não houve nova comparação integral de todas as páginas. |
| UX Mimo 6,9 / Astral 7,2 | Mantida | Busca, filtro, ordenação, estado vazio, menu móvel, galeria, revelação, navegação do Grimório e PNG passaram nos fluxos observados; teclado/foco integral e autoplay sem hover/foco não foram confirmados. |
| Acessibilidade Mimo 7,2 / Astral 7,7 (scorecard geral 7,5) | Mantida | Axe cobriu 26 estados Astral; uma detecção `color-contrast` intermitente no estado recém-revelado do ascendente exige nova medição estável. Validação de zoom real 200% não foi possível no Chrome headless; tentativa headful foi recusada pela política local. |
| Responsividade Mimo 6,0 / Astral 5,9 (scorecard geral 8,5) | Mantida | Menu 390×844 e arte/diálogo Astral foram inspecionados visualmente; os controles permanecem na largura e a arte está proporcional. A matriz antiga de nove larguras comprova apenas overflow horizontal, não clipping interno; zoom e revisão de cada texto/controle continuam pendentes. |

### Achados e classificação

- **Reproduzidos como funcionais:** os 17 cards carregam; busca, filtro por categoria, estado vazio, limpeza e preço ordenado operam. O menu móvel abre; cinco campanhas carregam; navegação manual e gesto avançam. A galeria alterna thumbnails e funciona com seta do teclado dentro do diálogo. A revelação, Grimório de sete páginas e exportação PNG continuam funcionais nos dois viewports. A arte não inclui dados de nascimento.
- **Sem bloqueador novo reproduzido:** não foi observada deformação da arte nem desbordamento horizontal nesses estados. Os textos dos cards têm truncamento visual intencional por line-clamp; isso não foi confundido com corte dos títulos da página do produto. Não se exige acabamento estético absoluto para publicar.
- **Inconclusivos/pendentes:** autoplay quando o navegador está sem hover/foco; tabulação e restauração de foco real de ponta a ponta; zoom real de 200%; inspeção visual de cortes internos de todas as páginas nas nove larguras; contraste que apareceu uma vez no status de ascendente confirmado; autoria dos avisos CSP `style-src` antes/depois do axe.
- **Melhorias opcionais:** não há redesign recomendado. Polimento de ritmo editorial e consolidação de regras CSS permanecem manutenção futura, sem precedência sobre evidência funcional.

**Parecer:** as notas de design/UX continuam iguais às da Implementação 40. Não há evidência suficiente para elevar nota nem evidência reproduzida de regressão ampla. A revisão visual/UX fica parcialmente pendente das verificações headful e de clipping enumeradas; isso não é um bloqueio estético automático de publicação. Nenhum deploy foi realizado.
