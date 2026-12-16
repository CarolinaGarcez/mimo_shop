# Decisões técnicas

## D01 — Branch de implementação

A branch `feature/calculadora-astral` não existia no clone nem no remoto e foi criada localmente a partir de `feature/mimo-astral`, preservando commits anteriores e arquivos locais não rastreados.

## D02 — Build por allowlist

`public/` é gerada por `scripts/build-pages.mjs`. Documentação, testes, fontes ZIP e `node_modules/` não são copiados. Os arquivos do catálogo local são incluídos explicitamente pelo índice de países.

## D03 — Separação modular

Domínio, serviços, UI, utilitários, dados, estilos e ativos permanecem em módulos/pastas próprios, isolados do código comercial da loja.

## D04 — Astronomy Engine 2.1.19

MIT, sem dependências transitivas. A escolha não aprova metodologia ou precisão de signos/ascendente; isso segue em `CALCULOS.md`.

## D05 — Moment Timezone 0.6.6 com TZDB completa

Fixado junto a Moment 2.31.0. O bundle local completo traz TZDB 2026f. Histórias locais antes de 1970 podem ser incompletas.

## D06 — IANA TZDB embutida

Usar a TZDB entregue pelo Moment Timezone, sem pacote de fusos redundante. Registrar a versão ao atualizar.

## D07 — GeoNames local e atribuído

Usar arquivos oficiais Gazetteer sob CC BY 4.0. Snapshot 2026-12-16: Brasil via `BR.zip` completo de povoações; demais países via `cities5000.zip`; metadados de país e região dos arquivos oficiais. Particionar JSON por país, incluir índice e carregar sob demanda. Atribuição a GeoNames fica visível na UI. Os arquivos fonte ficam no cache local ignorado; o script e os JSONs processados permitem regeneração/revisão.

## D08 — Nomes alternativos sem dump multilíngue completo

Usar `alternatenames` e `asciiname` incluídos no dump dos lugares. Não baixar `alternateNamesV2.zip`, de 196 MB; suas variantes podem ser ruidosas e não são exigidas para esta cobertura básica.

## D09 — Validação local

Busca e seleção ocorrem em memória após buscar JSON estático same-origin. Nunca enviar nascimento ou consulta a uma API geográfica. A entrada manual exige latitude/longitude nos limites e um fuso IANA reconhecido.

## D10 — Sem Swiss Ephemeris

Não instalada. A licença e condições para distribuição comercial exigem análise específica antes de qualquer decisão.

## D11 — Conversor recebe Moment Timezone por injeção

`createTimeZoneConverter(momentApi)` exige explicitamente a instância Moment Timezone. Em navegador, carregar o bundle local primeiro e passar `globalThis.moment`; em Node, importar e injetar `moment-timezone`. Assim, o módulo não usa o fuso do dispositivo nem depende de CDN/bare import que não funciona no site estático sem bundler.

## D12 — Resolver por ida e volta, sem normalização

Enumerar offsets históricos da zona e manter apenas instantes UTC que, convertidos de volta, reproduzem exatamente data/hora local. Zero candidato significa lacuna; múltiplos candidatos são retornados para escolha humana; um candidato resolve de forma única. O parser normalizador do Moment não é usado para decidir validade.

## D13 — Dia local como intervalos UTC semiabertos

Para horário desconhecido, cruzar cada segmento UTC de offset constante com o dia civil. Retornar `[startUtc, endUtcExclusive)` e duração real; suportar dias de 23/25h, datas civis puladas e intervalos descontínuos. Não presumir 24 horas nem inventar offset.

## D14 — Faixa explícita e cautela pré-1970

API aceita anos de 1900 a 2400; fora da faixa retorna unsupported sem candidatos. Antes de 1970 avisa que registros históricos da TZDB podem ser incompletos/representativos. DST é o indicador heurístico de Moment, não uma afirmação documental universal.
