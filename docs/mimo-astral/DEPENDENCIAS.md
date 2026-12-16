# Dependências

## Auditoria da Implementação 12

Nenhuma dependência foi adicionada/atualizada e o lockfile permanece intacto. `npm audit` no ambiente da auditoria reportou zero vulnerabilidades. Os motores e TZDB continuam servidos dos arquivos locais versionados; nenhuma CDN foi introduzida.

## Auditoria de dependencias — Implementacao 11

No ambiente Node v26.14.0/npm 11.21.3, `npm ls --depth=0` mostrou as versões fixadas Astronomy Engine 2.1.19, Moment Timezone 0.6.6 e fflate 0.8.4. `npm audit` reportou zero vulnerabilidades na árvore instalada nesta data. Isso é um retrato da verificação de 16/12/2026, não garantia futura; repetir após atualizar o lock. Avisos/licenças permanecem distribuídos e documentados acima.


## Pacotes fixados

A Implementação 09 não adicionou bibliotecas nem serviços externos. Os textos dos signos e o catálogo de produtos são arquivos JSON locais. O catálogo continua sendo servido pela allowlist do build.

| Pacote | Versão | Licença | Dependências de runtime | Uso |
|---|---:|---|---|---|
| `astronomy-engine` | 2.1.19 | MIT | Nenhuma | Cálculos astronômicos em JavaScript. |
| `moment-timezone` | 0.6.6 | MIT | `moment` | Conversão de horários locais e validação da TZDB usada no importador. |
| `moment` | 2.31.0 | MIT | Nenhuma | Dependência transitiva do Moment Timezone. |
| `fflate` | 0.8.4 | MIT | Nenhuma | DevDependency para descompactar os arquivos ZIP oficiais durante a importação; não é enviado ao navegador. |

Versões exatas em `package.json` e `package-lock.json`. Não foram alteradas outras dependências da loja.

## GeoNames e atualizações

O importador usa somente arquivos oficiais do [dump Gazetteer](https://download.geonames.org/export/dump/) e `readme.txt`, sob **Creative Commons Attribution 4.0 (CC BY 4.0)**. O uso comercial é permitido; a atribuição visível a [GeoNames](https://www.geonames.org/) é incluída no seletor de cidades. A fonte fornece dados “as is”, sem garantia de exatidão, atualidade ou completude.

Na geração de 16/12/2026 foram obtidos `BR.zip`, `cities5000.zip`, `countryInfo.txt`, `admin1CodesASCII.txt` e o `readme.txt` oficial do formato. O índice registra URLs, `Last-Modified`, bytes e SHA-256 de cada origem, além da data do snapshot. `scripts/import-geonames-cities.mjs` baixa as fontes oficiais e produz os JSONs; requer `curl` no `PATH` para buscar os arquivos. `npm run data:astral:import -- --offline` reproduz o processamento a partir do cache em `data/astral/source/` (ignorado pelo Git), sem rede. Para atualizar, rode `npm run data:astral:import` com rede disponível, revise a alteração dos dados e do inventário e faça commit somente dos arquivos derivados necessários.

## Cobertura efetiva

O snapshot versionado contém **70.235 localidades em 245 códigos de país/território**, sendo **4.423 no Brasil**, distribuídas em JSON por país. O inventário completo, inclusive quantidade e códigos de todos os países, está em [`CIDADES.md`](CIDADES.md) e em `data/astral/cities/index.json`.

Brasil usa o dump nacional completo filtrado para localidades povoadas (`feature class P`, códigos `PPL*`). Os demais países usam `cities5000.zip` com o mesmo filtro. Assim, a cobertura internacional prioriza localidades acima de 5.000 habitantes e capitais; localidades menores podem faltar fora do Brasil. São povoações cadastradas pelo GeoNames, não uma relação legal de municípios. O código `XK` do Kosovo é um código temporário do GeoNames, não ISO oficial.

Nomes alternativos são os fornecidos no campo `alternatenames` das linhas e `asciiname` quando distinto. A lista pode conter transliterações/variantes automáticas sem rótulo de idioma. O arquivo separado `alternateNamesV2.zip` (196 MB compactado nesta data) não foi incluído.

## Carregamento e privacidade

A página carrega apenas o índice local e, após seleção do país, `data/astral/cities/countries/<ISO>.json`. Pesquisa, sugestões, desambiguação, seleção e entrada manual são executadas no navegador. Não se consulta GeoNames, Nominatim nem outro serviço em runtime e nenhum dado de nascimento é enviado. Os JSONs por país são compactados pelo servidor HTTP quando disponível; o maior arquivo desta geração é reportado individualmente no índice.

## Fusos

A distribuição local Moment Timezone usa todos os dados da TZDB 2026f, e não os bundles de dez anos ou 1970–2030. Os registros GeoNames com fuso vazio ou desconhecido pela TZDB são excluídos (zero neste snapshot). A história pré-1970 pode ser incompleta em certas localidades; a ferramenta também permite coordenadas e fuso informados manualmente, validando limites e reconhecimento IANA.

## Tamanhos e segurança

Os arquivos locais minificados são Astronomy Engine 116.424 B (46.706 B gzip), Moment 2.31.0 60.887 B e Moment Timezone com dados completos 735.209 B (40.302 B gzip). O bundle do Moment Timezone requer o Moment base carregado antes, por isso os dois scripts locais são incluídos no HTML. `fflate` só roda no importador. `npm audit` (16/12/2026) reportou zero vulnerabilidades conhecidas na árvore instalada; repetir após atualizações.

## Swiss Ephemeris

Não instalada nem incorporada. Qualquer adoção futura requer análise específica de suas condições de licenciamento.
