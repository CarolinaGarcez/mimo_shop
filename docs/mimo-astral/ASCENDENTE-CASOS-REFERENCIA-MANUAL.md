# Roteiro manual — comparação do ascendente

**Casos preparados:** 32.

**Atualização da Implementação 22:** a tabela comparativa independente completa dos 32 casos esta em `RELATORIO-VALIDACAO-EXTERNA-ASCENDENTE.md` e usa Swiss Ephemeris 2.10.04. As colunas de referencia deste roteiro original sao especificas para Astro-Seek; permanecem vazias porque essa interface nao ficou acessivel nesta execucao. “Aguardando” aqui significa Astro-Seek manual pendente, não ausência da comparação independente Swiss documentada no relatorio. Os inputs são sintéticos e os locais/coordenadas vieram do snapshot GeoNames incluído no repositório. A coluna de referência não foi preenchida: não obtivemos saídas externas reproduzíveis. Não trate os resultados do próprio motor como referências.

**Calculadora externa sugerida:** [Astro-Seek Ascendant Calculator](https://horoscopes.astro-seek.com/ascendant-rising-sign-calculator). Usar zodiac tropical e coordenadas exatas. Registre hora e coordenadas aceitas pela ferramenta. Em caso de cidade/horário histórico divergente, use UTC instants abaixo e informe a conversão manual/seleção externa, se disponível.

| # | Caso | Nascimento local | Cidade/região/país | Lat, lon | Fuso | UTC esperado para entrada | Ascendente do motor (graus / signo ou possíveis) | Referência externa (graus / signo) | Diferença angular | Status |
|---:|---|---|---|---|---|---|---|---|---:|---|
| 1 | Signo Áries | 1975-06-20 00:15 | Santos, São Paulo, Brazil | -23.96083, -46.33361 | America/Sao_Paulo | 1975-06-20T03:15:00.000Z | 0.123743° / Áries | **Preencher após consulta** | — | Aguardando |
| 2 | Signo Touro | 1983-06-20 02:28 | São Paulo, São Paulo, Brazil | -23.5475, -46.63611 | America/Sao_Paulo | 1983-06-20T05:28:00.000Z | 30.217596° / Touro | **Preencher após consulta** | — | Aguardando |
| 3 | Signo Gêmeos | 1991-06-20 04:05 | Manaus, Amazonas, Brazil | -3.10194, -60.025 | America/Manaus | 1991-06-20T08:05:00.000Z | 60.292193° / Gêmeos | **Preencher após consulta** | — | Aguardando |
| 4 | Signo Câncer | 1999-06-20 05:42 | Recife, Pernambuco, Brazil | -8.05389, -34.88111 | America/Recife | 1999-06-20T08:42:00.000Z | 90.204415° / Câncer | **Preencher após consulta** | — | Aguardando |
| 5 | Signo Leão | 2007-06-20 08:02 | Rio Branco, Acre, Brazil | -9.97472, -67.81 | America/Rio_Branco | 2007-06-20T13:02:00.000Z | 120.173280° / Leão | **Preencher após consulta** | — | Aguardando |
| 6 | Signo Virgem | 2018-06-20 11:06 | Porto Alegre, Rio Grande do Sul, Brazil | -30.03283, -51.23019 | America/Sao_Paulo | 2018-06-20T14:06:00.000Z | 150.241837° / Virgem | **Preencher após consulta** | — | Aguardando |
| 7 | Signo Libra | 2024-06-20 13:05 | London, England, United Kingdom | 51.50853, -0.12574 | Europe/London | 2024-06-20T12:05:00.000Z | 180.224250° / Libra | **Preencher após consulta** | — | Aguardando |
| 8 | Signo Escorpião | 1988-06-20 15:32 | New York City, New York, United States | 40.71427, -74.00597 | America/New_York | 1988-06-20T19:32:00.000Z | 210.195008° / Escorpião | **Preencher após consulta** | — | Aguardando |
| 9 | Signo Sagitário | 2001-06-19 17:49 | Los Angeles, California, United States | 34.05223, -118.24368 | America/Los_Angeles | 2001-06-20T00:49:00.000Z | 240.109987° / Sagitário | **Preencher após consulta** | — | Aguardando |
| 10 | Signo Capricórnio | 2012-06-20 18:59 | Tokyo, Tokyo, Japan | 35.6895, 139.69171 | Asia/Tokyo | 2012-06-20T09:59:00.000Z | 270.293391° / Capricórnio | **Preencher após consulta** | — | Aguardando |
| 11 | Signo Aquário | 2020-06-20 19:12 | Sydney, New South Wales, Australia | -33.86785, 151.20732 | Australia/Sydney | 2020-06-20T09:12:00.000Z | 300.267524° / Aquário | **Preencher após consulta** | — | Aguardando |
| 12 | Signo Peixes | 1995-06-21 00:50 | Tromsø, Troms, Norway | 69.6489, 18.95508 | Europe/Oslo | 1995-06-20T22:50:00.000Z | 359.154071° / Peixes | **Preencher após consulta** | — | Aguardando |
| 13 | Horário de verão brasileiro histórico | 2018-11-04 01:30 | Santos, São Paulo, Brazil | -23.96083, -46.33361 | America/Sao_Paulo | 2018-11-04T03:30:00.000Z | 128.732241° / Leão | **Preencher após consulta** | — | Aguardando |
| 14 | Brasil após extinção do horário de verão | 2020-02-15 12:00 | São Paulo, São Paulo, Brazil | -23.5475, -46.63611 | America/Sao_Paulo | 2020-02-15T15:00:00.000Z | 48.143785° / Touro | **Preencher após consulta** | — | Aguardando |
| 15 | Brasil fuso amazônico | 1998-08-14 06:20 | Manaus, Amazonas, Brazil | -3.10194, -60.025 | America/Manaus | 1998-08-14T10:20:00.000Z | 144.582903° / Leão | **Preencher após consulta** | — | Aguardando |
| 16 | Brasil região nordeste | 2004-04-10 16:40 | Recife, Pernambuco, Brazil | -8.05389, -34.88111 | America/Recife | 2004-04-10T19:40:00.000Z | 190.991081° / Libra | **Preencher após consulta** | — | Aguardando |
| 17 | Brasil extremo oeste | 1986-09-18 21:10 | Rio Branco, Acre, Brazil | -9.97472, -67.81 | America/Rio_Branco | 1986-09-19T02:10:00.000Z | 51.505822° / Touro | **Preencher após consulta** | — | Aguardando |
| 18 | Hemisfério sul | 1978-12-03 09:15 | Porto Alegre, Rio Grande do Sul, Brazil | -30.03283, -51.23019 | America/Sao_Paulo | 1978-12-03T12:15:00.000Z | 303.847458° / Aquário | **Preencher após consulta** | — | Aguardando |
| 19 | Reino Unido | 1989-01-25 18:05 | London, England, United Kingdom | 51.50853, -0.12574 | Europe/London | 1989-01-25T18:05:00.000Z | 142.211654° / Leão | **Preencher após consulta** | — | Aguardando |
| 20 | Estados Unidos costa leste | 2005-11-12 07:40 | New York City, New York, United States | 40.71427, -74.00597 | America/New_York | 2005-11-12T12:40:00.000Z | 241.200487° / Sagitário | **Preencher após consulta** | — | Aguardando |
| 21 | Estados Unidos costa oeste | 1995-03-21 15:25 | Los Angeles, California, United States | 34.05223, -118.24368 | America/Los_Angeles | 1995-03-21T23:25:00.000Z | 148.180705° / Leão | **Preencher após consulta** | — | Aguardando |
| 22 | Japão fuso positivo | 1990-06-07 23:10 | Tokyo, Tokyo, Japan | 35.6895, 139.69171 | Asia/Tokyo | 1990-06-07T14:10:00.000Z | 326.318165° / Aquário | **Preencher após consulta** | — | Aguardando |
| 23 | Austrália horário de verão | 2016-10-02 03:30 | Sydney, New South Wales, Australia | -33.86785, 151.20732 | Australia/Sydney | 2016-10-01T16:30:00.000Z | 123.604156° / Leão | **Preencher após consulta** | — | Aguardando |
| 24 | Latitude elevada norte | 2022-02-13 11:25 | Tromsø, Troms, Norway | 69.6489, 18.95508 | Europe/Oslo | 2022-02-13T10:25:00.000Z | 121.838427° / Leão | **Preencher após consulta** | — | Aguardando |
| 25 | Nova Zelândia | 2001-07-20 05:50 | Auckland, Auckland, New Zealand | -36.84853, 174.76349 | Pacific/Auckland | 2001-07-19T17:50:00.000Z | 90.819319° / Câncer | **Preencher após consulta** | — | Aguardando |
| 26 | Argentina | 1977-08-19 20:40 | Buenos Aires, Buenos Aires F.D., Argentina | -34.61315, -58.37723 | America/Argentina/Buenos_Aires | 1977-08-19T23:40:00.000Z | 355.659369° / Peixes | **Preencher após consulta** | — | Aguardando |
| 27 | Época década 1960 | 1965-06-15 10:00 | London, England, United Kingdom | 51.50853, -0.12574 | Europe/London | 1965-06-15T09:00:00.000Z | 143.721673° / Leão | **Preencher após consulta** | — | Aguardando |
| 28 | Época década 1970 | 1976-09-11 14:10 | New York City, New York, United States | 40.71427, -74.00597 | America/New_York | 1976-09-11T18:10:00.000Z | 258.943260° / Sagitário | **Preencher após consulta** | — | Aguardando |
| 29 | Época década 1980 | 1984-01-08 08:00 | Tokyo, Tokyo, Japan | 35.6895, 139.69171 | Asia/Tokyo | 1984-01-07T23:00:00.000Z | 304.643559° / Aquário | **Preencher após consulta** | — | Aguardando |
| 30 | Época década 1990 | 1997-04-17 19:30 | Sydney, New South Wales, Australia | -33.86785, 151.20732 | Australia/Sydney | 1997-04-17T09:30:00.000Z | 246.347987° / Sagitário | **Preencher após consulta** | — | Aguardando |
| 31 | Transição do ascendente em minuto de entrada | 2024-01-08 04:51 | Referência geográfica em coordenadas, Equador, — | 0, 0 | Etc/UTC | 2024-01-08T04:51:00.000Z | 269.999988° / incerto: Sagitário/Capricórnio | **Preencher após consulta** | — | Aguardando |
| 32 | Proximidade de transição com resolução de minuto | 2024-06-20 17:51 | Santos, São Paulo, Brazil | -23.96083, -46.33361 | America/Sao_Paulo | 2024-06-20T20:51:00.000Z | 276.422723° / Capricórnio | **Preencher após consulta** | — | Aguardando |

## Procedimento de conferência

1. Abrir a calculadora externa e selecionar zodíaco tropical (não sideral).
2. Usar cada data e horário de nascimento e confirmar o UTC esperado. Em casos ambíguos, lançar cada instante UTC separadamente se a ferramenta não permitir fixar a opção.
3. Informar latitude/longitude exatamente como na tabela; registrar os valores efetivamente usados pela ferramenta.
4. Copiar longitude do Ascendente, signo, URL e data da consulta. Não usar arredondamento do desenho do mapa quando houver tabela numérica.
5. Calcular diferença circular: `abs(((obtido − esperado + 540) mod 360) − 180)`. Comparar signo antes de arredondar longitude.
6. Se houver divergência, verificar primeiro UTC, offset/DST, coordenadas, tropical/sideral, instante juliano, obliquidade e se a ferramenta apresenta coordenadas/aparência da data.
7. Marcar aprovado somente após registro observável para cada caso. Casos sem output ficam bloqueados, nunca presumidos.

O arquivo JSON contém cada entrada, saída do motor e colunas `expected`/diferença nulas até existir evidência externa. Para casos ambíguos e ingressos, mantenha todos os UTC/possíveis; não escolha um resultado.

## Resultado atualizado — Implementação 22

Este roteiro foi originalmente preparado para comparação manual em Astro-Seek. A comparação geométrica independente foi concluída dentro do escopo testado por meio do Swiss Ephemeris 2.10.04: os 32 casos originais e três comparações numéricas suplementares estão tabulados em RELATORIO-VALIDACAO-EXTERNA-ASCENDENTE.md, junto dos parâmetros e resultados originais. A diferença angular máxima foi 0,002147°, abaixo da tolerância de 0,01°; os signos definidos concordaram.

A ausência de saídas Astro-Seek continua registrada como comparação complementar futura, não como ausência de validação independente nem bloqueio isolado. O caso 31 permanece marcado incerto pelo Mimo devido à janela de um minuto que cruza uma divisa, apesar da concordância no instante central. Horários locais inexistentes/desconhecidos não recebem resultado Swiss inventado. Entradas são sintéticas; não foram usados dados pessoais reais.
