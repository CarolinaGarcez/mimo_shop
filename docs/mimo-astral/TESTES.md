# Testes

## Implementação 16 — apresentação visual dos resultados

O teste de navegador cobre: cálculo válido com três posições e ilustrações; checagem dos doze signos solares e vínculo de cada arte com o slug resolvido pelo manifesto; posições repetidas em cartões distintos; Sol/Lua possíveis sem Ascendente para hora desconhecida; incerteza solar/lunar/de ascendente com rótulos e sem grau/resultado confirmado; disclosure editorial; links de signos; imagem sem falha; chamada comercial com produto existente; reset; console, rede, storage e dimensões desktop/notebook/tablet/mobile. Dados são fictícios e nenhuma saída do teste altera o serviço astronômico.

Evidências automáticas estão em `evidencias/implementacao-16/`, excluídas da publicação. Testes unitários também validam as doze paletas e carregamento de ícones no manifesto. A validação externa do Ascendente não é considerada concluída.

### Resultado da execução

- `npm run test:astral`: **114 aprovados, 0 falhas** (inclui catálogo de assets, 12 paletas e conteúdos).
- `npm audit`: **0 vulnerabilidades**.
- `node scripts/build-pages.mjs --out-dir backups/astral-implementation-16-verified`: **410 arquivos allowlisted**; documentos, evidências, QA e `node_modules` não foram publicados.
- `node scripts/qa/capture-astral-implementation-16.mjs`: **aprovado** no Chrome headless. As 12 ilustrações solares corresponderam aos respectivos signos; 1440, 1280, 1024, 768, 390 e 320 px sem overflow; zero erros de console, imagens quebradas ou origens de rede externas. Confirmados hora desconhecida, três tipos de transição, signo repetido, expansão editorial, navegação e catálogo.
- Privacidade: cookies, localStorage e sessionStorage vazios; recursos vieram do build local.
- Regressão da loja `npm run qa:shop:campaign-browser -- http://127.0.0.1:8789/scripts/qa/campaign-browser-check.php`: repetiu a falha conhecida do fixture de uma campanha (`O carrossel não concluiu a renderização para 1 campanha(s)`), registrada anteriormente e reproduzida na `main`. Arquivos comerciais não foram tocados.
- A checagem headless não substitui revisão manual por leitor de tela, validação no Cloudflare real nem validação externa obrigatória do Ascendente.

## Implementação 12 — estabilização

- `npm run test:astral` passou **111/111** após incluir a incerteza do Ascendente na resolução de minuto e seu fluxo natal.
- Chrome headless testou transições limítrofes solar (2024-06-20 20:51 UTC), lunar (2024-12-05 04:21 UTC) e ascendente (2024-01-08 04:51 UTC). Os cartões incertos não mostraram graus nem interpretações do corpo incerto.
- Horário desconhecido mostrou possibilidades de Sol/Lua e Ascendente indisponível; Nova York 2021-11-07 01:30 mostrou UTC 05:30Z/06:30Z; horário inexistente Nova York 2021-03-14 02:30 acionou alerta e não mostrou resultados.
- Chrome identificou 10 controles do formulário, nenhum sem label; ordem de Tab do skip link ao formulário; erro `role=alert`, status `aria-live=polite`, sugestões em elemento select nativo e foco final no heading de resultados.
- Pesquisa local de Brasil/Santos gerou sugestão e seleção correta, seguindo para cálculo real.
- A página não foi testada com leitor de tela; não se declara validação manual nesse recurso. Contraste fica para a identidade visual.
- 32 entradas externas de Ascendente estão preparadas com referência/diferença vazias; são aguardadas as saídas Astro-Seek/Astro.com.
- Build local: 390 arquivos allowlisted; documentos, fixtures, testes e `node_modules` ausentes da saída; nenhuma página zodiacal no sitemap.
- QA do carrossel falha igual no fixture de uma campanha em `feature/calculadora-astral` e numa worktree limpa de `main`.

## Implementacao 11 — suite e auditoria

- `npm run test:astral`: 109/109 aprovados, incluindo 50 subtestes com longitudes JPL Horizons fixadas em fixture local.
- Máxima diferença: Sol 0,000287983°; Lua 0,001022893°. Todos os pontos abaixo de 0,05°. Dez casos solares foram marcados incertos pela faixa cautelar; o signo JPL permaneceu entre os possíveis.
- Ascendente: cinco comparações à forma escalar publicada pela Astrodienst/Astro.com (<1e-10° entre fórmulas); comparação direta de chart permanece não testada.
- Build seguro `node scripts/build-pages.mjs --out-dir backups/astral-impl11-audit-v2`: 390 arquivos allowlisted, mais dez documentos de produtos gerados; sem `docs/`, `tests/` ou `node_modules/`. Sitemap segue sem páginas de signos.
- Chrome headless confirmou validação e fluxos de cálculo; requests foram locais, sem URL/storage/cookies com dados de nascimento. A nova mensagem de incerteza solar próxima ao limite passou nos testes de API/integração, mas não foi revalidada visualmente após o ajuste final da interface. Viewports 390×844 e 1440×1000 sem overflow.
- Teste original de campanha (`php -S ...` + `scripts/qa/campaign-browser-check.php`) falhou apenas no fixture de uma campanha; homepage real mostrou a campanha comercial e dez produtos. Registrar como ressalva, não esconder a falha.
- Relatório completo com 50 entradas, resultados, diferenças, matriz de status e riscos: `RELATORIO-AUDITORIA-IMPLEMENTACAO-11.md`.


## Implementação 10 — páginas individuais


Execução nesta implementação: `npm run test:astral` passou (56/56); `node scripts/build-pages.mjs --out-dir backups/astral-impl10-review-v2` validou 390 arquivos allowlisted e gerou 10 páginas dinâmicas de produto. Foram confirmadas as 12 páginas individuais, zero URLs de signos no sitemap e zero documentos/testes/dependências internas no build. Chrome headless abriu `/mimo-astral/signos/aries/` em viewport 390×844; DOM mostrou o título/símbolo correto, CTA e aviso obrigatório. CSS inclui breakpoints em 720px e 420px. Não foi feita auditoria visual de todos os dispositivos nem teste nos headers reais do edge Cloudflare.

Testes em `tests/astral/sign-content.test.js` cobrem os 12 registros, configurações visuais sem ativos ficticios, conteúdo/slug/símbolo, canonical e Open Graph individuais, interpretacoes e frase da base, aviso obrigatorio, links internos para slugs conhecidos, retorno a calculadora e CTA do produto real. `scripts/build-pages.mjs` valida allowlist e referencias e gera sitemap sem URLs de signos enquanto o lançamento nao for aprovado.

Executar `npm run test:astral` e o build seguro `node scripts/build-pages.mjs --out-dir backups/<nome-novo>`. O build deve incluir as 12 paginas, preservar demais rotas e excluir documentacao, testes e dependencias de desenvolvimento. A responsividade usa CSS isolado `.astral-page`; nao se aplica identidade visual final.


## Implementação 09 — conteúdo, resultados e produto

- `npm run test:astral`: 56/56 aprovados. Quatro novos casos verificam estrutura dos doze signos, 36 interpretações únicas, frases fornecidas, páginas estáticas/canonicals, filtro de produto e integração das posições reais com a interpretação correspondente.
- `node scripts/generate-astral-sign-pages.mjs` gerou índice e 12 páginas individuais; `node scripts/build-pages.mjs --out-dir backups/astral-impl09-verified-build` validou 390 arquivos, referências internas e allowlist.
- Chrome headless, saída do build servida localmente: Santos em 15/05/1990 12:00 local retornou Sol em Touro (25,2050°), Lua em Leão (25,9874°) e ascendente em Câncer (17,9696°); as três interpretações, frases e links foram exibidos. O link Touro abriu a página canônica com oito seções de conteúdo. A chamada levou ao produto publicado `calendario-poster-2027-universo-mistico`.
- Horário desconhecido em Santos em 20/03/2024 exibiu signos possíveis (Áries/Peixes para Sol, Leão para Lua), sem interpretações, frases posicionais nem graus; o ascendente ficou indisponível.
- Hora ambígua em Nova York (07/11/2021 01:30) exibiu os dois UTC `05:30Z` e `06:30Z`, sem escolher grau ou interpretação confirmada.
- O navegador testou interações no servidor estático local; não é auditoria visual de breakpoints nem execução com os headers reais do edge Cloudflare.

## Implementação 07 — integração do motor natal

Ambiente: Node v26.14.0, npm 11.21.3. `tests/astral/natal-calculation.test.js` injeta os módulos reais e lê registros do snapshot GeoNames local; Fetch é substituído por adaptador de arquivos em memória.

- 10 testes integrados cobrem Santos/Brasil, Nova York/EUA, local manual Kathmandu (UTC+05:45), horário de verão histórico brasileiro de 2018, horário desconhecido com possível transição Peixes/Áries, horário duplicado de Nova York com dois cálculos UTC, hora inexistente, data/hora inválidas, cidade inexistente, coordenadas manuais inválidas, determinismo e falha centralizada sem detalhe sensível.
- Em horário desconhecido, os corpos Sol/Lua ficam incertos com longitude nula e signos possíveis; ascendente indisponível. Horário ambíguo retorna resultados por opção e não escolhe uma delas.
- Teste de falha injeta exceção contendo texto privado; a resposta não expõe esse texto. Nenhum dado é enviado pela suíte a serviços externos.
- Suíte cumulativa `npm run test:astral`: 52/52 testes aprovados após esta implementação.

## Implementação 06 — ascendente tropical

Ambiente: Node v26.14.0, npm 11.21.3, Astronomy Engine 2.1.19.

- `npm run test:astral` após a etapa 06: 42 testes passaram; 9 cobrem diretamente o ascendente.
- Casos: conjunto dos 12 signos em amostras de dez minutos no equador; latitudes norte/sul/equador; longitudes orientais/ocidentais; verificação de quadrantes contra forma escalar `atan2` publicada; mudança de signo com o tempo; polo e aviso polar; entrada UTC e coordenadas inválidas; horário desconhecido; conversão para UTC no DST brasileiro de 2018 e após seu fim em 2019.
- Cinco combinações de localidade em `2024-06-21T12:00Z` comparam o produto vetorial à fórmula escalar e têm diferença inferior a `1e−10°`.
- Astro.com publica fórmula técnica usada para verificação algébrica. Não foi obtido output de chart direto do Astro.com nem do Astro-Seek neste ambiente (fluxo de perfil/sessão e HTTP 403, respectivamente); nenhuma saída foi inventada. Comparação direta ainda pendente.
- Não foram realizados testes de navegador ou integração da rota.

## Implementação 05 — motor de posições do Sol e da Lua

Ambiente: Node v26.14.0, npm 11.21.3, Astronomy Engine 2.1.19.

- `npm run test:astral` após a etapa 05: 33 testes passaram; 11 cobrem diretamente posições/classificação zodiacal e 22 cobrem dependências, catálogo e fusos das etapas anteriores.
- Cobertura nova: 12 signos, elementos/modalidades, limites exatos de 30°, longitude imediatamente inferior ao limite, normalização negativa/maior que 360°, longitudes Solar e lunar, comparação pontual com Horizons, cruzamento 359°→0°, ingresso solar, mudança lunar, horário desconhecido, bisseção e entradas UTC inválidas.
- Comparação registrada em `CALCULOS.md`: JPL Horizons DE441, geocentro, quantidade 31, 2024-03-20T03:06:00Z. Diferenças observadas de aproximadamente 0,000014° Sol e 0,000442° Lua. Isso documenta dois pontos e não certifica precisão geral de 0,05°.
- Serviços exigem Astronomy Engine local injetado, não fazem chamadas de rede. A transição do Sol foi localizada em torno de 2024-03-20T03:06:24Z, inclusive atravessando a descontinuidade numérica 360°/0°; a Lua mudou de Virgem para Libra em 2024-01-03.
- Nenhum teste de navegador ou integração de página foi executado; este incremento entrega módulo independente e o inclui na allowlist do build.

## Implementação 04 — conversão histórica de fusos

Moment Timezone 0.6.6, TZDB 2026f. Os testes cobrem Brasil em horário de verão de 2018 e após o encerramento em 2019, offsets positivos/negativos e fracionários, offset histórico com segundos, cruzamento de data/ano, horários inexistente e ambíguo, datas inválidas, bissexto, faixa 1900–2400, aviso pré-1970, dias de 23h/25h, data civil apagada, zona inválida e ausência da biblioteca injetada.

## Implementação 03 — catálogo de cidades

Snapshot GeoNames de 16/12/2026: 70.235 localidades em 245 códigos territoriais, incluindo 4.423 no Brasil. Testes incluem Santos, cidade internacional, acentos, caixa, homônimos, busca sem resultado, validação manual, integridade de todos os registros, cache/carregamento por país e falha HTTP.

## Verificações anteriores

- `npm audit` reportou zero vulnerabilidades conhecidas na árvore instalada na etapa anterior.
- O build usa allowlist e exclui documentação, testes, fontes e `node_modules/` da saída publicada.
- As etapas anteriores à Implementação 08 não tinham página integrada nem validação de navegador; o smoke test atual está documentado acima.
# Implementação 08 — formulário e página

Verificações: `node --check` nos módulos de UI, seletor, serviço de cidades e servidor local; `npm run test:astral` (52/52); build isolado em `backups/astral-impl08-final-v2` (375 arquivos). Verificada a ausência de `docs/mimo-astral/`, `tests/` e `node_modules/` no build.

Chrome headless, servido por `scripts/serve-pages-local.mjs` contra a saída do build em `http://127.0.0.1:8788/mimo-astral/`: formulário obrigatório sem dados exibiu erros; a opção de horário desconhecido desabilitou o campo de hora; seleção local de Santos (GeoNames ID 3449433) com 15/06/1990 12:00 produziu UTC `1990-06-15T15:00:00Z`, offset `-03:00`, Sol 84,24887°/Gêmeos, Lua 347,03130°/Peixes e ascendente 169,63433°/Virgem. Com horário desconhecido em 20/03/2024 foram mostrados estados incertos para Sol/Lua e ascendente indisponível. Limpar apagou campos e resultados. Nenhum erro funcional no fluxo executado.

O build automatizado validou referências e allowlist; a sessão headless serviu o diretório estático local e não reproduziu os headers reais do edge Cloudflare. Breakpoints visuais foram revisados por CSS responsivo, sem captura de teste visual.

Chrome headless valida comportamento DOM, não contraste por leitor de tela nem composição visual em dispositivos físicos.

## Implementação 14 — capa, navegador e regressão

- `npm run test:astral`: 114/114 aprovados, incluindo a validação do manifesto com SVG.
- `npm audit`: 0 vulnerabilidades conhecidas reportadas.
- `node scripts/build-pages.mjs --out-dir backups/astral-implementation-14-final-3`: 410 arquivos allowlisted aprovados; documentação, evidências, mockups, scripts, testes e `node_modules` permanecem fora do build.
- `node scripts/qa/capture-astral-implementation-14.mjs`: Chrome headless em 320×800, 360×800, 390×844, 768×1024, 1024×768, 1280×800 e 1440×900. Sem overflow horizontal, imagens quebradas ou erros JavaScript/console; fontes locais carregadas. Capturas e JSON em `evidencias/implementacao-14/`.
- No mesmo Chrome, foco do link de salto via teclado; CTA altera hash para `#calculadora`; formulário com dados fictícios (21/06/2000, 12:00, coordenadas manuais −23,55/−46,63, `America/Sao_Paulo`) completou e renderizou Sol, Lua e Ascendente.
- `npm run qa:shop:campaign-browser -- http://127.0.0.1:8789/scripts/qa/campaign-browser-check.php`: **falhou** para fixture de uma campanha (“O carrossel não concluiu a renderização para 1 campanha(s)”), problema já reproduzido em `main` e documentado nas auditorias 11–13. Nenhum arquivo comercial foi modificado nesta etapa.
- Sem revisão de leitor de tela, validação de headers no edge ou aprovação visual da responsável; nenhuma merge/deploy foi feita.

## Implementação 15 — calculadora no Chrome

- `node scripts/qa/capture-astral-implementation-15.mjs`: browser headless exercitou formulário vazio, erro de obrigatório, busca local Santos/Brasil, seleção da sugestão `Santos — São Paulo, Brasil`, cálculo conhecido, reset/novo cálculo, horário desconhecido, busca/resultado ambíguo em New York, horário inexistente de Santos em 2018, localização manual e incerteza solar perto de uma divisa.
- Cálculo de referência já registrado para Santos, 15/06/1990 12:00: instância UTC `1990-06-15T15:00:00.000Z`; resultado visível Gêmeos, Peixes e Virgem, com graus internos 24,2489°, 17,0313° e 19,6343°. Mantém o baseline documentado da Implementação 08.
- As duas opções do horário de New York em 07/11/2021 01:30 apareceram separadas (`05:30Z` e `06:30Z`); nenhuma foi selecionada. O caso inexistente BR foi interrompido com erro, sem resultado. No desconhecido, Sol/Lua aparecem incertos e Ascendente indisponível.
- Entrada manual `−23,55`, `−46,63`, `America/Sao_Paulo` calculou a data sintética 20/06/2024 17:51 e apresentou a incerteza esperada para o Sol, com Gêmeos/Câncer possíveis.
- Chrome confirmou labels/seções, sequência de foco via teclado, visibilidade da mensagem de hora desconhecida, reset, sem overflow em 1440×900, 1280×800, 768×1024, 390×844 e 320×844, zero erros JavaScript e somente recursos locais/ícones `data:` nativos.
- Privacidade no browser: `document.cookie` vazio; `localStorage.length` e `sessionStorage.length` iguais a zero. A página não enviou requisições a terceiros.
- Capturas e `validacao-browser.json` ficam em `evidencias/implementacao-15/`, fora do build público.
