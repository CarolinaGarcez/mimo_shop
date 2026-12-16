# Relatório de auditoria — Implementação 11

**Data:** 16/12/2026  
**Branch auditada:** `feature/calculadora-astral`  
**Comparação inicial:** 10 commits à frente de `main` e `origin/main`, sem divergência entre essas bases. No início, a única alteração local era o diretório não rastreado `docs/auditoria/`, preservado sem alterações.  
**Dados de nascimento:** todos os exemplos deste relatório são instantes sintéticos; não representam pessoas.

## Resumo

A suíte astral passou com **109/109 testes**. O build isolado validou 390 arquivos allowlisted mais 10 páginas dinâmicas de produtos (400 arquivos no artefato final), sem documentação, testes ou `node_modules`. A comparação independente do Sol e da Lua usa 50 pontos fixados do NASA/JPL Horizons DE441 e está detalhada abaixo. O ascendente continua aprovado com ressalva porque foi verificado contra a fórmula publicada pelo Astro.com, mas não há uma comparação direta reproduzível de mapas Astro.com/Astro-Seek.

Uma divergência de classificação solar foi encontrada no ingresso de 20/06/2024 20:51 UTC: Horizons fica em 89,9999893° (Gêmeos) e Astronomy Engine em 90,0000181° (Câncer), diferença angular de 0,0000288°. Foi adicionada uma faixa cautelar de 0,0011° ao redor dos limites. Nessas proximidades o motor devolve os signos adjacentes como possíveis, sem grau nem interpretação confirmados. A guarda foi verificada nos testes da API e da integração natal; o navegador exercitou o fluxo geral, mas a mensagem de incerteza da faixa limítrofe não foi revalidada após o ajuste final da interface.

## Referência astronômica independente

Fonte: [NASA/JPL Horizons API](https://ssd.jpl.nasa.gov/api/horizons.api) e [documentação oficial dos parâmetros](https://ssd-api.jpl.nasa.gov/doc/horizons.html). O conjunto de respostas está versionado em `tests/astral/fixtures/jpl-horizons-reference.json` e a comparação é reproduzida por `tests/astral/astronomical-audit.test.js` sem chamadas de rede durante os testes.

- 25 instantes UTC entre 1972 e 2026, incluindo equinócios/solstícios, datas bissextas, horários próximos a ingressos, horário brasileiro histórico e mudanças de data civil.
- Cada instante usa duas efemérides: Sol (`COMMAND=10`) e Lua (`COMMAND=301`), totalizando 50 comparações.
- Configuração: DE441, `EPHEM_TYPE=OBSERVER`, centro geocêntrico `500@399`, quantidade 31 (longitude/latitude eclípticas aparentes da data), tempo UT, posição sem refração atmosférica, longitude em graus e precisão extra.
- O Astronomy Engine usa `SunPosition(date).elon` e `EclipticGeoMoon(date).lon`. A diferença angular é circular: `abs(((A − B + 540) mod 360) − 180)`.
- Limite de aceitação angular solicitado: 0,05°. Nenhum dos 50 pontos excedeu esse limite. Isto valida somente esta amostra, não certifica todas as datas/convenções.

| Corpo | Amostras | Diferença média | Diferença máxima | Amostras na faixa cautelar |
|---|---:|---:|---:|---:|
| Sol | 25 | 0.000125302° | 0.000287983° | 10 |
| Lua | 25 | 0.000352959° | 0.001022893° | 0 |

Antes da faixa cautelar, a amostra apresentou 1 divergência(s) de signo contra a classificação direta da longitude JPL. Após a guarda, houve 0 divergência(s) entre classificações ainda apresentadas como confirmadas; o signo JPL ficou entre as possibilidades em todas as amostras cautelares (0 falha(s)). A faixa é uma salvaguarda empírica baseada nesta amostra, não um limite matemático geral do modelo.

| Corpo | Instante UTC fictício | Esperado (JPL longitude / signo) | Obtido (Astronomy Engine longitude / classificação) | Diferença angular | Status |
|---|---|---|---|---:|---|
| Sol | 1972-03-20T03:00:00.000Z | 359.6126629° / Peixes | 359.6129509° / Peixes | 0.0002880° | Aprovado |
| Sol | 1976-06-21T12:00:00.000Z | 90.2225207° / Câncer | 90.2227646° / Câncer | 0.0002439° | Aprovado |
| Sol | 1980-09-22T15:00:00.000Z | 179.7494700° / Virgem | 179.7496433° / Virgem | 0.0001733° | Aprovado |
| Sol | 1984-02-29T12:00:00.000Z | 340.0933367° / Peixes | 340.0934598° / Peixes | 0.0001231° | Aprovado |
| Sol | 1988-12-21T00:00:00.000Z | 269.3439557° / Sagitário | 269.3437396° / Sagitário | 0.0002161° | Aprovado |
| Sol | 1992-03-20T08:00:00.000Z | 359.9668563° / Peixes | 359.9667942° / Peixes | 0.0000621° | Aprovado |
| Sol | 1996-09-22T20:00:00.000Z | 180.0814669° / Libra | 180.0812802° / Libra | 0.0001867° | Aprovado |
| Sol | 2000-01-01T00:00:00.000Z | 279.8592049° / Capricórnio | 279.8589384° / Capricórnio | 0.0002665° | Aprovado |
| Sol | 2000-06-21T01:00:00.000Z | 89.9683858° / Gêmeos | 89.9684305° / Gêmeos | 0.0000447° | Aprovado |
| Sol | 2004-02-29T12:00:00.000Z | 340.2407743° / Peixes | 340.2409489° / Peixes | 0.0001746° | Aprovado |
| Sol | 2008-12-21T12:00:00.000Z | 269.9973278° / Sagitário | 269.9972458° / Sagitário | 0.0000820° | Aprovado |
| Sol | 2012-03-20T05:14:00.000Z | 359.9996916° / Peixes | 359.9998215° / incerto: Peixes/Áries | 0.0001299° | Aprovado com ressalva |
| Sol | 2016-06-20T22:34:00.000Z | 89.9998652° / Gêmeos | 89.9998528° / incerto: Gêmeos/Câncer | 0.0000124° | Aprovado com ressalva |
| Sol | 2018-11-04T03:30:00.000Z | 221.6554902° / Escorpião | 221.6557554° / Escorpião | 0.0002652° | Aprovado |
| Sol | 2019-12-22T04:19:00.000Z | 269.9996793° / Sagitário | 269.9996156° / incerto: Sagitário/Capricórnio | 0.0000637° | Aprovado com ressalva |
| Sol | 2020-02-29T12:00:00.000Z | 340.3636757° / Peixes | 340.3635631° / Peixes | 0.0001126° | Aprovado |
| Sol | 2021-11-07T05:30:00.000Z | 225.0217627° / Escorpião | 225.0216833° / Escorpião | 0.0000794° | Aprovado |
| Sol | 2022-06-21T09:14:00.000Z | 90.0000855° / Câncer | 90.0001616° / incerto: Gêmeos/Câncer | 0.0000761° | Aprovado com ressalva |
| Sol | 2023-03-20T21:24:00.000Z | 359.9996820° / Peixes | 359.9997265° / incerto: Peixes/Áries | 0.0000445° | Aprovado com ressalva |
| Sol | 2024-03-20T03:06:00.000Z | 359.9997093° / Peixes | 359.9997235° / incerto: Peixes/Áries | 0.0000142° | Aprovado com ressalva |
| Sol | 2024-06-20T20:51:00.000Z | 89.9999893° / Gêmeos | 90.0000181° / incerto: Gêmeos/Câncer | 0.0000288° | Aprovado com ressalva |
| Sol | 2024-12-21T09:21:00.000Z | 270.0002913° / Capricórnio | 270.0004870° / incerto: Sagitário/Capricórnio | 0.0001957° | Aprovado com ressalva |
| Sol | 2025-03-20T09:01:00.000Z | 359.9996543° / Peixes | 359.9996923° / incerto: Peixes/Áries | 0.0000380° | Aprovado com ressalva |
| Sol | 2025-09-22T18:19:00.000Z | 179.9997547° / Virgem | 179.9996085° / incerto: Virgem/Libra | 0.0001462° | Aprovado com ressalva |
| Sol | 2026-12-16T12:00:00.000Z | 264.5366032° / Sagitário | 264.5365383° / Sagitário | 0.0000649° | Aprovado |
| Lua | 1972-03-20T03:00:00.000Z | 64.0786133° / Gêmeos | 64.0786186° / Gêmeos | 0.0000053° | Aprovado |
| Lua | 1976-06-21T12:00:00.000Z | 21.4658525° / Áries | 21.4659055° / Áries | 0.0000530° | Aprovado |
| Lua | 1980-09-22T15:00:00.000Z | 333.3873859° / Peixes | 333.3873732° / Peixes | 0.0000127° | Aprovado |
| Lua | 1984-02-29T12:00:00.000Z | 315.4034536° / Aquário | 315.4037124° / Aquário | 0.0002588° | Aprovado |
| Lua | 1988-12-21T00:00:00.000Z | 61.3198742° / Gêmeos | 61.3197469° / Gêmeos | 0.0001273° | Aprovado |
| Lua | 1992-03-20T08:00:00.000Z | 201.0561355° / Libra | 201.0563743° / Libra | 0.0002388° | Aprovado |
| Lua | 1996-09-22T20:00:00.000Z | 301.4201421° / Aquário | 301.4201169° / Aquário | 0.0000252° | Aprovado |
| Lua | 2000-01-01T00:00:00.000Z | 217.2933209° / Escorpião | 217.2933865° / Escorpião | 0.0000656° | Aprovado |
| Lua | 2000-06-21T01:00:00.000Z | 314.5893565° / Aquário | 314.5893324° / Aquário | 0.0000241° | Aprovado |
| Lua | 2004-02-29T12:00:00.000Z | 84.9412630° / Gêmeos | 84.9415293° / Gêmeos | 0.0002663° | Aprovado |
| Lua | 2008-12-21T12:00:00.000Z | 204.0358319° / Libra | 204.0359238° / Libra | 0.0000919° | Aprovado |
| Lua | 2012-03-20T05:14:00.000Z | 332.7103501° / Peixes | 332.7104427° / Peixes | 0.0000926° | Aprovado |
| Lua | 2016-06-20T22:34:00.000Z | 275.6017788° / Capricórnio | 275.6020855° / Capricórnio | 0.0003067° | Aprovado |
| Lua | 2018-11-04T03:30:00.000Z | 176.7824842° / Virgem | 176.7828481° / Virgem | 0.0003639° | Aprovado |
| Lua | 2019-12-22T04:19:00.000Z | 218.9938761° / Escorpião | 218.9941343° / Escorpião | 0.0002582° | Aprovado |
| Lua | 2020-02-29T12:00:00.000Z | 44.1761911° / Touro | 44.1765553° / Touro | 0.0003642° | Aprovado |
| Lua | 2021-11-07T05:30:00.000Z | 257.9087492° / Sagitário | 257.9093958° / Sagitário | 0.0006466° | Aprovado |
| Lua | 2022-06-21T09:14:00.000Z | 3.0794171° / Áries | 3.0801871° / Áries | 0.0007700° | Aprovado |
| Lua | 2023-03-20T21:24:00.000Z | 348.6318679° / Peixes | 348.6322202° / Peixes | 0.0003523° | Aprovado |
| Lua | 2024-03-20T03:06:00.000Z | 123.8151802° / Leão | 123.8156221° / Leão | 0.0004419° | Aprovado |
| Lua | 2024-06-20T20:51:00.000Z | 255.3452804° / Sagitário | 255.3461790° / Sagitário | 0.0008986° | Aprovado |
| Lua | 2024-12-21T09:21:00.000Z | 163.1518290° / Virgem | 163.1526585° / Virgem | 0.0008295° | Aprovado |
| Lua | 2025-03-20T09:01:00.000Z | 246.3528602° / Sagitário | 246.3535452° / Sagitário | 0.0006850° | Aprovado |
| Lua | 2025-09-22T18:19:00.000Z | 190.5414284° / Libra | 190.5420508° / Libra | 0.0006224° | Aprovado |
| Lua | 2026-12-16T12:00:00.000Z | 346.0215277° / Peixes | 346.0225506° / Peixes | 0.0010229° | Aprovado |

## Ascendente

O cálculo geométrico recebeu testes para os doze signos, hemisférios norte/sul, equador, longitudes leste/oeste, mudanças temporais, horário de verão, latitude polar e coordenadas inválidas. Cinco combinações foram comparadas numericamente com a forma escalar de quadrantes publicada no documento técnico do [Astro.com/Astrodienst](https://www.astro.com/swisseph/Table_Arctic_Placidus_readme.pdf#page=10):

`atan2(cos θ, −(sin θ · cos ε + tan φ · sin ε))`, com seleção da interseção oriental.

A diferença vetorial/escalar ficou abaixo de 1e−10° nos cinco casos. Isso verifica a transformação geométrica, mas não substitui comparação de charts Astro.com/Astro-Seek com os mesmos inputs. Tal comparação direta permanece pendente e impede classificar a validação externa completa como aprovada.

## Matriz funcional e técnica

| Área | Classificação | Evidência / ressalva |
|---|---|---|
| Longitudes solares e lunares | Aprovada com ressalvas | 50 comparações JPL, todas ≤0,05°; faixa cautelar protege posições junto a limites. |
| Normalização e classificação zodiacal | Aprovada com ressalvas | Testes de [0,360), limites de 30°, passagem 359°→0°; classificação próxima de divisa retorna dois signos possíveis. |
| Ascendente | Aprovada com ressalvas | Testes geométricos e cinco comparações à fórmula Astro.com; charts externos diretos não obtidos. |
| Fusos IANA, horário de verão e conversão UTC | Aprovada | Testes históricos Brasil/EUA, offsets fracionários, transições, mudança de dia e anos bissextos. |
| Horários inexistentes, duplicados e desconhecidos | Aprovada | Nenhuma normalização silenciosa; opções ambíguas separadas; dias locais de 23/25 h e data pulada testados. |
| Cidades, país, pesquisa e coordenadas manuais | Aprovada com ressalvas | Catálogo local com 245 códigos territoriais/70.235 localidades; testes Brasil, exterior, homônimos, acentos, falhas e fusos. Cobertura externa usa recorte GeoNames `cities5000`. |
| Formulário, validação e resultados | Aprovada com ressalvas | Chrome headless: campos vazios, Santos e horário desconhecido; sem erro JS. A exibição da nova mensagem de incerteza limítrofe requer conferência final no navegador. Auditoria de leitor de tela não realizada. |
| As 12 páginas e navegação de signos | Aprovada | Testes validam 12 rotas/conteúdos/canonicals/links; build valida referências. |
| Privacidade do formulário astral | Aprovada | Browser Network viu apenas arquivos estáticos same-origin e ícones `data:`; URL sem query, cookies vazios e local/session storage com 0 itens. Sem analytics/logs no código astral. |
| Dependências e vulnerabilidades | Aprovada | Astronomy Engine 2.1.19, Moment Timezone 0.6.6/TZDB 2026f e fflate 0.8.4; `npm audit` reportou 0 vulnerabilidades. Licenças em `DEPENDENCIAS.md`. |
| CSP, headers e publicação | Aprovada com ressalvas | Build valida CSP/headers e allowlist. Runtime real Cloudflare não testado; servidor local não aplica `_headers`. |
| Performance e carregamento de cidades | Aprovada com ressalvas | Índice 28,5 KiB; JSON BR 1.000,6 KiB sob demanda; Moment Timezone full-data 718 KiB sem compressão. Sem Lighthouse/medição comprimida. |
| Responsividade e acessibilidade | Aprovada com ressalvas | Sem overflow horizontal em 390×844 e 1440×1000; HTML semântico/labels verificados. Contraste final, leitor de tela e dispositivos físicos pendentes. |
| Regressão da loja | Aprovada com ressalvas | Homepage real renderizou campanha e 10 produtos sem exceção JS; arquivos de homepage, catálogo, scripts da loja, produtos, preços e campanhas não diferem de `main`. O QA auxiliar falhou no fixture de uma campanha e requer diagnóstico. Nenhuma compra foi iniciada. |
| Build e exclusão de conteúdo interno | Aprovada | 390 arquivos allowlisted + 10 páginas de produto; docs/testes/node_modules ausentes. URLs de signos continuam fora do sitemap antes da aprovação de lançamento. |
| Comparação direta de ascendente externo | Não testada | Astro.com/Astro-Seek não forneceram neste ambiente saídas de chart reproduzíveis com parâmetros idênticos. |
| Headers reais Cloudflare e deploy | Bloqueada | Conforme solicitado, sem deploy; CSP/HSTS e redirects do edge não foram observados em produção/preview. |

### Regressão da loja e testes originais

O repositório não tem script `test` da loja em `package.json`; os scripts são `test:astral`, `test:astral:dependencies` e `test:astral:cities`. O auxiliar original `scripts/qa/campaign-browser-check.php` foi executado com PHP 8.4.24 e Chrome headless: passou pelo caso sem campanhas, mas falhou ao renderizar o fixture de uma campanha. A homepage real do build de auditoria renderizou um slide comercial e dez cards de produto sem erro JS. A causa específica do fixture de uma campanha continua pendente.

A comparação `main...feature/calculadora-astral` mostrou diferenças nas pastas/arquivos Astral, dependências, build allowlist/gerador, redirects e proteção de arquivos; não mostrou alterações em `index.html`, `catalogo.html`, `js/main.js`, `js/catalog.js`, `js/campaign-carousel.js`, `data/products.json` ou `data/campaigns.json`. Preços e checkouts continuam validados pelos dados de origem e pelo build; nenhum checkout foi acionado.

## Correções desta auditoria

- Sol/Lua dentro da faixa cautelar de 0,0011° dos limites são apresentados como incertos, sem interpretação confirmada ou grau dentro do signo.
- `scripts/serve-pages-local.mjs` agora serve `/` como `index.html` e resolve rotas sem extensão para arquivos `.html`, para a prévia local da loja e do Astral.
- Nenhuma mudança de layout/identidade visual da loja foi feita.

## Comandos para executar localmente

Na raiz do repositório, em PowerShell:

```powershell
npm ci
npm run test:astral
npm audit
node scripts/build-pages.mjs --out-dir backups/mimo-astral-audit-local
$env:PAGES_ROOT = (Resolve-Path 'backups/mimo-astral-audit-local').Path
node scripts/serve-pages-local.mjs
```

Escolha um diretório novo em `backups/` se o nome já existir. A prévia abre em `http://127.0.0.1:8788/mimo-astral/`; as páginas de signos ficam sob `/mimo-astral/signos/<slug>/`. O servidor local não aplica headers/redirects do edge Cloudflare.

## Limitações e pendências

- Obter e registrar charts Astro.com/Astro-Seek com mesmos inputs/convenções antes de aprovar externamente o ascendente.
- Expandir referências independentes para ingressos, datas anteriores a 1972 e mais amostras lunares; reavaliar a faixa cautelar após atualizações do motor/TZDB.
- Diagnosticar o fixture de uma campanha no QA original da loja, sem alterar campanha comercial.
- Rodar leitor de tela, contraste e tamanhos móveis adicionais após receber identidade visual aprovada.
- Revalidar CSP, headers e redirects no Cloudflare Preview apenas após autorização para preview.
- Manter páginas dos signos fora do sitemap até aprovação do lançamento.

Nenhum merge ou deploy foi realizado. A identidade visual definitiva não começou.
