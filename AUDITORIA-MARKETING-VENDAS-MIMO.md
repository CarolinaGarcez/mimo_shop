# Auditoria de marketing, vendas, conversão e posicionamento — Mimo

**Data:** 28/12/2026  
**Repositório:** `mimo_shop` · **branch:** `main` · **HEAD:** `f575cf51e3b90bbd121422a243c4dd6db5ff594c`  
**Base examinada:** catálogo `src/data/products.json`, `homepage.json`, `campaigns.json`, templates e build local existente em `public/`. O working tree já estava sujo com alterações anteriores de implementação e QA; este relatório é a única adição desta auditoria. Não alterei código, preços, ofertas, campanhas ou configuração externa e não fiz compras, inscrições, commit ou deploy.

## Resumo executivo

A Mimo tem um portfólio autoral que combina presentes digitais, livros de colorir, organização e uma experiência astral gratuita. A home explicita que vende arquivos digitais para colorir, organizar e presentear e oferece um caminho para o catálogo e outro para a calculadora. Isso comunica a atividade geral com rapidez; a variedade de linhas exige, porém, que cada produto responda claramente formato, quantidade, uso, impressão e entrega. Mimo Organiza e Mimo Astral funcionam como linhas reconhecíveis dentro da loja. A relação com Vira Mato aparece como crédito de produção no cadastro do planner premium, mas não há base suficiente nesta inspeção para avaliar toda a presença e diferenciação pública de Vira Mato.

Há 16 itens publicados e um rascunho. Os preços publicados vão de R$ 9,90 a R$ 24,90. A estrutura permite entrada e produtos de maior escopo, mas valor percebido e margem não podem ser validados só pelo preço. A qualidade da ficha varia: oito produtos publicados não têm imagem de prévia declarada; o Calendário de Mesa Alma Praiana não declara conteúdo do kit nem número de páginas; alguns produtos têm instruções de impressão e especificações bem descritas, enquanto outros usam apenas uma frase aspiracional. Isso deixa dúvidas justamente antes do checkout.

**Parecer:** há caminhos técnicos para iniciar vendas pelos 16 produtos habilitados, mas a prontidão comercial é parcial. Prioridade antes de promover: validar no painel Kiwify preço, disponibilidade, entrega e conteúdo de cada oferta; completar as fichas com informação factual e revisar especialmente as páginas sem especificações/prévia. O rascunho Minha Vida em Ordem deve continuar fora do catálogo até a proprietária confirmar mockup oficial, checkout correto e data de lançamento; o checkout presente no JSON não comprova que seja a oferta certa.

Não há dados acessíveis de visitas, cliques, vendas, receita, busca orgânica ou recompra. As notas e o ranking abaixo são estimativas de potencial de apresentação e divulgação, não previsões de demanda nem resultados observados.

## Posicionamento e arquitetura de marca

- **Mimo Digital:** loja de criações digitais autorais para presentear, colorir e organizar. É uma promessa ampla, mas a navegação por categorias e o “como funciona” ajudam a torná-la concreta.
- **Mimo Organiza:** linha funcional para planejamento e rotina. Os dois planners publicados têm conteúdo e formatos descritos de modo desigual. A oferta premium em rascunho amplia a proposta, mas ainda não deve ser apresentada como disponível.
- **Mimo Astral:** experiência gratuita de descoberta astrológica ligada a um livro de colorir pago. A ligação é pertinente e explícita; deve permanecer opcional após o resultado gratuito.
- **Vira Mato:** aparece como estúdio de produção/crédito no cadastro de Minha Vida em Ordem. Evidência insuficiente para confirmar se o visitante entende se é marca irmã, estúdio ou assinatura autoral em todas as superfícies públicas. Manter uma explicação curta e consistente quando essa relação aparecer.
- **Diferenciais observáveis:** mockups e produtos autorais; variedade de temas; instruções específicas em várias fichas; calculadora gratuita e conteúdo zodiacal; linha de organização sob uma identidade própria.
- **Limites de credibilidade observáveis:** não há prova social ou histórico de vendas nesta auditoria e nada deve ser inventado. A procedência autoral, contato, privacidade, termos e entrega digital existem como pontos de confiança; ainda falta comprovar o conteúdo efetivo das ofertas externas.

## Portfólio: classificação e notas

Critério da nota: clareza da oferta, diferenciação e material disponível para apresentá-la, coerência entre conteúdo declarado e preço e oportunidade de divulgação no calendário atual. Não estima vendas. Categorias: **entrada** (R$ 9,90–14,90), **principal** (R$ 14,90–19,90), **faixa superior** (R$ 24,90); esses rótulos descrevem somente a escada interna de preços, não qualidade comprovada.

| Potencial estimado¹ | Produto (status) | Preço | Nota | Leitura comercial e prioridade |
|---:|---|---:|---:|---|
| 1 | Mimo Astral — Seu Universo nas Estrelas (publicado) | R$ 24,90 | 8,5 | 49 páginas e 10 itens de conteúdo declarados; ponte com a calculadora gratuita e assinatura marcante. A descrição curta da ficha não transmite o escopo listado. Criar divulgação cruzada e mostrar páginas autorizadas como prévia. Faixa superior; complementar ao uso gratuito do Astral. |
| 2 | Planner Semanal — Mimo Organiza, Minha Semana (publicado) | R$ 14,90 | 8,2 | Quatro modelos, bônus econômico e guia; bom produto demonstrável em carrossel/Reel. A descrição principal é genérica diante do conteúdo. Entrada/principal; complementar ao Planner Essencial. |
| 3 | Jardim Cósmico — Livro de Colorir para Adultos (publicado) | R$ 14,90 | 8,0 | Nicho visual claro, 15 páginas e conteúdo discriminado; prévia declarada. Boa peça para Pinterest e demonstração de páginas. Produto principal e ponte temática para Mimo Astral. |
| 4 | Mimo Organiza — Planner Semanal, Coleção Essencial (publicado) | R$ 14,90 | 7,8 | Oito páginas, quatro modelos e guia descritos; instrução de impressão e licença de uso pessoal presentes. Excelente candidato a conteúdo prático. Produto principal/complementar ao Minha Semana. |
| 5 | Calendário Pôster 2027 — Brasilidades (publicado) | R$ 9,90 | 7,5 | A4 e A2 e itens incluídos discriminados; proposta de uso direta e janela temporal atual. Sem imagens de prévia declaradas; conferir calendário e oferta antes de intensificar divulgação. Entrada sazonal. |
| 6 | Calendário Pôster 2027 — Alma Praiana (publicado) | R$ 9,90 | 7,4 | Mesma ficha técnica do conjunto e tema distinto; sazonal. Prévia declarada ausente. Entrada sazonal e venda complementar entre temas, sem presumir kit/desconto. |
| 7 | Calendário Pôster 2027 — Universo Místico (publicado) | R$ 9,90 | 7,4 | A4/A2 e conteúdo declarado; tema conversa com Astral. Prévia declarada ausente. Entrada sazonal e oportunidade de ligação editorial com conteúdo zodiacal. |
| 8 | A Sementinha que Não Tinha Pressa (publicado) | R$ 19,90 | 7,3 | História, 36 páginas e atividades dão boa substância e conteúdo afetivo. Não há prévia declarada; mostrar páginas ajuda a explicar o produto para famílias e educadores. Principal, com divulgação educativa. |
| 9 | Mulheres que Coloriram a Tecnologia (publicado) | R$ 19,90 | 7,2 | Promessa educativa diferenciada e referências a 20 mulheres; ficha lista dois elementos de conteúdo, mas não quantidade de páginas nem prévia. Principal; conteúdos educativos e datas temáticas são ângulos possíveis, sem alegar resultado pedagógico não documentado. |
| 10 | Calendário de Mesa 2027 — Universo Místico (publicado) | R$ 14,90 | 7,0 | Nove páginas, 12 cartões, base e instruções descritos; tema bem alinhado à comunicação visual astral. Produto sazonal. Prévia declarada ausente. |
| 11 | Natal em Aquarela — 10 Cartões Digitais (publicado) | R$ 14,90 | 6,8 | Quantidade, formato digital e tema claros; há uma prévia declarada. Em 28/12/2026, o pico sazonal de uso imediato já passou; guardar como ativo para próximo ciclo e evitar tratá-lo como prioridade de aquisição agora. |
| 12 | Kit Natal Biscoitinhos — 10 Cartões Digitais (publicado) | R$ 14,90 | 6,8 | Dez cartões e tema reconhecível, com prévia declarada; sazonal. Mesmo encaminhamento temporal dos demais cartões de Natal. |
| 13 | Kit Natal A Luz do Primeiro Natal — 10 Cartões Digitais (publicado) | R$ 14,90 | 6,7 | Oferta descrita como dez cartões e uma prévia; nome comunica tema, mas a distinção entre kits poderia ser mais evidente no material de divulgação. Sazonal. |
| 14 | O Natal das Pequenas Coisas — Livro de Colorir com História (publicado) | R$ 14,90 | 6,7 | História e atividades de Natal são claras, há prévia declarada, mas não constam página/quantidade nem instruções na ficha resumida. Produto sazonal e bom para conteúdo de leitura/atividade familiar antes da temporada. |
| 15 | Calendário de Mesa 2027 — Alma Praiana (publicado) | R$ 12,90 | 5,8 | O nome e tipo geral aparecem, mas `kitContents` está vazio e a ficha não declara páginas ou itens recebidos. A diferença de preço frente ao outro calendário de mesa não vem acompanhada por uma explicação observável. Completar fatos e prévia antes de promovê-lo. |
| 16 | Kit Natal 13 Esperança — 10 Cartões Digitais (publicado) | R$ 14,90 | 5,8 | Dez cartões descritos; não há prévia declarada. A expressão “Kit 13 Esperança” pode não explicar o tema a quem chega sem contexto. Sazonal; esclarecer a ideia visual na apresentação futura. |
| — | Mimo Organiza — Minha Vida em Ordem (rascunho) | R$ 24,90 cadastrado | — | 65 páginas, sete capítulos e escopo textual robusto. Não pontuado como produto pronto: imagem e prévias vazias, `purchaseEnabled=false`, status draft, e mockup, checkout correto e data confirmada permanecem dependências comerciais da proprietária. Não publicar nem anunciar como disponível antes disso. |

¹ Ranking de prioridade editorial estimada, não ranking de vendas. Dezesseis produtos publicados; um rascunho. Prévia “ausente” significa que o array `previewImages` está vazio no cadastro, não que a imagem principal não exista.

### Grupos do catálogo

- **Entrada:** cartões e calendários de R$ 9,90–14,90, planners de R$ 14,90 e livros de colorir a R$ 14,90. A entrada não é sinônimo de baixo valor; deve explicar exatamente o arquivo e o uso.
- **Principais:** livros educativos/narrativos a R$ 19,90 e planners a R$ 14,90, com potencial de demonstrar utilidade em conteúdo.
- **Faixa superior atual:** Mimo Astral a R$ 24,90. Minha Vida em Ordem também está cadastrado a R$ 24,90, mas é rascunho e não deve integrar a oferta ativa.
- **Sazonais:** kits de Natal e materiais 2027. No fim de dezembro de 2026, priorizar a validação/uso dos calendários 2027; guardar os produtos de Natal para planejamento antecipado do próximo ciclo.
- **Aquisição potencial:** calculadora Mimo Astral gratuita, Jardim Cósmico, Sementinha e Mulheres que Coloriram a Tecnologia oferecem ângulos claros para conteúdo compartilhável ou educativo. Isso é hipótese editorial, não evidência de aquisição atual.
- **Complementares:** Mimo Astral + Jardim Cósmico; dois planners; variantes de calendários. Recomendar navegação relacionada sem inventar pacote, desconto ou benefício não cadastrado.

## Precificação e valor percebido

A faixa interna tem três âncoras simples: R$ 9,90 (pôster 2027), R$ 12,90–19,90 (maioria) e R$ 24,90 (Mimo Astral; também o rascunho). É uma escada compreensível, mas a diferença de valor não está documentada de forma consistente. Há produtos de R$ 14,90 com 8–15 páginas/modelos declarados e outros sem quantidade; a comparação não informa custo nem qualidade física/digital. A ficha, a prévia e a clareza da entrega precisam sustentar a percepção de preço.

Não há dados de custo, margem, imposto, taxa atual da Kiwify ou preços concorrentes confirmados, portanto não recomendo reajuste. Antes de pensar em kits/promoções, levantar custo e taxa real no painel e definir margem mínima. A oportunidade de kits é apenas de arquitetura (ex.: oferecer descoberta de itens complementares); só criar pacote ou desconto após cálculo e confirmação dos direitos/arquivos e da operação. Não usar urgência ou escassez artificial.

## Homepage, páginas de produto e conversão

### Homepage

- **Hero:** apresenta produtos autorais digitais e seus usos. O trio visual e a CTA para explorar orientam descoberta; garantir que a primeira chamada conduza com clareza a um produto ou categoria.
- **Benefícios e “Como funciona”:** explicam compra pela Kiwify, arquivo digital, uso segundo instruções. Isso reduz a objeção sobre envio físico; as condições finais devem coincidir com cada oferta.
- **Carrossel de lançamentos:** campanhas estão declaradas em `campaigns.json` para calendários 2027, planner, Sementinha e Mimo Astral. São chamadas editoriais, não prova de lançamento recente. Conferir ordem e atualidade sazonal ao operar; não introduzir escassez.
- **Destaque Mimo Astral:** conecta calculadora gratuita e livro pago com CTAs separados; é um bom caminho de aquisição potencial sem bloquear o conteúdo gratuito.
- **Categorias e catálogo:** filtros/ordenação e atalhos dão escolha; categorias amplas e produtos variados tornam previews e especificações essenciais para comparar.
- **Personalizados:** sinaliza possibilidade de encomenda. O CTA deve levar a contato com escopo e processo claros; não tratar encomenda como pronta-entrega digital.
- **Criadora e newsletter:** a apresentação autoral ajuda confiança; Cartinhas do Ateliê declara novidades, ideias e bastidores, sem frequência definida. Isso é transparente, mas o benefício editorial poderia ser mais concreto apenas quando houver rotina real.
- **Rodapé:** deve seguir como acesso a contato e políticas; não substitui informação da oferta na página do item.

### Páginas comerciais

O template publicado traz título, categoria/formato, descrição, status, preço, botão de compra, nota de produto digital, indicação de pagamento Kiwify e link de entrega digital; os blocos de conteúdo/formatos/uso dependem dos dados cadastrados. A ficha não consegue responder com a mesma profundidade para todos os itens. Em particular, há oito itens publicados sem prévia adicional cadastrada e um sem itens de kit; isso aumenta a incerteza do comprador. Para cada página, preencher apenas dados confirmados: número e tipo de arquivos/páginas, dimensões, orientação, impressão, compatibilidade, licença pessoal, como chega e o que não está incluído.

O título, mockup principal, preço e botão respondem o que custa e permitem avançar ao checkout. O cadastro não garante que a oferta Kiwify corresponda à página. Reconciliar nome, preço, disponibilidade, conteúdo, política de reembolso, forma de entrega e suporte no painel. Não inferir que um link funcional significa produto ativo ou entrega correta.

## Funil de vendas e pontos de abandono

| Etapa | Caminho observado | Risco / verificação pendente |
|---|---|---|
| Descoberta | Busca orgânica potencial, conteúdo social, compartilhamento de Astral e links diretos | Não há métricas disponíveis para dizer quais fontes trazem pessoas. |
| Interesse | Home, campanhas, categorias e ferramenta gratuita | A variedade exige uma frase concreta de público/uso em cada card e continuidade de marca. |
| Visita ao produto | Página individual com imagem, preço e conteúdo condicionado ao cadastro | Preview/especificações incompletas e descrições genéricas podem interromper comparação. |
| Checkout | CTA externo para Kiwify | Confirmar oferta, preço, disponibilidade, entrega e políticas na conta; nenhuma compra ou submissão foi feita. |
| Compra e entrega | Página informa acesso ao arquivo pela Kiwify | Operação real, mensagem pós-compra e acesso não foram verificados. |
| Relacionamento | Newsletter Brevo com consentimento explícito e contato | Conta, boas-vindas, automações e lista dependem do painel; não foram enviados dados. |
| Recompra | Itens relacionados e afinidade temática | Não há prova de cross-sell, retenção ou compras repetidas. |

Homepage e catálogo têm caminho até produto; Astral tem saída para a loja e produto alinhado. Redes sociais dependem de links de destino com UTM. A auditoria verificou presença estrutural de URLs de checkout, não navegou para comprar nem confirmou status externo. Resposta HTTP, se houver, não comprova preço nem entrega.

## Mimo Astral como canal de aquisição potencial

A calculadora gratuita, as páginas dos signos e o recurso de compartilhar uma imagem podem ser bons motivos para descoberta e retorno. A ligação com livro de 49 páginas e Jardim Cósmico é temática, e calendários místicos podem entrar em conteúdo sazonal. O código oferece cálculo e resultados sem exigir compra; manter essa experiência intacta. Sugestões devem aparecer como convite opcional e contextual após resultado/na área de recursos, sem intersticial, bloqueio ou anúncio invasivo.

Conteúdo possível: explicações curtas de Sol/Lua/Ascendente; bastidores da ilustração zodiacal; “resultado em uma imagem” com CTA discreto para explorar o livro; demonstração de páginas próprias do livro, desde que autorizada. Não temos volume de buscas, tráfego da ferramenta, cliques nem conversão confirmados. A hipótese de que ela traz compradores só pode ser testada com medição de cliques e compras, sem enviar data, hora ou local de nascimento para serviços externos.

## Marketing de conteúdo e relacionamento

- **Instagram Mimo Digital:** vitrine ampla de produto e uso: um post/carrossel demonstrativo por linha ativa e Stories com link direto à página do produto. Evitar publicar apenas mockup sem explicar o que vem no arquivo.
- **Instagram Vira Mato:** privilegiar processo criativo, ilustração e autoria; encaminhar à loja quando o produto estiver comercializado pela Mimo Digital. Explicar a relação das marcas em bio/destaques de forma sucinta, se esse canal estiver ativo.
- **Reels:** mostrar montagem do calendário de mesa, páginas sendo coloridas, quatro modelos de planner ou comparação de formatos, usando material próprio. Uma gravação pode gerar Reel, Story e recorte de carrossel.
- **Pinterest:** pins verticais por produto/tema com nome, uso, formato e URL à página individual. É especialmente adequado como hipótese de descoberta visual para planners, livros e calendários; resultados não são garantidos.
- **Educação e bastidores:** Sementinha/Mulheres Tecnologia para histórias e atividade; Mimo Organiza para organização realista; Astral para conteúdo introdutório, deixando a ferramenta gratuita no centro da experiência.
- **Calendário editorial enxuto:** agrupar uma sessão semanal curta de captura de materiais e distribuir duas peças reaproveitadas por semana. Vira Mato e Mimo Digital preservam vozes diferentes e se conectam pelo crédito/autoria.
- **Cartinhas do Ateliê:** a proposta atual descreve novidades, ideias criativas e bastidores e informa cancelamento e consentimento. O formulário aponta para Brevo e exige consentimento. Não foi comprovado e-mail de boas-vindas, cadência, automação pós-compra ou incentivo gratuito. Não prometer nenhum deles. Não cadastrar nem enviar contatos nesta auditoria.

## SEO comercial e confiança

**Técnico observado no projeto/build:** páginas de produto estáticas com título, description, canonical, Open Graph e JSON-LD; há sitemap e URLs individuais no build; slugs legíveis. Isso demonstra preparo técnico, não indexação, posição nem visita. Não houve acesso a Search Console ou dados de impressão/consulta. Temas/termos para conteúdo podem ser trabalhados naturalmente: “planner semanal para imprimir”, “calendário de mesa 2027 PDF”, “livro de colorir astral”, “cartões digitais de Natal”. Não há afirmação de volume ou ranking.

O código consultado não mostra tags de Google Analytics/GTM, pixel ou chamadas próprias de analytics. A política também registra ausência encontrada na inspeção. Cloudflare Pages é hospedagem, mas não comprova Cloudflare Web Analytics ativo. Search Console, Kiwify e Brevo precisam de conferência nas respectivas contas; a existência de integração/form não comprova configuração da conta nem resultado. `product-data.js` preserva parâmetros UTM no fluxo de dados, mas isso não demonstra links UTM publicados nem relatório de atribuição. Sem instrumentação/acesso não é possível medir visitas, cliques, compras, taxa, ticket, receita, inscritos ou recompra.

Confiança: a loja tem páginas de contato, privacidade, termos e entrega digital; informa que o produto é digital e o pagamento passa pela Kiwify. O checkout externo cria uma transição de domínio; nome, preço, formato, entrega e suporte têm de coincidir na oferta. Não usar depoimentos, avaliações, urgência ou números de vendas não confirmados.

## SWOT

| Forças | Fraquezas |
|---|---|
| Identidade visual autoral; 16 produtos publicados; variedade de formatos e temas; páginas individuais e conteúdo editorial de Astral; ferramenta gratuita; política/entrega e contato disponíveis. | Especificações e prévias desiguais; textos por vezes genéricos; calendário Mesa Alma Praiana sem composição declarada; ausência de métricas comerciais observáveis; dependência de checkout externo sem oferta confirmada nesta auditoria. |

| Oportunidades (hipóteses a testar) | Ameaças |
|---|---|
| Demonstrar produtos em vídeo curto e Pinterest; conectar Astral a itens afins sem restringir o gratuito; reaproveitar conteúdo entre canais; usar calendário 2027 no momento adequado; criar relacionamento por e-mail com proposta editorial sustentável. | Sazonalidade dos itens natalinos/anuais; abandono por incerteza sobre arquivo e entrega; divergência entre página e checkout; dispersão da energia de uma criadora entre muitas linhas; falta de dados para separar canal/peça/produto. |

## Plano de 30 dias depois da publicação

Plano de baixo esforço, sem investimento obrigatório, condicionado à validação das ofertas. Metas são propostas de processo, não garantia de alcance ou venda.

| Período | Ações | Sinal de acompanhamento |
|---|---|---|
| Dias 1–3 | Revisar cadastro e checkout de cada item promovido; conferir preço, conteúdo, entrega e políticas; completar as fichas mais lacunares; testar links sem concluir compra. | 100% dos produtos promovidos conciliados com a oferta real; lista de dados pendentes fechada. |
| Semana 1 | Registrar baseline disponível; criar links UTM consistentes para bio, posts, pins e Astral; escolher 3 produtos prioritários (Planner Minha Semana, Jardim Cósmico e Mimo Astral) conforme prontidão. | Cada CTA de campanha aponta à página correta e usa convenção UTM documentada. |
| Semana 2 | Produzir em lote duas peças: uma demonstração de planner e uma página/atividade visual de livro; recortar em Stories e pins. | 2 peças publicadas; cliques de saída registrados onde a plataforma permitir. |
| Semana 3 | Publicar conteúdo Astral educativo com convite discreto ao livro e conteúdo calendário 2027; responder dúvidas em FAQ/Stories com informação confirmada. | Registrar perguntas repetidas e cliques por destino; sem meta de conversão presumida. |
| Semana 4 | Repetir o formato com maior interação observada; revisar visitas/cliques e, se disponíveis, vendas atribuídas na Kiwify; decidir o próximo lote. | Uma revisão semanal de 20–30 min e decisão registrada; não usar receita estimada como evidência. |

Manter no máximo duas peças principais por semana e reutilizar material. Só ativar newsletter após a proprietária confirmar o fluxo real de consentimento, boas-vindas e conteúdo; sem brinde ou promessa até existir e estar configurado. Não investir agora em mídia paga, produção diária ou novos produtos antes de ter rastreamento básico e fichas consistentes.

## Indicadores: configuração e definição

| Indicador | Situação observável / como acompanhar |
|---|---|
| Visitas e origem | Nenhuma ferramenta própria identificada no código. Verificar Search Console e Cloudflare Analytics no painel; escolher uma medição compatível com privacidade. |
| Cliques de produto e checkout | Links têm placements/data-product no código e UTM é preservado na lógica de produto; não há prova de relatório de eventos ativo. Medir contagem agregada de CTA sem capturar dados astrais. |
| Compras aprovadas, receita, ticket e conversão | Dependem de dados reais do painel Kiwify. Definições: pedidos aprovados; receita conforme relatório do provedor; ticket = receita/pedidos; conversão = compras/visitas elegíveis. Não estimar até obter denominadores e período. |
| Inscritos e cancelamentos | Brevo recebe o formulário quando enviado; métricas, consentimento armazenado e automações dependem do painel. Não testar com endereço real. |
| Recompra | Não há dado acessível. Avaliar apenas com relatório agregado apropriado e consentimento/base legal; não juntar dados pessoais à análise desta auditoria. |
| Conteúdo | Registrar peça, data, destino, alcance/interações que cada rede efetivamente disponibilizar e UTM. Comparar peças do próprio perfil sem extrapolar mercado. |

## Scorecard comercial

Escala de 0 a 10 para prontidão/qualidade observável da experiência, não para vendas. As notas são diagnósticos qualitativos do material local.

| Dimensão | Nota | Justificativa |
|---|---:|---|
| Posicionamento | 7,5 | Usos gerais claros; amplitude e relação pública com Vira Mato podem ganhar uma explicação mais uniforme. |
| Proposta de valor | 7,0 | “Colorir, organizar, presentear” comunica categorias; valor específico precisa ser mais concreto por produto. |
| Portfólio | 7,5 | 16 itens publicados e variedade; apresentação técnica desigual e concentração de sazonalidade. |
| Precificação | 6,5 | Escada interna existe; sem custos, margens e comparação validada, percepção de valor fica incerta. |
| Apresentação comercial | 6,5 | Template tem CTA/preço/entrega; faltam previews e detalhes em várias fichas. |
| Copywriting | 6,5 | Há textos autorais fortes (ex.: Sementinha e rascunho), mas descrições curtas de muitos itens repetem uma promessa genérica. |
| Potencial de conversão | 6,5 | Percurso até produto e checkout está montado; operação externa e detalhes de oferta não foram verificados. |
| Confiança | 7,0 | Contato e páginas de política/entrega ajudam; checkout externo e ausência de prova social real disponível deixam validações. |
| SEO comercial | 6,5 | Base técnica presente; desempenho orgânico real não está disponível e conteúdo de produto é desigual. |
| Marketing de conteúdo | 7,0 | Produtos demonstráveis e temas editoriais variados; consistência e dados de canal não foram comprovados. |
| Captação de contatos | 6,0 | Formulário Brevo, consentimento e promessa editorial clara, mas sem incentivo ou automação confirmados. |
| Funil de vendas | 6,0 | Etapas principais existem; dados de abandono, atribuição e entrega real estão pendentes. |
| Potencial comercial do Mimo Astral | 8,0 | Ferramenta gratuita, compartilhamento e produto coerente formam boa hipótese de aquisição; sem tráfego/conversão observados. |
| Fidelização | 5,5 | Newsletter pode sustentar relação; frequência não definida e pós-compra/recompra não comprovadas. |
| Mensuração de resultados | 3,0 | Nenhuma analytics/pixel própria identificada; painéis externos indisponíveis para confirmação. |
| Prontidão para lançamento | 6,0 | 16 produtos habilitados no cadastro; recomenda-se reconciliação de ofertas e completar páginas prioritárias. O rascunho premium não está pronto. |

## Parecer final e prioridades

**A Mimo está pronta para começar a vender?** O catálogo está tecnicamente estruturado para os 16 itens marcados publicados e habilitados, mas esta auditoria não confirma a disponibilidade real dos checkouts nem a entrega. A recomendação é iniciar divulgação orgânica limitada depois de validar as ofertas promovidas e fechar as lacunas factuais das respectivas páginas; não declarar prontidão comercial plena enquanto isso estiver pendente.

**Prioridades de divulgação estimadas:** Planner Minha Semana, Jardim Cósmico, Mimo Astral e calendário pôster 2027, desde que as ofertas sejam confirmadas. Os três primeiros têm demonstração editorial forte; o calendário tem janela temporal atual. Não há evidência de que sejam os mais vendidos.

**Melhorias antes de promover:** validar Kiwify e entrega; preencher conteúdo, quantidade, formatos, dimensões, uso e prévias com fatos conferidos; revisar Calendário de Mesa Alma Praiana; explicar cada card em linguagem concreta; estabelecer convenção UTM e medição básica. O cadastro Minha Vida em Ordem depende de mockup aprovado, checkout correto e data de lançamento confirmada; permanecer draft até esses itens e autorização comercial.

**Depois de iniciar:** medir cliques e pedidos reais, aprimorar conteúdo pelo que o público pergunta e organizar newsletter se a operação de consentimento/relacionamento for confirmada. Diferenciais a comunicar: criação autoral, variedade, instruções úteis e ferramenta gratuita Mimo Astral. O maior risco de abandono observável é dúvida sobre o que o arquivo inclui e como chega, agravada por discrepância ainda desconhecida entre página e checkout.

**Privacidade e escopo:** não enviei dados pessoais à Brevo ou a qualquer outro serviço, não fiz compra, não alterei cadastro, preço, checkout ou campanha e não publiquei PDF. Não realizei commit, push, merge ou deploy.

## Implementação 40 — validação final para lançamento

**Data:** 29/12/2026. Revisão do build local e do cadastro; sem compra, alteração de oferta externa ou deploy.

### Notas anteriores e atuais

| Dimensão | Anterior | Atual | Motivo |
|---|---:|---:|---|
| Prontidão para lançamento | 6,0 | 6,0 | 17 páginas/cadastros agora estão publicados e habilitados localmente, incluindo Minha Vida em Ordem. Disponibilidade e entrega externas não foram conferidas. |
| Apresentação comercial | 6,5 | 6,5 | A ficha foi estruturada e o mockup oficial foi incluído conforme Implementação 37; 12 produtos ainda não têm imagens adicionais em `previewImages`. |
| Confiança | 7,0 | 7,0 | A proprietária confirmou o checkout de Minha Vida em Ordem e autorizou o lançamento. Isso não confirma no painel o preço vigente, disponibilidade, arquivo e licença entregues. |
| Portfólio | 7,5 | 7,5 | Contagem atual: 17 publicados. Nenhuma nota foi elevada com base apenas na ativação local. |

### Confirmado, reproduzido e pendente

- **Confirmado localmente:** 17 produtos publicados e com compra habilitada, incluindo Minha Vida em Ordem em Planners e organização; páginas individuais, sitemap e recomendações são gerados pelo build. Checkout de Minha Vida em Ordem confirmado pela proprietária: `https://pay.kiwify.com.br/e3uDmYZ`.
- **Não confirmado externamente:** preço e disponibilidade atuais de todos os produtos; arquivo entregue, licença e comportamento de cada checkout Kiwify. Nenhuma compra foi realizada e nenhuma oferta externa foi alterada. A conferência manual está em `docs/CONFERENCIA-COMERCIAL-KIWIFY.md`.
- **Lacuna reproduzida no cadastro:** 12 de 17 produtos não têm `previewImages` adicionais. Não publicar páginas de PDFs como prévias.
- **Dependência da proprietária:** conferir manualmente nome, preço, disponibilidade, arquivo, licença e checkout de cada oferta no painel/produto Kiwify. Para Minha Vida em Ordem, autorização e URL estão confirmadas; os demais atributos externos continuam pendentes.

**Parecer comercial:** **não apto para lançamento comercial pleno** até reconciliar as ofertas e entregas no Kiwify. A autorização recebida para Minha Vida em Ordem foi aplicada ao cadastro local, mas não comprova a operação externa. Nota de prontidão mantida em 6,0/10.

## Implementação 41 — efeito comercial da otimização mobile

As alterações ficaram restritas ao caminho de renderização e entrega dos mesmos mockups. O original de Minha Vida em Ordem permanece; variantes responsivas selecionadas pelo navegador reduzem a transferência no mobile sem criar prévias de páginas do PDF. Checkout, preço, licença e oferta externa não foram alterados. Notas comerciais permanecem iguais.

Lighthouse não atingiu 2,5 s de LCP em nenhum cenário mobile medido. O catálogo permaneceu em 4,219 s e os produtos entre 2,862 s e 4,324 s. O score de performance mediano dos produtos ficou em 88, e o do catálogo em 86. Isso reduz bytes de um mockup específico, mas não comprova aumento de conversão. Nenhuma compra, campanha ou publicação foi feita; sem deploy.

## Implementação 42 — checagem UX com impacto comercial

No Chromium local, os cards e a busca levaram a Minha Vida em Ordem; filtros e ordenação alteraram os resultados; o estado sem resultados ofereceu a ação de limpar. O botão de compra da página amostrada manteve um destino Kiwify HTTPS em nova aba, que não foi aberto. Os demais checkouts, preço vigente, disponibilidade e arquivo entregue não foram validados externamente, então nenhuma nota comercial muda.

O formulário Brevo mantém campo de e-mail e consentimento obrigatórios. A validação vazia foi testada sem gerar evento submit ou transmitir dados. Não houve compra, inscrição, contato com serviço externo ou alteração de oferta. A prontidão comercial continua pendente das confirmações registradas acima e na tabela Kiwify; os pontos incompletos de zoom/teclado da implementação 42 são pendências de UX, não evidência de divergência comercial.

## Implementação 43 — decisão de lançamento

A candidata local tem 17 ofertas cadastradas, mas nenhuma conferência atual no painel Kiwify foi feita nesta implementação. A proprietária recebeu checklist por produto para confirmar nome, preço, disponibilidade, arquivo entregue, licença e checkout em `docs/CONFERENCIA-COMERCIAL-KIWIFY.md`; todas as caixas permanecem em branco até validação manual. A prontidão comercial continua pendente. A versão da saída local é identificada no relatório geral pela fingerprint SHA-256 `67e70a9f1bc2b5b1a37f8a11fc6a3f7a638884252fa4208c392e478cf122558f`; isso não representa deployment nem commit.

## Implementação 42.5 — revisão comercial e de conversão

Nenhum dado comercial, produto, preço, checkout, categoria ou status foi alterado. A revisão de design não trouxe evidência de venda, funil ou disponibilidade externa; portanto as notas comerciais permanecem: apresentação comercial **6,5/10** e potencial de conversão **6,5/10**. A oferta Kiwify e a entrega real continuam dependendo da conferência externa documentada, que não foi executada aqui.

Build local validou 543 arquivos e a suíte astronômica passou 118/118. Nenhuma compra, inscrição Brevo ou submissão real foi realizada. A candidata fica **aprovada com ressalvas para avaliação local**, não homologada comercialmente para publicação plena. As pendências de Kiwify permanecem bloqueios comerciais já conhecidos; a matriz visual/axe incompleta é uma ressalva de validação, não uma nova divergência de oferta.

### Adendo 42.5 — evidência sem alteração de notas comerciais

Axe-core reportou zero violações em 37 rotas estáticas e Lighthouse do catálogo móvel mediu performance 81 (mediana de três), LCP 4,888 s, CLS 0 e TBT 14 ms. O Lighthouse 41 comparável documentava 86 e 4,219 s: houve regressão observada nesta candidata local, cuja causa ainda não foi isolada. Isso recomenda investigação de performance antes de uma aprovação técnica plena, mas não comprova perda de conversão.

Apresentação comercial (6,5) e potencial de conversão (6,5) continuam sem base para alteração: nenhuma visita, checkout ou compra foi medida; não houve interação externa. A revisão não realizou compra nem submissão Brevo.

## Correção Final 04 — encerramento comercial local

O compartilhamento mantém a arte oficial: Stories 1080 × 1920 e Feed 1080 × 1350, exportados localmente. A pessoa pode baixar o PNG, copiar legenda, usar o compartilhamento do dispositivo quando suportado ou abrir o Instagram e selecionar a imagem manualmente. Não há promessa de publicação automática; nenhum dado natal foi incluído ou transmitido no teste local. A arte final foi preservada conforme a orientação da proprietária; o refinamento visual fica para depois.

A validação local confirmou 17 produtos publicados, 17 páginas individuais, mockups principais presentes e 37 rotas do sitemap respondendo 200. Nenhum arquivo comercial PDF/ZIP/7z/RAR foi encontrado na saída. Isso não confirma disponibilidade, preço vigente, licença, arquivo entregue nem correspondência de checkout Kiwify.

### Notas anteriores e atuais

| Critério | Anterior → atual | Evidência |
|---|---:|---|
| Apresentação comercial | 6,5 → 6,5 | Prévia/download verificados; ofertas e checkouts externos não foram conciliados. |
| Potencial de conversão | 6,5 → 6,5 | Sem visita, funil, checkout concluído ou compra observada. |
| Prontidão comercial | 6,0 → 6,0 | Checklist dos 17 produtos segue aguardando a proprietária. |

**Pendências da proprietária:** conferir no Kiwify nome, valor, disponibilidade, material entregue, licença e checkout de cada produto; autorizar a publicação final. **Verificações externas não feitas:** nenhum checkout, compra, formulário válido Brevo ou publicação no Instagram foi executado. O link do Instagram foi verificado como destino, sem ser aberto. Lighthouse do catálogo mobile ficou em 81, com LCP mediano 4,891 s, CLS 0 e TBT mediano 0 ms; esse resultado de laboratório não prova conversão nem foi atribuído ao modal oculto.

**Parecer comercial:** candidata apta para aprovação local, ainda **não homologada para venda/publicação plena** até a conferência externa da proprietária. Nenhuma oferta, preço, checkout, categoria ou status foi alterado nesta etapa.

## Correção Definitiva 05 — parecer comercial de encerramento

Nenhum produto, preço, checkout, categoria, status ou texto de oferta foi alterado nesta etapa. O build continuou a gerar as 17 páginas de produtos publicados e as 37 URLs do sitemap responderam 200 localmente. Nenhum arquivo comercial PDF/ZIP/7z/RAR foi encontrado no output. Essas verificações validam a publicação local, não o material/checkout real do Kiwify.

Lighthouse 13.9.1 local mobile do catálogo subiu de score mediano 81 para 97; LCP mediano caiu de 4,885 s para 2,257 s, em três medições por estado. A imagem de fundo CSS passou a ser pré-carregada responsivamente. Isso reduz latência laboratorial de carregamento e é uma melhoria potencial para experiência/descoberta do catálogo; não mede receita nem demonstra aumento de conversão. Não houve compra, abertura de checkout, visita comercial monitorada ou submissão real do Brevo.

### Notas anteriores → atuais

| Dimensão | Nota | Evidência |
|---|---:|---|
| Apresentação comercial | 6,5 → 6,5 | Catálogo e páginas locais presentes; ofertas externas sem conciliação. |
| Potencial de conversão | 6,5 → 6,5 | Hipótese qualitativa; nenhum funil ou venda observado. |
| Prontidão comercial | 6,0 → 6,0 | Checklist Kiwify dos 17 produtos segue pendente para a proprietária. |
| Performance com efeito potencial comercial | 6,5 → 8,0 | LCP local mediano −53,8%; ainda sem dado de campo/remoto. |

**P0 comercial:** confirmar no painel Kiwify nome/preço/disponibilidade, arquivo, licença e checkout de cada oferta antes de declarar venda pronta. **P1:** confirmar configurações reais do painel Cloudflare e política de preview; executar medições remotas após autorização e disponibilização do preview. **P2:** acompanhar Core Web Vitals de campo depois de operar. **P3:** refinamento das artes de Instagram permanece opcional e deferido.

**Parecer:** **aprovado com ressalvas para candidata local; não homologado para operação comercial plena** antes da reconciliação das ofertas. Sem alterações de oferta, compra, inscrição Brevo, commit, push, merge ou deploy.

## Auditoria Definitiva 2027 — avaliação comercial independente

**Escopo e limite:** avaliação qualitativa dos 17 produtos e caminhos de navegação no build local. As notas não são previsão financeira nem resultado de vendas. Não houve analytics, pesquisa de mercado, sessão real de checkout, compra, submissão Brevo ou confirmação de preço/arquivo/licença no painel Kiwify. Nenhuma oferta foi alterada.

### Funil e primeira impressão

Homepage comunica criação autoral, arquivos digitais, lançamentos, escolha por categoria, ferramenta gratuita, produtos, personalização e criadora. Em cinco segundos, um visitante provavelmente entende que pode explorar e comprar arquivos digitais, embora não seja possível confirmar compreensão sem teste com pessoas. O Astral explica que é gratuito/sem cadastro e conduz a uma experiência completa antes do convite opcional ao livro. A recomendação comercial não interrompe o uso gratuito.

Jornadas heurísticas aproximadas: (1) home→catálogo→busca/categoria→produto→Kiwify: 3–4 ações; (2) lançamento→produto→checkout: 2–3; (3) categoria planner→Minha Vida em Ordem→compra: 2–3; (4) categoria colorir→Jardim Cósmico→compra: 2–3; (5) personalizado→contato: 2; (6) portal→preencher data/localidade→revelação: duas ativações mais campos; (7) resultado→modal→Story/Feed→download/copy/share manual: 3–4; (8) resultado Astral→recomendação do livro→produto→Kiwify: 3; (9) link direto de produto→CTA: uma ação; (10) mobile menu→catálogo→produto→CTA: 3–4, com botão/preço potencialmente abaixo da primeira dobra em Minha Vida em Ordem. São passos estimados, sem taxa observada.

O catálogo contém 17 cards e resultados ativos. Busca case-insensitive por “MINHA VIDA” entrega um item; busca mais categoria resulta em vazio explícito; limpar filtros restaura 17; ordenação de menor preço posiciona os pôsteres de R$9,90 primeiro. O preço aparece no card/página e há CTA de compra. A URL Kiwify configurada é sintaticamente presente, mas não foi aberta: isso não comprova validade, arquivo nem oferta publicada.

### Ranking de potencial comercial estimado — janeiro de 2027

Escala interna relativa, não previsão. Considera utilidade, diferenciação, qualidade da apresentação local, facilidade de demonstrar, público provável e sazonalidade. Canal e conteúdo são sugestões de divulgação orgânica dos assets disponíveis; não implicam retorno garantido. Preços abaixo refletem somente os dados locais atuais.

| Rank | Produto (preço local) | Nota | Sazonalidade/prioridade jan/27 | Força e objeção principal | Canal e conteúdo recomendado |
|---:|---|---:|---|---|---|
| 1 | Mimo Organiza — Minha Vida em Ordem (R$24,90) | 8,3 | Perene; alta | Planejamento abrangente e 65 páginas informadas; objeção: precisa demonstrar conteúdo/uso e corrigir alt/copy com `?`. | Reels/carrossel de mockup, mostrando organização e conteúdo confirmado sem expor PDF completo. |
| 2 | Planner Semanal — Mimo Organiza, Minha Semana (R$14,90) | 8,0 | Perene; alta | Uso recorrente e fácil de explicar; comprador precisa saber formato e rotina contemplada. | Pinterest e vídeo curto de preenchimento de página autorizada/representativa. |
| 3 | Mimo Astral — Seu Universo nas Estrelas (R$24,90) | 7,9 | Perene; alta | Diferenciação e ligação com ferramenta grátis; conteúdo/arquivo e checkout ainda não confirmados externamente. | Stories do resultado Astral, CTA opcional ao livro e demonstração de ilustração oficial. |
| 4 | Calendário de Mesa 2027 — Universo Místico (R$14,90) | 7,8 | Sazonal anual; alta imediata | Mockup forte e tema visual compartilhável; utilidade concentrada no ano civil. | Pinterest/Stories na virada, close do mockup e organização mensal. |
| 5 | A Sementinha que Não Tinha Pressa (R$19,90) | 7,7 | Perene; alta | História infantil e atividade em família; responsável precisa ver faixa/forma de uso se confirmadas. | Reels de leitura/atividade sem revelar arquivo pago; conteúdo para responsáveis/educadores. |
| 6 | Calendário Pôster 2027 — Brasilidades (R$9,90) | 7,6 | Sazonal anual; alta imediata | Preço acessível e tema nacional; impressão/tamanho precisam ficar inequívocos e caracteres de texto estão corrompidos. | Pinterest, busca de calendário imprimível e demonstração do pôster. |
| 7 | Calendário de Mesa 2027 — Alma Praiana (R$12,90) | 7,5 | Sazonal anual; alta imediata | Tema visual distinto; janela de venda curta e impressão/entrega externa pendentes. | Stories/Pinterest com ambientação de mesa e organização. |
| 8 | Jardim Cósmico — Livro de Colorir para Adultos (R$14,90) | 7,4 | Perene; média-alta | Tema diferenciado e bom potencial visual; valor depende de mostrar amostras sem publicar o produto pago. | Reels de processo/colorização com arte demonstrativa autorizada; Pinterest. |
| 9 | Planner de Mesa Essencial (R$14,90) | 7,3 | Perene; média-alta | Categoria acessível e simples de entender; diferenciação e formato necessitam explicação objetiva. | Pinterest e demonstração de uso cotidiano com mockup. |
| 10 | Calendário Pôster 2027 — Universo Místico (R$9,90) | 7,2 | Sazonal anual; alta imediata | Tema conversa com Astral; formato de impressão e caracteres corrompidos são objeções. | Cross-link editorial Astral e pins de calendário para imprimir. |
| 11 | Mulheres que Coloriram a Tecnologia (R$19,90) | 7,1 | Perene com datas/eventos; média | Tema educativo e potencial para presentes/instituições; público é mais específico e conteúdo precisa ser demonstrado. | Datas de tecnologia, educação e conteúdo editorial no Instagram/Pinterest. |
| 12 | Calendário Pôster 2027 — Alma Praiana (R$9,90) | 7,0 | Sazonal anual; média | Preço baixo e apelo visual; temporada anual e texto de impressão com `?`. | Pinterest/Stories com foco em composição e uso imprimível confirmado. |
| 13 | Kit Natal em Aquarela — 10 Cartões Digitais (R$14,90) | 6,8 | Sazonal Natal; baixa em janeiro | Quantidade/formato são fáceis de comunicar; demanda passou do pico e copy contém `cart?es`. | Guardar para campanha pré-Natal, mostrar mockups de cartões. |
| 14 | Kit Natal Biscoitinhos — 10 Cartões Digitais (R$14,90) | 6,7 | Sazonal Natal; baixa em janeiro | Conceito presenteável e visual; sazonalidade e texto com `cart?es`. | Reels/Pinterest de cartões digitais antes do Natal, sem alegar impressão se não confirmado. |
| 15 | Kit Natal 13 Esperança — 10 Cartões Digitais (R$14,90) | 6,6 | Sazonal Natal; baixa em janeiro | Tema emocional; compete em janela curta e a grafia de cartões está danificada. | Conteúdo de mensagem/presente digital na campanha sazonal. |
| 16 | Kit Natal A Luz do Primeiro Natal — 10 Cartões Digitais (R$14,90) | 6,5 | Sazonal Natal; baixa em janeiro | Público de ocasião específico; copy danificada e sazonalidade reduzem prioridade imediata. | Campanha de dezembro e presente digital para família, após confirmar oferta. |
| 17 | O Natal das Pequenas Coisas — Livro de Colorir com História (R$14,90) | 6,4 | Sazonal Natal; baixa em janeiro | Diferencia história + atividade, porém temporada natalina concentra procura. | Conteúdo de leitura/atividade em família no período pré-Natal. |

**Leitura do ranking:** posições próximas são hipóteses de prioridade editorial, não previsão de unidades. Todos os produtos estão marcados publicados nos dados locais; nenhuma categoria, status, preço ou checkout deve ser modificado com base neste ranking. A prioridade janeiro favorece planners e calendários 2027 na janela de virada e mantém Astral como aquisição evergreen.

### CRO, confiança e conteúdo

Pontos favoráveis: CTA principal e preço estão presentes, variedade visível, categorias/filtros reduzem busca, personalização abre caminho de contato, entrega digital é explicada e Astral oferece valor gratuito antes de recomendar livro. Objeções ainda não plenamente resolvidas: validade do checkout, correspondência entre preço local e externo, arquivo/entrega, licença de uso e confirmação de detalhes de impressão. O topo mobile de uma página prioritária pode exigir rolagem antes do preço/CTA.

Problemas confirmados de apresentação: setas do carrossel da homepage aparecem com caracteres corrompidos e axe aponta divergência nome/conteúdo; caracteres `?` aparecem em formatos, instruções e alts de nove produtos. Corrigir sob autorização, preservando o texto comercial confirmado. São defeitos de polimento/acessibilidade; não há evidência de que tenham causado abandono ou perda de venda.

Três ações de marketing orgânico, sem desenvolver funcionalidade: (1) vídeos curtos de demonstração dos mockups e proposta de cada produto, sem publicar conteúdo integral de PDFs pagos; (2) pins evergreen para planners e conteúdo anual dos calendários com links de páginas específicas; (3) usar resultados compartilháveis do Mimo Astral para descoberta, convidando à ferramenta gratuita e apresentando o livro de colorir como opção. A newsletter pode sustentar relacionamento após confirmação da entrega Brevo; nenhuma submissão foi feita.

### Dashboard comercial e comparação

| Dimensão | Mimo anterior → atual | Astral anterior → atual | Fundamentação |
|---|---:|---:|---|
| Apresentação comercial | 6,5 → 7,0 | 6,5 → 7,2 | Mais evidência local de CTAs, preço, mockups e fluxo gratuito; Kiwify ainda não foi confirmado. |
| Potencial de conversão | 6,5 → 6,5 | 6,5 → 6,5 | Mantido: não há funil, vendas ou pesquisa. |
| Prontidão comercial | 6,0 → 6,0 | 6,0 → 6,0 | 17 ofertas precisam conciliação pela proprietária. |
| Potencial de marketing | 7,5 | 8,3 | Estimativa baseada em demonstração visual, conteúdo evergreen e experiência compartilhável. |
| Performance local com efeito potencial | 6,5 → 8,0 | Não avaliado | Catálogo Lighthouse mediano 81→97 e LCP 4,885→2,257 s. Não é aumento de conversão comprovado. |

**Classificação operacional:** P0 para operação comercial plena: a proprietária deve verificar os 17 checkouts, valores, disponibilidade, arquivos/licenças e entrega no Kiwify; não houve validação externa. P1: revisar caracteres corrompidos e setas; confirmar Cloudflare/preview e política de indexação antes de publicação. P2: medir comportamento real do CTA mobile, Core Web Vitals de campo e entrega Brevo após operação. P3: novos refinamentos de artes sociais ficam opcionais e deferidos.

### Parecer

**APROVADO COM RESSALVAS para candidata local.** O projeto pode começar a divulgação depois de verificar ofertas/entrega/Cloudflare e tratar os dois defeitos de texto identificados. Não há base para prometer faturamento ou estimar conversão. Vale priorizar operação e conteúdo orgânico sobre novo desenvolvimento visual amplo. Nenhuma compra, inscrição ou alteração de produto foi feita nesta auditoria.

## Implementação Final — preparação comercial e congelamento

As falhas de copy reportadas foram corrigidas diretamente no cadastro: 13 campos em nove produtos tinham 15 `?` literais de substituição. Os quatro kits agora dizem “10 cartões digitais”; os pôsteres usam “impressão” nos campos de formato/instrução; Calendário de Mesa Alma Praiana usa “Calendário”; e o texto alternativo de Minha Vida em Ordem usa o nome com travessão e grafias botânica/páginas confirmadas pelo conteúdo existente. No JavaScript do carrossel também foram corrigidos fallback, disponibilidade, rótulo dos temas, texto de movimento reduzido e seta do CTA, além dos nomes das setas. Nenhuma especificação de produto foi inventada. Nomes, preços, status, URLs de checkout e campanhas não foram alterados.

O build final contém 17 produtos e 17 páginas individuais. Os 17 blocos JSON-LD foram parseados; nenhum dos padrões corrompidos apareceu nos dados ou páginas geradas. Não há PDF, ZIP, 7z, RAR ou arquivo privado no output. A suíte Astral passou 118/118. O carrossel passou QA em cinco cenários, quatro larguras e movimento reduzido; axe passou sem violações nas 37 rotas.

Performance local mobile do catálogo foi repetida três vezes após todas as correções: score 97/97/97, LCP 2.259/2.258/2.256 s (mediana 2.258 s), CLS 0 e TBT 0/13/17 ms (mediana 13 ms). Contra 2.257 s anterior, +1 ms; não há regressão relevante observada. Isso é laboratório local, não dado de venda, preview ou campo.

O checklist Kiwify existente `docs/CONFERENCIA-COMERCIAL-KIWIFY.md` agora separa os campos a confirmar: nome, preço, disponibilidade, arquivo entregue, licença e checkout/destino. Os preços do cadastro são explicitamente referências locais; todas as caixas aguardam conferência direta pela proprietária. O checklist Cloudflare Pages está em `DEPLOYMENT.md` e pede verificar projeto, branch, comando, output, deploy automático, preview/indexação, headers, redirects, rotas e Lighthouse. Nenhuma configuração externa foi alterada.

### Encerramento comercial

- **Concluído:** correção de texto de produto e setas; build, 118 testes, QA de campanha, axe e varredura de 37 rotas; confirmação local dos 17 produtos e JSON-LD; comparação Lighthouse sem regressão relevante.
- **Pendente da proprietária:** confirmar os 17 nomes/preços/disponibilidades, arquivos, licenças, checkout/entrega no Kiwify e autorizar publicação. Nenhum checkout, compra ou formulário real foi enviado.
- **Pendente no preview autorizado:** confirmar SHA, domínio, branch, indexação, CSP/headers, redirects, rotas e três medições Lighthouse remotas. Não foi criado preview nem acessado o painel.
- **Futuro não bloqueador:** Core Web Vitals de campo e refinamentos de artes sociais previamente deferidos. Sem nova rodada de desenvolvimento estético.

**Fingerprint da candidata local `public/`: SHA-256 `c5ac850138f3e659cfe4a9325729731a9418e94ddda89012d12abbeaccc231e9` (568 arquivos).** É identidade do artefato local, não prova de deployment.

**Parecer: APROVADO COM RESSALVAS.** A apresentação local está pronta para a etapa de conferência comercial e operacional. A recomendação é iniciar publicação somente após o checklist Kiwify e a confirmação do preview/Cloudflare. Sem commit, push, merge ou deploy; aguardando aprovação explícita da proprietária.
