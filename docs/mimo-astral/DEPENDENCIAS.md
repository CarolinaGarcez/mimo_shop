# Dependências

## Pacotes fixados

| Pacote | Versão | Licença | Dependências de runtime | Uso |
|---|---:|---|---|---|
| `astronomy-engine` | 2.1.19 | MIT | Nenhuma | Cálculos astronômicos em JavaScript; pacote oferece módulos para Node e bundle de navegador. |
| `moment-timezone` | 0.6.6 | MIT | `moment` | Conversão de horários locais com TZDB embutida. Projeto em manutenção; a documentação do Moment recomenda considerar alternativas em novos projetos, mas a escolha foi mantida para cumprir o requisito desta implementação. |
| `moment` | 2.31.0 | MIT | Nenhuma | Dependência transitiva única de `moment-timezone`. |

As versões estão exatas em `package.json` e `package-lock.json` (lockfile v3). Nenhuma dependência de build ou da loja foi adicionada. Astronomy Engine não declara requisitos mínimos de Node; Moment Timezone declara `node: *`. Testes executados em Node v26.14.0/npm 11.21.3.

## Navegador e Cloudflare Pages

O Pages serve os arquivos estáticos locais `vendor/astral/astronomy-engine-2.1.19.min.js` e `vendor/astral/moment-timezone-0.6.6-with-data.min.js`. Não há CDN nem solicitação de dados de fusos em runtime. Os avisos MIT estão ao lado dos bundles em `vendor/astral/`. Esses arquivos foram adicionados à allowlist do build; `node_modules/`, fontes, documentação e testes não são copiados.

Tamanhos medidos (bytes, sem gzip / gzip): Astronomy Engine minificado 116.424 / 46.706; Moment Timezone minificado com Moment e todos os dados 735.209 / 40.302. O total transferido gzip desses dois scripts é aproximadamente 87 KB, sem contar HTML/CSS e cabeçalhos.

## Cobertura de fusos

Foi selecionado o bundle completo `moment-timezone-with-data.min.js`; não são usados `10-year-range` nem `1970-2030`. O pacote reporta TZDB `2026f`; a distribuição completa cobre os anos disponíveis no pacote (a documentação informa dados ao menos desde 1900 e regras estendidas para além de 2400). A precisão de eventos locais antes de 1970 não é uniforme para todas as localidades, como ressalta a própria IANA; a versão da base não garante que cada história municipal seja exaustiva. Testes da implementação verificam um offset em 1900 e mudanças de horário de verão de Nova York em 2006/2007.

A TZDB é de domínio público e está distribuída dentro do bundle do Moment Timezone. Não foi adicionada cópia independente da IANA. Registrar atualização de TZDB ao atualizar o pacote.

## GeoNames

GeoNames é fonte de dados, não dependência npm. Dados são gratuitos e uso comercial é permitido sob CC BY; é obrigatória atribuição visível com link/referência a GeoNames. A fonte declara os dados “as is”, sem garantia de exatidão, atualização ou completude. Nenhum dump foi baixado ou incorporado nesta implementação: a cobertura e o tamanho do recorte local precisam ser escolhidos antes de gerar a base de cidades. A aplicação futura não deve chamar os web services GeoNames.

## Vulnerabilidades conhecidas

`npm audit` (16/12/2026) reportou zero vulnerabilidades para a árvore instalada. Isso representa os avisos conhecidos pelo registry naquele momento, não uma garantia futura. As versões recentes do Moment e Moment Timezone corrigem avisos históricos publicados para versões antigas (<0.5.35 do timezone); manter auditorias em atualizações.

## Licenças e fontes

- Astronomy Engine: [MIT e README técnico](https://github.com/cosinekitty/astronomy/tree/v2.1.19).
- Moment Timezone/Moment: [MIT do timezone](https://github.com/moment/moment-timezone/blob/0.6.6/LICENSE) e [MIT do Moment](https://github.com/moment/moment/blob/2.31.0/LICENSE).
- IANA TZDB: [descrição da base e status de domínio público](https://data.iana.org/time-zones/tz-link.html).
- GeoNames: [download e licença CC BY](https://www.geonames.org/export/zip/) e [termos de uso comercial/atribuição](https://www.geonames.org/export).

Swiss Ephemeris não foi instalada nem incorporada. Qualquer análise futura de seus termos deve ser específica antes de adoção.
