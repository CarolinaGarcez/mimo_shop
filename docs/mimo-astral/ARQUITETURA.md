# Arquitetura — Mimo Astral

## Implementação 16 — apresentação dos resultados

`js/astral/ui/mimo-astral-page.js` mantém o fluxo de cálculo e monta a terceira seção a partir do resultado e do conteúdo local. O `createAstralContentService` associa cada registro de signo à ilustração validada pelo manifesto e disponibiliza os ícones locais de Sol/Lua; a UI não codifica caminhos de artes. `data/astral/signs/signs.json` também concentra cores de acento (paleta principal, secundária, terciária e fundo cósmico) reutilizáveis por páginas e futuras composições de compartilhamento.

Resultados únicos exibem arte, nome/glifo, elemento, modalidade, graus, interpretação existente, frase e navegação do signo. Conteúdo editorial complementar é recolhível via `<details>`. Resultados incertos só exibem possíveis signos rotulados como possibilidades, sem grau nem interpretação pessoal confirmada; indisponibilidade do Ascendente usa a marcação tipográfica `ASC`. A composição usa atributos estáveis `data-position`, `data-sign` e `data-share-surface` como pontos de extensão para a futura Implementação 19, sem botões de compartilhamento falsos.

O CSS adicional fica sob `.astral-home-page`, respeita `prefers-reduced-motion` e não altera formulários, cálculos, conteúdo editorial ou páginas individuais. A chamada comercial continua lendo apenas produtos publicados/habilitados da base existente.

## Implementação 12 — resolução temporal do Ascendente

O formulário recebe hora no formato `HH:mm` e envia ao serviço natal `timeResolutionSeconds: 60`. O serviço avalia o ascendente a −30 e +30 segundos do instante convertido. Se os extremos estiverem em signos diferentes, devolve estado incerto e signos possíveis, sem signo/grau singular. Chamadas diretas da API mantêm a resolução padrão em zero até declararem sua precisão. A resolução é uma incerteza do input, separada da banda angular solar/lunar.

Horários locais inexistentes são invalidados pelo serviço. A UI agora encaminha esses erros ao resumo de formulário acessível e não renderiza cartões astrais.

## Implementacao 11 — auditoria

O servico de posicoes compara suas longitudes com um fixture reproduzivel NASA/JPL Horizons em `tests/astral/fixtures/jpl-horizons-reference.json`. `celestial-positions.js` inclui uma faixa cautelar empirica de 0,0011 graus: perto de limite, mantem a longitude numerica, omite signo/grau/interpretacao confirmados e lista os dois signos. Esse numero nao e um limite formal de precisao. O relatorio completo e `RELATORIO-AUDITORIA-IMPLEMENTACAO-11.md`.

`scripts/serve-pages-local.mjs` serve `/` como `index.html` e tenta `<rota>.html` para caminhos sem extensao; nao aplica os headers/redirects do edge.


## Implementacao 10 — paginas dos signos

`data/astral/signs/signs.json` continua como fonte unica do conteudo e agora guarda `visualSettings` por signo: paleta, caminho previsto da ilustracao principal, fundo, elementos graficos e arte social futura. Campos sem arte/configuracao aprovada ficam vazios; o gerador nao os converte em referencias de arquivo. `scripts/generate-astral-sign-pages.mjs` produz as doze paginas e o indice estatico, reutilizando um template. A chamada comercial seleciona o item publicado e habilitado `calendario-poster-2027-universo-mistico` do catalogo e aponta para sua pagina interna.

O build inclui as paginas e valida links/metadados, mas exclui `/mimo-astral/signos/` do sitemap gerado ate aprovacao explicita de lancamento. A navegacao direta/local e os links internos continuam disponiveis.


A loja usa HTML, CSS e JavaScript estáticos, publicados pelo `scripts/build-pages.mjs` por allowlist. Documentação, testes, fontes ZIP e `node_modules/` permanecem fora da saída pública.

## Módulos

- `js/astral/core/`: regras de domínio e coordenação de cálculos.
- `js/astral/core/natal-calculation.js`: API independente de HTML `createNatalCalculationService(...).calculateNatalChart(input)`. Coordena seleção estrita de cidade local/manual, validação civil, resolução UTC, Sol, Lua, ascendente, classificação e estados/erros estruturados.
- `js/astral/services/city-data.js`: normalização sem acentos/caixa, busca, validação manual, carregamento do índice e cache de um catálogo JSON por país; só busca caminhos locais.
- `js/astral/services/sign-content.js`: carrega a base autoral local dos signos e filtra produtos publicados/habilitados que mencionam Universo Místico no catálogo existente.
- `js/astral/services/timezone-conversion.js`: conversão de data/hora civil local para UTC e intervalos UTC de um dia local, usando uma instância Moment Timezone injetada.
- `js/astral/services/celestial-positions.js`: longitudes zodiacais aparentes geocêntricas do Sol e da Lua e análise de signos possíveis em todos os intervalos UTC de um dia sem horário. Recebe Astronomy Engine por injeção.
- `js/astral/services/ascendant.js`: ascendente tropical como interseção geométrica oriental entre horizonte local e eclíptica da data; exige UTC e coordenadas validadas.
- `js/astral/ui/city-picker.js`: seletor acessível de país, consulta, sugestões, distinção de homônimos, seleção obrigatória, coordenadas/fuso e formulário manual; carrega índice e países sob demanda e expõe reset/validação para a página.
- `js/astral/ui/mimo-astral-bootstrap.js`: verifica os bundles locais UMD (Astronomy Engine, Moment base e Moment Timezone) e inicia o módulo de página sem scripts inline.
- `js/astral/ui/mimo-astral-page.js`: formulário acessível, validação civil, prevenção de chamadas duplicadas, chamada do serviço central e renderização segura via `textContent`.
- `mimo-astral/index.html` e `css/astral/mimo-astral.css`: página autônoma provisória; estilos sob `.astral-page`, sem importar ou alterar o CSS da loja.
- `data/astral/signs/signs.json`: fonte de conteúdo estruturado, com doze signos e 36 interpretações posicionais.
- `scripts/generate-astral-sign-pages.mjs`: gera o índice de signos e as 12 páginas estáticas da fonte de conteúdo; não é publicado.
- `mimo-astral/signos/<slug>/index.html`: conteúdo individual acessível, com metadados canônicos, links de navegação e interpretação simbólica geral.
- `js/astral/services/`: demais adaptadores para dados e cálculos, sem APIs pagas.
- `js/astral/ui/`: interface e páginas de signos.
- `js/astral/utils/`: utilitários genéricos.
- `data/astral/cities/index.json`: proveniência, snapshot, checksums, contagem e caminho por país.
- `data/astral/cities/countries/<ISO>.json`: registros locais particionados por país.
- `data/astral/source/`: cache local dos downloads; ignorado pelo Git e excluído da allowlist.
- `data/astral/signs/`: conteúdo dos signos.
- `tests/astral/`: testes determinísticos de catálogo, busca e validação.
- `vendor/astral/`: bibliotecas locais e licenças.

O módulo de fuso não consulta `Date` no fuso do dispositivo para conversões. A interface usa a data civil local somente para barrar datas futuras; o nascimento é convertido exclusivamente pelo fuso IANA selecionado e Moment Timezone local.

O serviço de posições deve ser criado após carregar o bundle local `vendor/astral/astronomy-engine-2.1.19.min.js`, usando `createCelestialPositionService(globalThis.Astronomy)` no navegador. Em Node, os testes injetam o pacote fixado. A API não usa `GeoMoon` como se fosse eclíptica da data: usa `SunPosition` e `EclipticGeoMoon`, conforme metodologia em `CALCULOS.md`.

O serviço de ascendente usa a mesma biblioteca local injetada e combina `SiderealTime` (GAST em horas) com `e_tilt(...).tobl` (obliquidade verdadeira em graus). Constrói os planos no quadro equatorial da data, cruza suas normais, escolhe a interseção com componente leste positiva e transforma o vetor ao quadro eclíptico da data. Horário desconhecido, polos e interseções degeneradas não geram ascendente.

O orquestrador recebe por injeção `CityDataService`, conversor Moment Timezone, serviço de posições celestes e serviço de ascendente; não acessa `document`, não mantém estado de chamadas anteriores e não grava ou registra dados. Cidades do catálogo são resolvidas por país e ID em arquivo local, nunca pelo nome livre. Local manual passa pelas validações de latitude/longitude e fuso. A saída contém estados `valid`, `uncertain`, `unavailable` ou `invalid`, `completeness`, campos de Sol/Lua/ascendente, tempo UTC/opções, erros, incertezas e limitações. Horário duplicado calcula cada candidato UTC e não elege um. Horário desconhecido usa os intervalos do dia local para signos possíveis e omite o ascendente.

O seletor é integrado à rota `/mimo-astral/`. O build publica apenas HTML, CSS e módulos da página e os serviços/bibliotecas necessários. A rota base sem barra redireciona à rota canônica; o índice dos signos e as páginas individuais são publicados pela allowlist.

## Implementação 16A — créditos autorais

O footer do fluxo principal contém uma única assinatura de créditos e logos oficiais, reutilizada visualmente nas quatro etapas por estar fora do conteúdo alternado. `scripts/generate-astral-sign-pages.mjs` emite o mesmo bloco para o índice e as 12 rotas estáticas de signo. A folha astral escopa fontes, cores e espaçamentos por `.astral-page`/`.astral-sign-page`; o site comercial não recebe esses estilos. Os avisos de privacidade e científico permanecem separados dos créditos.

## Implementação 16B — etapas da experiência

`js/astral/ui/mimo-astral-page.js` mantém o estado corrente em memória e controla as seções Portal, Sua Origem, Revelação e Grimório pelo atributo `hidden`, título focado e histórico sem dados de nascimento. Resultados e Grimório exigem resultado válido em memória. `city-picker.js` apresenta até oito sugestões num listbox recolhido inicialmente e mantém a busca/resolução da base GeoNames. Coordenadas e fuso manuais ficam dentro da disclosure “Opções avançadas de localização”. Os tokens de capa, cálculo e footer em `mimo-astral.css` são escopados ao Mimo Astral.

## Implementação 13 — catálogo de artes

`data/astral/assets/manifest.json` é o catálogo único dos 17 assets aprovados para distribuição. O manifesto contém identificador, caminho público, finalidade, dimensões, formato, bytes, transparência, texto alternativo e signo/marca associado. `js/astral/services/asset-catalog.js` valida e carrega esse catálogo localmente; `sign-content.js` associa cada signo ao arquivo correspondente, sem renderizar nem mudar o layout nesta etapa.

`scripts/optimize-astral-assets.mjs` lê apenas as referências locais ignoradas do Git, converte as artes aprovadas para WebP de qualidade 0,98 pelo navegador local e copia as duas marcas sem alterações. `scripts/build-pages.mjs` acrescenta somente os caminhos do manifesto à lista de publicação, valida extensões, dimensões, bytes, caminhos restritos a `assets/astral/` e o vínculo entre cada signo e sua arte. O restante das referências nunca é enumerado para publicação.

O build continua sendo uma allowlist estática. `mimo-astral/referencias_mimo_astral/`, documentação, scripts, testes, `node_modules/` e originais não são arquivos publicados. A pasta local de referências também é ignorada pelo Git para não enviar mockups ou material fonte ao repositório.

As fontes Young Serif e Space Grotesk são reutilizadas de `assets/fonts/`, com licenças OFL existentes. Não foi adicionado CSS de composição, renderização de ilustrações ou animações à interface nesta implementação.

A tela de resultados associa Sol, Lua e ascendente ao conteúdo apenas se o componente vier como `valid` com signo único. `uncertain` mostra signos possíveis, aviso e links de leitura geral, sem grau e sem atribuir interpretação personalizada. `unavailable` não recebe conteúdo de signo. A integração comercial consulta `data/products.json`, filtra registros publicados com compra habilitada que mencionem a coleção e aponta para a página de produto gerada pelo build; não replica preço nem checkout.

## Base Geográfica

O importador `scripts/import-geonames-cities.mjs` utiliza GeoNames Gazetteer: `BR.zip`, `cities5000.zip`, `countryInfo.txt`, `admin1CodesASCII.txt` e `readme.txt`. O descompactador `fflate` é devDependency exclusiva do importador. Ele produz índice e arquivos por país. A pesquisa carrega o índice e busca somente o arquivo do país selecionado; não consulta serviços externos. O seletor exige que uma sugestão oficial carregada esteja selecionada, ou que a entrada manual passe validação.

Na geração atual há 70.235 localidades em 245 códigos; Brasil tem 4.423. Detalhes, códigos e contagens constam em `CIDADES.md`. O build acrescenta os arquivos declarados pelo índice, verifica os caminhos esperados, e continua excluindo fontes, documentação, testes e `node_modules/`.

## Privacidade e limites

Não persistir data/hora/local de nascimento, nem incluir esses valores em URL, log, cookie ou armazenamento. Busca é local ao catálogo publicado. A atribuição CC BY 4.0 da GeoNames aparece no seletor. Cobertura internacional limitada a `cities5000`; localidades menores podem faltar. A base GeoNames declara não garantir exatidão/completude. O conteúdo astrológico é autoral e simbólico; não é diagnóstico, previsão ou evidência científica de personalidade. Identidade visual final continua futura.

### Pendência de política de privacidade — Refinamento final 03

A política principal em `/privacidade` foi conferida e não descreve o Mimo Astral nem informa que os dados de nascimento são processados localmente durante a sessão. O link para a política permanece no footer Astral até que essa página cubra a ferramenta; não foi criada uma política separada para ela. A nota de processamento local permanece junto ao formulário da calculadora. Revisar a política principal para incluir a ferramenta antes de remover esse link.

### Estado atualizado após Implementação 13

As observações anteriores que descreviam ilustrações como caminhos futuros referem-se ao estado anterior à entrega das artes. Agora os doze caminhos existem, são validados em `manifest.json` e são associados pelo catálogo de conteúdo. A interface ainda não os renderiza, pois esta implementação preparou os arquivos e não aplicou o layout visual.

### Implementação 14 — capa e estilos

`mimo-astral/index.html` mantém formulário, resultados e bootstrap existentes; apenas a seção de apresentação, cabeçalho e rodapé foram montados para a nova identidade. A classe exclusiva `astral-home-page` isola tokens, fontes e apresentação, e evita aplicar o tema visual às páginas individuais dos signos nesta etapa. `css/astral/mimo-astral.css` define variáveis de cor, família tipográfica, ritmo de espaçamento, bordas, sombra e brilho para esta rota. `mandala-zodiacal.svg` é desenho estático local publicado pelo manifesto; o centro solar/lunar usa assets oficiais em elementos HTML separados. Não há nova dependência JavaScript ou request de imagem externo.

O menu aponta à âncora existente da calculadora e ao índice de signos já gerado; links de retorno usam `/`. O rodapé usa o Instagram da Mimo Digital confirmado em `index.html` e o perfil solicitado `viramato.estudio`; perfis e site do Vira Mato não são usados para enviar dados da calculadora. Efeitos mais elaborados continuam adiados à Implementação 18.

### Implementação 15 — apresentação do formulário

`mimo-astral/index.html` contém os textos, nota de privacidade e explicação condicional do horário desconhecido. `css/astral/mimo-astral.css` usa os tokens existentes e mantém as regras da calculadora escopadas em `.astral-home-page #calculadora`; breakpoints organizam datas/horas e país/pesquisa em colunas quando há espaço, e empilham os grupos no celular. Os controles, labels, `aria-live`, erros, foco e estados `disabled` existentes são mantidos. A única mudança em `mimo-astral-page.js` troca o texto restaurado no botão após cálculo, sem alterar o fluxo de cálculo.

O módulo de cidades, buscas, formatação `nome — região, país`, carregamento local sob demanda e seleção estrita não foi modificado. A apresentação visual de uma hora ambígua permanece na interface de resultados existente; não há uma escolha entre instantes, conforme o comportamento já aprovado para não selecionar automaticamente um instante UTC.

### Implementação 16B.2 — refinamento visual

A rota `/mimo-astral/` usa o controlador de etapas em `js/astral/ui/mimo-astral-page.js`; `hidden` remove totalmente etapas inativas e o controlador atualiza foco e scroll em interação, histórico e capítulos. A calculadora é limitada a 55rem no desktop e vira uma coluna em viewport estreita. Os resultados organizam três cartas e recolhem fatos do cálculo; o Grimório monta duas páginas editoriais por capítulo. O seletor de país/cidade preserva catálogo local, homônimos, validações e localização manual recolhida.

`mimo-astral/signos/index.html` e as doze rotas individuais compartilham fundo e footer Astral; cartas e páginas usam as ilustrações verificadas por `manifest.json`. O footer mostra as logos locais, crédito 2026, Instagram oficial Vira Mato, privacidade e aviso científico. O gerador/validador permite somente arte correspondente ao signo. O relatório B.2 e as capturas documentam o limite de cobertura browser mobile nas páginas individuais; nenhuma etapa é considerada visualmente aprovada antes de revisão humana.

## Auditoria CV07 — etapas, títulos e histórico

O controlador central em `js/astral/ui/mimo-astral-page.js` registra uma entrada-base para o Portal, cria estado por etapa e trata `popstate` para Voltar/Avançar. Só a etapa ativa permanece visível (`hidden`), recebe heading de nível 1 e foco programático; títulos das etapas inativas usam nível 2. O capítulo gerado do Grimório começa em nível 2, subordinado ao título da etapa. `city-picker.js` fecha autocompletes por Escape e preserva seleção e navegação por teclado.

A revisão CV07 verificou 14 combinações de dimensões/escala, as quatro etapas, biblioteca e doze páginas zodiacais com axe-core. O relatório e as evidências ficam em `RELATORIO-CORRECAO-VISUAL-07.md` e `evidencias/correcao-visual-07/`.

## Implementação 18 — animações e movimento

O módulo de UI controla rastro/cursor, estrelas, movimento ornamental, transições entre as quatro etapas e entrada de cartas. O controle desativa os efeitos, respeita `prefers-reduced-motion` e suspende a atividade quando a aba fica oculta ou a tela não está ativa. O Grimório mantém viradas e estado de capítulo em um único controlador, com teclado e toque.

## Implementação 19 — compartilhamento social

`js/astral/ui/share-art-canvas.js` desenha prévia e exportação PNG com o mesmo Canvas, usando fontes e imagens locais. A Web Share API só é chamada após ação explícita e depois de conferir suporte a arquivos; download e cópia de legenda são alternativas. Imagens e legendas omitem posições não confirmadas e dados de nascimento/localização.

## Auditoria final

- Todas as rotas Astral permanecem na allowlist do build de preview, mas o sitemap gerado omite `/mimo-astral/` até autorização de lançamento.
- A preferência de efeitos pode persistir em `localStorage`; dados de nascimento e resultados não são persistidos pelo fluxo auditado.
- A política principal precisa descrever o processamento local e a preferência de efeitos antes da publicação; não foi modificada nesta auditoria conforme a restrição de preservar a loja.

## Validação independente do Ascendente — Implementação 22

A validação externa do algoritmo geométrico foi feita fora do runtime usando Swiss Ephemeris 2.10.04 (swetest64.exe) como implementação independente. Foram comparados 32 casos sintéticos originais e três comparações numéricas suplementares, após fornecer instantes UTC resolvidos e coordenadas equivalentes, com zodíaco tropical e interseção oriental da eclíptica/horizonte. Critério formal: diferença circular ≤ 0,01°; máximo observado 0,002147°; concordância de signo em todos os resultados definidos.

Swiss Ephemeris não é dependência do Mimo Astral e não é carregado pelo build. A conclusão vale para os casos, entradas, versão e convenções documentados; não é certificação universal. A validação preserva estados incertos e não seleciona uma hora ambígua nem inventa instante para hora inexistente/desconhecida. A comparação manual Astro-Seek permanece complementar. Ver relatório 22 para opções, hash do executável, saídas e limitações.
