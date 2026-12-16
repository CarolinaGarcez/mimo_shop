# Testes

## Implementação 04 — conversão histórica de fusos

Ambiente: Node v26.14.0, npm 11.21.3; Moment Timezone 0.6.6 com TZDB 2026f.

- `npm run test:astral`: 22 testes passaram no total (7 cidades, 2 dependências e 13 conversão de fuso).
- Casos independentes: regras brasileiras de 2018 e o encerramento em 2019 conferidos com o Observatório Nacional/decreto; repetição da hora 01h nos EUA conferida com NIST.
- Casos executados: Brasil em DST, Brasil após o fim do DST, offsets positivo/negativo, UTC+05:45, offset histórico com segundos, cruzamento de data/ano, horário inexistente, horário duplicado com duas opções, data inválida, ano bissexto, faixa 1900–2400, aviso pré-1970, dias locais de 23h/25h, data civil apagada, zona desconhecida e ausência do Moment.
- Evidências de saída estão em `CALCULOS.md`; os asserts verificam instantes UTC e offsets exatos.
- O serviço exige Moment Timezone injetado e o bundle local tem dados completos; nenhum teste depende do fuso atual do sistema.

Os casos de 1900 refletem o registro da TZDB incluída, não validação documental independente daquela localidade. Precisão histórica anterior a 1970 é limitada e avisada.

## Implementação 03 — base de cidades

Snapshot oficial GeoNames de 16/12/2026. Importação online e reprodução offline produziram 70.235 localidades em 245 códigos, incluindo 4.423 no Brasil; nenhum registro foi excluído por coordenada inválida ou fuso não reconhecido.

A suíte abrangente inclui Santos com coordenadas oficiais, cidade internacional, acentos/maiúsculas, homônimos, busca sem resultado, validação de localização manual, integridade de todos os 70.235 registros, carregamento por país/cache e erro HTTP.

## Verificações finais da implementação

- `npm audit`: zero vulnerabilidades conhecidas reportadas na árvore instalada.
- `node scripts/build-pages.mjs`: valida a allowlist e inclui o módulo de fusos local; documentação, testes, fontes e `node_modules/` seguem fora de `public/`.
- A interface modular e o conversor ainda não foram integrados/testados em uma página real no navegador.
