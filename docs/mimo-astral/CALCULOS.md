# Metodologia de cálculos

## Implementação 12 — incerteza da hora e das divisas

A entrada `HH:mm` representa resolução de minuto no formulário. Para o Ascendente, calculamos a geometria a −30 s e +30 s do UTC central. Signos diferentes nas extremidades significam que o minuto cruza um ingresso; nessa condição não se escolhe signo/grau e ambos ficam em `possibleSigns`. Isso modela a precisão oferecida pelo controle, não uma margem geral de erro da efeméride. A API aceita declarar `timeResolutionSeconds` entre 0 e 3600; o serviço natal usa 60 segundos.

A banda Sol/Lua de 0,0011° foi mantida por ser ligeiramente maior que a máxima diferença angular observada (0,001022893°) no conjunto anterior de 50 comparações JPL. A banda é empírica, não um limite certificado, e as amostras lunares próximas a ingressos ainda são escassas. Não confundir essa banda observacional com a incerteza temporal do Ascendente.

## Auditoria independente — Implementacao 11

Foram comparados 25 instantes UTC sintéticos (1972–2026) para cada corpo, Sol e Lua, com 50 respostas NASA/JPL Horizons DE441, geocêntricas, quantity 31, longitude aparente eclíptica da data. Maior diferença observada: Sol 0,000287983 graus; Lua 0,001022893 graus. Todas ficaram abaixo da meta amostral de 0,05 grau. A amostra não comprova precisão geral. Fixture, parâmetros, longitudes, diferenças e classificações estão no relatório de auditoria.

O ponto Solar 2024-06-20 20:51 UTC mostrou os motores em lados opostos do limite 90 graus, apesar da diferença de 0,0000288 graus. A API agora retorna signos possíveis dentro de 0,0011 graus do limite. A faixa foi derivada da maior diferença observada na amostra com margem pequena; não é limite matemático e exige revalidação com novas referências.

Ascendente: cinco valores foram comparados à fórmula escalar quadrantal publicada pela Astrodienst/Astro.com, com divergência inferior a 1e-10 graus frente à solução vetorial. Ainda faltam saídas independentes diretas de charts Astro.com/Astro-Seek; a validação externa completa segue pendente.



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

## Posições geocêntricas do Sol e da Lua (Implementação 05)

`js/astral/services/celestial-positions.js` expõe `createCelestialPositionService(engine)`. Em navegador, carregue o bundle local Astronomy Engine antes e injete `globalThis.Astronomy`; em Node, injete o módulo local `astronomy-engine`. Não há serviço externo durante a execução. O serviço aceita instantes ISO 8601 UTC explícitos terminados em `Z`.

Convenção zodiacal: zodíaco tropical, origem no equinócio vernal e coordenadas geocêntricas aparentes na eclíptica/equinócio da data. Longitude é normalizada em `[0, 360)`; a classificação usa `floor(longitude / 30)` sem arredondamento prévio. Graus dentro do signo são `longitude - 30 × índice`. Elementos e modalidades seguem a ordem zodiacal: fogo/terra/ar/água e cardinal/fixa/mutável.

### Funções da biblioteca e transformações

- **Sol:** `Astronomy.SunPosition(Date)`, que a API 2.1.19 documenta como posição aparente geocêntrica na eclíptica verdadeira da data. A implementação corrige o tempo de viagem da luz (equivalente à correção de aberração solar para esse cálculo), precessiona/nutaciona e usa obliquidade verdadeira da data. O resultado `elon` é usado diretamente. Não se usa vetor equatorial J2000 sem transformação.
- **Lua:** `Astronomy.EclipticGeoMoon(Date)`, que retorna coordenadas geocêntricas esféricas eclípticas da Lua. A implementação calcula a posição geocêntrica lunar e transforma a posição ao quadro eclíptico verdadeiro/equinócio da data, aplicando nutação; o campo `lon` é usado. `GeoMoon` sozinho retorna vetor equatorial EQJ/J2000 e não é interpretado diretamente como longitude zodiacal.
- Ambas as funções são geocêntricas: latitude/longitude do local de nascimento não afetam Sol/Lua. Elas serão necessárias para cálculos topocêntricos futuros, como o ascendente, fora desta implementação.

### Horário desconhecido

`getPossibleSignsForLocalDay(body, dayIntervals)` recebe diretamente `intervals` do conversor histórico de fuso (intervalos semiabertos UTC). Não escolhe meio-dia. Amostra o Sol a cada 30 minutos e a Lua a cada 20 minutos; desembrulha a diferença angular mais curta entre amostras, de modo que 359°→0° é uma progressão contínua. Ao detectar cruzamento de múltiplos de 30°, localiza cada limite por bisseção até uma janela de aproximadamente 1 segundo e mede o signo em ambos os lados. Retorna `possibleSigns`, transições e `uncertain-sign-transition` quando há mais de um signo. Também aceita intervalos UTC descontínuos. A amostragem é apropriada à velocidade angular máxima desses corpos para limites de signo, mas não constitui prova matemática de que toda oscilação extremamente curta seria encontrada; refinamentos futuros podem comparar intervalos adaptativos.

### Comparação independente — JPL Horizons

Referência obtida na API JPL Horizons (DE441), `EPHEM_TYPE=OBSERVER`, `CENTER=500@399` (geocentro terrestre), `QUANTITIES=31` (`ObsEcLon`), `ANG_FORMAT=DEG`, `CSV_FORMAT=YES`; datas em UTC. O manual define a quantidade 31 como longitude eclíptica da data da posição aparente geocêntrica, incluindo tempo de luz, deflexão gravitacional e aberração estelar. Isso é uma comparação próxima, mas não completamente idêntica ao tratamento de efeitos aparentes de cada função Astronomy Engine; não convertemos essa diferença em precisão universal.

| Corpo e instante UTC | Astronomy Engine 2.1.19 (graus) | Horizons DE441 (graus) | Diferença angular absoluta |
|---|---:|---:|---:|
| Sol — 2024-03-20 03:06:00 | 359.99972349 | 359.9997093 | 0.0000142° |
| Lua — 2024-03-20 03:06:00 | 123.81562213 | 123.8151802 | 0.0004419° |

Nos dois pontos registrados, a diferença fica abaixo da meta inicial de 0,05°. São apenas duas amostras em uma data; não comprovam essa margem para outros séculos, datas, eventos ou todas as posições lunares. Testes comparam esses valores pontuais e datas de ingresso, sem consultar a internet durante a suíte. Fontes: [manual do JPL Horizons — parâmetros e quantidade 31](https://ssd.jpl.nasa.gov/horizons/manual.html), [documentação Astronomy Engine 2.1.19](https://github.com/cosinekitty/astronomy/blob/master/README.md) e implementação distribuída no pacote instalado.

Uma consulta astrológica pode divergir de calculadoras que usam longitude média, eclíptica média, coordenadas J2000, efeméride/versão diferente ou ajustes astrológicos próprios. Nesta implementação nenhum desses quadros é misturado silenciosamente.

## Ascendente tropical (Implementação 06)

`js/astral/services/ascendant.js` exporta `createAscendantService(engine)` e `calculateAscendant({ instantUtc, latitude, longitude, timeKnown })`. A função exige horário conhecido e instante ISO UTC terminado em `Z`. Latitude e longitude são números decimais em graus: latitude norte positiva/sul negativa, longitude leste positiva/oeste negativa. Faixas aceitas: `−90° ≤ φ ≤ +90°` e `−180° ≤ L ≤ +180°`, com polos geográficos exatos (|φ| ≥ 89,999°) recusados porque longitude não define um meridiano local confiável no polo.

### Tempo sideral e obliquidade coerentes

O módulo usa a API instalada Astronomy Engine 2.1.19:

1. `t = Astronomy.MakeTime(Date)` recebe o instante UTC. A biblioteca converte internamente para UT, usado na rotação terrestre, e TT, usado nos modelos de precessão/nutação e obliquidade. O modelo de ΔT é o da versão instalada; não há consulta de DUT1/EOP em runtime.
2. `GAST_h = Astronomy.SiderealTime(t)` retorna Greenwich Apparent Sidereal Time em horas siderais `[0,24)`, relativo ao equinócio verdadeiro da data.
3. `ε = Astronomy.e_tilt(t).tobl` retorna obliquidade verdadeira da eclíptica em graus, incluindo nutação, para a data.
4. Com longitude terrestre `L` em graus positivos a leste, o ângulo sideral local aparente é `θ = normalize(15° × GAST_h + L)`. Não usar longitude oeste com sinal positivo nem somar longitude em horas sem conversão.

Combinar GAST e obliquidade verdadeira mantém o eixo equatorial e o equinócio/eclíptica no quadro da data. O cálculo não usa sidereal médio com obliquidade verdadeira, nem coordenadas J2000 sem precessão.

### Interseção vetorial e escolha do ramo oriental

Todas as componentes vetoriais abaixo são adimensionais e expressas no sistema equatorial verdadeiro da data; trigonometria recebe radianos. Converter `φ`, `θ` e `ε` de graus por `rad = grau × π/180`.

O vetor zenital local (normal unitária ao plano do horizonte) é:

```text
n_h = (cos φ cos θ, cos φ sin θ, sin φ)
```

A normal unitária ao plano eclíptico da data é:

```text
n_e = (0, −sin ε, cos ε)
```

Ela é ortogonal a qualquer ponto eclíptico `r(λ) = (cos λ, sin λ cos ε, sin λ sin ε)`. A direção da linha de interseção entre os planos vem do produto vetorial:

```text
d = n_h × n_e
P = d / ||d||
```

`P` e `−P` são os dois pontos opostos onde horizonte e eclíptica se cruzam. O eixo unitário local para leste no quadro equatorial é `e = (−sin θ, cos θ, 0)`. Escolher `P` quando `P·e > 0`; caso contrário escolher `−P`. Isso resolve os quadrantes via produto vetorial/`atan2` e escolhe o cruzamento oriental, em vez do descendente ocidental. `P·e` próximo de zero não discrimina leste/oeste de modo confiável e retorna erro explícito.

Para transformar o vetor equatorial escolhido de volta à eclíptica da data, inverter a rotação de obliquidade em torno do eixo x:

```text
x_ecl = x_eq
y_ecl = y_eq cos ε + z_eq sin ε
λ_asc = normalize(deg(atan2(y_ecl, x_ecl)))
normalize(a) = ((a mod 360°) + 360°) mod 360°
```

O intervalo final é `[0°,360°)`. Signo é `floor(λ_asc/30°)` sem arredondar antes; o grau dentro do signo é `λ_asc − 30° × índice`. A normalização e `atan2(y,x)` preservam quadrantes e o sinal de longitude geográfica. Refração não participa: o ascendente aqui é a interseção geométrica definida, não um fenômeno de visibilidade atmosférica.

### Degenerações e latitudes extremas

- Se `||n_h × n_e||` for numericamente nulo, os planos são paralelos/quase paralelos e não há solução única confiável.
- Se a projeção leste do ponto for numericamente nula, o cruzamento não tem ramo oriental discriminável.
- Polos |φ| ≥ 89,999° são recusados; a longitude geográfica não ancora um meridiano local único ali.
- Para |φ| > 66,56°, a função retorna resultado com aviso polar. Em latitudes circumpolares, durações de signos podem ser muito curtas e o ascendente pode variar de modo não intuitivo ou descontínuo; a interseção ainda deve passar os critérios geométricos acima.
- `timeKnown: false` sempre retorna `unknown-time`. Data sem horário não autoriza assumir meio-dia.

### Verificação matemática independente e amostras

A implementação vetorial é comparada em teste com a forma escalar `atan2(cos θ, −sin θ cos ε − tan φ sin ε)`, que é a forma de quadrante oriental derivada do cruzamento horizonte/eclíptica. Ela é equivalente à expressão de ascendente e às instruções de resolução de quadrantes publicadas no material técnico do [Astro.com/Astrodienst](https://www.astro.com/swisseph/Table_Arctic_Placidus_readme.pdf) e à derivação astronômica com triângulo PZX de [Kerykeion](https://kerykeion.net/content/learn-astrology/tech-chart-angles). Teste em 2024-06-21T12:00:00Z, Astronomy Engine 2.1.19, mesma GAST/obliquidade para ambos os lados:

| Latitude | Longitude | Ascendente pelo produto vetorial | Fórmula `atan2` | Diferença angular |
|---:|---:|---:|---:|---:|
| +51,5074° | −0,1278° | 180,03394593° (Libra 0,03394593°) | 180,03394593° | < 1e−10° |
| −23,5505° | −46,6333° | 122,32508263° (Leão 2,32508263°) | 122,32508263° | < 1e−10° |
| 0° | 0° | 180,19174551° (Libra 0,19174551°) | 180,19174551° | < 1e−10° |
| +35° | +151,2° | 317,71934272° (Aquário 17,71934272°) | 317,71934272° | < 1e−10° |
| +40° | −74° | 121,53567447° (Leão 1,53567447°) | 121,53567447° | < 1e−10° |

Essa tabela valida equivalência matemática, não é uma leitura direta dos outputs dos sites. A página técnica do Astro.com descreve a fórmula e a necessidade de corrigir quadrantes; a FAQ declara que o hemisfério sul não altera a definição física do ponto oriental ([FAQ Astro.com](https://www.astro.com/faq/fq_fh_calc_e.htm)). Não foi possível obter charts reproduzíveis diretamente: as páginas de cálculo do Astro.com exigem fluxo de perfil/sessão e o endpoint público do Astro-Seek respondeu HTTP 403 ao acesso automatizado. Por isso não registramos graus atribuídos a esses dois sites nem afirmamos comparação direta concluída. Obter e conferir esses charts com mesmos UTC/coordenadas e tropicalidade é pendência antes de certificação externa.

Casos instrumentais desta etapa incluem latitude norte/sul/equador, longitudes leste/oeste, um ciclo que cobre os doze signos, mudança de Libra a Escorpião com avanço de quatro horas, coordenadas polares, UTC inválido e conversões civis em São Paulo no DST histórico de 2018 e após sua extinção em 2019. O resultado polar só é entregue se passar as checagens da interseção; aviso acompanha o valor.

## Orquestração natal (Implementação 07)

`js/astral/core/natal-calculation.js` exporta `createNatalCalculationService({ cityDataService, timeZoneConverter, celestialPositionService, ascendantService })`. A API pública é assíncrona porque a cidade oficial é carregada sob demanda pelo catálogo local: `await service.calculateNatalChart(input)`. Não depende de HTML/DOM nem de interface.

Entrada documentada:

```js
{
  date: '2024-05-15',
  time: '10:30',                 // omitido quando timeUnknown: true
  timeUnknown: false,
  location: { source: 'catalog', countryCode: 'BR', cityId: 3449433 }
  // ou: { source: 'manual', latitude: -23.96, longitude: -46.33,
  //       timeZone: 'America/Sao_Paulo' }
}
```

Uma cidade só é aceita se `cityId` existir no arquivo do `countryCode` escolhido; o serviço não confia em coordenadas de cidade recebidas arbitrariamente do HTML. Entrada manual reutiliza validação IANA e limites geográficos existente. Sequência: valida data/hora/local; carrega e resolve localização; converte o horário civil em UTC via TZDB; calcula posições geocêntricas solar/lunar e ascendente topocêntrico geométrico pelo local; retorna signos, graus, elementos e modalidades.

### Estados e ausência de escolha arbitrária

- `valid`: entrada resolvida e os três componentes foram calculados; `completeness: complete`.
- `uncertain`: horário civil duplicado, horário desconhecido, ressalva histórica do fuso ou resultado parcial; cada componente indica seu próprio status e suas opções/signos possíveis.
- `unavailable`: nenhuma solução astronômica pôde ser entregue com segurança, ou uma exceção interna foi convertida num erro genérico.
- `invalid`: dado de entrada inválido ou horário local inexistente; erros enumerados por código em `errors`, sem normalização silenciosa.

`valid` em cada corpo indica se existe um resultado único. Com horário desconhecido, Sol e Lua retornam `status: uncertain`, longitudes/graus `null` e `possibleSigns` calculados ao longo dos intervalos UTC reais; mesmo quando o signo não muda, não há grau único. Ascendente retorna `unavailable`. Horário duplicado retorna as opções UTC do conversor e posições separadas para cada instante; os campos singulares de longitude permanecem `null`, embora um signo comum possa ser indicado. Nenhuma opção é escolhida silenciosamente.

O objeto também contém `location` resolvida, `time` (UTC, offset/DST ou opções/intervalos), `uncertainties`, `errors` e `limitations`. Campos de nascimento existem apenas na chamada e retorno em memória; o serviço não os guarda, registra em console/log, coloca em URL ou envia para rede. Catálogo é mesmo domínio; cálculos são executados localmente. Exceções são capturadas e substituídas por `CALCULATION_FAILURE` sem incluir mensagem/stack original.
## Integração na interface — Implementação 08

A página não adiciona fórmulas nem troca convenções. Ela valida a data civil e o formato do horário, resolve o registro local escolhido e encaminha `date`, `time`, `timeUnknown` e localização ao `createNatalCalculationService`. UTC, offsets históricos, longitudes, classificação zodiacal e estados continuam sendo responsabilidade dos serviços descritos acima. Estados ambíguos e horários desconhecidos são mostrados como possibilidades/incertezas; a UI não escolhe um instante.

## Interpretações simbólicas — Implementação 09

Os textos em `data/astral/signs/signs.json` são conteúdo editorial autoral inspirado na tradição astrológica. Não alteram longitudes, classificação tropical, conversão UTC ou estado do cálculo; não são diagnósticos, previsões determinísticas ou fatos científicos sobre personalidade. A interface personaliza um bloco somente quando o serviço retorna o corpo como válido e com signo único. Para horário desconhecido ou duplicado, apresenta apenas os signos possíveis e sua incerteza, sem grau nem interpretação personalizada confirmada.
