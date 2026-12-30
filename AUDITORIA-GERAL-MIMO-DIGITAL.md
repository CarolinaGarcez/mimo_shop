# Auditoria geral — Mimo Digital

**Data:** 22/12/2026  
**Escopo:** auditoria estática do repositório, build gerado, execução HTTP local e verificações não destrutivas. Nenhum código, produto ou configuração foi alterado.  
**Parecer geral:** loja com base técnica sólida e build reproduzível; não recomendo declarar o catálogo inteiro pronto para venda até revisar consistência comercial e concluir verificações visuais em navegador. Os dez produtos publicados estão tecnicamente habilitados para compra, mas a correspondência das ofertas Kiwify permanece sem confirmação.

## 1. Resumo executivo

O projeto é uma loja estática em HTML, CSS e JavaScript, com catálogo em JSON e publicação preparada para Cloudflare Pages. O estado encontrado não corresponde à referência de branch informada: a branch atual é `main`, no commit `cf4ce026297a3ab6f4b8092ac139232abd847e03`, sem alterações rastreadas pendentes antes da auditoria. Existem 592 arquivos rastreados. O working tree passou a conter apenas este relatório; `node_modules` e `dist/` são saídas locais ignoradas.

O build oficial isolado foi concluído em `dist/`: 479 arquivos allowlisted e dez páginas individuais de produtos, totalizando 489 arquivos e 66.132.006 bytes (aprox. 63,1 MiB). Os 114 testes astronômicos passaram. O teste inicial sem dependências falhou por ausência de `node_modules`; `npm ci` restaurou as versões do lockfile. `npm audit` e `npm audit --omit=dev` reportaram zero vulnerabilidades.

O catálogo tem 16 registros: dez publicados e seis em rascunho. Os seis rascunhos incluem preço e checkout, mas não têm imagem, estão com compra desabilitada e não geram página individual no build. Seus nomes e descrições usam grafia sem acentos e têm poucos detalhes técnicos; isso é aceitável como material interno, mas insuficiente para publicação comercial sem revisão e confirmação de conteúdo.

### Respostas ao parecer

| Pergunta | Resposta baseada nas evidências |
|---|---|
| A loja está pronta para vender? | **Parcialmente.** O fluxo dos dez produtos publicados está configurado. Confirmar manualmente cada oferta Kiwify, especialmente preço e produto, e revisar informações comerciais antes de tratar como pronta. |
| Informações dos produtos estão consistentes? | **Não completamente verificável.** Os seis novos itens correspondem aos preços e URLs de referência no JSON, mas estão em rascunho. Há divergência interna nos pôsteres: registros mostram R$ 9,90, enquanto a descrição diz “cada tema ... R$ 9,90”; a auditoria não confirmou o preço nas ofertas. |
| Existem riscos de segurança? | Não foi encontrado segredo exposto no material examinado. Há CSP e cabeçalhos configurados. A efetividade em produção e a configuração real do Cloudflare não foram verificadas. |
| SEO está corretamente implementado? | Há canonical, sitemap, robots, Open Graph e geração de metadados/dados estruturados no build. A correção de conteúdo e indexação real dependem de inspeção em navegador e Search Console; sitemap omite páginas do Mimo Astral e páginas de signo. |
| Experiência mobile adequada? | **Não avaliada visualmente.** CSS contém regras responsivas, mas não houve navegador automatizado disponível para inspeção nas larguras solicitadas. |
| Design parece profissional e consistente? | A estrutura e os tokens indicam direção visual própria. **Nota visual não atribuída**, pois não houve inspeção de capturas em navegador. |
| O que falta visualmente/UX? | Validar hierarquia, contraste, foco, áreas clicáveis, carrosséis, galeria, estados de erro e overflow em navegador real. |
| O que está exagerado ou desnecessário? | A folha `homepage-v2.css` contém ao menos 1.500 linhas e múltiplas regras tardias para seções; pode haver sobreposição de estilos. Sem inspeção visual e análise de cobertura, não é seguro recomendar remoção. |
| O que acrescentar/remover? | Acrescentar verificação automatizada de rotas e checklist de confirmação de ofertas. Não remover arquivos com base apenas em busca textual; não há prova suficiente para remoção segura. |
| Melhorias de conversão? | Tornar formato, conteúdo, forma de acesso e condições de cada produto mais concretos; destacar entrega digital e política de atendimento junto ao CTA; conferir paridade exata do checkout. |
| Chamada Mimo Astral está adequada? | A homepage inclui chamada e o fluxo tem portal, calculadora, resultados, grimório e compartilhamento. Posição e impacto visual/conversão não foram medidos. |
| Preparado para crescer em 2027? | **Razoavelmente.** Cadastro por JSON e template compartilhado ajudam; completar produto exige imagem e variantes, e status é binário (`draft`/`published`). Não há estado explícito `coming-soon`. |
| O que impede publicação? | Nenhum bloqueio técnico geral do build. Para produtos específicos: confirmação de checkout/preço e conteúdo. Para parecer de prontidão integral: faltam testes reais de navegador e ambiente Cloudflare. |
| Próxima implementação recomendada? | Corrigir as inconsistências comerciais verificadas e estabelecer uma rotina de validação do cadastro/checkout; depois rodar QA visual e acessível em navegador. |

## 2. Estado do repositório e arquitetura

- Branch: `main` (a referência anterior, `refactor/estrutura-definitiva-mimo`, não está ativa).
- HEAD: `cf4ce026297a3ab6f4b8092ac139232abd847e03`; mensagem: “Atualiza organização e limpeza do projeto Mimo”.
- Git: `main...origin/main`; sem mudanças rastreadas prévias à auditoria. 592 arquivos rastreados; nenhum não rastreado reportado antes da criação deste relatório.
- Diretórios principais: `src/pages`, `src/tools/mimo-astral`, `src/data`, `src/js`, `src/css`, `src/assets`, `src/templates`, `scripts`, `tests`, `vendor`, `public`.
- Dependências diretas: `astronomy-engine@2.1.19`, `moment-timezone@0.6.6`; dev: `fflate@0.8.4`. Scripts npm oferecem testes astronômicos, importação/otimização astral e QA de campanhas. O build é `node scripts/build-pages.mjs` (não há script npm de build).
- Build de auditoria: `node scripts/build-pages.mjs --out-dir dist --replace-existing`. O script só aceita essa saída temporária para build isolado e valida dados e allowlist.
- `public/` existe localmente, mas é ignorada e não rastreada. `dist/` foi criada como saída regenerável. Não há evidência de que o servidor existente na porta 8788 esteja servindo esta nova saída; ele é executado por `scripts/serve-pages-local.mjs`.
- `.git` ocupa cerca de 914 MB; `src/assets` cerca de 57,6 MB. São dados físicos locais, não tamanho de download da loja. Não se deve tratar o tamanho de `.git` como payload público.
- README descreve Cloudflare Pages, porém também referencia `DEPLOYMENT.md` em múltiplos pontos; o arquivo não está rastreado nem presente na raiz. A documentação de deploy/rollback está, portanto, quebrada ou desatualizada. `GUIA-CADASTRO-PRODUTOS.md` existe.
- Build não instala ou atualiza dependências. `npm ci` usado na auditoria instalou o lockfile e não mudou arquivos versionados.

## 3. Páginas, rotas e navegação

### Rotas de origem identificadas

- Loja: `/`, `/catalogo`, `/contato`, `/entrega-digital`, `/privacidade`, `/termos`, `/404.html`.
- Mimo Astral: `/mimo-astral/`, `/mimo-astral/signos/` e doze páginas `/mimo-astral/signos/{aries,touro,gemeos,cancer,leao,virgem,libra,escorpiao,sagitario,capricornio,aquario,peixes}/`.
- Dez páginas geradas: `/produtos/{a-luz-do-primeiro-natal,calendario-poster-2027-alma-praiana,calendario-poster-2027-brasilidades,calendario-poster-2027-universo-mistico,jardim-cosmico,kit-13,mulheres-tecnologia,natal-das-pequenas-coisas,natal-em-aquarela,os-biscoitos}/`.
- Os seis rascunhos não geram páginas individuais.
- Não há rota dedicada de categoria; categorias são experiências do catálogo. Não foi identificada busca textual no inventário de interface, apenas organização por categorias/filtros.

O servidor em `127.0.0.1:8788` respondeu HTTP 200 para as páginas institucionais e páginas do Mimo Astral testadas, incluindo todas as doze páginas de signo. A resposta de `/404.html` foi 200 por ser o arquivo de página, o que não testa o comportamento de URL inexistente. Não houve teste de todas as páginas de produto via navegador. O sitemap tem 16 URLs: raiz, catálogo, contato, entrega, privacidade, dez produtos e termos. Não inclui portal/calculadora nem páginas de signos. Avaliar se páginas de signo devem ser indexadas é decisão editorial; atualmente são acessíveis por link interno e não aparecem no sitemap.

### Experiência por área

| Área | Objetivo/evidência | Avaliação e recomendação |
|---|---|---|
| Homepage | Apresenta marca, lançamentos, categorias, processo de compra, Mimo Astral, personalizados, autora, newsletter e rodapé. | A sequência e a quantidade de blocos podem alongar a página. Validar repetição e CTA em desktop/mobile; não há medição visual. |
| Catálogo | Exibe produtos e categorias; inclui dez publicados e itens em preparação segundo dados/configuração. | Confirmar como drafts são anunciados, se placeholders são consistentes e se filtros retornam estados vazios compreensíveis. Sem teste de interação em navegador. |
| Produto | Template único gera dez páginas a partir do JSON. | Boa reutilização. Descrições de vários produtos são genéricas; confirmar conteúdo, formato e entrega para ajudar decisão. Melhor referência técnica a revisar é o calendário pôster, por trazer tamanhos, arquivos e conteúdo incluído. |
| Entrega, privacidade, termos | Páginas estáticas com links legais e instruções. | Conteúdo de privacidade do Astral é específico e coerente com o código observado. Termos remetem a direitos legais e entrega; revisão jurídica não faz parte desta auditoria. |
| Contato | Página própria e links diretos de contato. | Não houve envio; validar destino, abertura em mobile e consistência de horários/canais publicados. |
| 404 | `src/pages/404.html` incluída no build. | Resposta de URL inexistente e regras reais da plataforma não foram testadas em produção. |
| Mimo Astral | Portal, calculadora, resultados, diálogo de arte/compartilhamento e grimório no HTML/JS. | Há 114 testes automatizados; navegação visual, teclado e estados interativos seguem sem inspeção com browser. |

## 4. Produtos e ofertas

Os dez publicados possuem ID único, nome, categoria, preço, imagem, checkout, `purchaseEnabled: true`, status publicado e geram página. Os seis novos têm os preços e URLs indicados na solicitação, `purchaseEnabled: false`, `status: draft`, `image: ""` e sem preview; portanto não têm página individual nem checkout habilitado na loja. Isso impede que preço/checkout cadastrado se converta automaticamente em oferta pública, mas deixa dados de checkout guardados em rascunhos internos.

| Produto (ID) | Estado | Preço no JSON | Observação comercial |
|---|---:|---:|---|
| Kit Natal em Aquarela (`natal-em-aquarela`) | Publicado | R$ 14,90 | 10 cartões digitais; imagem e preview registrados. |
| Kit Natal Biscoitinhos (`os-biscoitos`) | Publicado | R$ 14,90 | 10 cartões digitais; imagem e preview registrados. |
| Kit Natal 13 esperança (`kit-13`) | Publicado | R$ 14,90 | Nome usa “esperança” em minúscula; revisar padronização editorial. |
| A Luz do Primeiro Natal (`a-luz-do-primeiro-natal`) | Publicado | R$ 14,90 | 10 cartões; nome inclui prefixo “Kit Natal”. |
| Mulheres que Coloriram a Tecnologia (`mulheres-tecnologia`) | Publicado | R$ 19,90 | PDF e tema de 20 mulheres informados; `previewImages` vazio. |
| Jardim Cósmico (`jardim-cosmico`) | Publicado | R$ 14,90 | Descrição muito curta; `kitContents` vazio. |
| O Natal das Pequenas Coisas (`natal-das-pequenas-coisas`) | Publicado | R$ 14,90 | História e atividades citadas, sem quantidade/formato detalhado. |
| Calendário Pôster 2027 — Brasilidades (`calendario-poster-2027-brasilidades`) | Publicado | R$ 9,90 | A4/A2, 4 arquivos, guia/cartão; texto também informa R$ 9,90 por tema. |
| Calendário Pôster 2027 — Alma Praiana (`calendario-poster-2027-alma-praiana`) | Publicado | R$ 9,90 | Mesmos detalhes e ponto de consistência de preço. |
| Calendário Pôster 2027 — Universo Místico (`calendario-poster-2027-universo-mistico`) | Publicado | R$ 9,90 | Mesmos detalhes e ponto de consistência de preço. |
| A Sementinha que Não Tinha Pressa (`a-sementinha-que-nao-tinha-pressa`) | Draft | R$ 19,90 | Referência confirma título/preço; cadastro sem acentos, imagem ou detalhes do arquivo. |
| Planner de Mesa — Essencial (`planner-de-mesa-essencial`) | Draft | R$ 14,90 | Cadastro sem acentos; formato, dimensões e itens não registrados. |
| Calendário de Mesa 2027 — Universo Místico (`calendario-mesa-2027-universo-mistico`) | Draft | R$ 14,90 | Cadastro sem acentos; formato triangular descrito, sem imagem e sem conteúdo confirmado. |
| Calendário de Mesa 2027 — Alma Praiana (`calendario-mesa-2027-alma-praiana`) | Draft | R$ 12,90 | Cadastro sem acentos; formato triangular, sem imagem/detalhes. |
| Planner Semanal — Mimo Organiza (`planner-semanal-mimo-organiza`) | Draft | R$ 14,90 | Cadastro sem acentos; coleção consta no nome, não em campo próprio; sem imagem/detalhes. |
| Mimo Astral — Seu Universo nas Estrelas (`mimo-astral-livro-de-colorir`) | Draft | R$ 24,90 | Cadastro sem acentos; imagem e prévias ausentes, conteúdo técnico não confirmado. |

Dados opcionais ausentes não são considerados erros por si: formato, dimensões, páginas, arquivos, impressão e licenças não devem ser inventados. Para os cartões, livros e planners, a loja precisa explicitar o que vem no arquivo sempre que houver informação confirmada. Não foi comparado o conteúdo pago completo dos assets nem feita avaliação de exposição de previews por imagem, porque não houve inspeção visual.

### Checkouts Kiwify

HEAD foi executado nos 16 endereços do catálogo e retornou HTTP 200, sem redirecionamento observado. Isso comprova apenas resposta HTTP ao método usado. Não comprova que a página renderize corretamente, que a oferta esteja ativa, que o título/preço coincidam, que a forma de pagamento esteja disponível, nem comportamento mobile ou parâmetros UTM. Os seis links novos batem literalmente com as URLs informadas na solicitação. É necessária conferência manual autenticada no painel Kiwify para título, valor, status, entrega configurada e checkout final. Nenhuma compra foi realizada.

## 5. Disponibilidade e ativação

O schema permite `draft` e `published`; não há enum para `coming-soon` ou `unavailable`. O build cria páginas para itens publicados, e compra exige `purchaseEnabled`. Os drafts atuais têm imagem vazia, então não há como avaliar se um placeholder público é consistente. A existência de checkout em draft não significa que possa ser comprado pela loja, mas amplia a superfície de dados internos no catálogo público se o JSON integral for copiado ao build; verificar se `data/products.json` resultante contém os registros draft e se é intencional. Na implementação observada, o JSON de origem é parte da allowlist.

Recomendação: definir explicitamente se “em breve” é público, testar que não tenha CTA/oferta no JSON-LD e documentar sequência de ativação (imagem, preço, checkout, conteúdo, build, QA). Não é necessário mudar estado enquanto os itens continuam internos.

## 6. Design, UX e conversão

As páginas de origem declaram `lang="pt-BR"`, usam landmarks e há tokens de design em `tokens.css`. O projeto utiliza fontes locais com arquivos de licença e imagens WebP. Isso sustenta identidade autoral, mas não é evidência suficiente para uma nota visual.

Notas específicas das seções da homepage — **não avaliadas visualmente**: cabeçalho/menu, banner, letreiro, carrossel, campanhas, categorias, catálogo, chamada Mimo Astral, personalizados, apresentação da Carol, Cartinhas do Ateliê, newsletter e rodapé. O HTML expõe esses blocos; composição, espaçamento, legibilidade, equilíbrio de marca e conversão dependem de renderização real.

Fluxos solicitados (conhecer loja, escolher livro/planner/calendário/presente, usar Astral, saber entrega, contato, lançamentos e compra mobile): arquitetura cobre os destinos centrais; etapas, filtros, feedback e fricções não foram exercitados por falta de navegador. A newsletter integra Brevo segundo código e política; não foi submetida. Não foi feita alegação sobre taxa de conversão ou comportamento de vendas.

## 7. SEO

- Verificado no código/build: canonicals e metadados Open Graph/Twitter nas páginas; titles/descriptions nas páginas de origem; sitemap XML; `robots.txt` permitindo rastreamento e apontando ao sitemap; geração de dados estruturados pelo build; rotas de produto amigáveis.
- Limitação: domínio canônico observado é `https://mimo-shop.pages.dev`; não foi confirmado se é domínio comercial definitivo.
- Sitemap contém 16 URLs e deixa de fora Mimo Astral e páginas de signo; páginas legais e produtos publicados estão presentes. Rever seleção e atualizar sitemap conforme a estratégia de indexação.
- O JSON de drafts pode ser distribuído junto ao site por estar na allowlist, embora suas páginas não sejam geradas. Isso não é o mesmo que indexação, mas revela nomes, preços e checkouts internos a quem inspecionar o arquivo. Confirmar intenção e evitar inclusão de ofertas privadas se dados não devem ser públicos.
- Search Console, indexação, rankings, rich results reais, canonical escolhido pelo Google e redirecionamentos do domínio não foram acessados; sem inventar resultados.

## 8. Segurança

Configuração `_headers` encontrada: CSP com `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, restrição de scripts/fontes/conexões, `upgrade-insecure-requests`; HSTS de um ano; `X-Frame-Options: DENY`; `X-Content-Type-Options: nosniff`; `Referrer-Policy: strict-origin-when-cross-origin`; Permissions Policy bloqueia câmera, geolocalização, microfone e payment. `_redirects` bloqueia caminhos de ferramentas, testes, arquivos internos e `.git` para 404. Build valida allowlist.

O build foi executado com sucesso e a saída contém 479 arquivos allowlisted mais dez HTML gerados. Nenhuma credencial foi impressa ou identificada nesta inspeção dirigida. `npm audit` encontrou zero vulnerabilidades. A auditoria não revisou individualmente todo o histórico Git por segredos, não confirmou source maps/headers/HTTPS em produção e não executou fuzzing/XSS. CORS não aparenta ser requisito de API própria; ainda assim os endpoints externos não foram auditados.

## 9. Privacidade e LGPD

A política descreve newsletter Brevo, hospedagem e limites de visibilidade de logs, pedidos personalizados e processamento local dos dados do Mimo Astral. O código da ferramenta e os testes indicam cálculo local, dados de cidades carregados do próprio site e ausência de retenção persistente de dados de nascimento; a preferência de animações pode usar armazenamento local. Isso parece alinhado à declaração publicada. Compartilhamento voluntário pode entregar PNG/legenda a serviços selecionados pelo sistema operacional.

Não houve submissão de formulários nem inspeção de tráfego por browser. Fornecedores podem manter logs técnicos não observáveis no repositório. Uso de fotografias em serviços de IA, retenção e compartilhamento dependem de processos externos e continuam como ponto de transparência a confirmar antes do pedido personalizado. Este parecer não é certificação jurídica.

## 10. Performance, acessibilidade e responsividade

O output de build soma aproximadamente 63,1 MiB, incluindo imagens, fontes, cidades e assets Astral. Não foram calculados payloads por rota, Lighthouse, LCP/CLS/TBT/FCP, nem três medianas: Lighthouse e browser não estão instalados. As imagens incluem formatos WebP e variantes otimizadas em partes do catálogo; não se verificou cobertura completa de `srcset`, lazy loading ou peso percebido de cada página.

WCAG 2.2 AA: **não avaliada integralmente**. HTML apresenta labels/ARIA e algumas regiões live no Astral; não houve axe nem teste manual com leitor de tela/teclado/contraste. Responsividade nas larguras 320–1920 px e navegadores Chrome/Firefox/WebKit: **não avaliada**. Há media queries na folha CSS, mas isso não substitui inspeção real.

## 11. Mimo Astral

O conjunto contém portal, calculadora, doze páginas de signos, catálogo de cidades e serviços de conversão de fuso, posições celestes, ascendente, conteúdo e compartilhamento. A suíte completa passou: 114 testes, incluindo referência independente NASA/JPL Horizons DE441, limites de signos, fusos históricos/DST, horários inexistentes/duplicados, coordenadas, entradas inválidas e ausência de persistência entre chamadas. A suíte distingue incertezas e casos em que não deve afirmar ascendente.

Isso é boa evidência matemática e de lógica; não substitui verificação visual de geocodificação/seleção, mensagens em tela, teclado, leitor de tela, performance ou compatibilidade de navegadores. A calculadora não foi submetida durante esta auditoria para evitar qualquer envio externo e por ausência de browser automatizado. A política afirma cálculo local, coerente com módulos e testes examinados.

## 12. Código, arquivos e documentação

Pontos favoráveis: fonte organizada por domínio, dados de produtos centralizados em JSON, schema, template de produto e scripts de build/QA. A base permite cadastrar sem editar HTML de cada página, embora novas imagens e variantes precisem ser preparadas e allowlist de assets de página/campanha possa precisar de atualização.

Possível manutenção: `homepage-v2.css` excede 1.500 linhas e contém ajustes adicionais ao fim do arquivo; há potencial de cascata redundante, a confirmar por cobertura CSS e inspeção visual. Não foi listado arquivo como removível sem rastrear referências. O diretório `.git` local é grande (~914 MB); investigar objetos/histórico em tarefa própria antes de limpeza. README tem referências obsoletas a `DEPLOYMENT.md`, que não existe. É necessário corrigir a documentação operacional antes de depender dela para deploy/rollback.

## 13. Resultados dos testes

| Verificação | Resultado |
|---|---|
| Build oficial em `dist/` | Passou; 479 arquivos allowlisted, 10 páginas de produto geradas, 489 arquivos finais. |
| Testes Astral | 114 passaram, 0 falharam. |
| `npm audit` | 0 vulnerabilidades reportadas após `npm ci`. |
| Rotas institucionais e Astral pelo servidor 8788 | HTTP 200 nas rotas consultadas. |
| 16 URLs Kiwify | HTTP 200 via HEAD; sem confirmação comercial. |
| Rotas de produto, mobile, browser, console/network | Não executadas integralmente. Browser automation indisponível. |
| Lighthouse / axe | Indisponíveis no ambiente; sem métricas inventadas. |
| Formulários, pagamento, painel Kiwify, produção Cloudflare | Não submetidos/acessados. |

## 14. Notas

Notas são atribuídas somente onde há evidência estática/técnica; visual e experiência real permanecem não avaliadas. Notas não são certificações.

| Critério | Nota | Justificativa |
|---|---:|---|
| Segurança (estática) | 8/10 | CSP e cabeçalhos fortes, allowlist e zero vulnerabilidades auditadas; falta verificar produção e histórico completo. |
| Mimo Astral (lógica) | 9/10 | 114 testes abrangentes e integração com referências JPL; browser/UX não avaliados. |
| Arquitetura | 8/10 | JSON + schema + template + build reproduzível; estado draft/coming-soon e dados internos em saída requerem decisão. |
| Manutenibilidade | 7/10 | Separação por domínio e testes; CSS extenso e processo/documentação de deploy inconsistente. |
| SEO técnico estático | 7/10 | Metadados/sitemap/canonical/schema presentes; sitemap incompleto e indexação real desconhecida. |
| Documentação | 5/10 | Há README e guia de cadastro, mas referências a arquivo ausente prejudicam deploy/rollback. |
| Desempenho | Não avaliado | Sem Lighthouse ou browser; tamanho total do build não é nota de velocidade. |
| Design, UX, mobile, acessibilidade, conversão | Não avaliado | Inspeção renderizada e testes manuais não disponíveis. |

**Nota geral parcial:** 7,3/10, média aritmética simples das seis notas numéricas acima (segurança, Astral, arquitetura, manutenção, SEO estático e documentação). Não representa qualidade visual, usabilidade ou prontidão comercial completa.

## 15. Problemas e plano de ação

Esforço aproximado em pessoa-horas; “impede publicação” se refere ao escopo afetado, não à possibilidade técnica de servir a loja.

| ID | Área / localização | Evidência e impacto | Prioridade | Recomendação | Esforço / dependência | Impede publicação? |
|---|---|---|---|---|---|---|
| MIMO-01 | Docs — `README.md`, `DEPLOYMENT.md` | README aponta para arquivo ausente; preview, publicação e rollback não têm instrução operacional verificável. | P1 | Atualizar referências e consolidar procedimento de deploy/rollback em documento existente. | 1–3h; confirmar fluxo Cloudflare. | Não bloqueia o build; bloqueia operação segura por quem depende do guia. |
| MIMO-02 | Comercial — 10 produtos publicados e Kiwify | HEAD 200 não confirma título, preço ou disponibilidade da oferta. | P1 | Conferir manualmente as 10 ofertas no painel e comparar checkout, preço e entrega. | 1–2h; acesso Kiwify. | Sim para declarar venda sem ressalvas; não para servir páginas. |
| MIMO-03 | SEO/privacidade comercial — `src/data/products.json`, build | Registros draft incluem preço e checkout e o arquivo JSON está na allowlist. Pode expor planejamento interno. | P1 se dados forem confidenciais; P2 caso contrário | Confirmar conteúdo publicado no build e decidir se drafts precisam ser filtrados da saída. | 1–2h; decisão de visibilidade. | Não para itens públicos; pode impedir publicação de drafts confidenciais. |
| MIMO-04 | Catálogo — três calendários pôster | Descrição declara R$ 9,90 por tema e o campo de cada produto também é R$ 9,90; confirmar que oferta não usa outro preço/condição e evitar ambiguidade. | P1 | Conferir oferta/parcelas/escopo no painel e deixar claro que o tema é vendido separadamente. | 1h; acesso Kiwify. | Não, se preço confirmado. |
| MIMO-05 | Astral e loja — QA de browser | Não foi possível testar rotas de produto, interações, mobile, console, navegação por teclado nem renderização. | P1 | Executar QA com Chromium/Firefox/WebKit e registrar console, rede, screenshots e axe. | 4–8h; browser e ambiente de preview. | Não há falha confirmada; impede atestado completo. |
| MIMO-06 | SEO — `sitemap.xml` | Não lista portal Mimo Astral ou signos acessíveis. | P2 | Rever estratégia e incluir apenas rotas que devem ser indexáveis; verificar canonicals. | 1–2h; decisão editorial. | Não. |
| MIMO-07 | Catálogo — seis drafts em `products.json` | Sem imagens, sem campos técnicos e nomes/descrições sem acentos; não publicáveis sem revisão dos dados reais. | P2 | Completar somente com material confirmado e passar checklist antes de ativar. | Variável; assets e dados do produto. | Sim para publicar esses seis; não para os dez ativos. |
| MIMO-08 | Privacidade — personalizados | Política não determina ferramenta, compartilhamento, retenção e exclusão de imagens de clientes no processo externo de IA. | P2 | Definir fluxo real e explicar ao cliente antes de solicitar fotografia. | 2–4h; mapear fornecedores/processo. | Não para loja atual; sim para fluxo personalizado informado adequadamente. |
| MIMO-09 | Performance/acessibilidade | Sem Lighthouse, axe, contraste ou teste teclado; métricas são desconhecidas. | P2 | Rodar auditoria em browser nas páginas representativas e corrigir achados confirmados. | 3–6h; browser/tooling. | Não confirmado; requisito para parecer de qualidade completo. |
| MIMO-10 | Código — `homepage-v2.css` | Folha extensa com regras tardias sobrepostas potencialmente difíceis de manter. | P3 | Medir CSS não utilizado e inspecionar cascata antes de qualquer refatoração. | 2–5h; cobertura/renderizações. | Não. |
| MIMO-11 | Dados editoriais — `products.json` | Variações de caixa, acentuação e concisão; vários produtos não explicam formato/quantidade apesar de o consumidor precisar saber o que recebe. | P2 | Revisar nomes e completar apenas características comprovadas no arquivo final. | 2–4h; fonte dos produtos. | Não para todos; pode afetar compreensão de produto individual. |
| MIMO-12 | Git/armazenamento | `.git` local ~914 MB. Sem análise de objetos não é possível distinguir histórico necessário de duplicação. | P3 | Investigar objetos grandes e assets históricos; não reescrever histórico nem apagar sem plano. | 1–3h. | Não. |

### Ordem recomendada

1. Conferir preços, títulos, disponibilidade e entrega dos produtos publicados no painel Kiwify; resolver ambiguidades dos calendários pôster.
2. Resolver documentação de deploy/rollback e decidir a política para dados de drafts no build público.
3. Fazer QA visual, responsivo, funcional e acessível em navegador real, incluindo todas as páginas de produto e erros de console/rede.
4. Atualizar sitemap conforme estratégia de indexação e completar dados comerciais dos seis lançamentos com evidência dos arquivos originais.
5. Mapear o processo de fotos em encomendas personalizadas e revisar a comunicação de privacidade.

## 16. Limitações

Não houve login no Cloudflare, Kiwify, Brevo ou Google Search Console; não se verificaram domínio de produção, oferta ativa, registros de analytics, indexação, headers servidos em ambiente remoto nem logs de terceiros. Nenhuma compra ou submissão foi feita. Não havia Playwright, Puppeteer, Lighthouse ou axe instalados e não se instalaram ferramentas permanentes; inspeção renderizada, screenshots, breakpoints, foco/leitor de tela e desempenho real ficam pendentes. Não houve revisão manual integral de cada arquivo/histórico Git nem validação jurídica. Toda afirmação acima distingue essas ausências de defeitos confirmados.
﻿
---

# Complemento — auditoria em Chromium (22/12/2026)

**Escopo deste complemento:** inspeção renderizada do build atual servido em `http://127.0.0.1:8837/`, cujo diretório foi gerado novamente após a correção de validação. Chromium headless; 31 rotas, capturas desktop (1440 px) e mobile (390 px), testes de largura, axe-core 4.14.1 e Lighthouse 13.9.1. As capturas, relatórios JSON e logs permanecem fora do repositório em `%TEMP%\mimo-visual-audit`. Nenhuma compra, formulário externo, submissão ao Google, deploy, push ou merge foi feita.

## Correção do build bloqueado

O erro exato era `Pages build failed: price, category, subcategory, checkout and enabled purchase state must match the approved data for natal-em-aquarela`. O primeiro registro denunciado foi `natal-em-aquarela`, mas o campo que divergia era **`name`**. O validador comparava também o nome com o cadastro aprovado, porém a mensagem agregada omitia esse campo. Uma edição anterior do JSON havia substituído caracteres Unicode (travessão e acentos) por `?`, por exemplo em `Kit Natal em Aquarela — 10 Cartões Digitais`. A comparação com `HEAD` mostrou a grafia original correta na última versão funcional. Corrigi os nomes comprometidos com as grafias comerciais confirmadas e tornei a mensagem do validador específica para cada campo. Nenhuma regra foi relaxada e nenhum dado comercial foi inventado. A inspeção encontrou o mesmo tipo de corrupção em outros nomes; por isso todos os 16 nomes foram verificados/corrigidos, não apenas o primeiro apontado.

## Estado de validação atual

- Build completo: **passou**, 480 arquivos allowlisted gerados e validados em `dist` (além das páginas geradas conforme o script atual).
- Validação comercial: **16/16 registros passaram**; os dez publicados seguem com preço/checkout habilitados e os seis `coming-soon` seguem sem oferta ou URL de checkout no JSON público. Os checkouts de origem foram preservados.
- Testes astronômicos: **114 passaram, 0 falharam**.
- Regressão comercial: passou — IDs, preços informados, estados, checkouts de origem e saída pública; ofertas Product/Offer presentes apenas nos dez publicados.
- Auditoria de dependências previamente executada no ciclo de estabilização: `npm audit` sem vulnerabilidades reportadas.
- Build não publicado. O servidor de preview usa exatamente o `dist` recém-gerado; endereço local `http://127.0.0.1:8837/`.

## Capturas e rotas examinadas

Foram capturadas as 31 rotas públicas em desktop e mobile: homepage, catálogo, dez produtos publicados, contato, entrega digital, privacidade, termos, 404, portal Mimo Astral, índice dos signos e doze signos. O portal também foi exercitado em estados de calculadora vazia, resultado, compartilhamento e grimório. Os nomes de arquivo e resultados por rota estão em `%TEMP%\mimo-visual-audit\capture-metrics.json` e nos `.jpg` do mesmo diretório. Os estados interativos axe estão em `axe-current.json` e `axe-report.json` nessa pasta.

Todas as 31 rotas foram verificadas em **320, 360, 390, 430, 768, 1024, 1280, 1440 e 1920 px**: nenhum `scrollWidth` excedeu a largura útil do viewport. Não foram encontrados erros JS, falhas de rede ou fontes/imagens sem carregamento, com uma exceção de asset que é carregado como arquivo vazio (detalhada abaixo). As páginas não foram capturadas em cada largura; as capturas entregues são 1440 e 390 px. O teste manual de foco por teclado percorreu os primeiros controles do catálogo: logo, menu, busca e filtros, com foco navegável. Foi confirmado `prefers-reduced-motion: reduce`; a duração de animação observada no elemento testado caiu para `0.00001s`. Não foi feito teste completo com leitor de tela nem validação de zoom real a 200%; isso permanece pendente.

## Avaliação visual e notas fundamentadas

Escala 1–10, síntese de capturas desktop/mobile e navegação disponível; notas são avaliação de UX visual, não uma certificação. Componentes do catálogo, rodapé e cards aparecem repetidos em muitas rotas, então a tabela evita fingir uma diferença editorial onde o mesmo template é reutilizado.

| Página / seção | Nota | Evidência e leitura |
|---|---:|---|
| Homepage — cabeçalho, hero, letreiro, lançamentos e categorias | 8/10 | Composição autoral, paleta clara e tipografia própria, com produto e campanha em primeiro plano. A identidade é fácil de distinguir e a sequência leva ao catálogo. Há muitos blocos longos abaixo da dobra; as capturas não sustentam remover seções, mas a chamada comercial poderia ser mais concisa. |
| Homepage — catálogo, Mimo Astral, personalizados, Carol, Cartinhas e rodapé | 7/10 | Boa continuidade de cores e fotografia/ilustração. O banner Mimo Astral atualizado é mais integrado ao creme/lilás e deixa clara a calculadora grátis e o livro “Em breve”, sem inventar capa nem oferecer checkout. Alguns textos dos cards exibem `?` literal; isso parece corrupção de conteúdo, não escolha gráfica. Footer/consentimento têm controles pequenos (axe). |
| Catálogo | 7/10 | Cards e preços são fáceis de escanear, estados Em breve estão distintos e busca textual já existe. Filtros e busca foram localizados com teclado. O catálogo cresce em altura no celular; manter busca visível e dar mais contraste aos estados desabilitados ajudaria. Sem falha de layout nos nove breakpoints. |
| Produtos — template comum, 9 páginas sem asset quebrado | 7–8/10 | Layout de produto, preço, galeria/CTA e entrega digital são consistentes. Jardim Cósmico e calendários têm apresentação clara; Mulheres que Coloriram a Tecnologia tem menos prévias e reduz a segurança de compra. As descrições corrompidas por `?` prejudicam leitura e confiança em cards relacionados. |
| Kit Natal 13 Esperança | 4/10 | A imagem principal referenciada está vazia (arquivo de 0 bytes), visível como imagem quebrada na página; o mesmo asset aparece em cards relacionados de outras páginas. É defeito funcional de asset. Precisa do mockup original; não foi substituído por imagem inventada. |
| Institucionais — contato, entrega, privacidade, termos | 7/10 | Tipografia legível e estrutura textual clara, especialmente a explicação de entrega. São páginas extensas e pouco visuais, mas o propósito informativo está atendido. Links pequenos no rodapé e checkbox de consentimento são apontados por axe. |
| 404 | 7/10 | Página renderiza como rota própria e explica recuperação da navegação. Teste local da rota `/404.html` valida o arquivo; não simulou o tratamento de URL inexistente pelo Cloudflare remoto. |
| Portal Mimo Astral | 8/10 | Tratamento visual consistente com o produto editorial e boa apresentação da ferramenta. A decoração está relativamente equilibrada; Lighthouse local mostra LCP móvel alto, indicando revisão de carregamento/imagens. |
| Calculadora / resultados / compartilhamento / grimório | 8/10 | Estados e navegação foram examinados no Chromium e axe não encontrou violações nesses fluxos. Mantém linguagem própria e separa interface de cálculo. A avaliação não representa leitor de tela completo nem teste com compartilhamento externo. |
| Índice dos signos | 7/10 | Os doze acessos têm ilustração e identidade. axe acusa nome acessível inconsistente com o texto visível nos 12 links; afeta usuários de voz/controle por fala. |
| Páginas individuais dos signos | 8/10 cada | Páginas coerentes e distintas, com ilustração e hierarquia editorial. Os doze scans individuais de axe passaram sem violações. |

**Mais bem resolvida:** páginas individuais dos signos (identidade consistente e axe limpo) e o portal Astral. **Menos bem resolvida:** Kit 13, devido ao mockup vazio. Não há base para dizer que as outras nove páginas são visualmente idênticas em qualidade de conteúdo: o template é igual, mas a densidade das informações e prévias varia.

### Achados reais com prioridade

| Prioridade | Página / elemento | Evidência | Impacto | Recomendação |
|---|---|---|---|---|
| P1 | `/produtos/kit-13/` — imagem de produto e cards relacionados | `src/assets/images/products/cards/natal-13-esperanca-mockup.webp` tem 0 bytes; imagens quebradas observadas em quatro rotas que reutilizam esse asset. | Produto publicado fica sem mockup principal; reduz confiança e acabamento do catálogo. | Recuperar o arquivo original e validar tamanho/dimensões no build. Não criar uma capa representativa sem o original. |
| P1 | Produtos/cards — textos do cadastro | Capturas mostram `?` em palavras que deveriam ter acentos, como `Calend?rio`, `conte?do`, `hist?ria`, `c?smico` e `f?sico`. | Erros aparentes em conteúdo comercial em múltiplas páginas, comprometem credibilidade e compreensão. | Revisar todos os campos textuais do JSON contra materiais confirmados; corrigir a codificação/editor de origem e incluir verificação de caracteres. Não completar características por inferência. |
| P1 | Homepage — campanha do calendário | axe `color-contrast` sério em `.calendar-launch-badge`, `#campaign-title-1` e `.calendar-launch-description`; também `aria-allowed-role` menor no slide. | Texto da campanha pode ser ilegível em contraste insuficiente; semântica do componente tem papel ARIA inadequado. | Ajustar cores de texto/fundo e remover ou corrigir o papel ARIA conforme o elemento semântico. Evidência em `axe-report.json`. |
| P1 | Índice dos signos | axe `label-content-name-mismatch` sério nos 12 links do índice e no scan da rota geral. | Rótulo acessível não corresponde ao texto que a pessoa vê; atrapalha reconhecimento por voz e usuários de fala. | Fazer o nome acessível começar pelo texto visível e preservar complemento apenas quando necessário. |
| P1 | Consentimento Brevo e links do footer | axe `target-size` sério em homepage, catálogo e páginas institucionais; maior recorrência em `#CONSENTIMENTO_MIMO` e links do rodapé. | Alvos pequenos dificultam toque e controle motor, sobretudo em mobile. | Aumentar área de toque para pelo menos o critério WCAG 2.2 AA aplicável e manter espaçamento visual. |
| P2 | Páginas de loja — announcement bar | axe `region` moderado na homepage e páginas dos dez produtos: faixa fora de landmark. | Leitores de tela não ganham uma região nomeada para o aviso. | Integrar o aviso ao landmark apropriado ou marcar como conteúdo complementar semanticamente coerente. |
| P2 | Produtos — Mulheres que Coloriram a Tecnologia | Cadastro sem imagens de prévia; a página depende da capa/descrição. | Cliente não consegue inspecionar exemplos internos do material antes da compra. | Solicitar prévias aprovadas à proprietária e publicar apenas quando disponíveis, se forem parte do processo comercial. |
| P2 | Mimo Astral / produto e catálogo mobile | Lighthouse lab móvel apresenta LCP mediano 4,6–19,9 s conforme a rota, ainda que rede local/simulação alterem o valor. | Pode atrasar a percepção de conteúdo principal em aparelhos/rede móvel. | Investigar imagem LCP, dimensões, prioridade, compressão e CSS/JS não usado; repetir medição em hosting representativo antes de decidir. |

**Sugestões estéticas, não defeitos demonstrados:** testar uma busca mais evidente no topo do catálogo; reduzir repetições de chamadas entre homepage e cards; manter animação sutil. O catálogo tem 16 produtos e busca textual, portanto busca é útil hoje e fica mais importante ao crescer. Não há evidência para remover seções nem redesenhar toda a identidade.

## Acessibilidade — axe-core

Foram analisadas as 62 capturas base (31 rotas × desktop/mobile). O relatório contém 40 instâncias agregadas, cinco tipos de violação: 16 instâncias de impacto sério, 22 moderadas e 2 menores; nenhuma crítica. A contagem é de instâncias de violações agrupadas na execução, não número de elementos únicos. Os tipos são `color-contrast`, `target-size`, `label-content-name-mismatch`, `region` e `aria-allowed-role`. Os 12 signos individuais passaram. Em interações do Astral, portal, calculadora vazia/resultado, compartilhamento e grimório passaram; índice dos signos repetiu a inconsistência dos nomes acessíveis. Uma verificação axe não substitui leitor de tela, teste integral de teclado ou auditoria normativa completa.

## Lighthouse — medianas de três execuções por cenário

Lighthouse 13.9.1, executado localmente contra o build em Chromium. Valores simulados/lab; não são Core Web Vitals de usuários nem desempenho de produção.

| Rota | Dispositivo | Performance | Acessibilidade | Best Practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Homepage | Desktop | 100 | 97 | 100 | 100 | 527 ms | 607 ms | 0 ms | 0,000 |
| Homepage | Mobile | 93 | 97 | 100 | 100 | 2.559 ms | 2.559 ms | 0 ms | 0,000 |
| Catálogo | Desktop | 87 | 96 | 100 | 100 | 367 ms | 1.330 ms | 0 ms | 0,208 |
| Catálogo | Mobile | 70 | 96 | 100 | 100 | 1.505 ms | 7.208 ms | 0 ms | 0,137 |
| Produto — Jardim Cósmico | Desktop | 91 | 100 | 100 | 100 | 489 ms | 1.950 ms | 0 ms | 0,000 |
| Produto — Jardim Cósmico | Mobile | 72 | 100 | 100 | 100 | 2.409 ms | 10.209 ms | 0 ms | 0,000 |
| Portal Mimo Astral | Desktop | 78 | 100 | 100 | 100 | 446 ms | 4.626 ms | 0 ms | 0,023 |
| Portal Mimo Astral | Mobile | 73 | 100 | 100 | 100 | 1.956 ms | 19.883 ms | 3 ms | 0,024 |

A maior oportunidade é LCP no catálogo/produto/Astral móvel; CLS do catálogo também merece inspeção. Os relatórios completos `lh-*.json` incluem auditorias de imagens, recursos CSS/JS e oportunidades. Lighthouse calculou até cerca de 150–254 KB potenciais de CSS não usado nos cenários; isso não significa economia integral sem validar CSS crítico/dinâmico. Mimo Astral indicou perto de 157 KB de JS potencialmente não usado em sua rota. O score de homepage desktop não invalida achados axe específicos: a amostra do axe cobriu mais estados e cada ferramenta agrega resultados de modo diferente.

## Jornadas UX simuladas

- **Encontrar/comparar produto, planner, calendário e livro de colorir:** catálogo e filtros acessíveis, busca textual presente; preço e estado aparecem nos cards. Filtros/campos e navegação foram visitados sem finalizar compra. A preferência por planners é descoberta pela categoria, e calendários pelos filtros/listagem.
- **Entrega digital:** página institucional presente e relacionada ao fluxo dos produtos. Não foi comprado arquivo nem acionado checkout.
- **Mimo Astral:** portal, formulário vazio, resultado com dados de teste locais, compartilhar e grimório foram abertos. Não houve submissão externa. CTA da calculadora da homepage navega ao portal; livro permanece “Em breve”, preço R$ 24,90 proveniente do cadastro e sem botão de compra.
- **Contato:** rota renderiza; nenhum formulário ou contato real foi enviado.
- **Celular:** verificadas larguras e capturas; menu abre conforme interação observada e alvos pequenos foram reportados por axe. Não se simulou compra.

## Respostas objetivas

1. **Bonito e a preservar:** identidade tipográfica e cromática, hero autoral, ilustrações dos signos, linguagem visual do Astral, exposição clara de preços/estados e consistência base do template.
2. **Amador ou quebrado:** mockup de 0 bytes no Kit 13 e texto com `?` literal; contraste baixo da campanha e alvos pequenos dão acabamento funcional insuficiente.
3. **Falta visualmente:** mockup original do Kit 13, prévias de Mulheres que Coloriram a Tecnologia e mais exemplos reais de conteúdo nos produtos sem dados confirmados.
4. **Falta em UX:** alvos de toque maiores, rótulos acessíveis compatíveis com os nomes visíveis, resolução das violações de contraste e feedback mais rápido de conteúdo móvel quando investigação de LCP confirmar causa.
5. **Exagerado:** a homepage é longa e há campanhas/chamadas em várias seções; isto é sugestão de síntese editorial, não falha comprovada nem razão para remover blocos.
6. **Prejudica venda:** palavras corrompidas, imagem quebrada, ausência de prévia em um produto e LCP móvel potencialmente lento; contraste afeta compreensão da campanha.
7. **Acrescentar:** mockup/previews originais autorizados e textos comerciais revisados contra PDFs; sem inventar atributos.
8. **Simplificar:** frases repetidas de chamadas, caso análise editorial futura confirme duplicidade; priorizar copy curta nos cards e detalhe na página do produto.
9. **Remover:** nenhum bloco visual foi comprovadamente dispensável; remover `?` substituindo pelo caractere correto é correção de conteúdo, não corte editorial.
10. **Conjunto mínimo para finalizar:** recuperar mockup do Kit 13; corrigir acentuação/codificação de todos os campos; sanar contraste e nomes ARIA; ampliar alvos de toque/links; confirmar prévias/dados comerciais; investigar LCP e CLS em ambiente representativo; repetir browser/axe/Lighthouse após as correções.

## Pendências

- Proprietária precisa fornecer o mockup original válido do Kit 13 e, se disponíveis, prévias aprovadas de Mulheres que Coloriram a Tecnologia.
- Revisar texto corrompido contra originais comerciais, pois a auditoria identifica caracteres inválidos mas não autoriza adivinhar a formulação correta.
- Auditoria manual completa com leitor de tela e zoom 200% não executada; nenhuma afirmação de WCAG integral.
- LCP precisa de investigação em ambiente de hospedagem representativo, pois execução local e throttling sintético não equivalem a produção.
- A 404 foi testada como página incluída no build, não como resposta da Cloudflare em ambiente publicado.
- As notas visuais são julgamento fundamentado em capturas, e não métricas objetivas de conversão. Nenhum layout foi alterado para atender à auditoria; o único refinamento de interface presente neste build é o banner Mimo Astral feito na etapa anterior.
﻿
---

# Complemento — implementação 07: correções visuais e editoriais (22/12/2026)

## Correções realizadas

- O arquivo `src/assets/images/products/cards/natal-13-esperanca-mockup.webp` tinha 0 bytes também no HEAD `cf4ce026297a3ab6f4b8092ac139232abd847e03`; o histórico local contém somente essa versão vazia. No mesmo diretório havia `natal-13-esperanca-preview.webp`, uma prévia original e válida do mesmo mockup. Usei essa imagem existente para restaurar o caminho principal do produto, sem gerar ou inventar arte. Após recuperação: WebP íntegro, 841.318 bytes, 1122 × 1402 px. A imagem voltou a aparecer no card e na página do produto.
- Corrigi somente grafias/acentos reconhecíveis em campos textuais de produtos, incluindo “cartões”, “ilustrações”, “físico”, “conteúdo”, “história”, “cósmico”, “calendário”, “pôster”, “impressão”, “coleção”, “Místico”, “zodíaco” e as expressões “tema é vendido” e “Calendário 2027 — 12 meses”. As correções foram aplicadas com correspondências contextuais; nenhum ponto de interrogação legítimo foi substituído. IDs, preços, checkouts, categorias e status foram preservados.
- Acrescentei ao build checagem fatal de UTF-8 para arquivos textuais lidos pelo gerador e validação das imagens de produtos, prévias e campanha: arquivo não vazio, contêiner RIFF/WebP íntegro, chunks sem truncamento e dimensões positivas. A imagem inválida do Kit 13 agora reprovaria o build.
- Removi a animação de opacidade da entrada da campanha. Axe apontava contraste até 1,95:1 durante a transição; a animação agora mantém texto opaco e anima apenas o deslocamento, sem mudar a composição. A busca recebeu borda mais visível e foco destacado. Estados Em breve agora usam texto/borda ameixa e fundo rosa claro com contraste melhor.
- Títulos de produtos Em breve permanecem texto estático dentro do H2, em vez de controles disabled com aparência nativa de botão cinza. Cards, preços, ações e altura do grid permanecem alinhados; não foi necessário mudar a estrutura geral.
- Revisei as chamadas da homepage. “Veja os produtos”, “Ver produtos” e “Explorar o catálogo” levam a pontos diferentes de navegação (topo, lançamentos na homepage e catálogo completo); mantive-as por servirem etapas distintas. A chamada de calendários também apresenta três modelos e o preço individual de cada tema, informação comercial necessária. Nenhuma seção foi removida.

## Validação após correções

- Build: **passou**, 480 arquivos allowlisted; verificação de integridade percorreu imagens dos 16 produtos/prévias e imagens da campanha.
- Regressão comercial: **passou**, 16 produtos, 10 publicados e 6 Em breve. Preços, estados e checkouts de origem preservados; os seis Em breve continuam sem URL de checkout ou compra habilitada no JSON público. Os dez publicados conservam checkouts e schemas Product/Offer.
- Testes astronômicos: **114 passaram, 0 falharam**.
- Chromium: 31 rotas × desktop 1440 e mobile 390 = **62 verificações/capturas**; 0 overflow horizontal, 0 imagem quebrada e 0 falha de rede. Capturas e `implementation07-browser.json` estão fora do repositório em `%TEMP%\mimo-visual-audit`.
- Axe: a reprovação de contraste da campanha deixou de ocorrer. Permanecem violações anteriores fora do foco desta entrega: alvo pequeno do checkbox Brevo, links pequenos em páginas institucionais, announcement bar fora de landmark, incompatibilidade de nome acessível nos links do índice zodiacal e papel ARIA do slide de campanha. Não apresento a execução como certificação integral de acessibilidade.
- `git diff --check`: sem erros de whitespace; avisos existentes de normalização CRLF/LF.

Nenhum deploy, push ou merge foi feito. O relatório anterior continua registrando outras pendências fora do escopo desta implementação, inclusive revisão de zoom/leitor de tela, LCP representativo e os seis lançamentos ainda em estado Em breve.
﻿
### Reteste final após ajuste da chamada da campanha

A descrição da campanha já convida a pessoa a escolher um calendário e o texto anterior do botão repetia essa ação. O CTA foi encurtado para **“Ver os três modelos”**, preservando destino e seções. Após essa última edição, rebuild passou novamente, os 114 testes passaram novamente e as 31 rotas foram reabertas em desktop/mobile: 62 capturas, zero overflow, zero imagens quebradas e zero erros de rede. `implementation07-browser.json` contém o resultado final.
﻿
---

# Complemento — implementação 08: acessibilidade e usabilidade (22/12/2026)

## Correções

- Contraste da campanha: cores de texto/fundo fixadas em combinações da paleta oficial ameixa/creme, com descrição em tinta escura. A animação da campanha já não reduz a opacidade do texto. O erro de papel ARIA foi resolvido usando um `div` como grupo de slide, com `aria-roledescription="slide"` e título associado.
- Áreas de interação: checkbox Brevo passou para 28 × 28 px dentro de label de pelo menos 44 px de altura; links do rodapé e da faixa de aviso têm alvo vertical mínimo de 44 px; setas de campanha passaram para 44 × 44 px. Filtros, menu, controle de pausa da faixa e outros alvos preservam suas dimensões funcionais.
- Nomes de signos: retirei os `aria-label` redundantes que substituíam o conteúdo visível; os 12 links agora derivam nomes acessíveis do texto real da carta.
- Landmarks: a announcement bar usa `<aside aria-label="Aviso da loja">` tanto na homepage quanto no template das páginas de produto.
- Foco: ao escolher uma âncora do menu móvel, o menu fecha e o foco segue para a seção de destino; links de rodapé, menu, filtros, carrossel, newsletter e os demais elementos testados mostram indicador de foco. Movimento reduzido continua respeitado.

## Retestes

- Build: passou, 480 arquivos allowlisted.
- Axe-core 4.14.1: **0 violações em 62 scans** (31 rotas, desktop e mobile). Também não houve overflow, imagem quebrada ou falha de rede nesses scans.
- Teclado via Playwright/Chromium: percorridos todos os **750 elementos tabuláveis** das 31 rotas, na ordem do DOM; nenhum nome acessível ausente ou foco sem indicador visual.
- Zoom: viewport equivalente a 200% em janela de 1440 px (720 CSS px), 31/31 rotas sem overflow horizontal.
- Interações por teclado: menu abre e fecha, foco vai para o destino da âncora, busca encontra o Kit Natal em Aquarela, filtro Cartões seleciona quatro itens, checkbox do Brevo alterna, botão inicial abre a calculadora e a opção de horário desconhecido alterna. Nenhum formulário externo foi enviado.
- Carrossel: a campanha atual contém um único slide; o grupo é anunciado corretamente e não exibe controles de avanço/indicadores desnecessários.
- `prefers-reduced-motion`: confirmado; a duração da animação da campanha cai para `0.00001s` sob preferência de movimento reduzido.
- Testes Astral: **114 passaram, 0 falharam**. `git diff --check` não apontou erro de whitespace.

Não havia leitor de tela instalado ou disponível no ambiente. Assim, os nomes e a ordem foram inspecionados via DOM, axe e navegação de teclado; o teste com leitor de tela real permanece pendente. Axe sem violações não é apresentado como certificação integral WCAG. Não houve push, merge ou deploy.

---

# Validação consolidada — implementações 10 e 11 (22/12/2026)

## Organização dos mockups e cadastro

Inspecionei visualmente os seis WebP novos da raiz de `src/assets/images/products/`. As associações confirmadas pelo conteúdo foram:

- `a-sementinha-que-nao-tinha-pressa.webp`: mockup comercial do livro infantil, com capa e páginas internas.
- `calendario-alma-praiana-2027.webp` e `calendario-mistico-2027.webp`: calendários de mesa triangulares, não os calendários pôster de R$ 9,90.
- `mimo-organiza-colecao-essencial-semanal.webp`: Planner de Mesa — Essencial.
- `colecao-minha-semana.webp`: Planner Semanal Mimo Organiza, Coleção Minha Semana.
- `cartao-de-aries.webp`: mockup do livro de colorir Mimo Astral, com capa, páginas do livro e cartas zodiacais; não é um cartão de Áries vendido separadamente.

Os arquivos foram movidos, preservando bytes e proporção, para os caminhos finais abaixo. Os seis lançamentos têm preço e checkout no cadastro interno fornecidos nesta solicitação, mas continuam Em breve e sem checkout no JSON público até autorização de ativação comercial. A presença de um mockup não muda disponibilidade automaticamente.

| Produto | Arquivo visual identificado | Caminho final | Preço | Checkout cadastrado (interno) | Estado público |
|---|---|---|---:|---|---|
| Kit Natal em Aquarela — 10 Cartões Digitais | `natal-em-aquarela-mockup.webp` | `assets/images/products/cards/natal-em-aquarela-mockup.webp` | R$ 14,90 | https://pay.kiwify.com.br/uiqNrZi | Publicado |
| Kit Natal Biscoitinhos — 10 Cartões Digitais | `natal-biscoitinhos-mockup.webp` | `assets/images/products/cards/natal-biscoitinhos-mockup.webp` | R$ 14,90 | https://pay.kiwify.com.br/8NNTQpx | Publicado |
| Kit Natal 13 Esperança — 10 Cartões Digitais | `natal-13-esperanca-preview.webp` | `assets/images/products/cards/natal-13-esperanca-preview.webp` | R$ 14,90 | https://pay.kiwify.com.br/VO93vv0 | Publicado |
| Kit Natal A Luz do Primeiro Natal — 10 Cartões Digitais | `luz-primeiro-natal-mockup.webp` | `assets/images/products/cards/luz-primeiro-natal-mockup.webp` | R$ 14,90 | https://pay.kiwify.com.br/iVHpCQc | Publicado |
| Mulheres que Coloriram a Tecnologia — Livro de Colorir Educativo | `mulheres-tecnologia-mockup.webp` | `assets/images/products/coloring-books/mulheres-tecnologia-mockup.webp` | R$ 19,90 | https://pay.kiwify.com.br/nAochtS | Publicado |
| Jardim Cósmico — Livro de Colorir para Adultos | `jardim-cosmico-mockup.webp` | `assets/images/products/coloring-books/jardim-cosmico-mockup.webp` | R$ 14,90 | https://pay.kiwify.com.br/eo73Ptj | Publicado |
| O Natal das Pequenas Coisas — Livro de Colorir com História | `natal-pequenas-coisas-mockup.webp` | `assets/images/products/coloring-books/natal-pequenas-coisas-mockup.webp` | R$ 14,90 | https://pay.kiwify.com.br/8KzU6kb | Publicado |
| Calendário Pôster 2027 — Brasilidades | `calendario-brasilidades-2027.webp` | `assets/images/products/calendars/calendario-brasilidades-2027.webp` | R$ 9,90 | https://pay.kiwify.com.br/bLpKxSS | Publicado |
| Calendário Pôster 2027 — Alma Praiana | `calendario-alma-praiana-2027.webp` | `assets/images/products/calendars/calendario-alma-praiana-2027.webp` | R$ 9,90 | https://pay.kiwify.com.br/xciZ379 | Publicado |
| Calendário Pôster 2027 — Universo Místico | `calendario-universo-mistico-2027.webp` | `assets/images/products/calendars/calendario-universo-mistico-2027.webp` | R$ 9,90 | https://pay.kiwify.com.br/74oKUjM | Publicado |
| A Sementinha que Não Tinha Pressa | `a-sementinha-que-nao-tinha-pressa.webp` | `assets/images/products/coloring-books/a-sementinha-que-nao-tinha-pressa-mockup.webp` | R$ 19,90 | https://pay.kiwify.com.br/SgIYqeP | Em breve |
| Planner de Mesa — Essencial | `mimo-organiza-colecao-essencial-semanal.webp` | `assets/images/products/planners/planner-de-mesa-essencial-mockup.webp` | R$ 14,90 | https://pay.kiwify.com.br/ByqDKV5 | Em breve |
| Calendário de Mesa 2027 — Universo Místico | `calendario-mistico-2027.webp` | `assets/images/products/calendars/calendario-mesa-universo-mistico-2027-mockup.webp` | R$ 14,90 | https://pay.kiwify.com.br/5zVSk3h | Em breve |
| Calendário de Mesa 2027 — Alma Praiana | `calendario-alma-praiana-2027.webp` | `assets/images/products/calendars/calendario-mesa-alma-praiana-2027-mockup.webp` | R$ 12,90 | https://pay.kiwify.com.br/TcuF8a1 | Em breve |
| Planner Semanal — Mimo Organiza \| Coleção Minha Semana | `colecao-minha-semana.webp` | `assets/images/products/planners/planner-semanal-mimo-organiza-minha-semana-mockup.webp` | R$ 14,90 | https://pay.kiwify.com.br/xLhcvqZ | Em breve |
| Mimo Astral — Seu Universo nas Estrelas | `cartao-de-aries.webp` | `assets/images/products/coloring-books/mimo-astral-livro-de-colorir-mockup.webp` | R$ 24,90 | https://pay.kiwify.com.br/PK9s3CD | Em breve |

Os calendários pôster existentes continuam separados dos produtos de mesa e mantêm o texto de que cada tema é vendido individualmente.

## Kit Natal 13 Esperança

O mockup `cards/natal-13-esperanca-mockup.webp` está vazio (0 bytes) desde `cf4ce02`; `git ls-tree` confirma que o próprio commit de referência já o continha como blob vazio. Não foi encontrada versão válida nos objetos Git nem em outro arquivo com o mesmo nome. A prévia existente foi inspecionada e é um mockup comercial legível dos dez cartões, com dimensões 1122 × 1402 px e 841.318 bytes. O cadastro e a galeria usam essa imagem íntegra; a referência ao arquivo vazio foi removida da allowlist, sem apagar o original rastreado. O produto permanece publicado com o checkout existente. Solicitação de outro mockup só é necessária se a proprietária quiser substituir essa prévia, não para manter a página funcionando.

## Build e validação comercial final

- Build oficial: passou, **509 arquivos allowlisted** em `public/`.
- Produtos: 16 totais, **10 publicados e 6 Em breve**. Os publicados conservam preço e checkout; os seis incompletos não expõem checkout nem compra habilitada no JSON distribuído.
- Integridade de imagens: 21 imagens usadas por produtos/prévias passaram verificação estrutural WebP de assinatura, comprimento RIFF, chunks e dimensões positivas. O Kit 13 de 0 bytes não é distribuído nem referenciado pelo cadastro.
- JSON comercial: textos dos 16 registros são UTF-8 válido; a busca por formas corrompidas como `Calend?rio`, `Conte?do`, `Hist?ria`, `C?smico` e `F?sico` não encontrou correspondências.
- Regressão comercial: passou; 16 produtos, dez schemas Product/Offer para publicados, checkouts corretos, seis lançamentos sem checkout no JSON público.
- Testes astronômicos: **114 passaram, 0 falharam**.
- `npm audit`: 0 vulnerabilidades (0 info, low, moderate, high ou critical).

## Reteste do build final em Chromium

O servidor Wrangler Pages em `http://127.0.0.1:8838` serviu o diretório `public/` produzido pelo build acima.

- Sitemap: 30 rotas indexáveis; retestadas as 30 mais uma rota inexistente (31 URLs no total). Todas as rotas indexáveis retornaram 200, com canonical, title, description e um H1; a rota inexistente respondeu 404 com a página própria da loja.
- Axe-core 4.14.1: **0 violações em 31 scans** nas páginas carregadas até `networkidle`.
- Responsividade: homepage, catálogo, Jardim Cósmico e Portal Mimo Astral em 320, 360, 390, 430, 768, 1024, 1280, 1440 e 1920 px; **36/36 sem overflow horizontal**.
- Imagens: nenhuma imagem carregada quebrou nas 31 rotas.
- Erro de rede/console: a única resposta 404 e mensagem de console correspondem à rota inexistente usada para validar a página 404; nenhuma falha em rotas públicas válidas.
- Cabeçalhos de segurança: CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy e Permissions-Policy presentes nas rotas verificadas. `/mimo-astral` e `/mimo-astral/signos` redirecionam 301 para canônicas com barra; arquivos internos verificados redirecionam à 404. Sitemap e robots.txt retornam 200.
- Nenhum PDF completo de venda, segredo `.env` ou fonte/scripts privados foi publicado no build. A documentação operacional e o schema permanecem excluídos da publicação.

## Pendências e limites

- Aprovação comercial explícita para ativar os seis novos produtos e expor seus checkouts. Até lá, o estado público continua Em breve.
- Pré-visualizações comerciais de Mulheres que Coloriram a Tecnologia dependem de imagens aprovadas pela proprietária; a falta não impede o estado publicado atual, mas permanece uma oportunidade comercial documentada.
- Leitor de tela real não estava disponível. A varredura axe e teclado/DOM não equivalem a teste com tecnologia assistiva nem certificação de conformidade.
- Prévia de aprovação: build estático atualizado disponível em `public/`; runtime local auditado em `http://127.0.0.1:8838`.

## Lighthouse final — três execuções por cenário

Lighthouse 13.9.1 contra o mesmo build `public/`, servido localmente por Wrangler. A tabela mostra medianas das três execuções; valores simulados de laboratório.

| Página | Dispositivo | Performance | Acessibilidade | Best Practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Homepage | Desktop | 100 | 100 | 100 | 100 | 427 ms | 587 ms | 0 ms | 0,000 |
| Homepage | Mobile | 100 | 100 | 100 | 100 | 1.450 ms | 1.524 ms | 22 ms | 0,000 |
| Catálogo | Desktop | 99 | 100 | 96 | 100 | 429 ms | 928 ms | 0 ms | 0,017 |
| Catálogo | Mobile | 96 | 100 | 100 | 100 | 1.286 ms | 2.732 ms | 17 ms | 0,000 |
| Jardim Cósmico | Desktop | 99 | 100 | 100 | 100 | 427 ms | 927 ms | 0 ms | 0,000 |
| Jardim Cósmico | Mobile | 84 | 100 | 100 | 100 | 1.489 ms | 4.531 ms | 0 ms | 0,000 |
| Portal Mimo Astral | Desktop | 79 | 100 | 100 | 100 | 364 ms | 2.786 ms | 0 ms | 0,139 |
| Portal Mimo Astral | Mobile | 97 | 100 | 100 | 100 | 1.140 ms | 1.140 ms | 172 ms | 0,000 |

No mobile, o LCP mediano caiu de 2.559 para 1.524 ms na homepage, 7.208 para 2.732 ms no catálogo, 10.209 para 4.531 ms em Jardim Cósmico e 19.883 para 1.140 ms no Portal Astral. Catálogo e Jardim ainda excedem 2,5 s; Jardim não alcançou performance acima de 90. No desktop, o CLS mediano do Portal Astral foi 0,139 e requer nova inspeção em cenário representativo. As medições locais não substituem dados de usuários reais.

## Artefatos temporários

Relatórios JSON e ferramentas de navegador/Lighthouse ficaram fora do repositório, em `%TEMP%\mimo-visual-audit`, `%TEMP%\mimo-implementation10-routes-axe.json` e arquivos `mimo-implementation11-*` da pasta temporária. O runtime local permanece disponível para revisão; não foi publicado externamente.

Nenhum checkout foi aberto para compra; não houve submissão real, deploy, push ou merge.


## QA de implementações 17 e 18 — validação local

Build: aprovado, 534 arquivos verificados pelo gerador. A suíte astronômica passou: 114/114 testes. `git diff --check` passou.

A revelação recebeu composição orbital e sequência visual Sol, Lua e Ascendente, com controle para pular, animação curta e suporte a `prefers-reduced-motion`. Estados e conteúdos continuam derivados do resultado calculado; algoritmos não foram alterados. O grimório foi inspecionado sem mudanças nesta rodada histórica.

Chromium local: portal, biblioteca e 12 signos responderam HTTP 200; viewport 320 px sem overflow. Axe relatou zero violações nas rotas então examinadas. Uma imagem lazy abaixo da dobra não tinha sido decodificada no instante da leitura; naquela rodada isso não foi classificado como arquivo quebrado e não houve scroll/decodificação posterior.

Limite histórico: cálculo, resultados incompletos, grimório, compartilhamento e teclado não tinham sido exercitados ponta a ponta nessa primeira rodada. Não houve comparação específica da animação no Lighthouse. Preview usado: `http://127.0.0.1:8838/mimo-astral/`. Nenhum deploy, push ou merge.

## Implementação 16.1 — estabilização e validação Chromium

A falha anterior foi causada por leitura e gravação com codificações diferentes durante uma edição do gerador. O texto `água` foi corrompido e gerou `SyntaxError: Invalid or unexpected token`; uma restauração intermediária também deixou o BreadcrumbList ausente. O gerador foi corrigido em UTF-8 com BreadcrumbList coerente com a navegação visível, sem remover validações.

Resultados registrados em 16.1:

- `node --check scripts/generate-astral-sign-pages.mjs`: aprovado.
- `node scripts/generate-astral-sign-pages.mjs`: biblioteca e 12 páginas individuais geradas pelo template compartilhado.
- Build: 534 arquivos allowlisted; os 16 cadastros comerciais validados.
- `npm run test:astral`: 114 aprovados, 0 falhas.
- Chromium nas 12 páginas: conteúdo, ilustrações, navegação, canonical e recomendações verificados; zero erros relevantes de console/rede.
- Axe: zero violações WCAG 2 A/AA, 2.1 A/AA e 2.2 AA.
- Larguras 320, 390, 768, 1440 e 1920 px: sem overflow horizontal nas 12 páginas.
- 24 capturas (desktop 1440 px e mobile 390 px) ficaram em `%TEMP%\mimo-16-1-captures-final`; ZIP em `%TEMP%\mimo-signos-16-2-capturas.zip`.

A navegação por teclado integral e os fluxos completos da calculadora, grimório e compartilhamento ainda não tinham sido aprovados nessa etapa. Nenhum cálculo astronômico, push, merge ou deploy foi feito.

## Implementação 16.2 — acabamento editorial e validação final

A base 16.1 preservou template compartilhado, build de 534 arquivos, validação dos 16 produtos e 114 testes astronômicos. Em 16.2 foi refinado o CSS editorial do capítulo dos signos: tipografia e entrelinha maiores, coluna de leitura limitada, hierarquia e divisores mais claros e navegação uniforme. Fundo, ilustrações, biblioteca, recomendação comercial e template foram preservados.

Validação registrada: build aprovado; 114/114 testes; Chromium nas 12 páginas e larguras 320, 390, 768, 1440 e 1920 px sem overflow; Axe zero; imagens, rotas, canonicals, recomendações, rede e console verificados. As 24 capturas permanecem em `%TEMP%\mimo-16-1-captures-final`. Preview histórico: `http://127.0.0.1:8838/`. Sem commit, push, merge ou deploy.

## Complemento da implementação 17 — registro histórico

A rodada original preservou um ponto de recuperação em `%TEMP%\mimo-17-recovery-20261222-180009`, refinou a composição orbital dos resultados e manteve o grimório em formato de livro. O registro histórico relatou cálculo sintético, estados sem horário, pulo de animação, grimório, PNG, Escape e Axe sob movimento reduzido. Esses resultados são históricos e foram repetidos ou ampliados na validação 17.1 abaixo.

O Lighthouse 13.9.1 então reportou medianas de três execuções: desktop antes/depois 81/81 de performance, LCP 2800/2794 ms, CLS 0,105/0,105 e TBT 0/0 ms; mobile 83/100, LCP 1146/1295 ms, CLS 0/0 e TBT 664/34 ms. A variação mobile foi ampla e não demonstrou causalidade dos efeitos. O portal carregado foi medido, não o estado interativo revelado.

## Implementação 17.1 — encerramento e validação em 23/12/2026

### Alterações limitadas a problemas comprovados

O runner agora espera os controles de localidade dinâmica depois de abrir a calculadora. A revelação mantém o botão de pular fora da área animada; seu nome acessível usa o texto visível. O botão some após o acionamento, e animações são desligadas quando os efeitos estão desabilitados ou movimento reduzido está ativo. A entrada dos cartões agora anima apenas posição: opacidade e luminosidade do texto permanecem constantes. A correção foi motivada por falha Axe de contraste reproduzida durante a fase de brilho/entrada.

Não houve redesign nem alteração em algoritmos, interpretações, dados de produtos, preços, privacidade ou páginas dos signos.

### Build e cálculos

- Build de produção local: aprovado, 534 arquivos allowlisted e 16 cadastros comerciais validados.
- `npm run test:astral`: 114/114 aprovados.
- Cálculo completo sintético em desktop e mobile: Sol, Lua e Ascendente determinados.
- Horário desconhecido: Sol e Lua incertos; Ascendente indisponível.
- Ingresso solar sintético em Santos, 20/03/2024 às 00:06: ao menos um resultado foi marcado incerto, preservando o tratamento astronômico existente.
- Revelação automática, pular, efeitos desligados e movimento reduzido: aprovados nos dois viewports.

### Grimório, compartilhamento, teclado e acessibilidade

- Grimório: seis páginas; cinco viradas para frente e cinco para trás em cada viewport. Cada animação iniciou e terminou; a face traseira reportou `backface-visibility: hidden`. Capturas intermediárias foram produzidas com a animação ativa.
- Download: clique real do botão exportou `meu-universo-astral-story.png`, PNG 1080 × 1920, 821.814 bytes em ambos os viewports. Diálogo de compartilhamento aberto, prévia ativada e verificada.
- Playwright: navegação por teclado passou em desktop e mobile. Enter abriu portal, cálculo, grimório e compartilhamento; Space marcou coordenadas manuais e avançou página; Escape fechou o diálogo.
- Axe-core 4.14.1: 44 scans (portal/estados interativos e biblioteca + 12 signos, desktop/mobile), zero violações depois das correções comprovadas.
- Biblioteca e 12 páginas individuais, desktop 1440 px e mobile 390 px: sem overflow; imagens lazy percorridas e decodificadas; zero imagens quebradas, erros de console ou respostas de rede malsucedidas.

### CLS e desempenho

Lighthouse 13.9.1, três execuções por dispositivo no preview local. Medianas atuais: desktop performance 81, LCP 3609 ms, CLS 0,017 e TBT 0 ms; mobile performance 97, LCP 2106 ms, CLS 0 e TBT 9,5 ms. Comparadas ao benchmark anterior registrado acima, as pontuações desktop mantiveram 81 e o CLS caiu de 0,105 para 0,017; o LCP aumentou de 2794 para 3609 ms. Mobile passou de 100 para 97, CLS permaneceu 0, e LCP aumentou de 1295 para 2106 ms. Como são execuções de laboratório locais, não atribuí essas diferenças a uma única alteração.

A captura isolada do carregamento encontrou um shift desktop de CLS 0,037 cujo nó-fonte foi o footer; mobile teve CLS 0. O Lighthouse atual não listou elementos causadores de shift. Na interação isolada de cálculo/revelação, o observador de layout foi reiniciado imediatamente antes do cálculo. Três amostras por viewport tiveram CLS 0 (mediana 0) em desktop e mobile. Mediana do clique em “Revelar” até o primeiro cartão no DOM na suíte completa: 142 ms desktop e 133 ms mobile. Uma coleta anterior que atravessava o grimório foi descartada, pois incluía shifts das viradas intencionais das páginas; a nova coleta isola o fluxo de revelação. O CLS inicial medido separadamente foi 0,037 no desktop, causado pelo footer; mobile teve 0. Sem correção visual adicional justificada por essas medições.

### Preview e capturas

Preview local do build testado: `http://127.0.0.1:8792/mimo-astral/`. Capturas de resultado completo, estados de movimento, horário desconhecido/incerto, diálogo, grimório e páginas dos signos, mais relatórios JSON e Lighthouse, estão em `%TEMP%\mimo-17-1-final`. O runner reproduzível está em `scripts/qa/implementation-17-1.mjs`.

O relatório foi gravado em UTF-8 sem BOM. Seções técnicas antigas que já continham `?` como substituto irreversível foram reconstruídas em português a partir dos fatos e números conservados; o histórico anterior ao bloco de QA técnico foi mantido. Nenhum push, merge ou deploy foi realizado.
## Finalização do catálogo comercial — 23/12/2026

### Ofertas e ativação

Os 16 destinos Kiwify responderam HTTP 200 em consulta GET, sem iniciar compras. Cinco novos produtos foram ativados após comparar o nome público do checkout com o cadastro. O link ByqDKV5 apresenta “Planner Semanal — Mimo Organiza | Coleção Essencial”, enquanto o registro associado na loja é “Planner de Mesa — Essencial”. Como xLhcvqZ já identifica “Planner Semanal — Mimo Organiza | Coleção Minha Semana”, o Planner de Mesa permanece em `coming-soon`, sem compra e sem página individual até confirmar se ByqDKV5 pertence a outro produto ou se há uma URL diferente. As páginas públicas Kiwify não expuseram preços no HTML consultado; os preços abaixo são os informados e autorizados pela proprietária.

Os dez produtos anteriores permaneceram idênticos ao snapshot de recuperação feito antes das alterações. IDs e mockups dos novos cadastros foram preservados.

| Produto | Preço | Checkout | Página | Estado |
|---|---:|---|---|---|
| Kit Natal em Aquarela — 10 Cartões Digitais | R$ 14,90 | https://pay.kiwify.com.br/uiqNrZi | `/produtos/natal-em-aquarela/` | Publicado |
| Kit Natal Biscoitinhos — 10 Cartões Digitais | R$ 14,90 | https://pay.kiwify.com.br/8NNTQpx | `/produtos/os-biscoitos/` | Publicado |
| Kit Natal 13 Esperança — 10 Cartões Digitais | R$ 14,90 | https://pay.kiwify.com.br/VO93vv0 | `/produtos/kit-13/` | Publicado |
| Kit Natal A Luz do Primeiro Natal — 10 Cartões Digitais | R$ 14,90 | https://pay.kiwify.com.br/iVHpCQc | `/produtos/a-luz-do-primeiro-natal/` | Publicado |
| Mulheres que Coloriram a Tecnologia — Livro de Colorir Educativo | R$ 19,90 | https://pay.kiwify.com.br/nAochtS | `/produtos/mulheres-tecnologia/` | Publicado |
| Jardim Cósmico — Livro de Colorir para Adultos | R$ 14,90 | https://pay.kiwify.com.br/eo73Ptj | `/produtos/jardim-cosmico/` | Publicado |
| O Natal das Pequenas Coisas — Livro de Colorir com História | R$ 14,90 | https://pay.kiwify.com.br/8KzU6kb | `/produtos/natal-das-pequenas-coisas/` | Publicado |
| Calendário Pôster 2027 — Brasilidades | R$ 9,90 | https://pay.kiwify.com.br/bLpKxSS | `/produtos/calendario-poster-2027-brasilidades/` | Publicado |
| Calendário Pôster 2027 — Alma Praiana | R$ 9,90 | https://pay.kiwify.com.br/xciZ379 | `/produtos/calendario-poster-2027-alma-praiana/` | Publicado |
| Calendário Pôster 2027 — Universo Místico | R$ 9,90 | https://pay.kiwify.com.br/74oKUjM | `/produtos/calendario-poster-2027-universo-mistico/` | Publicado |
| A Sementinha que Não Tinha Pressa | R$ 19,90 | https://pay.kiwify.com.br/SgIYqeP | `/produtos/a-sementinha-que-nao-tinha-pressa/` | Publicado |
| Planner de Mesa — Essencial | R$ 14,90 | https://pay.kiwify.com.br/ByqDKV5 | Não gerada: título do checkout diverge | Em breve — confirmação pendente |
| Calendário de Mesa 2027 — Universo Místico | R$ 14,90 | https://pay.kiwify.com.br/5zVSk3h | `/produtos/calendario-mesa-2027-universo-mistico/` | Publicado |
| Calendário de Mesa 2027 — Alma Praiana | R$ 12,90 | https://pay.kiwify.com.br/TcuF8a1 | `/produtos/calendario-mesa-2027-alma-praiana/` | Publicado |
| Planner Semanal — Mimo Organiza \| Coleção Minha Semana | R$ 14,90 | https://pay.kiwify.com.br/xLhcvqZ | `/produtos/planner-semanal-mimo-organiza/` | Publicado |
| Mimo Astral — Seu Universo nas Estrelas | R$ 24,90 | https://pay.kiwify.com.br/PK9s3CD | `/produtos/mimo-astral-livro-de-colorir/` | Publicado |

### Páginas, catálogo e Mimo Astral

As 15 páginas foram geradas pelo template existente. Cada uma inclui nome, categoria, mockup, descrição, preço, botão de compra, entrega digital, contato, produtos relacionados e Product, Offer e BreadcrumbList. O livro Mimo Astral também aponta para a calculadora gratuita. Nenhum PDF de venda foi incluído na saída pública. Os seis novos registros não tinham imagens extras em `previewImages`, então as galerias usam o mockup principal.

Dados técnicos ainda necessários:

- **A Sementinha que Não Tinha Pressa:** arquivos e itens incluídos, formato, dimensões, quantidade de páginas/arquivos, orientação de impressão, licença e detalhes específicos da entrega.
- **Calendários de Mesa — Universo Místico e Alma Praiana:** dimensões finais, quantidade de arquivos/páginas, itens incluídos, orientação de uso/impressão, licença e detalhes de entrega. O cadastro descreve o modelo triangular, mas não registra medidas nem pacote de arquivos.
- **Planner Semanal — Coleção Minha Semana:** formato, dimensões, quantidade de páginas/arquivos, itens incluídos, orientação de uso/impressão, licença e detalhes de entrega.
- **Livro Mimo Astral:** formato, dimensões, quantidade de páginas/arquivos, itens incluídos, orientação de impressão, licença e detalhes de entrega.
- **Planner de Mesa — Essencial:** ficha técnica nos mesmos campos e confirmação de que ByqDKV5 é o checkout correto, ou envio do link que identifica esse produto.

### Validação

- Build oficial aprovado: 534 arquivos allowlisted e 15 páginas individuais.
- `npm run test:astral`: 114/114 aprovados. A asserção comercial das páginas de signos foi atualizada para o livro promovido.
- Desktop 1440 px e mobile 390 px: 15 cards ativos na homepage, 16 registros no catálogo, sem overflow; 19 imagens do catálogo decodificadas sem falha; zero erros de console/rede.
- Axe-core 4.14.1: seis scans da homepage, catálogo e página do livro em desktop/mobile, zero violações. A primeira rodada encontrou contraste insuficiente no botão Comprar da homepage; a cor foi corrigida e os seis scans repetidos.
- Os 16 checkouts foram consultados sem compra; todos responderam HTTP 200. A divergência do Planner de Mesa continua pendente.

Preview local: `http://127.0.0.1:8793/`. Capturas e relatórios QA estão em `%TEMP%`, fora do repositório. Não houve redesign, push, merge ou deploy.

## Implementação 29 — auditoria ortográfica, gramatical e editorial

**Data da revisão:** 23/12/2026. Esta etapa foi somente de auditoria. Nenhum texto de produto, página, template ou código foi corrigido; esta seção registra os achados para aprovação.

### Integridade textual e cobertura

Foram inventariados os textos da homepage, catálogo, 16 registros comerciais, template de produtos, campanhas, newsletter, atendimento, páginas institucionais, portal astral, mensagens JavaScript, biblioteca e 12 páginas individuais, metadados, textos alternativos e documentação. Também foram verificadas as fontes de geração e arquivos TXT disponíveis no repositório.

Os 366 arquivos textuais examinados decodificaram como UTF-8 válido; os arquivos JSON analisados também passaram pelo parse. Quatorze scripts de QA têm BOM UTF-8, que não é erro de codificação por si só. Há, porém, conteúdo com mojibake gravado em UTF-8 válido: isso é corrupção de caracteres no texto, não uma falha de decodificação.

Não foram encontrados IDs, slugs ou URLs quebrados por acentuação, nem erros de formato nos preços dinâmicos, que usam `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`. Os valores escritos nos textos dos calendários pôster conferem com os preços registrados. Quinze produtos têm estado publicado; o Planner de Mesa — Essencial permanece `coming-soon` e precisa da confirmação comercial descrita abaixo.

### Erros comprovados e divergências verificáveis

| Arquivo | Linha/campo | Página afetada | Texto atual | Problema encontrado | Correção sugerida | Prioridade |
|---|---|---|---|---|---|---|
| `src/tools/mimo-astral/index.html` | 6, `meta description` | SEO do Mimo Astral | “Descubra os signos solar, lunar e ascendente com cálculos astronômicos e fuso histórico.” | A construção “os signos solar, lunar e ascendente” soa sem concordância clara; “fuso histórico” é uma formulação imprecisa para o processo explicado na política de privacidade. | “Descubra seu signo solar, seu signo lunar e seu ascendente com cálculos astronômicos e conversão do fuso horário correspondente à data e ao local.” | Média |
| `src/data/astral/assets/manifest.json` | campos `altText`, `purpose` e alguns `source`; exemplos próximos às linhas 30, 45, 639 e 1045 | Mimo Astral; texto alternativo de ilustrações e posições | “SÃƒÂ­mbolo dourado de ÃƒÂries.”; “SÃƒÂ­mbolo ornamental do Ascendente.” | Mojibake em campos de texto. O `altText` do Ascendente é consumido pela interface e pode ser anunciado a leitor de tela. Outros textos alternativos do manifesto também estão corrompidos. | Restaurar os textos a partir das descrições aprovadas e regenerar o manifesto sem alterar caminhos, IDs ou imagens; conferir os `altText` em uso na interface. | Alta |
| `src/data/products.json` | registro `planner-de-mesa-essencial`, campos `name` e `checkoutUrl` (linhas 250 e 259) | Catálogo e futura página do Planner de Mesa | Cadastro: “Planner de Mesa — Essencial”, checkout `ByqDKV5`. A página pública consultada desse checkout tem o título “Planner Semanal — Mimo Organiza \| Coleção Essencial”. | O destino comercial identifica outro nome e outro tipo de planner. O cadastro está corretamente sem compra/publicação enquanto a diferença não for resolvida. | Carolina deve confirmar se `ByqDKV5` pertence ao Planner de Mesa ou ao Planner Semanal — Coleção Essencial; depois alinhar cadastro, mockup e oferta confirmada. | Alta |
| `src/js/astral/ui/mimo-astral-page.js` | 1039–1041 | Introdução da Revelação | Atribui “Três cartas de leitura simbólica...” e, logo depois, “Três símbolos para contemplar...”. | A primeira frase é sobrescrita imediatamente pela segunda; há texto morto e duas formulações concorrentes no código. | Após aprovação editorial, manter uma única atribuição — a frase atualmente visível “Três símbolos para contemplar...” — e remover a outra. | Baixa |

### Sugestões editoriais e de padronização

| Arquivo | Linha/campo | Página afetada | Texto atual | Observação editorial | Sugestão | Prioridade |
|---|---|---|---|---|---|---|
| `src/pages/index.html` | 80 | Homepage, faixa de benefícios | “Você recebe seus arquivos digitalmente, sem esperar entrega.” | Pode ser entendido como promessa de entrega imediata. As instruções públicas dizem que acesso e entrega variam por oferta, sem prazo geral confirmado. | “Você recebe seus arquivos digitalmente, conforme as instruções da oferta.” | Média |
| `src/pages/index.html` e `src/pages/contato.html` | `personalized-v2-services` e seção de encomendas; contato, linha 66 | Encomendas personalizadas | “Ensaios fotográficos com inteligência artificial a partir das suas fotos.” | A oferta comercial é explícita, mas a Política de Privacidade diz que ferramenta, compartilhamento, acesso, armazenamento e descarte das fotos ainda não estão identificados. É uma lacuna de alinhamento informativo, não um erro ortográfico. | Confirmar o fluxo e os detalhes de tratamento das fotos com a proprietária e harmonizar a chamada comercial com a política. | Alta |
| `src/pages/index.html` | 90 | Lançamentos/campanhas | “Acabou de sair do nosso cantinho criativo” | A chamada sugere lançamento muito recente, mas as cinco campanhas não têm datas de início ou fim e podem continuar ativas sem limite. É uma questão de precisão temporal, não de gramática. | Trocar por uma chamada sem recência implícita, por exemplo “Criações para descobrir no nosso cantinho criativo”. | Média |
| `src/data/homepage.json` | 30, categoria `calendarios-organizacao` | Homepage/categorias | “Calendários & organização” | A categoria correspondente aparece como “Calendários pôster” no filtro e nas campanhas. O `&` também destoa do uso de “e” no restante dos textos. | Aprovar um nome único para a categoria e repetir a forma no JSON, filtros, campanhas e páginas. | Baixa |
| `scripts/generate-astral-sign-pages.mjs` | 111; repetido no footer do template | Recomendação comercial nas 12 páginas dos signos | “Da Mimo Digital · Estúdio Criativo Vira Mato” | A ordem da marca diverge da forma padronizada “Vira Mato — Estúdio Criativo”; o papel de cada marca fica menos claro. | Considerar “Mimo Digital · Vira Mato — Estúdio Criativo” ou outra assinatura aprovada que preserve a loja e o crédito do estúdio. | Média |
| `scripts/generate-astral-sign-pages.mjs` e `src/tools/mimo-astral/index.html` | linhas 137, 189 e 240 | Footer do Mimo Astral e páginas dos signos | “© 2026 Carolina Garcez \| Desenvolvido por Vira Mato — Estúdio Criativo.” | O ano é estático, enquanto o footer da loja usa ano dinâmico; o separador também difere de outras assinaturas do site. Não está incorreto em 2026, mas ficará desatualizado sem manutenção. | Padronizar a assinatura aprovada e avaliar ano dinâmico no template, sem alterar o crédito autoral. | Baixa |
| `src/data/products.json` | `a-sementinha-que-nao-tinha-pressa.fullDescription`; `planner-de-mesa-essencial.description` | Cards e páginas comerciais | “Conheça uma história delicada sobre crescer, florescer e respeitar o próprio tempo.”; “Organize sua rotina com praticidade, criatividade e leveza.” | Textos corretos, mas genéricos; não diferenciam conteúdo ou características. Os dados técnicos desses produtos ainda estão pendentes, portanto não cabe acrescentar promessas por inferência. | Se a proprietária desejar, substituir ou complementar após fornecer características comprovadas do material. | Baixa |
| `src/css/styles.css`, `src/css/homepage-v2.css`, `src/css/astral/mimo-astral.css` | comentários; exemplos `styles.css:9,40,100`, `homepage-v2.css:1`, `mimo-astral.css:303,623,816,915,1026` | Apenas manutenção do código; não aparece no site | Exemplos: “cenÃ¡rio”, “PolÃ­tica”, “Mimo Digital 2.0 â€””. | Comentários CSS guardam mojibake em UTF-8 válido. Não afeta o texto renderizado, mas reduz a legibilidade para manutenção. | Corrigir os comentários na fonte quando houver aprovação para padronização de codificação textual. | Baixa |
| `scripts/qa/capture-astral-correction-visual-02.mjs` e scripts QA correlatos | mensagens de erro; exemplos linhas 14 e 26 | Terminal de QA, não página pública | “Chrome ou Edge Ã© necessÃ¡rio.”; “Chrome nÃ£o abriu a porta DevTools.” | Mensagens auxiliares têm mojibake. O mesmo padrão aparece em mais de um script de captura. | Corrigir as mensagens no conjunto dos scripts de QA, preservando comandos e lógica. | Baixa |

### Resultado editorial por área

- **Homepage, catálogo, campanhas, newsletter e footer:** sem erros ortográficos sistêmicos encontrados. Há uma promessa de tempo de entrega a revisar, uma chamada de recência sem datas, uma variação no nome da categoria e pequenas diferenças de assinatura entre os footers.
- **16 registros comerciais e páginas de produto:** formatação monetária dinâmica em pt-BR está correta; preços escritos nos textos dos calendários pôster conferem com o catálogo. A divergência do checkout `ByqDKV5` permanece o único conflito comercial comprovado nesta revisão. Alguns textos são genéricos por falta de ficha técnica confirmada.
- **Encomendas personalizadas:** os serviços divulgados no contato e na homepage se alinham em cartões, livros de colorir, calendários, artes e ensaios com IA. A chamada sobre fotos precisa ser alinhada à informação de privacidade ainda pendente.
- **Calculadora, revelação, grimório e compartilhamento:** mensagens revisadas sem erro ortográfico evidente; foi encontrada uma atribuição de introdução sobrescrita na Revelação. Não foram alterados algoritmos ou interpretações.
- **Biblioteca zodiacal e 12 páginas individuais:** nomes, acentos e 36 interpretações foram revisados; não encontrei erros comprovados no conteúdo editorial. A recomendação comercial é gerada pelo mesmo script nas 12 páginas.
- **Metadados, rótulos e textos alternativos:** o problema mais relevante é o mojibake em `src/data/astral/assets/manifest.json`; os textos alternativos das imagens decorativas que usam `alt=""` no HTML são intencionalmente vazios.
- **Documentação e TXT:** README e guia de cadastro mantêm voz em primeira pessoa coerente com Carolina Garcez; os TXT de licenças de fontes e vendors são textos de terceiros e não devem ser reescritos editorialmente.

Na revisão inicial da implementação 29, nenhuma correção foi aplicada antes da aprovação. A aprovação posterior e o resultado da aplicação estão registrados na implementação 30.

## Implementação 30 — encerramento e validação pré-publicação

**Data:** 23/12/2026. **Build auditado:** `public/`, servido em `http://127.0.0.1:8793/`. A rodada final gerou 535 arquivos pelo build oficial. Nenhuma compra, submissão real, publicação, push, merge ou deploy foi realizado.

### Correções editoriais aprovadas e aplicadas

- A descrição SEO do Mimo Astral foi reescrita para concordância clara e referência correta ao fuso horário.
- A faixa de entrega e a chamada de campanhas da homepage deixaram de sugerir prazo imediato ou recência sem comprovação.
- A categoria “Calendários e organização” foi padronizada com “e”.
- O crédito nas páginas dos signos foi ajustado para “Mimo Digital · Vira Mato — Estúdio Criativo”. Os anos dos footers astrais agora são dinâmicos.
- A atribuição de texto sobrescrita na introdução da revelação foi removida.
- Os textos corrompidos remanescentes do manifesto astral foram restaurados sem mudar IDs, caminhos, imagens ou hashes dos assets.
- Foram feitas correções de contraste localizadas em selos de estado da revelação. A auditoria final ainda detecta ocorrências de contraste em estados desktop; consultar pendências abaixo.

Os itens que dependem de confirmação comercial ou de fatos ainda não fornecidos não foram inferidos: oferta de ByqDKV5, ficha técnica de produtos e fluxo de tratamento de fotografias usadas em encomendas com IA.

### Validação realizada

| Área | Resultado |
|---|---|
| Build oficial | Aprovado: 535 arquivos allowlisted; 15 páginas individuais comerciais publicadas no build. |
| Testes astronômicos | `npm run test:astral`: 114 aprovados, 0 falhas. |
| Produtos e páginas | 16 registros no catálogo, 15 publicados e compráveis, 1 “Em breve”. As 15 páginas foram conferidas em desktop e mobile (30 renderizações); preço, URL, canonical, Product/Offer, links e imagens passaram. 19 imagens do catálogo foram decodificadas sem falha. |
| Kiwify | 16 links consultados por GET, sem compra; os 16 responderam HTTP 200. ByqDKV5 continua divergente do cadastro de Planner de Mesa. |
| Homepage e catálogo | 16 cards visíveis, 15 CTAs de compra ativos; sem overflow em 1440 e 390 px; busca Mimo Astral e catálogo completo passaram. |
| Signos | Biblioteca e 12 páginas verificadas em 1440 e 390 px: 24 páginas, imagens e links carregados, sem overflow, erros de console ou violações axe nos estados testados. |
| Mimo Astral | Chromium percorreu cálculo automático, pular, efeitos desligados, movimento reduzido, horário desconhecido, resultado incerto, seis páginas do grimório nos dois sentidos, download PNG e navegação por teclado. Desktop/mobile sem erro de console ou requisição; download PNG válido de 821.814 bytes em cada viewport; CLS interativo mediano 0. |
| Axe-core no portal astral | axe-core 4.14.1: 44 varreduras. A última execução encontrou 3 violações `color-contrast` em 3 estados desktop (revelação automática, portal e resultado incerto); mobile e os demais estados passaram. |
| Páginas institucionais/newsletter | Privacidade, termos, entrega e formulário conferidos em desktop/mobile; índices e links válidos, validação dos campos correta, consentimento obrigatório e nenhum POST enviado. Axe sem violações nesses estados. |
| Faixa responsiva | 72 verificações em seis rotas de 320, 360, 390, 414, 560, 700, 768, 900, 1024, 1280, 1440 e 1920 px; nenhuma resposta diferente de HTTP 200, overflow, erro de página ou requisição falha. |
| SEO e segurança do build | Sitemap e metadados incluídos no build; 15 páginas geradas pelo template, dados Product/Offer verificados; PDFs completos de venda não foram copiados ao build público. |

### Lighthouse e comparação

Foram realizadas três medições por cenário representativo, em Chromium, sem interação externa. Acessibilidade Lighthouse marcou 100 em todas as medições; o CLS do catálogo variou entre 0 e 0,0037.

| Cenário | Performance (3 execuções) | LCP (ms) | CLS (3 execuções) |
|---|---:|---:|---:|
| Homepage desktop | 100, 100, 100 | 619, 612, 607 | 0, 0, 0 |
| Homepage mobile | 90, 91, 91 | 2.781, 2.708, 2.782 | 0, 0, 0 |
| Catálogo mobile | 82, 78, 82 | 4.740, 5.597, 4.746 | 0, 0, 0,004 |
| Mimo Astral mobile | 96, 96, 96 | 2.256, 2.256, 2.257 | 0, 0, 0 |

Na auditoria anterior, o conjunto `performance.json` registrou homepage desktop 81 e mobile 97 depois da correção anterior; a nova homepage desktop marcou 100 e mobile 90–91. O catálogo e o portal astral são cenários separados e não têm baseline Lighthouse equivalente no relatório anterior. A oportunidade mais clara é o LCP do catálogo mobile, em torno de 4,7–5,6 s.

### Pendências e classificação

| Prioridade | Pendência | Impacto/ação necessária |
|---|---|---|
| P0 | Nenhuma encontrada. | — |
| P1 | ByqDKV5 apresenta “Planner Semanal — Mimo Organiza | Coleção Essencial”, enquanto o cadastro e mockup identificam “Planner de Mesa — Essencial”. | Carolina deve confirmar a oferta correta ou fornecer outro checkout. Até lá, 15/16 produtos estão ativos e não se deve declarar o catálogo comercial completo. |
| P1 | Axe identificou contraste insuficiente em selos/ações do portal Astral desktop na revelação automática, portal comercial e resultado incerto. | Corrigir as cores dos elementos apontados e repetir axe nos 44 estados antes da publicação. |
| P1 | A chamada de ensaios com IA usa fotografias, mas a Política de Privacidade ainda não descreve o fluxo de ferramenta, acesso, compartilhamento, armazenamento e descarte. | Confirmar o processo real e harmonizar a política antes de captar fotografias. |
| P2 | LCP do catálogo mobile em aproximadamente 4,8 s; homepage mobile em aproximadamente 2,8 s. | Investigar otimização de carregamento sem alterar o desenho aprovado. |
| P2 | Fichas técnicas de alguns produtos permanecem incompletas conforme a lista da implementação de catálogo. | Receber formato, dimensões, itens/arquivos incluídos e orientações de uso/impressão para cada oferta afetada. |
| P3 | Sugestões genéricas de descrição e comentários auxiliares com mojibake registrados na auditoria editorial podem receber revisão adicional quando houver dados/escopo aprovados. | Não alteram o cálculo nem o conteúdo visual principal; sem nova mudança nesta rodada. |

### Parecer

**Prontidão técnica:** build e testes astronômicos aprovados; a auditoria não autoriza publicação ainda porque restam violações axe no desktop. **Prontidão comercial:** parcial, com 15 produtos ativos de 16 e pendências de informação para o checkout e algumas fichas técnicas. Não considerar pronto para ativação integral até resolver os P1.

### Preview e capturas

Preview do build validado: `http://127.0.0.1:8793/`. Capturas de revelação automática, pulo, efeitos desligados, movimento reduzido, horários desconhecido/incerto, grimório, viradas, compartilhamento/download e 12 páginas dos signos: `%TEMP%\mimo30-astral-final`. Relatórios Lighthouse e verificação de larguras também foram gravados fora do repositório. O preview local serve o diretório `public` do build auditado.

## Implementação 20.1 — fichas comerciais e proteção dos produtos digitais

**Data:** 23/12/2026. Este bloco registra a atualização posterior do catálogo local; não houve publicação ou modificação de serviço externo.

### Fichas e ativação

Os dados comerciais fornecidos pela proprietária foram aplicados a Planner de Mesa — Essencial, Planner Semanal — Mimo Organiza, Calendário de Mesa 2027 — Universo Místico, Jardim Cósmico, Mimo Astral e A Sementinha que Não Tinha Pressa. IDs, preços, checkouts e mockups foram preservados. Planner de Mesa foi marcado como `published` com compra habilitada conforme a confirmação explícita do anexo. Calendário de Mesa — Alma Praiana manteve o mockup e o texto existente, sem receber especificações técnicas presumidas.

As fichas incluem os fatos fornecidos: 8, 9, 9, 15, 49 e 36 páginas, respectivamente, além de conteúdo, formatos, medidas, impressões e assinaturas quando informados. O template compartilhado agora declara que compra e acesso são pela Kiwify. A assinatura Mimo Astral e a da Sementinha foram incorporadas ao schema e às páginas. O catálogo e sitemap local incluem as 16 páginas individuais; todas têm `published`, `purchaseEnabled: true` e preço/checkout/Offer derivados do cadastro.

Os 16 checkouts responderam HTTP 200 por GET, sem compra. O checkout ByqDKV5 ainda apresenta publicamente o título “Planner Semanal — Mimo Organiza | Coleção Essencial”, diferente do título do catálogo “Planner de Mesa — Essencial”. A associação foi mantida conforme a confirmação escrita da proprietária, sem editar o painel Kiwify. A diferença visível deve ser alinhada no painel para evitar confusão na confirmação de compra.

Dados ainda necessários para completar fichas sem inferência:

- **Calendário de Mesa 2027 — Alma Praiana:** número de arquivos/páginas, medidas dos cartões e base, itens incluídos e orientações de impressão/montagem.
- **Mulheres que Coloriram a Tecnologia, Natal das Pequenas Coisas, os quatro kits de cartões e os três calendários pôster:** quando desejado, formato/paginação exatos, medidas e instruções de impressão/licença não presentes nas fontes atuais.
- **Jardim Cósmico, Mimo Astral e A Sementinha:** dimensões ou papel/licença além dos dados expressamente fornecidos.
- **Planner Semanal — Mimo Organiza:** licença de uso, que não foi informada.

As seções sem dados não são renderizadas vazias. Nenhuma contagem ou dimensão foi inferida para Calendário Alma Praiana, Jardim Cósmico ou outros campos omitidos.

### Proteção e auditoria de arquivos

- O `.gitignore` agora ignora globalmente PDF, ZIP, 7z e RAR. Uma verificação separada confirmou zero arquivos com essas extensões ou assinaturas nos 655 arquivos atuais examinados; `git ls-files` não contém PDFs/arquivos compactados no estado atual.
- O build falha se a saída contiver nomes PDF/ZIP/7z/RAR, assinaturas `%PDF-` ou ZIP, links diretos a esses arquivos, data URIs correspondentes ou os prefixos Base64 comuns de PDF/ZIP. Também confere a allowlist exata do output e omite pastas internas/privadas.
- O build final contém 551 arquivos e nenhum PDF, ZIP, 7z ou RAR. PDF completo, imagem de página integral, arquivo Base64 ou link público para download pago não foi adicionado.
- O histórico Git contém um ZIP antigo `mimo-astral/referencias_mimo_astral.zip`, tamanho de 108.609.873 bytes, removido do estado atual e agora ignorado. A inspeção read-only do diretório ZIP encontrou 122 entradas de imagens de referência, sem PDFs ou arquivos compactados internos. O histórico não foi reescrito.
- O deploy atualmente acessível em `mimo-shop.pages.dev` mantém um sitemap antigo de 16 URLs (10 páginas de produtos), todos HTTP 200; não encontrei links ou payload de PDF nas páginas listadas. Ele não corresponde ao preview local com as 16 ofertas. Nenhum deployment foi alterado.

### Validação local

- Build oficial: 535 arquivos estáticos allowlisted e 16 páginas comerciais dinâmicas; saída auditada com 551 arquivos no total.
- `npm run test:astral`: 114/114 aprovados.
- Chromium: 16 cards compráveis na homepage e no catálogo em 1440 e 390 px; todos os seis filtros retornaram 16 no filtro Todos e contagens coerentes nas categorias. Busca e ordenação crescente/decrescente passaram.
- As 16 páginas foram abertas em desktop e mobile (32 renderizações). Título, preço, Offer, checkout, imagem, entrega Kiwify, links relacionados e atendimento foram conferidos; axe-core não relatou violações nessas páginas. Zero overflow, imagem quebrada ou erro de console/rede.
- Capturas de catálogo e de Planner Essencial/Mimo Astral estão em `%TEMP%\mimo20-1-*`; evidências não foram colocadas no repositório.

### Parecer atual

As 16 ofertas estão ativas no preview local e seus destinos respondem HTTP 200. A divergência de título no ByqDKV5 permanece indicada para ajuste no painel Kiwify. A proteção contra inclusão/publicação de PDFs está ativa e aprovada pelo build. As pendências de contraste axe e de tratamento de fotografias descritas no bloco da implementação 30 continuam em aberto; esta implementação não iniciou redesign nem alterou deploy, histórico ou materiais pagos.

## Implementação 21 — padronização autoral e imagens comerciais

**Data:** 23/12/2026. Alteração somente no template/generator compartilhado e nas regras visuais da seção de produtos relacionados. Não houve publicação nem commit.

- Os créditos já eram renderizados pelo token `{{CREDITS}}` do template compartilhado e gerados centralmente em `scripts/build-pages.mjs`. Confirmei o texto nas 16 páginas atuais; novos registros usarão a mesma seção automaticamente: Carolina Garcez, Vira Mato — Estúdio Criativo e Mimo Digital.
- A área visual dos cards relacionados agora segue a proporção 4:3 do catálogo. A imagem preenche a área com `object-fit: contain`, respeitando a proporção; links, títulos, preços e ações continuam usando o card editorial compartilhado. O `sizes` do `srcset` foi ajustado para corresponder melhor às dimensões desktop/mobile dos cards e evitar seleção de variantes pequenas para áreas maiores.
- Inspecionei os mockups utilizados: as margens observadas são parte da composição/arte e não há evidência de margens internas excessivas que justifique alterar os arquivos oficiais. As imagens foram preservadas.
- Chromium conferiu as 16 páginas em 1440×1000 e 390×844 (32 renderizações): créditos presentes, três recomendações carregadas por página, `contain`, sem overflow horizontal, imagem quebrada ou erro de console. O teste de qualidade confirmou que a largura renderizada das imagens não excede a resolução natural carregada.
- Build oficial: aprovado (535 arquivos allowlisted; páginas dinâmicas também verificadas). `npm run test:astral`: 114/114 aprovados. O build manteve a proteção que impede PDFs e arquivos compactados na saída pública.
- Capturas da seção relacionada em desktop/mobile: `%TEMP%\mimo21-related-desktop-cards.png` e `%TEMP%\mimo21-related-mobile-cards.png`. Preview local validado: `http://127.0.0.1:8793/`.

## Implementação 28 — regularização comercial e privacidade

**Data:** 24/12/2026. A ficha local recebeu o nome aprovado; ID, slug, checkout, imagem e especificações foram preservados. O painel Kiwify, a política pública, deployments e histórico Git não foram alterados.

### Padronização comercial

O registro local `planner-de-mesa-essencial` e o card da loja usavam **Planner de Mesa — Essencial**. A divergência informada para o checkout `ByqDKV5` é **Planner Semanal — Mimo Organiza | Coleção Essencial**. A proprietária aprovou **Mimo Organiza — Planner Semanal | Coleção Essencial** para o nome da loja. A ficha, o card e a página individual agora usam esse nome; ID, slug e checkout permanecem intactos. O painel Kiwify não foi alterado. A página Kiwify não pôde ser inspecionada pela ferramenta de navegação nesta auditoria, então o nome externo é registrado conforme a informação fornecida pela proprietária e a divergência documentada anteriormente.

### Fichas técnicas pendentes

Nenhuma especificação abaixo foi inferida. “Quantidade/paginação” pede número de páginas e/ou arquivos quando isso ainda não está separado no cadastro.

| Produto | Dados registrados | Dados a fornecer |
|---|---|---|
| Calendário de Mesa 2027 — Alma Praiana | Formato descrito como calendário triangular; mockup cadastrado | Dimensões da base e das folhas; quantidade de páginas/arquivos; componentes incluídos; papel e escala de impressão; montagem; licença de uso |
| Kit Natal em Aquarela; Kit Natal Biscoitinhos; Kit Natal 13 Esperança; Kit A Luz do Primeiro Natal | Descrições informam 10 cartões digitais | Tipo e quantidade de arquivos; dimensões de cada cartão; instruções de uso/impressão; licença de uso |
| Mulheres que Coloriram a Tecnologia | PDF digital | Quantidade de páginas/arquivos; dimensões; orientações de impressão; licença |
| Jardim Cósmico | PDF digital; 15 páginas | Dimensões; orientações de impressão; licença |
| O Natal das Pequenas Coisas | Mockup e descrição cadastrados | Formato e quantidade de páginas/arquivos; dimensões; orientações de impressão; licença |
| Calendários Pôster 2027 — Brasilidades, Alma Praiana e Universo Místico | Formatos A4 e A2 | Medidas físicas exatas; paginação/arquivos por tamanho; escala e orientações de impressão; licença |
| Calendário de Mesa 2027 — Universo Místico | Calendário triangular; 9 páginas; impressão A4 e papel 180–240 g/m² registrados | Dimensões; licença |
| A Sementinha que Não Tinha Pressa | A4; 36 páginas; impressão em papel A4 | Licença de uso |
| Mimo Organiza — Planner Semanal | A4 horizontal; 29,7 × 21 cm; 9 páginas; papel recomendado 90–120 g/m² | Licença de uso |
| Mimo Astral — Seu Universo nas Estrelas | PDF digital; 49 páginas | Dimensões; orientações de impressão; licença |
| Mimo Organiza — Minha Vida em Ordem (rascunho interno) | PDF A4; 21 × 29,7 cm; 65 páginas | Orientações de impressão; licença de uso pessoal, se aprovada |

Planner de Mesa — Essencial possui dimensões A4 horizontal, 8 páginas, orientação de impressão e licença de reutilização pessoal cadastradas. Os campos não listados como pendentes nesta tabela já têm informação correspondente na fonte revisada.

### Fotografias em pedidos personalizados e proposta para revisão

A política atual informa que conversas e fotos podem ser recebidas por WhatsApp ou e-mail, que podem servir à avaliação/execução do pedido e que os Termos mencionam criações com IA. A própria política não identifica a ferramenta, o armazenamento, os acessos, os fornecedores efetivamente envolvidos nem o descarte específico. Nenhuma afirmação adicional foi publicada.

Confirmações solicitadas à proprietária: finalidade precisa; ferramentas de IA; compartilhamentos e fornecedores; local de armazenamento; pessoas com acesso; prazo de retenção; procedimento de exclusão e permanência em backups; forma de obter e registrar autorização do cliente, inclusive para processamento por terceiros/IA. As respostas ainda estão pendentes.

**Texto de trabalho, não aprovado para publicação:** “Quando você envia uma fotografia por [canal], tratamos a imagem para [finalidade confirmada]. O arquivo é processado por [ferramentas e fornecedores confirmados], armazenado em [local confirmado] e acessado por [pessoas/funções autorizadas] durante [prazo confirmado]. Ao final do prazo ou após solicitação válida, [procedimento de exclusão confirmado, incluindo cópias de segurança]. Antes do envio, solicitamos [mecanismo de autorização confirmado], incluindo autorização para [compartilhamento/processamento por terceiros confirmado].” Os campos entre colchetes devem ser respondidos antes de qualquer publicação da proposta.

### Acessibilidade Mimo Astral

A varredura local usou axe-core 4.14.1, conjunto WCAG 2.0/2.1/2.2 A/AA e best-practice. Foram avaliados 18 estados estáveis: portal desktop e mobile a 390 × 844; calculadora; revelação com horário desconhecido após concluir a transição; Grimório; biblioteca zodiacal; e as 12 páginas de signos. Resultado: zero violações axe em todos os estados e nenhum erro de console. As primeiras capturas feitas durante transições reportavam cores intermediárias; repetir a análise após a transição eliminar essa leitura transitória sem alterar a paleta aprovada.

Na validação manual por teclado, foram enviados 12 avanços Tab para o portal, calculadora e revelação, com contorno visível nos controles interativos. A sequência alcançou o `body` após os controles, sem foco visível por não ser um controle interativo. Antes do ajuste, dois avanços na calculadora deixavam os campos de data e horário focados sem contorno. Foi acrescentada uma regra de foco para esses dois campos, preservando cores, layout e componentes existentes. Na nova amostra, calculadora e revelação tiveram zero alvos interativos sem indicador visual. A validação de formulário vazio também continuou movendo o foco para `birth-date`.

**Status:** pendências de contraste resolvidas por nova verificação em estados estáveis; pendência manual de foco dos campos de data/horário corrigida. Não foi feito redesign. A amostra manual cobre a navegação principal por teclado, e o axe cobre os estados e páginas descritos acima.

### Proteção comercial e publicação

- `git ls-files` não encontrou PDF, ZIP, 7z ou RAR rastreado.
- A saída local examinada contém 552 arquivos e nenhum PDF/ZIP/7z/RAR. Nenhuma referência pública a esses tipos de arquivo foi encontrada na saída.
- As barreiras de versão 20.1 continuam presentes em `scripts/build-pages.mjs`: validação da allowlist exata, exclusão de arquivos/pastas internos, detecção de extensões e assinaturas PDF/ZIP e rejeição de links ou payloads embutidos.
- O cadastro interno tem 17 produtos; a saída `public/data/products.json`, o catálogo e o sitemap continuam sem `mimo-organiza-minha-vida-em-ordem` enquanto o item está em rascunho. A página comercial desse rascunho não é gerada.
- Histórico Git e deployments anteriores não foram reescritos, removidos ou alterados. Nenhum deploy foi feito.

### Pendências após revisão

1. Fornecer os dados da tabela de fichas técnicas, começando pelo Calendário de Mesa 2027 — Alma Praiana.
2. Responder às confirmações de privacidade antes de aprovar texto público sobre fotografias.
3. Revisar o nome correspondente no painel Kiwify quando a proprietária decidir alterá-lo; nenhum acesso ou alteração ao painel foi feito.

O script de axe gravou uma cópia técnica da varredura em `docs/mimo-astral/evidencias/auditoria-refinamento-final/axe-current.json`. A remoção desse arquivo auxiliar foi bloqueada pelo revisor automático; os achados relevantes foram consolidados nesta seção.

## Implementação 29 — auditoria final de lançamento

**Data:** 24/12/2026. Auditoria do checkout local gerado a partir do estado atual. Não houve redesign, envio de dados reais, compra, alteração do painel Kiwify, commit, push, merge ou deploy. Preview: `http://127.0.0.1:8795/`.

### Notas por área

| Área | Nota / 10 | Parecer resumido |
|---|---:|---|
| Comercial e catálogo | 7,0 | 16 ofertas públicas com páginas e checkout cadastrado; catálogo local íntegro. Faltam confirmações externas de preço, estoque/disponibilidade e entrega; fichas técnicas incompletas. Um produto permanece como rascunho interno. |
| UX e conteúdo | 7,5 | Rotas principais e componentes visuais carregam no preview; falta validação manual completa de conteúdo, teclado e leitores de tela. |
| Mimo Astral | 8,5 | Build e 114 testes passaram; biblioteca e 12 rotas de signos responderam no preview; axe sem violações nas páginas medidas. Estado completo de resultado/compartilhamento não foi coberto integralmente nesta rodada. |
| Responsividade | 8,5 | 99 combinações de rota/largura sem overflow horizontal nem erros de console. |
| Acessibilidade | 7,5 | Axe-core 4.14.1: zero violações nas 34 combinações de homepage, catálogo, página de produto, portal e biblioteca/12 signos em 390 e 1440 px. Isso não substitui revisão manual. |
| SEO | 8,0 | Build verifica metadados, canonical, sitemap, robots, breadcrumbs e dados comerciais; resultados astrais pessoais não têm rota pública própria nem entradas no sitemap. |
| Segurança e privacidade | 8,0 | Allowlist e bloqueios de documentos privados aprovados; cabeçalhos CSP presentes. Práticas reais de tratamento de fotos seguem sem confirmação da proprietária. |
| Performance | 7,0 | Lighthouse repetido 3 vezes por página e dispositivo; há deslocamento alto no hero astral desktop e LCP móvel elevado no catálogo/produto. |

### Comercial

O JSON de origem contém 17 cadastros: 16 publicados e habilitados para compra e `mimo-organiza-minha-vida-em-ordem` como cadastro interno, sem publicação, página pública ou compra habilitada. Não há registros `coming-soon` no catálogo atual. O draft de lançamento não foi promovido com base na data ambígua “hoje 24”. O build gerou 16 páginas individuais.

As páginas, cards, preços declarados, links de checkout, mockups, categorias, relações e créditos dos 16 produtos foram verificados contra os dados locais e a saída gerada. A nova padronização aprovada para `planner-de-mesa-essencial` preserva ID, slug e checkout `ByqDKV5`; painel Kiwify não alterado. Destinos de checkout não foram comprados nem validados quanto ao preço atual, disponibilidade do produto, pagamento ou entrega. Uma resposta HTTP, mesmo quando recebida, não prova esses fatos. Nenhuma campanha ou filtro/ordenação do catálogo foi submetido a uma nova matriz de interação nesta etapa; não declarar esses fluxos aprovados por esta auditoria.

Persistem lacunas de dimensão, quantidade/paginação, impressão/montagem e licença, detalhadas na tabela da Implementação 28. Prioridade para Calendário de Mesa 2027 — Alma Praiana. Checkout e mockup oficial, além de confirmação inequívoca do lançamento do draft Minha Vida em Ordem, continuam pendentes; a página individual e compra desse draft permanecem bloqueadas. Não se publicou PDF comercial.

### UX, navegação e responsividade

Chromium real, larguras 320, 360, 390, 430, 768, 1024, 1280, 1440 e 1920 px: homepage, catálogo, página representativa de produto, portal astral, biblioteca, página de Áries, privacidade, termos, contato, entrega digital e rota inexistente (99 combinações). Não foi encontrado overflow horizontal nem erro de console. A verificação de imagem na primeira captura da home a 320 px ocorreu antes de conteúdo assíncrono estabilizar; os assets checados responderam 200 e os estados estáveis foram renderizados. O teste não comprova estabilidade visual sem CLS, que é tratado nas medições Lighthouse.

As rotas institucionais efetivas `/privacidade`, `/termos`, `/contato` e `/entrega-digital` retornaram 200; sitemap e robots retornaram 200; rota inexistente retornou 404. A rota de rascunho do novo produto retorna 404, como esperado. O carrossel da homepage teve verificação automatizada anterior nesta auditoria: zero/uma/duas/cinco campanhas e movimento reduzido, incluindo controles, teclado e autoplay. Não foi realizada avaliação editorial completa de banner, apresentação da criadora, newsletter e rodapé em todos os viewports.

### Mimo Astral e acessibilidade

`npm run test:astral`: **114 aprovados, 0 falhas**. A biblioteca e 12 páginas individuais foram acessadas no preview. Não foram alterados algoritmos nem dados astronômicos nesta auditoria. Axe-core 4.14.1 executou WCAG 2 A/AA, 2.1 A/AA, 2.2 AA e boas práticas nas 34 combinações nomeadas acima: **zero violações automatizadas**. Portais desktop/mobile, resultado, navegação de Grimório, diálogo de compartilhamento, exportação PNG, leitores de tela e fluxo de teclado completo não foram todos cobertos por essa execução. A tentativa de ampliar a varredura interativa terminou por incompatibilidade de espera do script de QA; por isso não se declara aprovação desses estados. Sem leitor de tela disponível para teste manual nesta rodada.

### SEO, segurança e privacidade

Build validou a allowlist exata, canonicals, títulos/metadescrições, Open Graph, BreadcrumbList, dados estruturados de produtos/Offer, sitemap e rotas. `robots.txt` permite rastreamento geral. Não existe rota de resultado astral pessoal no sitemap; resultado é calculado no cliente. O portal astral não foi configurado aqui como `noindex`, portanto a regra atual não impede indexação da página genérica do portal.

`git ls-files` confirmou zero PDF/ZIP/7z/RAR rastreados; a saída local tem 552 arquivos e zero desses formatos ou links/assinaturas de conteúdo privado detectados pelo build. A allowlist também omite diretórios internos. `npm audit` e `npm audit --omit=dev`: zero vulnerabilidades reportadas. Headers CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy e Permissions-Policy presentes no preview. Lighthouse identificou CSP bloqueando o script inline de atualização do ano no rodapé do Mimo Astral; o ano visível permanece estático e correto para 2026. Isso é achado médio de integração/CSP, não falha de cálculo.

Brevo foi inspecionado estaticamente, sem submissão. Nenhuma compra Kiwify, cadastro, dado pessoal ou fotografia foi enviado. Finalidade, uso de IA, compartilhamento, armazenamento, controle de acesso, retenção, exclusão e autorização relativos a fotografias permanecem sem confirmação. A política pública não foi reescrita nem recebeu alegações não verificadas.

### Performance: Lighthouse (mediana de três execuções)

| Página | Desktop: performance / LCP / CLS / TBT | Mobile: performance / LCP / CLS / TBT |
|---|---|---|
| Homepage | 100 / 585 ms / 0 / 0 ms | 100 / 1.533 ms / 0 / 0 ms |
| Catálogo | 97 / 1.227 ms / 0,0001 / 0 ms | 86 / 4.170 ms / 0 / 2 ms |
| Produto Planner Semanal | 100 / 659 ms / 0 / 0 ms | 94 / 3.009 ms / 0 / 0 ms |
| Portal Mimo Astral | 59 / 2.724 ms / 0,241 / 304 ms | 100 / 1.274 ms / 0 / 8 ms |

Foram 24 execuções Lighthouse (quatro páginas, três medições por dispositivo). Achados de prioridade: CLS 0,241 no hero astral desktop, originado no bloco da mandala `.astral-hero-art`; LCP de 4,17 s no catálogo mobile e 3,01 s na página de produto mobile; auditoria sugere economia de transferência de imagens, especialmente no catálogo. Melhorias devem ser avaliadas separadamente sem redesenhar a experiência aprovada. Astral desktop recebeu nota 92 em Best Practices por erro de CSP; demais notas de Accessibility foram 100 nas páginas Lighthouse.

### Severidade e pendências

- **Crítico:** nenhum bloqueio crítico demonstrado por testes locais; disponibilidade/entrega comercial externa não pôde ser certificada.
- **Alto:** preço, disponibilidade e entrega de checkout não confirmados no painel/compra; fichas técnicas prioritárias incompletas; práticas de tratamento de fotografias ainda sem confirmação. Não ativar o draft Minha Vida em Ordem até confirmar mockup oficial, lançamento e os dados comerciais essenciais.
- **Médio:** CLS alto no portal astral desktop; LCP móvel elevado em catálogo e página de produto; CSP bloqueia script inline do ano no portal astral; auditoria manual de teclado/leitor de tela e estados interativos incompleta.
- **Baixo:** 0 violações axe nas 34 páginas/viewports medidos; sem overflow nas 99 combinações; metadados e allowlist passaram verificações do build.

### Testes executados e não executados

**Executados:** build allowlisted de 536 arquivos base (552 no total com páginas comerciais); 114 testes astronômicos; axe-core automatizado nas 34 combinações; Chromium real nas 99 combinações responsivas; 24 Lighthouse; npm audit de produção e geral; verificações de páginas 200/404, cabeçalhos, dados de produto, arquivos privados e regressões do carrossel. Evidências de captura/medição ficaram fora do repositório em `%TEMP%`.

**Não executados ou não comprovados:** compra ou teste de entrega Kiwify; confirmação dos dados comerciais no painel; envio real ao Brevo; envio de dados/fotos de cliente; teste com leitor de tela; revisão manual completa de teclado/foco/contraste em todos os componentes e estados; fluxos completos de países/cidades, cálculo conhecido/desconhecido, compartilhamento e download PNG nesta rodada; filtros/ordenação nesta rodada; inspeção editorial de todos os elementos de homepage; validação de todos os campos das fichas técnicas. Axe é apenas análise automatizada. Não foi feito deploy.

### Parecer

**REPROVADO PARA APROVAÇÃO FINAL DE LANÇAMENTO nesta auditoria.** A infraestrutura local e as proteções de publicação passaram, mas os dados de checkout/entrega e fichas técnicas não foram confirmados, privacidade de fotografias permanece pendente, e faltam verificações manuais/interativas. O parecer não implica defeito em checkout, cálculo ou experiência que não tenha sido observado; indica evidência insuficiente nos pontos acima. O preview local permanece disponível em `http://127.0.0.1:8795/`. Nenhum deploy foi realizado.

## Implementação 34 — encerramento técnico Mimo Digital

**Data:** 28/12/2026  
**Preview local:** http://127.0.0.1:8790/ (sem deploy).

### Parecer por dimensão

| Dimensão | Parecer | Evidência / dependência |
|---|---|---|
| Técnica | Aprovada com ressalvas de cobertura | Build oficial: 537 arquivos allowlisted; 114/114 testes astronômicos. Dezesseis páginas publicadas com JSON-LD Product/Offer. Cabeçalhos de segurança presentes. Axe 4.14.1 sem violações nos 18 estados medidos. |
| Visual | Não aprovada nesta rodada | Não foram concluídos zoom real de 200%, inspeção de foco visível e responsividade visual nas nove larguras. |
| Comercial | Pendente da proprietária | 17 cadastros preservados: 16 publicados/habilitados e `mimo-organiza-minha-vida-em-ordem` interno. Faltam mockup oficial, checkout Kiwify correto e data de lançamento confirmada. |
| Privacidade | Testes sem envio aprovados; confirmação operacional pendente | Newsletter não submetida; nenhum dado pessoal enviado. Build sem PDF/ZIP/7z/RAR/PSD/AI. Proprietária ainda precisa confirmar práticas de tratamento de fotos. |
| Autorização de publicação | Não concedida nesta execução | Sem deploy. Ativação do cadastro interno depende dos dados comerciais e autorização comercial explícita. |

### Evidências e limites

- Astral: calculadora com horário conhecido e desconhecido, revelação, sete páginas do Grimório em ida e volta, compartilhamento, download PNG, biblioteca e 12 signos passaram em desktop e mobile. Sem erros de navegador nem requisições falhas. Axe sem violações; CLS de revelação 0 nas três medições desktop e mobile.
- Catálogo: build preservou 17 cadastros e gerou 16 páginas individuais. Duas ofertas publicadas na categoria Planners; o terceiro planner aguarda ativação comercial. Filtros e ordenação interativos não foram exercitados.
- Carrossel: QA não executado. Runner atualizado para timeout configurável de 180 s, mas a rota `/scripts/qa` é bloqueada pelas regras de proteção do preview. Não há defeito confirmado no carrossel de produção.
- Lighthouse: sem três medições por cenário nesta rodada. Últimas medianas locais disponíveis (Implementação 33), score/LCP/CLS/TBT: Astral desktop 90/2.062 ms/0/0 ms; catálogo mobile 86/4.073 ms/0/26 ms; produto mobile 86/4.221 ms/0/0 ms. LCP de catálogo e produto excede 2,5 s.
- SEO e segurança: sitemap gerado, schemas conferidos, CSP e demais cabeçalhos verificados. Newsletter inspecionada sem envio. Sem deploy.

### Pendências reais

1. Reexecutar fixture de carrossel numa rota de QA local fora de `/scripts`, cobrindo autoplay, teclado, gestos, pausa/foco e movimento reduzido.
2. Fazer inspeção visual no Chromium com zoom 200%, foco visível e larguras 320, 360, 390, 430, 768, 1024, 1280, 1440 e 1920 px.
3. Repetir Lighthouse três vezes por cenário, em condições documentadas.
4. Receber da proprietária mockup oficial, checkout e data de lançamento do planner; confirmar práticas de tratamento de fotos.

Nenhum commit, push, merge ou deploy foi realizado.

## Implementação 40 — validação final para lançamento

**Data:** 29/12/2026. Preview local `http://127.0.0.1:8795/`. Nenhum deploy, compra, commit, push ou merge.

### Notas anteriores e atuais

| Área | Anterior (Implementação 29) | Atual | Alteração de nota |
|---|---:|---:|---|
| Comercial e catálogo | 7,0 | 7,0 | Nenhuma. 17 páginas agora estão publicadas localmente; a operação Kiwify não foi confirmada. |
| UX e conteúdo | 7,5 | 7,5 | Nenhuma; falta cobertura completa da loja em nove larguras e dos fluxos de catálogo/carrossel. |
| Mimo Astral | 8,5 | 8,5 | Nenhuma; fluxos e 44 estados axe atuais passam, mas não equivalem a auditoria integral. |
| Responsividade | 8,5 | 8,5 | Nenhuma; 333 combinações (37 rotas × nove larguras) sem overflow horizontal, mas recortes internos e zoom real seguem pendentes. |
| Acessibilidade | 7,5 | 7,5 | Nenhuma; axe sem violações nos estados medidos, inspeção manual completa pendente. |
| SEO | 8,0 | 8,0 | Nenhuma; as 37 rotas do sitemap respondem localmente e o build validou os artefatos. |
| Segurança e privacidade | 8,0 | 8,0 | Nenhuma; cabeçalhos presentes e zero PDF público; verificação de tratamento de fotos segue pendente da proprietária. |
| Performance | 7,0 | 7,0 | Nenhuma. CLS do portal foi corrigido; LCP móvel segue acima da meta. |

As notas da Implementação 34 também ficam como registradas. Nenhuma pontuação aumentou nesta validação.

### Performance — três medições por cenário

Lighthouse local 13.9.1, três execuções sequenciais por cenário. Valores abaixo são medianas de desempenho, LCP, CLS e TBT; LCP/TBT em ms.

| Cenário | Anterior: nota/LCP/CLS/TBT | Atual: nota/LCP/CLS/TBT | Faixa de LCP das 3 execuções |
|---|---:|---:|---:|
| Portal Astral desktop | 90 / 2.062 / 0 / 0 | 91 / 1.948 / 0 / 0 | 1.936–1.951 |
| Catálogo mobile | 86 / 4.073 / 0 / 26 | 86 / 4.183 / 0 / 0 | 4.062–4.205 |

| Produto publicado (mobile) | Nota Lighthouse mediana | LCP mediano (ms) | CLS mediano |
|---|---:|---:|---:|
| Natal em Aquarela | 86 | 4.215 | 0 |
| Os Biscoitos | 85 | 4.355 | 0 |
| Kit 13 | 89 | 3.689 | 0 |
| A Luz do Primeiro Natal | 87 | 4.000 | 0 |
| Mulheres Tecnologia | 88 | 3.842 | 0 |
| Jardim Cósmico | 85 | 4.384 | 0 |
| Natal das Pequenas Coisas | 83 | 4.691 | 0 |
| Calendário Pôster 2027 Brasilidades | 90 | 3.609 | 0 |
| Calendário Pôster 2027 Alma Praiana | 88 | 3.909 | 0 |
| Calendário Pôster 2027 Universo Místico | 87 | 3.980 | 0 |
| A Sementinha que Não Tinha Pressa | 91 | 3.474 | 0 |
| Planner de Mesa Essencial | 94 | 3.020 | 0 |
| Calendário de Mesa 2027 Universo Místico | 93 | 3.166 | 0 |
| Calendário de Mesa 2027 Alma Praiana | 90 | 3.618 | 0 |
| Planner Semanal Mimo Organiza | 94 | 3.024 | 0 |
| Mimo Astral — Livro de Colorir | 85 | 4.306 | 0 |
| Mimo Organiza — Minha Vida em Ordem | 91 | 3.410 | 0 |

**Conclusão de performance:** CLS desktop do portal está corrigido e reproduzível em 0. O bloqueio CSP do script de ano do rodapé foi corrigido: o HTML carrega `astral-footer-year.js` externo permitido por `script-src 'self'`. O LCP móvel do catálogo e de todas as 17 páginas de produto continua acima de 2,5 s; portanto, a performance não está apta para aprovação plena.

O CLS de 0,241 citado na auditoria histórica anterior à correção não representa a última medição anterior: a Implementação 33 já registrava CLS 0. Esta rodada confirma 0 em três novas medições. O runner Astral também registrou mensagens `style-src` sobre estilos inline; elas foram filtradas do relatório de erros finais. A atribuição dessas mensagens entre DOM/aplicação e instrumentação axe não foi isolada. Não são o bloqueio do script externo do rodapé, que passou pelo carregamento CSP permitido.

### QA executado

- Build oficial aprovado: 539 arquivos allowlisted; 17 páginas individuais/publicadas; 37 rotas do sitemap responderam 200 localmente. `public/` não contém PDF. CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy e Permissions-Policy presentes.
- Responsividade pública: 333 verificações Chromium (37 rotas do sitemap × 320, 360, 390, 430, 768, 1024, 1280, 1440 e 1920 px), sem overflow horizontal ou timeout. Não avalia recortes internos de texto.
- Astral no Chromium: calculadora, revelação automática/sem efeitos/reduzida, estados indeterminados, sete páginas do Grimório em ambos os sentidos, compartilhamento, exportação PNG, biblioteca e 12 páginas individuais. 44 varreduras axe 4.14.1 desses estados, zero violações; zero requisições falhas e zero erros de aplicação no relatório final do runner. Uma rodada axe de 74 scans (37 rotas × 390/1440) encontrou 1 violação `color-contrast` no portal desktop; uma repetição focalizada não a reproduziu. O resultado geral é inconclusivo nesse ponto. Sem overflow horizontal e sem imagens quebradas nos estados Astral medidos. CLS de revelação: 0 nas três amostras desktop e mobile.
- PNG de compartilhamento: Stories 1080×1920 e Feed 1080×1350; fontes e assets locais carregados. O teste automatizado confirmou posições indeterminadas como “Não confirmado”.
- Testes astronômicos: suíte base 114/114; suíte completa atual 118/118.
- Catálogo: todas as 37 rotas responderam, mas busca, filtros, ordenação e todos os carrosséis não foram percorridos nesta rodada.

### Classificação dos achados

| Classe | Resultado |
|---|---|
| Corrigido e validado | CLS do portal Astral desktop (0 em 3); CSP do script externo de ano do rodapé; 114 testes astronômicos mantidos e 118 testes totais aprovados; páginas e ativos públicos gerados pelo allowlist. |
| Reproduzido | LCP mobile alto: catálogo 4.183 ms e páginas de produto 3.020–4.691 ms medianos; 12 produtos sem imagens adicionais de preview; dados externos das ofertas não verificados. |
| Não reproduzido nos estados cobertos | Overflow horizontal nas 333 combinações públicas; erros de aplicação/requisições nos fluxos Astral; violações axe nas 44 varreduras interativas de Astral/signos e 73 das 74 varreduras públicas adicionais. A detecção isolada de contraste não repetiu na checagem focada. |
| Não reproduzido como defeito do produto | Runner visual antigo da Implementação 38 falha porque procura seletores manuais removidos da interface atual. O fluxo atual passou pelo runner da Implementação 17.1. |
| Pendente | Inspeção manual de cortes internos; zoom real 200%; teclado/foco manual em todas as jornadas; busca, filtros, ordenação, carrosséis; esclarecer a detecção axe intermitente; reconciliação Kiwify. |
| Dependência da proprietária | Confirmar no painel Kiwify preço, disponibilidade, arquivo entregue e licença de cada oferta. Checkout e autorização local de Minha Vida em Ordem foram confirmados; isso não confirma os demais atributos externos. |
| Opcional pós-lançamento | Melhorar LCP móvel, completar imagens comerciais autorizadas e aumentar cobertura de QA de catálogo. Não há redesign proposto. |

### Parecer de prontidão

| Dimensão | Parecer | Evidência/pendência |
|---|---|---|
| Técnica | **Apto com ressalvas** | Build/allowlist, rotas, cabeçalhos, 118/118 testes e fluxos Astral cobertos passaram. LCP móvel permanece alto; catálogo/loja não tiveram QA interativo completo. |
| Visual | **Pendente** | Astral e signos passaram nos tamanhos testados, porém falta a matriz completa das nove larguras, cortes internos e zoom real de 200% em todas as páginas. |
| Comercial | **Não apto para aprovação plena** | 17 cadastros publicados localmente; confirmação das ofertas e entrega no Kiwify permanece pendente. Não houve compra. |

**Conclusão:** ainda não recomendo declarar o projeto pronto para lançamento integral. A base técnica e os fluxos Astral passaram nos testes executados; o CLS e o CSP específico do rodapé foram resolvidos. Ficam como bloqueadores de aprovação visual/comercial as verificações incompletas e a reconciliação externa das ofertas, enquanto o LCP móvel requer melhoria para atender a meta de 2,5 s. Nenhum deploy ou operação externa foi realizado.

## Implementação 41 — otimização final de performance mobile

**Data:** 29/12/2026. Build local final: 543 arquivos allowlisted. Sem deploy.

### Causas investigadas

- **Catálogo:** o primeiro card já estava renderizado em HTML, mas o JavaScript síncrono no fim do documento buscava os mesmos produtos e substituía todos os cards. A auditoria identifica o LCP como `body > div.institutional-shell`, o contêiner textual da página, sem URL de recurso de imagem associada. Nas amostras, TTFB do LCP ficou por volta de 20 ms e o backend local em torno de 50–70 ms, abaixo do custo do caminho de renderização. `styles.css` foi apontado com bloqueio estimado em aproximadamente 0,67–0,72 s; `tokens.css`, aproximadamente 0,22–0,27 s.
- **Produtos:** nas 17 páginas, o elemento LCP é o mockup principal da galeria. O HTML já continha preload responsivo e prioridade alta, mas `product-gallery.js` substituía a imagem pela cópia lazy da miniatura no início. Depois da correção, o elemento medido mantém `fetchpriority=high`, é descoberto no HTML inicial e usa `srcset` quando há variantes. CSS segue no caminho crítico: `styles.css`, `tokens.css` e `homepage-v2.css` (esta última apenas nas páginas de produto) aparecem nas auditorias de bloqueio.
- **Imagens:** os mockups existentes são WebP, têm dimensões intrínsecas e variantes responsivas para as larguras contempladas. O mockup recém-adicionado de Minha Vida em Ordem era a exceção: 1536×1024, 167.480 bytes, sem `srcset`. Foram geradas variantes locais em qualidade 0,96: 320×213 (29.364 bytes), 480×320 (54.830), 640×427 (83.918), 768×512 (104.442) e 960×640 (152.832). O original permanece intacto; em mobile, o navegador seleciona 480×320, reduzindo a transferência desse asset em aproximadamente 67% sem mudar a composição.
- **Fontes:** as duas fontes da identidade são locais, preloaded e usam `font-display: swap`; não dependem de serviço externo. **JavaScript:** os scripts de produto já eram `defer`; os três scripts do catálogo foram movidos ao `<head>` com `defer` e ordem preservada. O catálogo conserva os cards estáticos no primeiro render e reconstrói a lista quando a pessoa usa busca, filtros ou ordenação. **Abaixo da dobra:** miniaturas, cards não iniciais e conteúdos relacionados continuam lazy. Não foi identificado background como elemento LCP destas páginas.

### Alterações e comparação de medianas

Lighthouse 13.9.1, três execuções por cenário antes e depois, no preview local com o mesmo comando. Valores: desempenho/LCP em ms/CLS/TBT em ms. Delta negativo é melhora de LCP.

| Cenário | Implementação 40 | Implementação 41 | Δ LCP |
|---|---:|---:|---:|
| Portal Astral desktop (controle) | 90 / 1.948 / 0 / 0 | 91 / 1.965 / 0 / 0 | +17 |
| Catálogo mobile | 86 / 4.183 / 0 / 0 | 86 / 4.219 / 0 / 0 | +36 |

| Página de produto (mobile) | LCP anterior | LCP atual | Δ LCP | Performance anterior → atual |
|---|---:|---:|---:|---:|
| Natal em Aquarela | 4.215 | 4.151 | −64 | 86 → 86 |
| Os Biscoitos | 4.355 | 4.302 | −53 | 85 → 85 |
| Kit 13 | 3.689 | 3.698 | +9 | 89 → 89 |
| A Luz do Primeiro Natal | 4.000 | 4.083 | +83 | 87 → 86 |
| Mulheres Tecnologia | 3.842 | 3.988 | +146 | 88 → 87 |
| Jardim Cósmico | 4.384 | 4.291 | −93 | 85 → 85 |
| Natal das Pequenas Coisas | 4.691 | 4.324 | −367 | 83 → 85 |
| Calendário Pôster 2027 Brasilidades | 3.609 | 3.602 | −7 | 90 → 90 |
| Calendário Pôster 2027 Alma Praiana | 3.909 | 3.908 | −1 | 88 → 88 |
| Calendário Pôster 2027 Universo Místico | 3.980 | 3.982 | +2 | 87 → 87 |
| A Sementinha que Não Tinha Pressa | 3.474 | 3.456 | −18 | 91 → 91 |
| Planner de Mesa Essencial | 3.020 | 2.942 | −78 | 94 → 94 |
| Calendário de Mesa 2027 Universo Místico | 3.166 | 3.158 | −8 | 93 → 93 |
| Calendário de Mesa 2027 Alma Praiana | 3.618 | 3.621 | +3 | 90 → 90 |
| Planner Semanal Mimo Organiza | 3.024 | 3.001 | −23 | 94 → 94 |
| Mimo Astral — Livro de Colorir | 4.306 | 4.222 | −84 | 85 → 86 |
| Mimo Organiza — Minha Vida em Ordem | 3.410 | 2.862 | −548 | 91 → 95 |

O percentil mediano de LCP entre os 17 produtos passou de **3.842 ms para 3.908 ms** (+66 ms); a mediana de score ficou em 88 nas duas rodadas. Há melhora grande em Minha Vida em Ordem e Natal das Pequenas Coisas, mas variação neutra/negativa em alguns produtos. O catálogo ficou praticamente estável e nenhum cenário mobile atingiu 2,5 s. CLS permaneceu **0** em todas as medianas.

### Regressão e conclusão

- Build final: 543 arquivos allowlisted. Suite completa: **118/118 testes passaram**. Chromium confirmou 17 cards no primeiro render, imagem inicial eager/priority high, categoria Planners com três produtos, ordenação de preço e troca de miniatura da galeria. A fonte não mudou cores, composição ou tipografia, não alterou CSP e não adicionou serviço/dependência paga.
- **Metas:** CLS ≤ 0,1 atingida. LCP ≤ 2,5 s não atingida no catálogo (4,219 s) nem em produtos (2,862–4,324 s). Lighthouse mobile de produto variou entre 85 e 95; catálogo ficou em 86, abaixo do desejável >90.
- **Limite real desta rodada:** o catálogo mantém LCP no contêiner textual mesmo depois de remover o repaint da lista; os CSS que definem o visual ainda bloqueiam a primeira renderização. Nas páginas de produto, a imagem está descoberta/priorizada e o novo mockup tem variante mobile, mas CSS e renderização continuam depois da resposta da imagem. Reestruturar CSS crítico ou a composição de renderização exigiria mudança mais ampla e revisão visual, fora de uma otimização pontual sem redesenho.

**Parecer:** as correções comuns melhoram prioridade, descoberta e transferência do mockup novo sem regressão funcional, mas a comparação de medianas não demonstra redução consistente do LCP do catálogo/portfólio. Não elevo a nota de performance (7,0) nem inicio outro ciclo de otimização sem evidência de um gargalo novo e delimitado. Nenhum deploy foi realizado.

## Implementação 42 — encerramento de design, UX e QA

**Data:** 29/12/2026. Preview Chromium local em `http://127.0.0.1:8795/`. Nenhum código do produto foi modificado. Sem compra, submissão válida à Brevo ou deploy.

### Evidência de navegador

- **Loja:** Chromium confirmou 17 cards iniciais; busca por “Minha Vida em Ordem” retorna 1 item; filtro Planners fica selecionado e retorna o mesmo item; busca sem resultado exibe “Nenhum mimo por aqui” e habilita limpar; limpar restaura os 17; ordenação por menor preço altera o primeiro card para calendário pôster Universo Místico. Os botões de compra do catálogo e da página abrem links Kiwify em nova aba; seus destinos externos não foram visitados. Quatro páginas institucionais responderam 200.
- **Menu móvel:** a 390×844, clique abre navegação e reflete `aria-expanded=true`; o retângulo do menu ocupa a largura de 390 px e permanece dentro da viewport. **Galeria:** abriu na imagem 2 de 2, botão seguinte e seta direita mudaram posição, e fechar encerrou o diálogo. O retorno de foco ao botão não foi observado com o clique DOM usado pelo roteiro; exige confirmação por teclado real.
- **Brevo:** formulário e consentimento obrigatórios foram encontrados. Com campos vazios, a validação do navegador impediu o evento submit (zero eventos); não houve transmissão de dados.
- **Carrossel de lançamentos:** cinco campanhas válidas foram carregadas, controle manual seguinte mudou do calendário pôster para Mimo Organiza, e gesto pointer do tipo touch avançou para Sementinha. A amostra automática de 6 s permaneceu no mesmo slide sob hover/foco simulado; repetir fora de foco e hover em navegador headful continua pendente, portanto autoplay não foi aprovado nem reprovado por esta amostra. A pausa por hover/foco é comportamento previsto no código.
- **Mimo Astral:** runner Chromium 17.1 percorreu revelação completa, desligamento/retorno de efeitos, sete páginas do Grimório em ambos os sentidos e captura/exportação nos viewports 1440×1000 e 390×844. A arte Stories renderizou em 1080×1920 e Feed está disponível a 1080×1350; o PNG gerado tinha 2,456,600 bytes. As capturas foram inspecionadas visualmente: hierarquia e proporção preservadas, sem dado de nascimento na arte. 26 estados axe, zero erros JS e zero requisições falhas; uma violação `color-contrast` surgiu somente na revelação desktop do ascendente válido.
- **Detecção de contraste:** o seletor é o status de “posição confirmada”. Após a aplicação do template, a regra fornece texto `#fff5e6` sobre `#21162f` (contraste aproximado 14,8:1); a execução direta e os outros estados axe não reproduziram a violação. Classificação: detecção intermitente/inconclusiva; a inspeção/headful de contraste no estado recém-montado continua pendente. Não houve ajuste de cor.
- **CSP `style-src`:** a execução 17.1 emitiu zero erros de aplicação depois do filtro de harness e gravou zero bloqueios de estilo atribuídos ao harness; porém esse contador observa `securitypolicyviolation` apenas depois da navegação e o runner filtrava mensagens de estilo no log. A auditoria estática achou estilos inline dinâmicos intencionais na altura medida do carrossel, overflow do modal de catálogo, partículas/estrelas e dimensão de página do Grimório. Não há evidência nesta rodada de que essas mensagens sejam falhas funcionais nem de que sejam exclusivamente do axe. A atribuição por `sourceFile` em navegação limpa, antes e depois de injetar axe, permanece pendente; CSP não foi enfraquecida.
- **Zoom e teclado:** Ctrl+mais via CDP headless não alterou `innerWidth` nem zoom do browser; tentativa de abrir Chrome headful foi rejeitada pela política local do ambiente antes de iniciar. Nenhuma simulação de viewport ou `deviceScaleFactor` foi contada como zoom. A matriz completa de nove larguras anteriormente medida continua válida somente para overflow horizontal; revisão de clipping interno de todas as 37 rotas e percurso integral de foco da loja seguem pendentes.

### Parecer e notas

Notas de UX e acessibilidade permanecem **7,5/10**; responsividade permanece **8,5/10**. A busca, filtro, ordenação, estado vazio, menu e galeria receberam evidência positiva adicional, mas não há evidência comparativa visual integral nem zoom real/teclado completo que sustente aumento. Identidade Mimo/Astral e performance também permanecem sem alteração em relação à Implementação 40 (8,1/8,7 e 7,0, respectivamente). A interação do portal e exportação reforçam as evidências anteriores, mas não justificam alterar a nota 8,5 de Mimo Astral.

| Classe | Situação observada |
|---|---|
| Corrigido/reproduzido | O menu móvel abre e ocupa a largura disponível; busca, filtros, estado vazio e ordenação atuam; controles manuais e gesto de carrossel avançam; galeria abre/navega/fecha; quatro links institucionais retornam 200; validação vazia da Brevo não envia; Grimório, revelação e PNG continuam funcionais. |
| Bloqueador de lançamento por esta rodada | Nenhum bloqueador técnico ou visual novo foi reproduzido. O parecer permanece condicionado pelas dependências comerciais Kiwify já registradas e pelo LCP mobile acima da meta nas medições da Implementação 41. |
| Pendente/inconclusivo | Autoplay isolado de hover/foco em browser headful; foco de retorno/teclado real; zoom real de 200%; revisão visual de clipping interno em todas as nove larguras/rotas; repetição estável de contraste; atribuição precisa dos avisos `style-src`. |
| Opcional pós-lançamento | Refinar detalhes de ritmo e manutenção CSS somente quando houver achado reproduzido. Perfeição estética não é requisito para publicar. |

**Aptidão:** a rodada não identifica bloqueador novo de design/UX que imponha redesign ou impeça publicação técnica. O **lançamento visual/UX não recebe aprovação plena** até a checagem headful de zoom, teclado/foco e os pontos intermitentes acima; isso não equivale a constatação de defeito. A aptidão comercial segue **não confirmada** pelas ofertas externas Kiwify. Nenhum deploy foi realizado.

## Implementação 43 — release Mimo Digital 2027

**Data:** 29/12/2026. Preparação local; nenhum commit, push, merge ou deploy.

### Candidata identificada

- Branch `main`, `HEAD` existente `1f122b1eecc567735e09272562f5992e930bdb5c`.
- Working tree sujo: 13 arquivos versionados modificados e 8 arquivos não rastreados; as alterações anteriores foram preservadas. A candidata não corresponde a um commit Git.
- SHA-256 determinístico da árvore de arquivos de `public/`, após o build oficial: `67e70a9f1bc2b5b1a37f8a11fc6a3f7a638884252fa4208c392e478cf122558f`. Esse fingerprint identifica exatamente a saída local inspecionada, não uma publicação remota.
- Build oficial: **543 arquivos allowlisted**; `public/` contém **560 arquivos**, sendo 17 páginas individuais derivadas pelo gerador. Suíte: **118/118 testes aprovados**. `git diff --check` passou; avisos de CRLF/LF não são erros de whitespace.

### Verificações locais concluídas

- Cadastro: 17 registros publicados, 17 páginas individuais, imagens principais existentes, preços positivos e links de checkout no padrão permitido pelo build. O mockup de Minha Vida em Ordem e variantes responsivas estão presentes. Nenhum arquivo comercial privado PDF/ZIP/7z/RAR entrou na saída.
- Estrutura comercial: descrição curta/completa em 17/17; conteúdo de kit em 16/17; formato em 17/17; quantidade de páginas em 7/17; quantidade de arquivos em 3/17; dimensões em 8/17; instrução de impressão em 7/17; `deliveryMethod` explícito em 0/17; `usageLicense` explícita em 1/17; previews adicionais em 5/17. Campos ausentes continuam sem inferência. Créditos editoriais são renderizados pelo template e não dependem do campo individual `credits`.
- SEO: 37 URLs no sitemap; rotas verificadas têm title, description, canonical e Open Graph. `robots.txt` permite rastreamento e referencia o sitemap. Build validou metadata e relações de rota.
- Segurança e privacidade no preview Wrangler: CSP, HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy e Permissions-Policy presentes; arquivos internos redirecionam para 404. Rotas institucionais e públicas amostradas responderam 200; rota inexistente respondeu 404. Não houve formulário válido, compra nem transmissão de dados pessoais.
- Documentação: `GUIA-CADASTRO-PRODUTOS.md` cobre cadastro e manutenção; `DEPLOYMENT.md` documenta build, preview e rollback. Nome de projeto, branch de produção e integração Cloudflare precisam ser confirmados no painel, como já indicado nesses procedimentos. A tabela de aprovação da proprietária está em `docs/CONFERENCIA-COMERCIAL-KIWIFY.md`.

### Dependências externas e parecer

| Parecer | Estado |
|---|---|
| Técnico local | **Apto como build candidato**: build, testes e validações locais passaram. A integração e o SHA de produção do Cloudflare não foram verificados no painel. |
| Visual e UX | **Sem bloqueador amplo reproduzido**, mas sem aprovação plena: zoom real, teclado/foco integral, clipping interno total, autoplay isolado de hover e duas detecções intermitentes da Implementação 42 ainda pedem confirmação. |
| Comercial | **Pendente da proprietária**: preço vigente, disponibilidade, nome, arquivo entregue, licença e checkout real das 17 ofertas. A confirmação prévia da URL de Minha Vida em Ordem não atesta os demais atributos nem a disponibilidade atual. Nenhum checkout externo foi aberto. |

A candidata local está preparada para aprovação, mas não está aprovada para publicação. A proprietária deve marcar os seis campos de cada produto e a autorização final na checklist comercial; o preview técnico e de UX deve também receber a aprovação humana pendente. Melhorias opcionais de acabamento ficam para manutenção futura. Só após aprovação explícita deve-se iniciar o procedimento já documentado de publicação. Nenhum deploy foi realizado.

## Implementação 42.5 — homologação visual e legibilidade

**Data:** 30/12/2026. Revisão local da candidata, sem deploy.

**Achado reproduzível e correção:** o template das páginas individuais dos signos usava uma grade de seis colunas, fazendo os três primeiros textos ocuparem apenas dois sextos da largura. No mobile a grade passava a duas colunas. O CSS compartilhado foi ajustado para duas colunas largas em desktop, coluna única abaixo de 760 px, linhas mais abertas e texto de leitura maior. Nenhum conteúdo nem página individual foi editado. A biblioteca aprovada permanece sem alterações.

**Validação concluída:** `node scripts/build-pages.mjs` validou 543 arquivos; `npm run test:astral` passou 118/118; `git diff --check` passou. Isso cobre regressão de dados e cálculo, não a inspeção visual da matriz completa de nove larguras.

**Validação não concluída:** a matriz 320–1920 px com inspeção visual, zoom real de 200%, revisão manual integral de teclado/foco, axe-core na versão corrente, CSP em navegador e Lighthouse em múltiplas repetições. O CLI axe encontrou ChromeDriver 154 incompatível com Chrome 159; o gerenciador não atualizou o driver e a tentativa CDP não produziu resultado válido. Não classificar como aprovação axe. Nenhuma conclusão visual sobre as 12 páginas após o ajuste pode ser generalizada sem capturas revistas.

### Notas anteriores e atuais

| Dimensão | Mimo anterior → atual | Astral anterior → atual | Evidência e decisão |
|---|---:|---:|---|
| Identidade visual | 8,1 → 8,1 | 8,7 → 8,7 | Mantida; nenhuma mudança na paleta, logos, ilustrações ou tipografia oficial. |
| Direção de arte | 8,0 → 8,0 | 8,8 → 8,8 | Mantida; o ajuste de legibilidade no template não substitui revisão visual integral. |
| UI | 7,5 → 7,5 | 7,8 → 7,8 | Mantida; build passou, porém a matriz completa de estados e viewports não foi revista. |
| UX | 6,9 → 6,9 | 7,2 → 7,2 | Mantida; os fluxos visuais/teclado completos não foram homologados nesta etapa. |
| Responsividade | 6,0 → 6,0 | 5,9 → 5,9 | Mantida; não elevar sem inspeção nas nove larguras solicitadas. |
| Usabilidade | 6,8 → 6,8 | 6,9 → 6,9 | Mantida; zoom e teste manual de foco ainda pendentes. |
| Acessibilidade | 7,2 → 7,2 | 7,7 → 7,7 | Mantida; suíte automatizada de domínio passou, axe corrente não foi concluído. |
| Experiência emocional | 8,1 → 8,1 | 8,7 → 8,7 | Mantida; não houve avaliação comparativa completa. |
| Apresentação comercial | — → — | 6,5 → 6,5 | Sem nova evidência comercial; oferta e checkout externos não foram testados. |
| Potencial de conversão | — → — | 6,5 → 6,5 | Mantido como hipótese qualitativa; não há dados de funil ou venda observados. |

**Classificação:** **aprovado com ressalvas** para continuidade da candidata local; a homologação visual completa solicitada não está concluída. Não há bloqueador técnico novo comprovado pelo build ou pela suíte. Os pontos pendentes de inspeção são lacunas de evidência, não defeitos presumidos. Os problemas Kiwify/entrega já documentados continuam impedindo afirmar prontidão comercial plena.

**Depois do lançamento:** concluir a matriz visual, axe atualizado, zoom e Lighthouse repetido; monitorar LCP móvel sem sacrificar a composição; revisar a escala CSS extensa em trabalho de manutenção separado. Sem compras, inscrições, deploy ou alterações comerciais.

### Adendo de medições concluídas após a captura inicial

- **Inspeção visual do template:** capturas integrais da página de Áries a 390×844 e 1440×900 foram revistas. A regra para a seção Curiosidade inicialmente não vencia a especificidade CSS anterior; após corrigir o seletor, o Chromium confirmou `grid-column: 1 / -1` e largura de 1216 px para a grade de 1216 px em desktop. No mobile, o template usa uma coluna. As imagens estão em `%TEMP%\mimo42-5-visual`; não há captura de baseline equivalente, portanto servem como estado final, não como comparação antes/depois.
- **axe-core 4.14.1, WCAG 2.1 A/AA:** 20 rotas estáticas (homepage, cinco institucionais/Astral, biblioteca e 12 signos) + 17 páginas publicadas = **37 rotas, zero violações reportadas**. Estados expandidos de modal, fluxo do formulário, leitor de tela e zoom não são cobertos por essa amostra estática.
- **Lighthouse 13.9.1, catálogo mobile, três execuções:** performance 81 em todas; LCP 4.891/4.888/4.886 ms (mediana 4.888 ms); CLS 0 em todas; TBT 14/16/12 ms (mediana 14 ms). Em relação ao baseline 41 registrado (86, 4.219 ms, CLS 0, TBT 0), a amostra atual piorou 5 pontos e 669 ms de LCP; a causa não foi isolada e não deve ser atribuída ao ajuste tipográfico sem teste causal. Catálogo desktop: uma execução 97, LCP 1.252 ms, CLS 0,00005, TBT 0 ms, acessibilidade 100 e SEO 100; não comparar essa amostra desktop com baseline mobile.
- **Classificação permanece:** aprovado com ressalvas para a candidata local. Eixo comercial segue sem homologação externa; eixo visual ainda não cobre os nove breakpoints, zoom real, estados interativos completos ou CSP em execução real.

## Correção Final 04 — compartilhamento e candidata de homologação

**Data:** 30/12/2026. Trabalho exclusivamente local; sem commit, push, merge ou deploy. O working tree já estava alterado no início desta etapa; as mudanças anteriores foram preservadas.

### Compartilhamento Mimo Astral

- Stories/Feed foram exercitados com arte PNG local em **1080 × 1920** e **1080 × 1350**. O download Feed concluiu como `meu-universo-astral-feed.png` (1.780.339 bytes). A legenda foi encaminhada ao mock da Clipboard API; a área de transferência real não foi alterada.
- O ramo nativo foi testado com `navigator.canShare` e `navigator.share` simulados para confirmar a seleção do PNG e os dados entregues ao menu do dispositivo. Nenhuma janela nativa do Windows foi aberta nesta verificação; o comportamento real segue sob controle do navegador/SO e não foi classificado como erro.
- Sem compartilhamento de arquivo, o botão nativo fica oculto; baixar e copiar continuam disponíveis. Foi incluída instrução para selecionar manualmente o PNG e o link **Abrir Instagram**. O link abre somente `instagram.com`; não anexa, carrega nem publica a imagem.
- A renderização usa canvas e assets locais. A arte e legenda observadas não mostram data, hora ou cidade; no teste com horário desconhecido, Sol, Lua e Ascendente continuaram não confirmados. A captura de rede não observou requisições HTTP(S) fora de `127.0.0.1` durante o fluxo.
- Escape fechou o diálogo e devolveu foco a `share-result-button`. axe-core 4.14.1, WCAG 2.1 A/AA no diálogo: **zero violações** desktop (15 regras aprovadas) e mobile (16 regras aprovadas). Clipboard e Web Share foram testados com stubs; permissões reais e janela nativa não foram exercitadas.
- Capturas do diálogo: `%TEMP%\mimo-correction04\share-desktop.png` e `share-mobile.png`. Em 390 px, scrollWidth 375 px, sem overflow horizontal; o diálogo mantém rolagem vertical acessível.

### Homologação local

- Build oficial: **543 arquivos allowlisted**. A saída final limpa tem **560 arquivos**, incluindo **17 produtos publicados e 17 páginas individuais**. Todos os mockups principais existem, não há IDs repetidos e não foi encontrado PDF/ZIP/7z/RAR comercial na saída.
- As **37 rotas do sitemap** responderam HTTP 200 no servidor estático local. Isso valida o build; não prova indexação, domínio, redirecionamentos ou headers na produção.
- `npm run test:astral`: **118/118 aprovados**. `npm run qa:shop:campaign-browser`: aprovado nos cenários do carrossel e larguras 360, 390, 768 e 1440 px, sem overflow. O fixture temporário foi removido da saída após o teste.
- `npm audit --json`: **0 vulnerabilidades**. CSP/headers foram conferidos em configuração e relatórios anteriores; headers de ambiente hospedado não foram revalidados nesta etapa.
- Lighthouse 13.9.1, catálogo mobile, três execuções no mesmo build local: Performance **81/81/81**, LCP **4.897/4.889/4.891 s** (mediana **4.891 s**), CLS **0/0/0**, TBT **0/0/16 ms** (mediana **0 ms**), Accessibility/Best Practices/SEO **100** em cada amostra. Contra a rodada 42.5 comparável (81; LCP mediano 4.888 s; CLS 0; TBT 14 ms), a diferença de LCP é **+3 ms**, sem sinal de regressão causada pelo compartilhamento. O LCP permanece acima do alvo de qualidade de 2,5 s registrado anteriormente.

### Artefato candidato e parecer

- Fingerprint da árvore final `public/`: **SHA-256 `05b8e19735d6ad4e0d3a8b1dd1077373f13810a2791a255b493bc67818f0e910`**, calculado sobre caminhos relativos ordenados e bytes dos arquivos, com byte nulo entre caminho, conteúdo e próximo registro. Identifica o build local, não um commit ou publicação.
- **Correções concluídas:** fallback manual, link do Instagram sem publicação automática, export/download/copiar, preservação dos resultados indeterminados, build allowlisted e testes locais acima.
- **Bloqueador comercial comprovado:** checklist dos 17 produtos Kiwify aguarda confirmações da proprietária para nome, preço, disponibilidade, arquivo, licença e checkout. Não houve compra nem abertura de checkout.
- **Pendência de qualidade técnica:** LCP mobile do catálogo permanece ~4,89 s, acima do alvo histórico de 2,5 s. Não é regressão nova desta etapa, mas impede declarar a meta de performance cumprida.
- **Melhoria opcional:** refinamento das artes para Instagram fica para ciclo posterior; nenhum trabalho artístico foi iniciado.
- **Verificações externas não realizadas:** ofertas/entrega Kiwify, submissão válida Brevo, janela nativa do Windows em equipamento real, domínio/Cloudflare e Search Console. Nenhuma transmissão real ocorreu.

**Classificação da candidata:** **aprovada com ressalvas para aprovação local**. Compartilhamento não apresenta bloqueador local reproduzido. A candidata ainda não está aprovada para publicação comercial ou deploy até a proprietária concluir a checklist Kiwify; a meta LCP também permanece pendente. Nenhuma nota de design, UX ou potencial comercial foi elevada.

## Correção Definitiva 05 — candidata consolidada

**Data:** 30/12/2026. O working tree já continha alterações locais anteriores; elas foram preservadas. Após aprovação da proprietária, a versão apresentada de **Meu Diário Celestial** foi integrada ao portal. A arquitetura astronômica e os textos dos sete capítulos permaneceram; navegação forward/back/index, teclado, estados conhecidos e indeterminados e movimento reduzido foram exercitados. Evidências temporárias: `%TEMP%\mimo-lancamento-qa`.

- **Build oficial:** `node scripts/build-pages.mjs` aprovou 551 arquivos allowlisted.
- **Astronomia:** `npm run test:astral` — 118 aprovados, 0 falhas.
- **Axe-core 4.14.1:** 18 varreduras de estados/rotas do Astral, incluindo portal mobile, calculadora, revelação indeterminada, diário, biblioteca e 12 signos — 0 violações após aguardar a conclusão das transições. Zoom real de 200% e leitor de tela não foram testados.
- **Diário:** Chrome verificou 320, 360, 390, 430, 768, 1024, 1280, 1440 e 1920 px. Sem overflow da composição; imagens nas páginas de abertura, universo, elementos e encerramento carregaram. No capítulo Solar, há ilustrações referenciadas carregadas sob demanda fora do quadro visível. Sem exceções de console/rede no percurso exercitado. Axe do diário: zero violações.
- **Catálogo/produtos:** o build manteve os 17 produtos e gerou as 17 páginas individuais. As 37 rotas do sitemap responderam HTTP 200 localmente; nenhum PDF/ZIP/7z/RAR comercial foi encontrado em `public/`.
- **Dependências:** `npm audit` reportou 0 vulnerabilidades.
- **Runner do carrossel:** após disponibilizar temporariamente o fixture PHP no runtime local e removê-lo ao terminar, QA passou nas campanhas de 0, 1, 2 e 5 slides, com e sem movimento reduzido, em 360, 390, 768 e 1440 px. Setas, indicadores, teclado, gestos, imagens, links, autoplay e fallback acessível passaram; nenhum overflow foi detectado.

### Performance comparável

Lighthouse 13.9.1 mobile simulado, mesmo build/URL local do catálogo, três execuções por condição. Antes do preload: score 81; LCP 4.885/4.889/4.885 s (mediana **4.885 s**); CLS 0; TBT 14/23/14,5 ms (mediana **14,5 ms**). Candidata com preload responsivo do fundo CSS: score 97; LCP 2.258/2.256/2.257 s (mediana **2.257 s**); CLS 0; TBT 11,5/16,5/12,5 ms (mediana **12,5 ms**). Diferença mediana de LCP: **−2.628 s (−53,8%)**, e +16 pontos no score laboratorial.

O LCP auditado é `body > div.institutional-shell`, cujo fundo vinha de `image-set()` no CSS (`Fundo-960.webp` em DPR 2). A imagem era descoberta após a leitura do CSS; a auditoria local de resposta inicial reportou 1 ms. O preload com `imagesrcset` permite descobrir a imagem no HTML e é a alteração correlacionada à melhora reproduzida nas três medições. O recurso continuou otimizado e o mockup não foi reduzido. Lighthouse é laboratório local, não resultado de campo ou de preview remoto.

### Segurança e Cloudflare

O erro de conexão segura do vídeo não foi reproduzido: `https://mimo-shop.pages.dev/` respondeu 200, sem redirect, e a verificação TLS do curl foi válida (certificado Let's Encrypt para o host, validade observada de 12/11/2026 a 10/02/2027). URL exata, código e origem da navegação do vídeo não podem ser estabelecidos sem a gravação/log; proxy individual, antivírus e filtro do navegador não foram descartados. Proteções TLS não foram alteradas.

O repositório documenta branch atual `main`, build `node scripts/build-pages.mjs`, saída `public/`, `_headers` e `_redirects`. `DEPLOYMENT.md` exige conferir no painel o projeto, branch real de produção, integração/deploy automático, domínio e política de previews; esses valores não estão disponíveis no repositório e não foram confirmados. Não foi criado preview remoto, nem houve commit, push ou deploy.

### Notas finais, 0–10

| Dimensão | Anterior → atual | Evidência/decisão |
|---|---:|---|
| Identidade visual | 8,1 → 8,1 | Artes, logos e fontes oficiais preservados. |
| Direção de arte | 8,0 → 8,0 | Diário editorial integrado; sem homologação visual de cada rota. |
| UI | 7,5 → 7,5 | Axe sem violações nos estados listados; sem zoom real. |
| UX | 6,9 → 7,2 | Sete capítulos, índice, retorno e indeterminação testados localmente. |
| Responsividade | 6,0 → 6,5 | Nove larguras cobertas no Diário; não equivale à revisão visual global. |
| Acessibilidade | 7,2 → 7,4 | Axe em 18 estados/rotas sem violações; teclado do índice e movimento reduzido exercitados. |
| Performance | 6,5 → 8,0 | LCP local do catálogo caiu 53,8%; falta medição remota/de campo. |
| Apresentação comercial | 6,5 → 6,5 | Ofertas Kiwify não foram validadas externamente. |
| Potencial de conversão | 6,5 → 6,5 | Estimativa qualitativa; sem funil ou vendas medidos. |
| Experiência Mimo Astral | 7,2 → 7,5 | Diário aprovado e integrado; cálculos preservados e 118 testes passam. |

**Fingerprint da árvore final `public/`:** SHA-256 `f81dbbbfb42a44d6576aee2f060658a48bfb8c8a7d04cd693a2c809e6e504640`, calculada por caminhos relativos ordenados e hashes dos bytes dos arquivos. É identificação do build local, não commit ou deployment.

**P0 — impede publicação comercial plena:** checklist externa dos 17 produtos Kiwify aguarda confirmação da proprietária sobre preço/disponibilidade, arquivo, licença e checkout. **P1 — importante:** confirmar painel Cloudflare antes de selecionar o preview/publicação e medir o preview remoto após autorização. **P2 — manutenção:** métricas de campo, zoom 200%, leitor de tela e CSP em hospedagem. **P3 — opcional:** refinamento posterior das artes do Instagram, já deferido. Não foram iniciadas rodadas P2/P3.

**Parecer:** **aprovado com ressalvas** para candidata local. Não está homologado para publicação comercial plena até a confirmação Kiwify. Preview Cloudflare e erro do vídeo não foram verificáveis. Nenhum checkout, compra, inscrição Brevo, commit, push, merge ou deploy foi realizado.

## Auditoria Definitiva 2027 — avaliação independente da candidata local

**Data:** 30/12/2026. Esta seção registra a auditoria solicitada após a integração do Meu Diário Celestial. As notas abaixo foram atribuídas a partir das evidências atuais antes da comparação com avaliações anteriores. O escopo é o repositório e o build local; não representa observação de usuários, vendas ou ambiente de produção.

### Estado, método e cobertura

- Branch `main`, HEAD `9aa1c84e59e9fd74ab7ab7b7ea76fbd63ecef744`. No começo da inspeção havia alterações locais nos três relatórios, build, CSS, JavaScript, dados/catálogo e páginas, mais oito imagens WebP de catálogo sem tracking. Tudo foi preservado; nenhum arquivo de aplicação foi modificado nesta auditoria.
- Build oficial `node scripts/build-pages.mjs`: aprovado, **551 arquivos allowlisted**. Árvore gerada `public/`: **568 arquivos**, fingerprint SHA-256 `36e6436317ca08e968351ffa45f9a283b24cca75bc885437b6d8668200d26440` (caminhos relativos ordenados e bytes; fingerprint local do artefato, não de commit/deploy).
- Chromium em 37 rotas (20 institucionais/Astral/signos e 17 produtos), cada uma nas larguras 320, 360, 390, 430, 768, 1024, 1280, 1440 e 1920 px; zoom do navegador **100%**. Nenhuma rota teve overflow horizontal ou exceção de JavaScript; nenhuma requisição de página falhou. Foram capturadas e inspecionadas homepage, catálogo, personalizados, portal, biblioteca e duas páginas de produto, além de evidências anteriores já registradas para o Diário e compartilhamento. Isto não equivale a inspeção visual integral de 333 combinações rota/largura.
- Axe-core: **36/37 rotas sem violações**. Na homepage, uma regra `label-content-name-mismatch` aponta os dois controles de seta do carrossel. A diferença entre nome acessível e glifo renderizado foi reproduzida visualmente como caracteres corrompidos. Portanto, o resultado mais recente diverge do axe limpo registrado em rodadas anteriores; este achado atual prevalece para a candidata auditada.
- Busca, categoria, estado vazio, limpeza e ordenação: testados no catálogo (17 → busca “MINHA VIDA” = 1; combinação sem resultado = 0; limpar = 17; menor preço primeiro). O botão de prévia não foi exercitado nessa rodada. Não foram feitos zoom real a 200%, leitor de tela, teste manual completo de foco em cada rota, sessão real de compartilhamento, submissão Brevo, compra ou checkout externo.
- `npm run test:astral`: **118/118 aprovados**. `npm audit --json`: zero vulnerabilidades. As 37 URLs do sitemap responderam 200 no servidor estático. Há 17 produtos publicados, 17 páginas, 17 mockups principais presentes; não há PDF/ZIP/7z/RAR comercial no output.
- Wrangler Pages local analisou 36 regras de redirect e uma regra de headers. Homepage, catálogo e portal responderam 200; `/mimo-astral` redirecionou para `/mimo-astral/`; rotas protegidas/redirecionadas foram para `/404.html`; rota desconhecida respondeu 404. CSP, `nosniff`, referrer policy, permissions policy e cache control estavam presentes. Isso é verificação local das configurações, não validação do painel, domínio ou hospedagem Cloudflare.

### Parecer de marca e identidade

1. **Memorável:** sim. O rosa da Mimo, tipografia expressiva, mockups autorais, personalidade verbal e o universo galáctico do Astral compõem sinais reconhecíveis, vistos na homepage, catálogo, portal e biblioteca.
2. **Marca real/confiável:** transmite uma criadora real com a apresentação e fotografia da Carol, ligação explícita com Vira Mato, políticas, contato e explicação de produto digital. Confiança comercial ainda depende de validar externamente os 17 checkouts, arquivos, licenças e condições.
3. **Loja profissional:** sim, no acabamento e na navegação observados. Catálogo responsivo, cards com preço e páginas individuais sustentam essa impressão. Dois problemas pequenos de conteúdo (caracteres `?` em texto visível/alt) e setas de carrossel corrompidas tiram polimento.
4. **Artificial/genérica:** não há evidência visual suficiente para classificar o projeto como gerado por IA; a fotografia, textos, ativos e composição mostram autoria. Algumas estruturas comuns de e-commerce são convencionais, mas não apagam a personalidade. O bug de glifo é defeito técnico, não sinal de origem artificial.
5. **Efeito sobre vendas:** identidade e mockups ajudam descoberta, diferenciação e compartilhamento. A conversão real não pode ser inferida sem tráfego, dados do funil, checkout e vendas.
6. **Coerência entre marcas:** Mimo Digital apresenta produto e personalização; Mimo Astral oferece uma experiência celestial gratuita; Vira Mato identifica a dimensão de estúdio/criação. A relação é entendível sem fazer a proprietária parecer astróloga ou taróloga; os textos tratam a experiência como simbólica.

### Homepage: notas por componente (design / UX / comercial)

| Componente | Notas | Evidência, ponto forte e problema comprovado | Decisão |
|---|---:|---|---|
| Cabeçalho/menu | 8,0 / 7,6 / 7,2 | Marca e caminhos de navegação claros; comportamento visual coerente no mobile. | Preservar; validação manual de teclado ainda incompleta. |
| Banner principal | 8,2 / 7,8 / 7,6 | Hierarquia, proposta e CTA aparecem cedo; mantém mockups e identidade. | Preservar. |
| Letreiro rosa | 8,2 / 7,6 / 7,0 | Reforça reconhecimento e ritmo editorial. | Preservar; respeitar movimento reduzido. |
| Lançamentos | 7,5 / 6,8 / 7,2 | Vitrine compacta permite campanha e produto. Defeito atual reproduzido: setas mostram glifos corrompidos e falham regra axe de nome acessível. | Corrigir depois de autorização; baixo esforço e critério objetivo: setas visíveis coerentes, nomes acessíveis iguais à função e axe sem essa violação. |
| Escolha seu Mimo/categorias | 7,8 / 7,7 / 7,2 | Categorias e quantidade de oferta ajudam descoberta. | Preservar. |
| Banner Mimo Astral | 8,4 / 8,0 / 7,2 | Destaca o produto gratuito e diferencia a loja; compra segue opcional. | Preservar. |
| Escolhidos com carinho | 7,8 / 7,4 / 7,5 | Abre caminho direto a itens selecionados com preço e CTA. | Preservar; manter seleção editorial atualizada na operação. |
| Sua ideia vira um mimo/personalizados | 8,1 / 7,8 / 7,7 | Composição assimétrica com uma protagonista e três apoios, CTA de contato e serviços; a ressalva de exemplos autorais evita alegar trabalhos de clientes. | Preservar. |
| Como funciona/entrega | 7,6 / 7,5 / 7,2 | Ajuda a esclarecer natureza digital e uso. | Preservar. |
| Dúvidas frequentes | 7,5 / 7,4 / 7,1 | Ajuda a resolver objeções comuns antes da compra. | Preservar; não duplicar informações. |
| Apresentação da Carol | 8,4 / 8,0 / 7,5 | Foto, história e ligação com o estúdio dão rosto e contexto ao negócio. | Preservar. |
| Cartinhas do Ateliê/newsletter | 7,8 / 7,3 / 6,8 | Tom consistente e consentimento/privacidade visíveis; não foi enviado formulário real. | Preservar; testar entrega/consentimento no ambiente de operação. |
| Rodapé | 7,5 / 7,3 / 6,8 | Reúne caminhos institucionais e contato. | Preservar. |

**Ordem e primeiros cinco segundos:** conteúdo observado começa com identidade/proposta, CTA de catálogo e esclarecimento visual dos produtos; depois alterna novidade, descoberta por categoria, ferramenta gratuita, recomendações, serviço e confiança. Em leitura heurística, fica claro que a loja vende arquivos digitais para baixar/imprimir. No portal Astral, o título/CTA e a informação de uso gratuito/sem cadastro aparecem sem exigir compra. Não houve teste com participantes.

### Catálogo e produtos

O catálogo em 1440 px apresenta quatro colunas e controles de busca, categoria, contagem e ordenação sem margens laterais excessivas. As 17 imagens principais carregaram; os dois mockups recentemente corrigidos (Minha Vida em Ordem e Calendário Mesa Universo Místico) aparentam presença proporcional e sem corte na captura. Cards preservam preço, títulos e CTA. Mobile não excedeu largura. Produto individual tem hero em duas colunas no desktop e imagem proporcional no mobile. Em Minha Vida em Ordem, conteúdo, 65 páginas e preço R$24,90 são identificáveis, mas o CTA/preço ficam abaixo do primeiro enquadramento mobile devido à imagem e ao texto; fricção moderada, sem bloqueio funcional.

Problema confirmado de conteúdo: `src/data/products.json` contém **13 caracteres ASCII `?` indevidos em aproximadamente 13 campos de nove produtos**, atingindo formatos, instruções de impressão, descrição, conteúdo e texto alternativo. Exemplos renderizados incluem “cart?es”, “impress?o” e “Calend?rio”; o alt da imagem de Minha Vida também contém substituições. Isso prejudica revisão editorial e acessibilidade de conteúdo, mas não impede o clique/compra. A origem exata (digitação, conversão ou exportação) não foi atribuída. Recomendação após autorização: corrigir somente palavras confirmadas com a proprietária e verificar renderização/alt; não adivinhar o texto.

Cobertura dos dados existentes: 17/17 publicados; 17/17 com preço local e URL Kiwify sintaticamente configurada; 16/17 possuem `kitContents`, 1/17 possui lista `features`, 8/17 dimensões, 7/17 número de páginas, 7/17 instruções de impressão, 0/17 campo explícito de uso e 5/17 galerias com imagens extras. A ausência de um campo não prova ausência de informação na descrição nem autoriza inventá-la. Nenhum checkout abriu e nenhum preço foi reconciliado com painel externo.

### Mimo Astral e áreas especiais

| Área | Nota /10 | Avaliação observada |
|---|---:|---|
| Portal | 8,4 | Fundo galáctico, mandala, marca e CTA formam uma entrada reconhecível; proposta gratuita/sem cadastro está explícita. |
| Calculadora | 7,7 | Livro editorial e campos simples; 118 testes astronômicos passaram. Cobertura real com tecnologia assistiva/zoom ainda pendente. |
| Revelação | 8,0 | Resultado e interpretações seguem a ambientação; caso indeterminado não inventa Sol/Lua/Ascendente. Compra do livro permanece convite. |
| Diário Celestial | 8,3 | Sete capítulos, ilustrações, índice e navegação editoriais substituem a simulação 3D; estados conhecidos/indeterminados e movimento reduzido foram percorridos. |
| Compartilhamento | 7,8 | PNG Stories 1080×1920 e Feed 1080×1350 gerados localmente; não incluem data/hora/cidade. Download/copy e APIs nativas testados com mocks, não com seletor real. |
| Biblioteca dos signos | 8,4 | Composição e cards ilustrados preservam forte unidade visual. |
| 12 páginas zodiacais | 7,8 | Template editorial e simbolismo legível na inspeção amostral; não há base para alterar textos/ilustrações. |

O Diário resolve os problemas estruturais relatados do Grimório: removida a folha 3D; capítulos de altura natural e largura estável; transição discreta, navegação sequencial e índice acessível. As evidências locais anteriores registram passagem nos sete capítulos em ambos os sentidos, redimensionamento e movimento reduzido. Não foram encontrados novos bloqueadores, mas a conclusão não equivale a estudo de usabilidade.

### Heurísticas, jornadas e marketing

- **Visibilidade do estado:** contagem de resultados, filtros e progresso do Diário são perceptíveis; estado de filtro combinado é testado.
- **Correspondência com o mundo real:** “digital”, preço e compra são explícitos. Checkout externo e entrega contratual aguardam conciliação.
- **Controle/liberdade:** limpar busca/filtro, anterior/próximo e fechar modal funcionam nos cenários exercitados.
- **Consistência:** identidade coesa; os glifos de seta corrompidos no carrossel são exceção real.
- **Prevenção de erros:** mensagens/formulários e resultado astral indeterminado evitam afirmar dado inexistente.
- **Reconhecimento em vez de memorização:** busca, categorias e links diretos apoiam descoberta.
- **Eficiência:** filtros, preço e CTA reduzem passos; CTA de Minha Vida no mobile fica abaixo da dobra inicial.
- **Estética mínima:** composição usa respiro e imagens fortes; alguns campos opcionais por produto variam, sem inventar especificações.
- **Recuperação de erro:** estado vazio do catálogo e mensagens de formulário são presentes; experiências externas não foram executadas.
- **Ajuda/documentação:** políticas/FAQ e explicação de entrega ajudam; especificações e licenças ainda dependem de confirmação comercial.

Jornadas heurísticas (não observação de clientes): homepage→catálogo→busca/categoria→produto→Kiwify (3–4 ações); lançamento→produto→checkout externo (2–3); categoria de planners→Minha Vida em Ordem→CTA (2–3); categoria infantil→Sementinha→CTA (2–3); personalizados→CTA/WhatsApp (2); portal Astral→formulário→revelação (2 ativações mais preenchimento); revelação→Stories/Feed→download/compartilhamento manual (3–4); resultado→recomendação Mimo Astral→produto→Kiwify (3); rota de produto direta→CTA (1); mobile menu→catálogo→produto→CTA (3–4, com CTA potencialmente abaixo da primeira dobra). São contagens aproximadas de ação, não taxa de conversão.

Três oportunidades de baixo custo com ativos existentes: (1) vídeos curtos mostrando mockups/usos sem revelar páginas completas de PDFs pagos; (2) pins de Pinterest para calendários/planners evergreen e páginas específicas; (3) conteúdo de Stories que leva ao Mimo Astral gratuito e convite opcional ao livro. Temporada: cartões de Natal são sazonais e estão fora do pico em 30/12; planners e atividades de colorir são perenes; calendários 2027 têm janela concentrada de virada/início de ano. Não se recomenda alterar status nem preço sem autorização.

### Performance, SEO e integridade

Lighthouse mobile local do catálogo, três medições comparáveis por condição: referência anterior sem preload **81**, LCP 4,885/4,889/4,885 s (mediana **4,885 s**), CLS 0, TBT mediano 14,5 ms; candidata com preload responsivo **97**, LCP 2,258/2,256/2,257 s (mediana **2,257 s**), CLS 0, TBT mediano 12,5 ms. Queda mediana de LCP: **2,628 s (53,8%)**. Elemento LCP `body > div.institutional-shell`; fundo CSS em `image-set()` antes descoberto após CSS; preload permite descoberta no HTML. Resposta inicial local observada ~1 ms. Resultado é laboratório local, sem dados de campo/preview. Score de catálogo não é nota geral de performance de todas as áreas.

Sitemap tem 37 rotas; páginas locais respondem 200. Build aplica allowlist e não inclui formatos comerciais compactos/PDF. Local Pages emulou CSP e políticas de segurança, mas painel Cloudflare, branch de produção, domínio, deploy automático, política de indexação do preview e headers remotos permanecem desconhecidos. `npm audit` sem vulnerabilidades não é auditoria de segurança completa. Não foram identificados erros de JS ou requests quebradas nas rotas exercitadas. Brevo não recebeu formulário; não há confirmação de integração real nem consentimento final em produção.

### Dashboard independente (0–10)

Notas iguais por critério; média aritmética dos 17 critérios avaliados. Performance global fica “Não avaliado” (há somente cenário Lighthouse de catálogo). Potencial de conversão/marketing são estimativas qualitativas, não vendas ou pesquisa de mercado.

| Critério | Mimo Digital | Mimo Astral | Base resumida |
|---|---:|---:|---|
| Branding | 8,1 | 8,3 | Sinais próprios e distinção de proposta. |
| Identidade visual | 8,4 | 8,6 | Coerência de cores, tipos e ativos oficiais. |
| Originalidade | 8,1 | 8,4 | Autoria percebida, não template genérico. |
| Direção de arte | 8,0 | 8,5 | Mockups, composição e universo editorial. |
| UI | 7,6 | 7,8 | Estado funcional; setas homepage e texto corrompido reduzem acabamento. |
| UX | 7,2 | 7,8 | Busca/jornadas e capítulo; compra externa pendente. |
| Tipografia | 8,1 | 8,2 | Fontes preservadas e hierarquia consistente. |
| Composição | 7,7 | 8,1 | Mimo forte; Astral bem integrado. |
| Hierarquia | 7,5 | 7,7 | CTAs claros, com produto mobile longo. |
| Consistência | 7,8 | 8,3 | Famílias visuais reconhecíveis. |
| Responsividade | 7,6 | 7,7 | Nove larguras e ausência de overflow em 37 rotas; inspeção visual é amostral. |
| Acessibilidade | 7,1 | 7,5 | Axe atual e limites de teste manual. |
| Performance | Não avaliado | Não avaliado | Só catálogo local medido: LCP 2,257 s, score 97. |
| Experiência emocional | 8,2 | 8,6 | Humanização e experiência celestial. |
| Confiança | 7,5 | 8,1 | Políticas e transparência; Astral explicita natureza gratuita/simbólica. |
| Apresentação comercial | 7,0 | 7,2 | Preços e CTAs locais; Kiwify não conciliado. |
| Potencial de conversão | 6,5 | 6,5 | Estimativa conservadora, sem dados de funil/vendas. |
| Potencial de marketing | 7,5 | 8,3 | Conteúdo visual/compartilhável; tráfego não medido. |
| **Média dos 17 avaliáveis** | **7,64** | **7,98** | **Sem performance; sem ponderação especial.** |

### Comparação com as notas anteriores

| Dimensão | Mimo anterior → independente atual | Astral anterior → independente atual | Justificativa |
|---|---:|---:|---|
| Identidade | 8,1 → 8,4 | 8,7 → 8,6 | A Mimo ganha nota pela coesão autoral observada; Astral fica praticamente estável, sem exagerar diferença. |
| Direção de arte | 8,0 → 8,0 | 8,8 → 8,5 | Mantidas/reduzida por limites de inspeção integral; não há upgrade automático. |
| UI | 7,5 → 7,6 | 7,8 → 7,8 | Pequena evidência positiva de layout; bug de setas permanece. |
| UX | 6,9 → 7,2 | 7,2 → 7,8 | Busca, filtros e jornadas observadas; Diário percorre sete capítulos e estados. |
| Responsividade | 6,0 → 7,6 | 5,9 → 7,7 | Cobertura geométrica real em nove larguras/37 rotas, sem overflow; visual ainda amostral. |
| Acessibilidade | 7,2 → 7,1 | 7,7 → 7,5 | Redução cautelosa: axe homepage atual tem violação; zoom/leitor de tela ausentes. |
| Performance | 6,5 → Não avaliado global | 8,0 → Não avaliado global | Atribuir nota global com apenas o catálogo seria falsa precisão; manter resultado do cenário abaixo. |
| Comercial | 6,5 → 7,0 apresentação | 6,5 → 7,2 apresentação | Mais evidência de preço/CTA e caminhos locais; oferta/checkout externo segue pendente. |
| Conversão | 6,5 → 6,5 | 6,5 → 6,5 | Nenhum dado novo de venda ou funil. |
| Experiência emocional | 8,1 → 8,2 | 8,3 → 8,6 | Fotos, personalização e Diário observados; continuam notas qualitativas. |

### Prioridades e parecer executivo

- **P0 — bloqueador comprovado técnico:** nenhum bloqueador local de carregamento/fluxo foi reproduzido. **P0 operacional/comercial para liberar venda:** conciliar os 17 produtos com o painel Kiwify (nome, valor, disponibilidade, arquivo, licença, checkout/entrega). É dependência externa da proprietária; não há evidência de que URL configurada esteja ativa/correta.
- **P1 — problema relevante:** setas corrompidas e mismatch axe no carrossel da homepage; caracteres `?` no conteúdo/alt de nove produtos. Aprovação objetiva após autorização: glifos íntegros e nomes acessíveis coerentes; remover substituições em conteúdo confirmado, validando renderização e alts. Esforço provável baixo; impacto em acabamento, confiança e leitores de tela, sem prova de perda efetiva de venda.
- **P1 operacional:** confirmar Cloudflare (projeto/branch/domínio/preview/indexação/headers) e validar checkout/entrega em ambiente seguro pela proprietária antes de divulgar.
- **P2 pós-lançamento:** zoom real 200%, leitor de tela, CSP no ambiente hospedado, dados Core Web Vitals de campo, envio Brevo controlado e reavaliar CTA abaixo da dobra em produto mobile. Não iniciados nesta auditoria.
- **P3 opcional:** revisar microcopy/galerias quando conteúdo estiver confirmado e continuar refinamento artístico de Instagram somente no ciclo já deferido. Não são motivos isolados para redesign.

Respostas executivas: **1)** sim, parece loja profissional; **2)** design é suficiente para lançamento após ressalvas P1 e comerciais; **3)** caminho até compra é claro localmente, destino externo não foi homologado; **4)** sim, mockups/categorias despertam exploração; **5)** apresentação é boa, mas conteúdo `?` e oferta externa precisam reconciliação; **6)** Astral é diferencial; **7)** Diário resolve instabilidade e espelhamento anteriores; **8)** sim, convite de compra é opcional; **9)** nenhum bloqueador funcional local, mas checkout comercial não confirmado; **10)** preservar identidade, homepage aprovada, catálogo, biblioteca, portal, textos e cálculos; **11)** demonstrar produtos em conteúdo orgânico, Pinterest perene, Astral/compartilhamento; **12)** completar checklist e iniciar divulgação, sem nova rodada estética ampla; **13)** pronta como candidata local, não para afirmar produção sem painel; **14)** pronta para receber tráfego somente após validar links/ofertas/entrega e corrigir P1 visíveis.

**Classificação final: APROVADO COM RESSALVAS.** Não há motivo para outro redesign. Antes de divulgação comercial, a proprietária deve confirmar Kiwify/entrega e autorizar as correções pontuais de glifos e conteúdo. Erro de conexão TLS do vídeo não foi reproduzido; a URL/código/origem exatos permanecem desconhecidos. Nenhuma fonte da aplicação foi alterada, e não houve compra, inscrição real, commit, push, merge ou deploy.

## Implementação Final — correções pontuais e congelamento

**Data:** 30/12/2026. Referência recebida: fingerprint anterior `36e6436317ca08e968351ffa45f9a283b24cca75bc885437b6d8668200d26440`. A branch permaneceu `main`, HEAD `9aa1c84e59e9fd74ab7ab7b7ea76fbd63ecef744`. O working tree já continha alterações em relatórios e arquivos de homepage/Astral/catálogo antes desta etapa; preservei essas alterações. Nesta implementação mexi somente nas duas setas/camada CSS, 13 campos de texto de produto, dois checklists/documentos operacionais e os três relatórios. Não alterei identidade, preços, checkout, campanha, imagens, algoritmo ou conteúdo comercial técnico.

### Origem e correção do carrossel

Os caracteres quebrados estavam escritos literalmente no JavaScript como sequências mojibake (`â€¹`, `â€º`, `prÃ³xima` e `â†’`), junto de strings auxiliares “Explorar o catÃ¡logo”, “DisponÃ­vel”, “Temas dos calendÃ¡rios” e “ReproduÃ§Ã£o”. O arquivo é lido como UTF-8 e as páginas têm charset UTF-8; logo a causa encontrada é o conteúdo já corrompido salvo na fonte, não falta de charset no servidor nem fonte do ícone. Substituí os glifos laterais por SVGs inline locais, decorativos (`aria-hidden`/`focusable=false`), mantive a seta do CTA como seta UTF-8 e corrigi as strings. Os botões laterais têm rótulos “Mostrar novidade anterior” e “Mostrar próxima novidade”. As dimensões e aparência circular dos controles não mudaram.

### Inventário dos textos corrigidos

Recontagem fonte a fonte: são **13 campos em nove produtos, contendo 15 caracteres `?`** (o achado anterior chamou equivocadamente os 13 campos de 13 caracteres). Todos os casos são erros ortográficos de substituição comprováveis por campos irmãos do mesmo registro, nome do produto ou conteúdo paralelo no catálogo; não alterei especificações ausentes.

| Produto | Arquivo | Campo | Texto atual antes da correção | Texto corrigido | Fonte para confirmar |
|---|---|---|---|---|---|
| Kit Natal em Aquarela | `src/data/products.json` | `format` | `10 cart?es digitais` | `10 cartões digitais` | `description`, `fullDescription` e `kitContents` do próprio produto. |
| Kit Natal Biscoitinhos | `src/data/products.json` | `format` | `10 cart?es digitais` | `10 cartões digitais` | `description`, `fullDescription` e `kitContents` do próprio produto. |
| Kit Natal 13 Esperança | `src/data/products.json` | `format` | `10 cart?es digitais` | `10 cartões digitais` | `description`, `fullDescription` e `kitContents` do próprio produto. |
| Kit Natal A Luz do Primeiro Natal | `src/data/products.json` | `format` | `10 cart?es digitais` | `10 cartões digitais` | `description`, `fullDescription` e `kitContents` do próprio produto. |
| Calendário Pôster 2027 — Brasilidades | `src/data/products.json` | `format` | `PDF digital para impress?o` | `PDF digital para impressão` | `description`/`fullDescription` identificam arquivos A4/A2 e guia de impressão. |
| Calendário Pôster 2027 — Brasilidades | `src/data/products.json` | `printInstructions` | `Inclui guia de impress?o.` | `Inclui guia de impressão.` | `description`/`fullDescription` e `format` do próprio produto. |
| Calendário Pôster 2027 — Alma Praiana | `src/data/products.json` | `format` | `PDF digital para impress?o` | `PDF digital para impressão` | `description`/`fullDescription` identificam arquivos A4/A2 e guia de impressão. |
| Calendário Pôster 2027 — Alma Praiana | `src/data/products.json` | `printInstructions` | `Inclui guia de impress?o.` | `Inclui guia de impressão.` | `description`/`fullDescription` e `format` do próprio produto. |
| Calendário Pôster 2027 — Universo Místico | `src/data/products.json` | `format` | `PDF digital para impress?o` | `PDF digital para impressão` | `description`/`fullDescription` identificam arquivos A4/A2 e guia de impressão. |
| Calendário Pôster 2027 — Universo Místico | `src/data/products.json` | `printInstructions` | `Inclui guia de impress?o.` | `Inclui guia de impressão.` | `description`/`fullDescription` e `format` do próprio produto. |
| Calendário de Mesa 2027 — Alma Praiana | `src/data/products.json` | `fullDescription` | `Calend?rio de mesa triangular para acompanhar o ano de 2027 com o tema Alma Praiana. Um produto digital para organizar a mesa durante 2027.` | `Calendário de mesa triangular para acompanhar o ano de 2027 com o tema Alma Praiana. Um produto digital para organizar a mesa durante 2027.` | Campo `name` do produto e nome/padrão do Calendário de Mesa Universo Místico; restante da descrição foi preservado. |
| Calendário de Mesa 2027 — Alma Praiana | `src/data/products.json` | `kitContents[0]` | `Calend?rio de mesa triangular com tema Alma Praiana` | `Calendário de mesa triangular com tema Alma Praiana` | Campo `name` do produto e nome do outro calendário de mesa; nenhuma quantidade ou dimensão adicionada. |
| Mimo Organiza — Minha Vida em Ordem | `src/data/products.json` | `imageAlt` | `Mockup oficial do PDF Mimo Organiza ? Minha Vida em Ordem, com capa bot?nica e p?ginas internas do planner.` | `Mockup oficial do PDF Mimo Organiza — Minha Vida em Ordem, com capa botânica e páginas internas do planner.` | `name` confirma o travessão; `fullDescription`/`kitContents` confirmam botânica e páginas do planner. |

**Campos técnicos sem confirmação continuam em aberto no checklist:** especialmente quantidade/arquivos, dimensões e instruções de impressão do Calendário de Mesa Alma Praiana não foram inventados nem adicionados.

### Validação após as correções

- Build oficial `node scripts/build-pages.mjs`: **551 arquivos allowlisted**, aprovado. As 17 páginas individuais continuam presentes; todos os 17 produtos mantêm o status publicado, preço e checkout cadastrado sem mudança nesta etapa.
- `npm run test:astral`: **118 aprovados, zero falhas**.
- QA oficial `npm run qa:shop:campaign-browser`, com fixture PHP temporário local fora das fontes e removido ao terminar: **aprovado**, cinco cenários, quatro larguras (360, 390, 768 e 1440 px), incluindo movimento reduzido; zero erros de navegador. O runner cobre campanhas vazias/de 1/2/5 itens e controles, teclado, foco, pausa/autoplay e gestos.
- Chromium/axe-core 4.14.1 nas **37 rotas** e larguras 320, 360, 390, 430, 768, 1024, 1280, 1440 e 1920 px: zero violações em todas as rotas atualizadas, incluindo homepage e os 17 produtos; zero exceções JS, falhas de requisição ou overflow horizontal. Os 17 blocos JSON-LD foram parseados, 17 produtos/17 páginas correspondem; buscas nos dados e no HTML gerado não acharam nenhuma das cadeias corrompidas nem `?` literal nos dados de produto.
- Zoom real do Chrome configurado em **200%** por preferência de origem num perfil isolado e descartável. A viewport CSS passou de 764 para 382 px, sem overflow; axe ficou sem violações e Tab encontrou foco visível com contorno sólido de 3 px. Não foi usada apenas redução geométrica do viewport.
- Saída `public/`: nenhum PDF, ZIP, 7z, RAR, PEM, KEY ou `.env` privado. O fixture de QA foi removido e a saída foi reconstruída oficialmente antes do fingerprint final.
- Lighthouse 13.9.1, catálogo mobile local, três corridas após todas as correções: score **97/97/97**, LCP **2.259/2.258/2.256 ms** (mediana **2.258 ms**), CLS **0/0/0**, TBT **0/13/17 ms** (mediana **13 ms**). Em relação à última mediana **2.257 s**, diferença de +1 ms (aprox. 0,04%); sem regressão relevante no cenário medido.
- `git diff --check`: sem erros de whitespace; Git apenas avisou sobre normalização de CRLF em arquivos que já estavam alterados.

### Checklists operacionais

O checklist Kiwify existente em `docs/CONFERENCIA-COMERCIAL-KIWIFY.md` foi reorganizado para distinguir nome/preço de referência local das confirmações da oferta; as caixas continuam vazias para a proprietária conferir nome, preço, disponibilidade, arquivo entregue, licença e destino de checkout de cada um dos 17 produtos. Não acessei painel nem abri checkout.

O `DEPLOYMENT.md` recebeu um checklist Cloudflare Pages para projeto/domínio, integração, branch, SHA do preview, comando/diretório, variáveis, deploy automático, indexação, headers, redirects, rotas e Lighthouse. Os campos remotos seguem “a confirmar”; não houve login nem alteração externa.

### Estado de congelamento

**Correções concluídas:** setas legíveis e nomes acessíveis; 13 campos de produto normalizados; build/testes/QA/axe/200%/performance; listas operacionais preparadas.

**Pendências da proprietária:** conciliar Kiwify em 17 ofertas (nome, preço, disponibilidade, arquivo, licença e checkout), aprovar publicação e confirmar no Cloudflare qual é projeto/domínio/branch/deploy automático e política de preview.

**Verificações no preview, após autorização:** conferir SHA e noindex/controle de indexação, os 37 caminhos, CSP/headers/redirects, recursos de catálogo, erros de console/rede, integração Brevo sem envio real e três Lighthouse mobile comparáveis. O estado do painel remoto não foi presumido.

**Melhorias futuras não bloqueadoras:** acompanhamento de Core Web Vitals de campo, validação de leitor de tela e refinamento de artes sociais já deferido. Nenhuma nova rodada estética foi iniciada.

**Fingerprint atualizado da candidata local `public/`: SHA-256 `c5ac850138f3e659cfe4a9325729731a9418e94ddda89012d12abbeaccc231e9`**, sobre 568 arquivos, caminhos relativos ordenados e bytes. Identifica o build local; não é commit nem deployment.

**Parecer atualizado: APROVADO COM RESSALVAS para a candidata local.** As correções pontuais foram verificadas; o bloqueio restante é operacional/comercial e depende das conferências da proprietária e do preview remoto autorizado. Não realizei commit, push, merge ou deploy. Aguardarei aprovação explícita da proprietária para iniciar publicação.
