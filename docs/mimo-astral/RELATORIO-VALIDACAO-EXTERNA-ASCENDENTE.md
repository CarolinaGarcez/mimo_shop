# Mimo Astral — Validação externa do Ascendente (Implementação 22)

## Resultado executivo

A comparação independente dos 32 casos sintéticos preparados foi executada com Swiss Ephemeris 2.10.04 (programa oficial `swetest64.exe`), sem integrar a dependência ao repositório. Os 32 resultados numéricos ficaram dentro da tolerância previamente fixada de 0,01 grau; todos os signos definidos coincidiram. A maior diferença foi 0,002147 grau (caso 10). O caso 31 e numericamente concordante no instante central, mas o Mimo continua corretamente incerto porque a precisao declarada do horario e de um minuto e a janela atravessa um limite de signo.

Nenhum erro comprovado foi encontrado em conversao/horario, quadrantes, sinais das coordenadas, normalizacao ou classificacao dos 32 casos. Nenhuma formula foi alterada. Casos suplementares cobrem Portugal, uma hora local ambigua (ambos UTC comparados), uma hora inexistente e horario desconhecido. Os dois ultimos nao tem instante UTC referenciavel para calculo externo; a comparacao numerica e, por definicao, nao aplicavel, e a recusa do motor e validada pelos testes existentes.

## Referencia independente e metodologia

Foi usado o Swiss Ephemeris 2.10.04, independente do Astronomy Engine utilizado pelo Mimo. O executavel oficial foi obtido do repositorio [Swiss Ephemeris para Windows](https://github.com/aloistr/swisseph/tree/master/windows/programs), commit `f46b9bed6429494e2e30817694f81a91376e1843`; SHA-256 de `swetest64.exe`: `90c845c0ddeec55c3245e4e46aea3c963e2c1df83105afab12c9c5c24a90921`. Executavel e DLL foram mantidos em pasta temporaria do sistema, nao adicionados ao produto nem ao repositorio. A versao reportada foi 2.10.04.

Cada chamada recebeu a data e hora **UTC ja resolvidas** pelos casos, longitude leste positiva/oeste negativa e latitude geografica. A opcao de casas foi Placidus (`-house lon,lat,P`); o Ascendente como intersecao da ecliptica com o horizonte leste nao depende do restante do sistema de casas. Nao foi ativada opcao sideral, portanto a saida e tropical. A documentacao oficial especifica entrada em UT, sinais de latitude/longitude e referencia no equador/equinocio verdadeiro da data: [Swiss Ephemeris Programmer's Manual, funcoes de casas e Ascendente](https://www.astro.com/swisseph/swephprg.pdf). Isso e geometricamente equivalente a definicao usada pelo Mimo: intersecao oriental da ecliptica e horizonte local.

### Tolerancia, definida antes da avaliacao do lote

A regra de aceitacao usada para a avaliacao formal foi diferenca circular **<= 0,01 grau (36 segundos de arco)** e mesmo signo tropical quando o resultado do Mimo e definido. A saida textual do Swiss arredonda segundos; 0,01 grau e uma margem conservadora para arredondamento numerico e pequenas diferencas de implementacao/modelo de tempo sideral, ainda muito menor que a variacao de Ascendente causada por um minuto de incerteza de horario. Essa e uma tolerancia de comparacao, nao uma alegacao de erro maximo astronomico. A diferenca foi calculada como `abs(((Swiss - Mimo + 540) mod 360) - 180)`.

Transparencia de processo: uma rodada exploratoria dos valores foi executada enquanto o harness era validado; por isso, o criterio nao foi pre-registrado antes de qualquer exposicao aos resultados. A regra de 0,01 grau foi congelada antes da classificacao formal e da redacao dos status, e nao houve ajuste de formula ou valores. Isso reduz o carater cego da avaliacao e deve ser considerado ao interpretar a aprovacao numerica. O lote foi entao reavaliado contra esse criterio fixo.

## Tabela dos 32 casos preparados

| ID | Nascimento local | Cidade/país | Coordenadas (lat, lon) | Fuso IANA | Instante UTC usado | Mimo Astral | Swiss Ephemeris | Diferença angular | Fonte, situação e observações |
|---:|---|---|---:|---|---|---|---|---:|---|
| 01 | 1975-06-20 00:15 | Santos, Brasil | -23.96083, -46.33361 | America/Sao_Paulo | 1975-06-20T03:15:00.000Z | 0.123743° Áries | 0.124739° Áries | 0.000996° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 02 | 1983-06-20 02:28 | Sao Paulo, Brasil | -23.54750, -46.63611 | America/Sao_Paulo | 1983-06-20T05:28:00.000Z | 30.217596° Touro | 30.216952° Touro | 0.000644° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 03 | 1991-06-20 04:05 | Manaus, Brasil | -3.10194, -60.02500 | America/Manaus | 1991-06-20T08:05:00.000Z | 60.292193° Gêmeos | 60.293288° Gêmeos | 0.001095° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 04 | 1999-06-20 05:42 | Recife, Brasil | -8.05389, -34.88111 | America/Recife | 1999-06-20T08:42:00.000Z | 90.204415° Câncer | 90.206478° Câncer | 0.002062° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 05 | 2007-06-20 08:02 | Rio Branco, Brasil | -9.97472, -67.81000 | America/Rio_Branco | 2007-06-20T13:02:00.000Z | 120.173280° Leão | 120.172845° Leão | 0.000435° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 06 | 2018-06-20 11:06 | Porto Alegre, Brasil | -30.03283, -51.23019 | America/Sao_Paulo | 2018-06-20T14:06:00.000Z | 150.241837° Virgem | 150.242341° Virgem | 0.000503° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 07 | 2024-06-20 13:05 | London, Reino Unido | 51.50853, -0.12574 | Europe/London | 2024-06-20T12:05:00.000Z | 180.224250° Libra | 180.224290° Libra | 0.000040° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 08 | 1988-06-20 15:32 | New York, EUA | 40.71427, -74.00597 | America/New_York | 1988-06-20T19:32:00.000Z | 210.195008° Escorpião | 210.195465° Escorpião | 0.000457° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 09 | 2001-06-19 17:49 | Los Angeles, EUA | 34.05223, -118.24368 | America/Los_Angeles | 2001-06-20T00:49:00.000Z | 240.109987° Sagitário | 240.109931° Sagitário | 0.000056° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 10 | 2012-06-20 18:59 | Tokyo, Japao | 35.68950, 139.69171 | Asia/Tokyo | 2012-06-20T09:59:00.000Z | 270.293391° Capricórnio | 270.291244° Capricórnio | 0.002147° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 11 | 2020-06-20 19:12 | Sydney, Australia | -33.86785, 151.20732 | Australia/Sydney | 2020-06-20T09:12:00.000Z | 300.267524° Aquário | 300.266851° Aquário | 0.000673° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 12 | 1995-06-21 00:50 | Tromso, Noruega | 69.64890, 18.95508 | Europe/Oslo | 1995-06-20T22:50:00.000Z | 359.154071° Peixes | 359.154195° Peixes | 0.000124° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 13 | 2018-11-04 01:30 | Santos, Brasil | -23.96083, -46.33361 | America/Sao_Paulo | 2018-11-04T03:30:00.000Z | 128.732241° Leão | 128.732227° Leão | 0.000014° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Transicao de horario de verao brasileiro; UTC 03:30Z confirmado. |
| 14 | 2020-02-15 12:00 | Sao Paulo, Brasil | -23.54750, -46.63611 | America/Sao_Paulo | 2020-02-15T15:00:00.000Z | 48.143785° Touro | 48.143122° Touro | 0.000664° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 15 | 1998-08-14 06:20 | Manaus, Brasil | -3.10194, -60.02500 | America/Manaus | 1998-08-14T10:20:00.000Z | 144.582903° Leão | 144.582421° Leão | 0.000482° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 16 | 2004-04-10 16:40 | Recife, Brasil | -8.05389, -34.88111 | America/Recife | 2004-04-10T19:40:00.000Z | 190.991081° Libra | 190.989058° Libra | 0.002023° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 17 | 1986-09-18 21:10 | Rio Branco, Brasil | -9.97472, -67.81000 | America/Rio_Branco | 1986-09-19T02:10:00.000Z | 51.505822° Touro | 51.505804° Touro | 0.000018° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 18 | 1978-12-03 09:15 | Porto Alegre, Brasil | -30.03283, -51.23019 | America/Sao_Paulo | 1978-12-03T12:15:00.000Z | 303.847458° Aquário | 303.846308° Aquário | 0.001150° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 19 | 1989-01-25 18:05 | London, Reino Unido | 51.50853, -0.12574 | Europe/London | 1989-01-25T18:05:00.000Z | 142.211654° Leão | 142.211219° Leão | 0.000434° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 20 | 2005-11-12 07:40 | New York, EUA | 40.71427, -74.00597 | America/New_York | 2005-11-12T12:40:00.000Z | 241.200487° Sagitário | 241.198371° Sagitário | 0.002116° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 21 | 1995-03-21 15:25 | Los Angeles, EUA | 34.05223, -118.24368 | America/Los_Angeles | 1995-03-21T23:25:00.000Z | 148.180705° Leão | 148.181422° Leão | 0.000717° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 22 | 1990-06-07 23:10 | Tokyo, Japao | 35.68950, 139.69171 | Asia/Tokyo | 1990-06-07T14:10:00.000Z | 326.318165° Aquário | 326.318378° Aquário | 0.000213° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 23 | 2016-10-02 03:30 | Sydney, Australia | -33.86785, 151.20732 | Australia/Sydney | 2016-10-01T16:30:00.000Z | 123.604156° Leão | 123.602745° Leão | 0.001410° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Transicao de horario de verao em Sydney; UTC 16:30Z confirmado. |
| 24 | 2022-02-13 11:25 | Tromso, Noruega | 69.64890, 18.95508 | Europe/Oslo | 2022-02-13T10:25:00.000Z | 121.838427° Leão | 121.838322° Leão | 0.000105° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Latitude elevada (69.64890 N); resultado numerico aceito com aviso de latitude alta. |
| 25 | 2001-07-20 05:50 | Auckland, Nova Zelandia | -36.84853, 174.76349 | Pacific/Auckland | 2001-07-19T17:50:00.000Z | 90.819319° Câncer | 90.819194° Câncer | 0.000126° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 26 | 1977-08-19 20:40 | Buenos Aires, Argentina | -34.61315, -58.37723 | America/Argentina/Buenos_Aires | 1977-08-19T23:40:00.000Z | 355.659369° Peixes | 355.659440° Peixes | 0.000071° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 27 | 1965-06-15 10:00 | London, Reino Unido | 51.50853, -0.12574 | Europe/London | 1965-06-15T09:00:00.000Z | 143.721673° Leão | 143.721679° Leão | 0.000006° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Data de 1965; timezone historico do caso usado sem alterar o UTC preparado. |
| 28 | 1976-09-11 14:10 | New York, EUA | 40.71427, -74.00597 | America/New_York | 1976-09-11T18:10:00.000Z | 258.943260° Sagitário | 258.943233° Sagitário | 0.000027° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 29 | 1984-01-08 08:00 | Tokyo, Japao | 35.68950, 139.69171 | Asia/Tokyo | 1984-01-07T23:00:00.000Z | 304.643559° Aquário | 304.645506° Aquário | 0.001947° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 30 | 1997-04-17 19:30 | Sydney, Australia | -33.86785, 151.20732 | Australia/Sydney | 1997-04-17T09:30:00.000Z | 246.347987° Sagitário | 246.346533° Sagitário | 0.001454° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante; observacao geografica/UTC conforme caso preparado. |
| 31 | 2024-01-08 04:51 | Coordenadas Equador | 0.00000, 0.00000 | Etc/UTC | 2024-01-08T04:51:00.000Z | 269.999988° incerto (Sagitário/Capricórnio) | 269.999990° Sagitário | 0.000002° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Concordante no instante central; incerto no Mimo pela janela de 60 s. |
| 32 | 2024-06-20 17:51 | Santos, Brasil | -23.96083, -46.33361 | America/Sao_Paulo | 2024-06-20T20:51:00.000Z | 276.422723° Capricórnio | 276.422775° Capricórnio | 0.000052° | [Swiss 2.10.04](https://www.astro.com/swisseph/swephprg.pdf); Proximo a transicao de signo; mesmo signo Capricornio. |

## Casos adicionais solicitados

| ID | Nascimento local | Cidade/país | Coordenadas (lat, lon) | Fuso IANA | Instante UTC usado | Mimo Astral | Swiss Ephemeris | Diferença angular | Fonte, situação e observações |
|---:|---|---|---:|---|---|---|---|---:|---|
| 33 | 2024-07-10 12:00 | Lisboa, Portugal | 38.72230, -9.13930 | Europe/Lisbon | 2024-07-10T11:00:00.000Z | 175.732627° Virgem | 175.732500° Virgem | 0.000127° | Swiss Ephemeris; concordante. Horario de verao portugues (WEST, UTC+01) confirmado pelo TZDB local. |
| 34a | 2021-11-07 01:30 (primeira ocorrencia) | New York, EUA | 40.71280, -74.00600 | America/New_York | 2021-11-07T05:30:00.000Z (EDT, UTC-04) | 152.434928° Virgem | 152.434444° Virgem | 0.000484° | Swiss Ephemeris; concordante. Uma das duas conversoes locais validas. |
| 34b | 2021-11-07 01:30 (segunda ocorrencia) | New York, EUA | 40.71280, -74.00600 | America/New_York | 2021-11-07T06:30:00.000Z (EST, UTC-05) | 164.286430° Virgem | 164.285833° Virgem | 0.000597° | Swiss Ephemeris; concordante. Segunda conversao local; nenhuma opcao e escolhida automaticamente pelo conversor. |
| 35 | 2021-03-14 02:30 | New York, EUA | 40.71280, -74.00600 | America/New_York | Nenhum: horario local inexistente | Ascendente nao calculado; validacao interrompida | N/A | N/A | TZDB/Moment marca nonexistent-local-time; Swiss nao recebe instante inventado. Recusa verificada pelos testes de conversao; sem comparacao angular externa possivel. |
| 36 | 2024-06-20 (horario desconhecido) | Santos, Brasil | -23.96083, -46.33361 | America/Sao_Paulo | Intervalo do dia local; nenhum instante pontual escolhido | Ascendente unavailable; Sol/Lua tratados pela janela diaria | N/A | N/A | Hora desconhecida: o Mimo nao inventa instante nem Ascendente. Testes existentes verificam estado unavailable; sem comparacao angular externa possivel. |

**Portugal:** a matriz original nao tinha caso portugues; o caso 33 foi acrescentado para cobrir esse requisito. **Hora ambigua:** o caso 34 foi separado em dois UTCs efetivamente resolvidos. Para horas inexistentes e desconhecidas, nao ha uma coordenada temporal unica que possa ser enviada ao Swiss Ephemeris; esses estados ficam explicitamente sem validacao numerica externa.

## Investigacao das diferencas

- Conversao: os 32 instantes UTC fornecidos no roteiro foram mantidos. Os casos com DST brasileiro e australiano foram recalculados pelo conversor Moment Timezone local nos testes; Portugal e Nova York foram verificados nesta rodada. A hora ambigua produz dois candidatos UTC; a inexistente produz zero.
- Coordenadas: latitudes geograficas, latitude norte positiva/sul negativa, longitude leste positiva/oeste negativa, sem troca ou sinal invertido. Os valores exatos estao na tabela.
- Zodiaco/quadrantes: sem ayanamsha sideral; ambos os calculos selecionam o ponto ecliptico oriental, com normalizacao circular a [0,360). Os signos coincidiram em todos os resultados definidos.
- Siderealidade/obliquidade: Astronomy Engine fornece GAST e obliquidade verdadeira ao Mimo; Swiss Ephemeris usa seu calculo de casas no equador/equinocio verdadeiro da data. Residuos pequenos (maximo 0.002147° nos 32 casos e 0.002147° incluindo os suplementares) sao compativeis com diferencas numericas/modelo. Nenhum sinal de erro de quadrante, longitude ou normalizacao foi observado.
- Limites: caso 31 tem distancia inferior a 0,001 grau do limite 270°. Swiss e o longitude central concordam, mas a janela de resolucao do input cruza o limite; o aviso de incerteza do Mimo foi preservado. O caso 32 tambem foi comparado sem arredondar antes da classificacao.

## Astro.com, Astro-Seek e escopo de conclusao

O Astro-Seek Ascendant Calculator nao ficou acessivel pelo navegador de pesquisa nesta execucao; nao houve tentativa de contornar o bloqueio. Astro.com disponibiliza calculos gratuitos, mas nao foi usado como fonte numerica desta matriz. A referencia numerica usada e a biblioteca independente Swiss Ephemeris, com parametros UTC/coordenadas reproduziveis e saida angular verificavel. Isso valida a geometria para os casos numericos comparados; nao substitui comparacao manual de toda interface comercial nem prova universal de precisao.

## Testes e estado

- `npm run test:astral`: 114 testes; 114 aprovados, 0 falhas, 0 ignorados.
- Casos numericos 1-30 e 32: validados contra Swiss Ephemeris dentro da tolerancia, signo coincidente.
- Caso 31: longitude central concordante; estado geral mantido incerto por resolucao de um minuto.
- Caso 33 Portugal, 34a/34b horarios ambiguos: validados numericamente separadamente.
- Caso 35 hora local inexistente e 36 hora desconhecida: recusa correta verificada pela metodologia/testes; referencia angular externa nao aplicavel.
- Metodologia de calculo nao alterada; nenhum merge ou deploy.

## Consolidação e classificação — encerramento da Implementação 22

**Classificação:** validação geométrica independente do Ascendente concluída dentro do escopo testado.

A comparação formal usou Swiss Ephemeris 2.10.04, fora do produto, sem nova dependência. Os 32 casos sintéticos originais foram comparados, mais três comparações numéricas suplementares: Lisboa (caso 33) e os dois instantes UTC da hora ambígua de Nova York (34a e 34b). Os dois casos sem instante pontual (hora local inexistente e horário desconhecido) permanecem sem diferença angular, como esperado.

O limite circular de aceitação foi fixado em 0,01° antes da classificação formal. A maior diferença angular foi 0,002147° (caso 10). Todos os signos definidos concordaram. O resultado do caso 31 segue incerto no Mimo: o instante central concorda, mas a janela de precisão de um minuto cruza a divisa. Nenhuma fórmula foi alterada e nenhum resultado incerto foi convertido em definido.

A evidência existente neste relatório preserva entradas, coordenadas, instante UTC, longitudes do Mimo e do Swiss, diferenças, observações, parâmetros do swetest, versão e hash do executável. Os links e a tabela original foram mantidos. A reexecução depende do binário citado e do protocolo/documentação registrados; o Swiss Ephemeris não foi instalado no produto nem incluído como dependência.

**Limites da conclusão:** a tolerância é um critério comparativo, não erro máximo universal; a rodada exploratória anterior ao congelamento formal reduz o caráter cego da avaliação; convenções/modelos e arredondamento numérico podem explicar resíduos pequenos. A cobertura vale somente para estes casos e parâmetros. Não constitui certificação científica nem afirma precisão universal. Astro-Seek não forneceu saída reproduzível nesta execução; sua comparação manual passa a ser complementar e futura, não impeditiva isoladamente.

**Suíte:** npm run test:astral — 114 aprovados, zero falhas, zero ignorados. Fórmulas e estados de incerteza preservados.
