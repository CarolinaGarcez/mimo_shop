# Metodologia de cálculos

## Conversão civil para UTC (Implementação 04)

`js/astral/services/timezone-conversion.js` exporta `createTimeZoneConverter(momentApi)`. O chamador injeta a instância Moment Timezone carregada do bundle local `vendor/astral/moment-timezone-0.6.6-with-data.min.js`; o módulo não consulta o fuso do dispositivo nem importa pacote remoto. A versão de dados retornada é `2026f`.

Entrada estrita: data `AAAA-MM-DD`, hora `HH:mm` ou `HH:mm:ss`, e nome de zona IANA. Intervalo deliberadamente suportado pelo módulo: **1900–2400**. Fora dele, retorna `unsupported-date-range`, sem extrapolar um offset próprio. O pacote inclui dados além dessa faixa, mas a faixa de API foi fixada de modo conservador.

Para resolver uma hora, o módulo testa cada offset histórico distinto da zona e mantém somente os instantes que, ao serem convertidos de volta pela mesma zona, reproduzem exatamente todos os componentes locais pedidos:

- **1 candidato:** `valid`, `resolved`, um `utc`, offset aplicado, abreviação e indicador DST de Moment.
- **0 candidatos:** `nonexistent-local-time`, inválido, sem offset/UTC estimado. Acontece em lacunas de avanço do relógio.
- **2 ou mais:** `ambiguous-local-time`, a data/hora é civilmente válida mas não está resolvida; `options` lista cada UTC e offset para decisão posterior.
- Entrada malformada, fuso não encontrado ou fora da faixa tem status próprio e não produz opção UTC.

Offsets são informados como valores positivos a leste de UTC, por exemplo `-03:00`, `+05:45`; quando a TZDB histórica traz segundos, o formato os preserva (`+05:41:16`). `isDaylightSaving` vem do classificador sazonal de Moment Timezone. Para calendários locais irregulares, especialmente pré-1970, trate esse booleano como indicação e leia o aviso histórico; a TZDB não é um arquivo civil completo para todo local/época.

## Horário de nascimento desconhecido

`getUtcIntervalsForLocalDay(data, zona)` transforma cada período UTC de offset constante em seu intervalo correspondente à data civil e une intervalos adjacentes. Retorna os intervalos como semiabertos `[startUtc, endUtcExclusive)`, duração em segundos/horas e os limites globais. Não presume dia de 24 horas. Se a mudança política repetir/descontar partes do calendário e produzir intervalos descontínuos, lista cada um. Se uma data civil inteira foi pulada, retorna `nonexistent-local-day` sem UTC inventado. Consumidores devem preferir `intervals`; o envelope start/end não representa lacunas entre intervalos.

## Exemplos reproduzíveis

Com a TZDB 2026f local e testes em Node:

```text
Entrada: 2018-12-15 12:00 America/Sao_Paulo
UTC:     2018-12-15T14:00:00.000Z
Offset:  -02:00 | DST: true | status: valid

Entrada: 2019-12-15 12:00 America/Sao_Paulo
UTC:     2019-12-15T15:00:00.000Z
Offset:  -03:00 | DST: false | status: valid

Entrada ambígua: 2021-11-07 01:30 America/New_York
Opções:  2021-11-07T05:30:00.000Z (-04:00), 2021-11-07T06:30:00.000Z (-05:00)
Status:  ambiguous-local-time; usuário precisa escolher

Entrada inexistente: 2018-11-04 00:30 America/Sao_Paulo
Resultado: nenhum instante; status nonexistent-local-time

Data civil sem hora: 2018-11-04 America/Sao_Paulo
Intervalo: [2018-11-04T03:00:00.000Z, 2018-11-05T02:00:00.000Z) — 23 horas

Data civil sem hora: 2019-02-16 America/Sao_Paulo
Intervalo: [2019-02-16T02:00:00.000Z, 2019-02-17T03:00:00.000Z) — 25 horas
```

Referências independentes: o [Observatório Nacional registra o início do horário de verão brasileiro em 04/11/2018](https://www.gov.br/observatorio/pt-br/assuntos/noticias/horario-verao-novembro); o [Decreto 9.772/2019 encerrou o horário de verão no Brasil](https://www.gov.br/observatorio/pt-br/assuntos/areas-de-atuacao/tempo-e-frequencia/decretos-sobre-o-horario-de-verao-no-brasil). Para a repetição de 01h na volta do relógio dos EUA, ver a regra do [NIST](https://www.nist.gov/pml/time-and-frequency-division/popular-links/daylight-saving-time-dst). Os resultados devem ser mantidos cobertos por testes quando a TZDB for atualizada.

## Limitações históricas

Moment Timezone usa a TZDB IANA 2026f completa, não uma distribuição de dez anos ou 1970–2030. O pacote informa dados desde pelo menos 1900 e regras futuras estendidas; este módulo impõe o intervalo 1900–2400. A IANA alerta que a história pré-1970 pode ser incompleta ou representativa, pois a base prioriza diferenças civis desde 1970. Por isso, entradas anteriores a 1970 retornam aviso; não se promete certeza documental em cada cidade. Dados de locais não suportados, hora civil oficial ou relógios familiares podem requerer confirmação em fonte histórica local.

Fonte sobre cobertura e limitações: [IANA — Time zone database](https://data.iana.org/time-zones/tz-link.html); [documentação Moment Timezone sobre bundles completos e limites](https://momentjs.com/timezone/docs/).

## Próxima validação astronômica

Este módulo só converte hora civil para UTC ou intervalo UTC do dia. Ele não calcula posições, signos ou ascendente. Antes desses cálculos, documentar escalas TT/UTC, efemérides, intervalo e comparação independente.
