# Changelog

## Refinamento final 03 — footer, navegação e UTF-8

- Uniformizados cabeçalho e footer no fluxo de quatro etapas, biblioteca zodiacal e páginas individuais dos signos.
- Simplificado o footer Astral com logos douradas, links oficiais do Instagram, divisor ornamental, aviso científico completo e créditos fixos.
- Corrigida a codificação de “Política de Privacidade” nas páginas geradas e revisados contraste do breadcrumb e nota da regência.
- A política principal foi conferida e não contempla o processamento local da ferramenta; pendência registrada, link mantido e aviso local junto à calculadora preservado.
- Build local reconstruído; screenshots desktop/mobile capturados, incluindo a biblioteca e as doze páginas individuais. Sem merge ou deploy.

## 1.0.16b — arquitetura visual em quatro etapas

- Implementado controlador central de etapa, conteúdo oculto via `hidden`, foco e histórico sem dados pessoais.
- Redesenhadas capa, calculadora editorial compacta, cartas de resultados, capítulos do Grimório e footer responsivo.
- Substituída lista persistente de cidades por combobox acessível com sugestões recolhidas.
- Build Pages local: 410 arquivos; 114 testes astronômicos; npm audit sem vulnerabilidades.
- Capturas novas de desktop/mobile e fluxo validado no Chrome headless. QA comercial aguarda servidor PHP.
- Nenhum arquivo comercial foi modificado; sem merge, deploy ou commit enquanto aguarda aprovação visual.

## 1.0.12 — estabilização técnica

- Ascendente agora retorna signos possíveis e nenhum grau/signo único quando a resolução de um minuto cruza uma divisa.
- UI transforma horários inexistentes em erro acessível do formulário e interrompe a apresentação dos resultados.
- Preparados 32 casos para comparação manual externa do Ascendente, sem referências inventadas.
- QA do fixture de campanha reproduzido na branch e em `main`; categorizado como falha preexistente do cenário/helper.
- Navegador validou estados solares/lunares/ascendentes, desconhecido, ambíguo e inexistente; privacidade, busca e seleção de Santos.
- 111/111 testes; zero vulnerabilidades; build de 390 arquivos; sem mudança visual/comercial, merge ou deploy.

## 1.0.11 — auditoria tecnica e funcional

- Comparadas 50 longitudes solares/lunares com NASA/JPL Horizons DE441; todas dentro de 0,05 grau.
- Identificada diferença de classificação no limite solar; resultados dentro da faixa cautelar de 0,0011 grau agora são incertos e não recebem interpretação confirmada.
- Corrigido o servidor local para `/` e rotas sem extensão.
- Registrados relatório completo, matriz de status e checklist da futura fase visual.
- `npm run test:astral`: 109/109; `npm audit`: zero vulnerabilidades. Sem merge, deploy ou identidade visual.


## 1.0.10 — Implementacao 10

- Aprimorado o gerador reutilizavel das paginas de signo com chamada a colecao apontando para o produto publicado existente no catalogo.
- Adicionadas configuracoes visuais individuais preparatorias, sem definir paletas nem referenciar artes inexistentes.
- Mantidas as 12 paginas estaticas e metadados SEO individuais; o build mantem paginas de signos fora do sitemap ate aprovacao do lancamento.
- Ampliados testes da base, conteudo, navegacao, SEO, aviso, CTA e configuracao visual; loja e catalogo existentes nao foram alterados.
- Nenhum merge ou deploy.


## 1.0.6 — Implementação 07

- Criado `js/astral/core/natal-calculation.js`, serviço assíncrono e independente de HTML que integra catálogo GeoNames local, validação manual, fusos históricos, posições solar/lunar e ascendente.
- Retorna estados gerais e por corpo (`valid`, `uncertain`, `unavailable`, `invalid`), UTC/offset, longitudes/graus, signos, elementos/modalidades, opções ambíguas, incertezas, erros e limitações.
- Horários duplicados calculam todos os instantes possíveis; horários desconhecidos analisam o dia local sem inventar longitude/grau ou ascendente.
- Sem persistência, logs com dados pessoais ou serviços externos; exceções são reduzidas a erro central genérico.
- 10 testes integrados adicionados com cidades GeoNames locais, fusos, datas, DST, ambiguidade e entradas inválidas.
- Nenhuma integração visual, alteração comercial, merge ou deploy.

## 1.0.5 — Implementação 06

- Implementado `js/astral/services/ascendant.js`: GAST local, obliquidade verdadeira da data, cruzamento geométrico do horizonte/eclíptica e seleção da interseção oriental.
- Classifica longitude tropical com signo, graus, elemento e modalidade; valida UTC/coordenadas, recusa hora desconhecida e coordenadas polares degeneradas, e avisa em latitudes polares.
- Adicionados testes para doze signos, hemisférios, equador, longitudes leste/oeste, mudanças de signo, quadrantes, latitude extrema, UTC inválido e DST histórico.
- Método comparado algebricamente com fórmula técnica do Astro.com e derivação independente; comparação direta de charts Astro.com/Astro-Seek permanece pendente por limitações de acesso, sem valores inventados.
- Nenhuma integração de página, alteração comercial, merge ou deploy.

## 1.0.4 — Implementação 05

- Implementado `js/astral/services/celestial-positions.js` com longitudes geocêntricas aparentes do Sol e da Lua na eclíptica da data, usando Astronomy Engine local injetado.
- Adicionada classificação tropical sem arredondamento, com 12 signos, elementos e modalidades.
- Horário desconhecido analisa todos os intervalos UTC reais, trata passagens 359°→0° e localiza cruzamentos zodiacais; retorna signos possíveis e transições.
- Comparação de dois instantes com JPL Horizons DE441 registrada: diferenças de 0,000014° para o Sol e 0,000442° para a Lua, sem alegação de precisão geral comprovada.
- 33/33 testes astral aprovados; módulo incluído na allowlist do build. Nenhuma integração de página, alteração comercial, merge ou deploy.

## 1.0.3 — Implementação 04

- Implementado `js/astral/services/timezone-conversion.js`, independente e com Moment Timezone injetado.
- Converte data/hora local em UTC com offsets históricos; detecta hora inexistente e retorna todas as opções em hora duplicada.
- Adicionada resolução de dia local para intervalos UTC reais, incluindo durações de 23h/25h e datas civis puladas.
- Fixada faixa do módulo em 1900–2400 e aviso para história anterior a 1970; preserva segundos em offsets históricos quando presentes.
- Adicionados casos independentes para horário brasileiro e retorno do relógio dos EUA. `npm run test:astral`: 22/22 passaram.
- Nenhuma calculadora completa, mudança comercial, merge ou deploy.

## 1.0.2 — Implementação 03

- Adicionado importador reproduzível de GeoNames: dumps oficiais `BR.zip`, `cities5000.zip`, `countryInfo.txt`, `admin1CodesASCII.txt` e `readme.txt`.
- Criado catálogo local particionado por país e índice com proveniência, data, hashes, tamanhos e contagens.
- Incluídas 70.235 localidades em 245 códigos territoriais, sendo 4.423 no Brasil; inventário em `CIDADES.md`.
- Implementados carregamento local sob demanda, pesquisa sem acentos/caixa, sugestões, diferenciação por região, seleção obrigatória e modo de coordenadas manual com validação IANA.
- Incluída atribuição GeoNames CC BY 4.0 na UI; nenhum dado de nascimento ou termo de pesquisa é enviado a serviço externo.
- Testes astral: 9/9 aprovados, incluindo integridade de todos os registros; build inclui dados e módulos locais, mantendo fontes, testes e documentação fora de `public/`.
- Sem calculadora completa, mudança comercial ou deploy.

## 1.0.1 — Implementação 02

- Criados `package.json` e `package-lock.json` com Astronomy Engine 2.1.19, Moment Timezone 0.6.6 e Moment 2.31.0 resolvido pelo lock.
- Preparados bundles minificados locais em `vendor/astral/`, com licenças/atribuições, e adicionados à allowlist do build; sem CDN e sem publicar `node_modules/`.
- Selecionado bundle de dados completo da TZDB 2026f; não usar variante de dez anos ou limitada a 1970–2030.
- Adicionados dois testes básicos de importação e funcionamento via `node:test`.
- Documentadas fonte GeoNames/licença CC BY e decisão de não baixar dump até definir a cobertura local.
- Testes: 2/2 aprovados; `npm audit` sem vulnerabilidades; build validou 118 arquivos.
- Sem implementação da calculadora, alteração comercial ou deploy.

## 1.0.0 — Implementação 01

- Auditado estado Git, convenções do site estático e build Cloudflare Pages.
- Reutilizada a branch `feature/mimo-astral` existente.
- Criada estrutura modular vazia para páginas, código, dados, artes e testes.
- Criada documentação interna do produto.
- Protegidas as rotas internas `/mimo-astral/` e `/tests/` durante a preparação.
- Nenhum cálculo, ativo visual, dependência, mudança de loja ou publicação adicionados.
# 1.0.8 — Implementação 08

- Criada página provisória `/mimo-astral/` com três seções, formulário acessível e CSS isolado.
- Integrado formulário ao serviço natal real, catálogo local e bibliotecas servidas pelo próprio site; resultados distinguem cálculo válido, incerto e indisponível.
- Implementados controles para horário desconhecido, cidade manual, validações de nascimento/local, falhas de catálogo, carregamento, prevenção de submissões duplicadas, reset e correção dos dados.
- Nenhum dado do formulário é persistido, colocado na URL ou enviado a serviços de busca/telemetria.
- Incluídos página, CSS e módulos na allowlist do build; rota base canonizada e rotas de signos permanecem indisponíveis.
- Incluída a dependência local Moment 2.31.0 exigida pelo Moment Timezone no navegador e corrigidos o vínculo do `fetch` global e o formato de seleção do catálogo; validado cálculo interativo no Chrome headless.
- Adicionado `scripts/serve-pages-local.mjs` para testar a saída do build sem instalar ferramenta ou carregar dependência por CDN.
- Identidade visual final, testes interativos de navegador (conforme disponibilidade) e interpretação editorial seguem pendentes.
# 1.0.9 — Implementação 09

- Criada a fonte local `data/astral/signs/signs.json` com metadados, frases aprovadas e 36 interpretações autorais para Sol, Lua e ascendente.
- Gerados o índice e 12 páginas estáticas individuais dos signos, com canonical próprio, navegação, conteúdo geral, disclaimer e sem imagem provisória.
- Personalizada a tela de resultados: só posições confirmadas recebem grau, elemento, modalidade, interpretação, frase astral e link do signo; estados incertos mostram possibilidades e não recebem graus nem interpretação personalizada confirmada.
- Adicionada chamada discreta ao Universo Místico que lê `data/products.json`, filtra produto publicado/habilitado e aponta à página interna do produto existente, sem duplicar preço ou checkout.
- Criados testes para esquema, frases aprovadas, 36 interpretações, páginas geradas, produto real e integração com cálculo natal. Sem nova biblioteca, imagens para Instagram ou PDF.

## Implementação 13 — organização de assets

- Inspecionadas visualmente 24 referências locais e inventariadas as lacunas de ícones independentes, mockup mobile/formulário e artes sociais completas.
- Criados 15 arquivos WebP locais com qualidade 0,98, sem corte ou redimensionamento; os dois logos fornecidos foram copiados sem recompressão.
- Criados `data/astral/assets/manifest.json` e `js/astral/services/asset-catalog.js`, com validação de arquivos e vínculo às páginas/resultados sem mudar o layout.
- Corrigidos os caminhos das doze ilustrações em `signs.json` e adicionados testes de integridade, transparência, duplicatas e associação por signo.
- O build Cloudflare agora publica somente os assets declarados no manifesto e verifica que referências, fontes, testes e arquivos internos permaneçam fora da saída.
- Nenhuma dependência npm foi adicionada; as fontes Young Serif e Space Grotesk locais e suas licenças OFL foram reutilizadas. Nenhum cálculo, produto, preço, checkout ou layout da loja foi alterado.
# Implementação 14 — capa e identidade visual

- Aplicados paleta aprovada e fontes locais à apresentação Astral, sem afetar a loja ou as páginas individuais dos signos.
- Reconstruídos cabeçalho, chamada principal, conceitos Sol/Lua/Ascendente e rodapé de créditos com as marcas oficiais existentes.
- Criada mandala zodiacal geométrica vetorial local e registrada no manifesto/allowlist.
- Preservados formulário, resultados e módulos astronômicos; sem dependência nova, API externa, merge ou deploy.
- Mantidas pendências de revisão visual, acessibilidade assistiva, validação externa do Ascendente e efeitos da Implementação 18.
# Implementação 15 — identidade visual da calculadora

- Aplicada a identidade visual da capa ao formulário, campos de cidade/manual, mensagens, avisos, foco e estados de botão em CSS isolado.
- Atualizados título/subtítulo, aviso de privacidade, ajuda contextual da hora desconhecida e texto persistente do botão de cálculo.
- Mantidos os módulos de cálculo, busca GeoNames, conversão histórica e conteúdo; sem dependências novas ou alterações comerciais.
- Capturadas evidências das cidades BR/US, formulário, erros, desconhecido, horário ambíguo/inexistente e resultado próximo a divisa; detalhes no relatório da etapa.
- Anotada ausência de mockup do formulário e de controle de escolha de instante ambíguo; aprovação visual ainda pendente.

## Implementação 16 — resultados personalizados

- Aplicada apresentação visual aos resultados com cartões ilustrados para posições confirmadas, elementos/modalidades, interpretações e conteúdo editorial expansível.
- Signos e assets Sol/Lua são resolvidos pelo manifesto; as 12 paletas de acento estão centralizadas nos registros de conteúdo.
- Estados incertos exibem possibilidades sem as declarar resultados; estados indisponíveis mantêm as mensagens e glifo tipográfico de Ascendente.
- A chamada comercial usa apenas conteúdo e links de produtos já existentes. Sem alteração astronômica, comercial, dependência, geração de imagem social ou PDF.

## Implementação 16B.2 — refinamento visual e interface

- Refinados estados independentes, reposicionamento/foco, cartão editorial e limites dimensionais da calculadora; autocomplete permanece baseado nos dados GeoNames locais.
- Simplificados os resultados principais e organizados os detalhes técnicos em área recolhível; o Grimório ganhou páginas editoriais por capítulo.
- Unificadas biblioteca zodiacal, páginas individuais, logos e footer, preservando aviso científico, privacidade e rotas.
- Corrigidos os validadores de artes oficiais e capturas obsoletas; QA principal passou em desktop/mobile. 114 testes astronômicos passaram. Preview `backups/mimo-astral-preview-16b`; aguardando aprovação visual, sem merge/deploy.

## Implementação 16C — identidade tipográfica local

- Adicionadas Henny Penny, Princess Sofia e Bellefair em WOFF2 local, com as três licenças OFL 1.1 correspondentes; arquivos e licenças entram na allowlist do build.
- Substituída a tipografia display anterior e aplicadas as funções solicitadas aos títulos, frases, textos editoriais e controles de todas as páginas Astral.
- Atualizada a hierarquia tipográfica em `DIRECAO-ARTISTICA.md`. Layout, logos, cálculo astronômico, navegação e identidade da loja preservados.
- Preview e screenshots para aprovação visual serão registrados após QA responsivo; sem merge ou deploy.

## Correção visual 07 — auditoria final

- Corrigidos contrastes de texto dourado sobre creme, ordem semântica de headings e reflow do cabeçalho em telas muito estreitas.
- Corrigido estado inicial do histórico e validada navegação Voltar/Avançar entre etapas.
- Escape, ArrowDown e Enter verificados nos autocompletes de país/cidade; GeoNames, geografia e cálculo preservados.
- Auditoria axe-core: 422 varreduras, nenhuma violação; sem erro de console ou overflow horizontal nas medições. 124 screenshots e relatório detalhado em `RELATORIO-CORRECAO-VISUAL-07.md`.
- Testes astronômicos: 114/114 passaram. Preview reconstruído em `backups/mimo-astral-preview-16b`; sem merge ou deploy, aguardando aprovação visual.
## Refinamento artístico 01 — leitura tipográfica

- Henny Penny mantida apenas no título Mimo Astral da capa; Princess Sofia permanece no subtítulo poético e detalhes decorativos.
- Aplicada Young Serif aos títulos internos, calculadora, Revelação, nomes e páginas zodiacais e Grimório.
- Frases autorais das cartas, Grimório e páginas de signo usam Bellefair itálico. Ampliados ritmo de linha e respiro, com ações principal e secundárias diferenciadas.
- Fontes WOFF2 e licenças OFL permanecem locais. Screenshots antes/depois em `evidencias/refinamento-artistico-01/`; branch `feature/calculadora-astral`, sem merge/deploy.
- Refinamento artístico 01 implementado; evidências e auditoria em RELATORIO-REFINAMENTO-ARTISTICO-01.md.
## Implementação 18

- Adicionada atmosfera animada discreta, cursor mágico e rastro com limite/limpeza.
- Adicionadas transições entre etapas e entrada sequencial das cartas com artes oficiais.
- Adicionado controle acessível para efeitos e suporte a movimento reduzido, toque e abas inativas.
- Adicionado indicador CSS durante o cálculo astronômico local.
- Incluído na allowlist o fundo oficial `galaxia.webp`, já referenciado pelos estilos do Portal, para evitar resposta 404 no preview.
- Preview local compilado e gravação real em `evidencias/implementacao-18/efeitos-desktop.gif`.
- Validada e gravada a virada do Grimório para frente/trás, teclado, toque e movimento reduzido.
## Implementação 19

- Adicionado diálogo acessível de personalização de artes sociais.
- Adicionadas composições locais Canvas para Stories e Feed nos temas Universo Místico, Grimório Celestial e Céu Cósmico.
- Adicionados download PNG, Web Share API com verificação de suporte, fallback, cópia de legenda e tratamento de cancelamento.
- Arte e legenda usam somente resultados confirmados e não incluem dados de nascimento/localização.
- Adicionadas seis PNG fictícias de QA nos dois formatos e três temas.
# Auditoria integrada do refinamento final

- Corrigido o gerador do sitemap para manter fora todas as rotas `/mimo-astral/` até autorização de lançamento.
- Atualizado o roteiro de QA CV07 para testar os tamanhos 1024 e 375 px, contar separadamente ícones de posição e artes, e permitir omissão correta de frases sem confirmação.
- Recriado o preview local em `backups/mimo-astral-preview-16b`; `npm audit` não reportou vulnerabilidades.
- Suíte Astral: 108/114 aprovados; seis falhas preexistentes nas verificações de manifesto/assets e conteúdo de signos permanecem documentadas.

## Resultado da auditoria integrada

- Corrigido o nome acessível da marca no template das páginas zodiacais; axe-core 4.14.1 repetido em 17 etapas/rotas sem violações.
- Confirmada a omissão de `/mimo-astral/` no sitemap gerado do preview.
- Registrada a lacuna de privacidade e a falha do carrossel de campanha existente como pendências; sem mudança na loja comercial.
- Registro histórico anterior à Implementação 22. A validação geométrica independente foi concluída no escopo testado; a comparação manual Astro-Seek permanece complementar. A revisão visual e os demais gates de lançamento continuam separados.


## Implementação 20 — estabilização técnica

- Atualizados os contratos dos testes de manifesto, ilustrações, transparência, metadados zodiacais, estrutura das páginas e ícones para refletir assets e marcação atuais, preservando hashes e validação do conteúdo real.
- Sol/Lua compartilham os ícones locais existentes na regência tradicional; manifesto e geradores deixam de publicar referências duplicadas.
- Reduzida a mandala em 7 px por lado somente no viewport mobile, preservando proporção e animação; sem overflow global.
- Preview reconstruído: 479 arquivos; 114/114 testes; npm audit sem vulnerabilidades; QA browser de compartilhamento sem erros.
- Relatório registra as seis falhas, contratos e evidências. Sem mudança da loja principal, merge ou deploy.

## Implementação 23 — auditoria final v1 (18/12/2026)

Matriz 100% do portal, biblioteca, signos e estados de resultado/grimório percorreu nove viewports em Chrome headless sem overflow horizontal; axe 4.14.1 não encontrou violações em 18 estados; suíte Astral 114/114, npm audit (0 vulnerabilidades), build allowlist (479 arquivos) e diff check passaram. O formulário não foi medido com hidratação confirmada em 1920×1080 e 1280×800, zoom real de 200% não está disponível no headless e o teste do carrossel comercial terminou por timeout inconclusivo. Estado **bloqueado** para aceite técnico final. Detalhes e limites em `RELATORIO-FINAL-MIMO-ASTRAL-V1.md`. Aguardar aprovação visual humana e autorização expressa; sem merge/deploy.

## Implementação 22 — validação geométrica independente do Ascendente

- Comparados os 32 casos de referência originais e três comparações numéricas suplementares com Swiss Ephemeris 2.10.04, executado fora do produto e sem nova dependência.
- Tolerância formal: 0,01°; diferença máxima observada: 0,002147°; signos definidos em concordância.
- Preservadas as ressalvas dos horários ambíguos, inexistentes e desconhecidos, do caso próximo à divisa e dos resultados incertos.
- Validação geométrica independente concluída dentro do escopo testado. Astro-Seek manual é validação complementar futura, sem caráter impeditivo isolado. Nenhuma fórmula astronômica foi alterada.
- npm run test:astral: 114/114 aprovados. Limitações metodológicas e parâmetros reproduzíveis no relatório 22.
