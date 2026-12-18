# Decisões técnicas

## D15 — minuto de nascimento pode cruzar o ingresso do Ascendente

O input web tem passo de um minuto e não solicita segundos. O serviço natal calcula o Ascendente nos extremos ±30 s. Quando os signos diferem, omite classificação singular, grau e interpretação; retorna os signos possíveis e estado incerto. O serviço de baixo nível mantém `timeResolutionSeconds: 0` como padrão para não presumir precisão não declarada. Teste de regressão: 2024-01-08 04:51 UTC, latitude/longitude 0°, cruza Sagitário/Capricórnio.

## D16 — horário inexistente é erro de formulário

O conversor continua recusando o horário histórico/local inexistente. A UI apresenta o erro em `role=alert`, foca o controle de hora e mantém a área de resultados oculta; não trata entradas inválidas como um resultado astral indisponível.

## D13 — incerteza próxima a divisa zodiacal

Uma referência JPL e Astronomy Engine classificaram o Sol em lados opostos de 90 graus num caso de ingresso, com diferença de 0,0000288 graus. A partir da Implementacao 11, posições até 0,0011 graus de um limite são retornadas como incertas e sem grau/signo único. A faixa é empírica, relativa à amostra fixa de 50 referências, e não representa limite certificado do motor. Expandir a amostra em auditorias futuras.

## D14 — validação externa e fase visual

Longitudes foram confrontadas com JPL Horizons; ascendente foi confrontado algebricamente com fórmula técnica Astro.com, mas não com charts diretos. A identidade visual permanece bloqueada até aprovação do relatório da Implementacao 11.

## D12 — paginas dos signos e aprovacao de lancamento

As 12 paginas sao HTML estatico gerado por template reutilizavel a partir da base central. Configuracoes individuais de paleta/arte ficam como metadados neutros sem arquivos provisorios. O produto Universo Mistico e resolvido pelo ID existente no catalogo e nao replica preco nem checkout. As paginas fazem parte do build e das rotas locais, mas seus canonical URLs sao temporariamente excluidos do sitemap; inclusao futura exige aprovacao de lancamento.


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

## D15 — Coordenadas aparentes geocêntricas da data

Para o zodíaco tropical usar `Astronomy.SunPosition` e `Astronomy.EclipticGeoMoon` do Astronomy Engine 2.1.19. Ambos entregam longitudes eclípticas geocêntricas referidas à data; não classificar vetor J2000/EQJ diretamente. Sol tem correção de tempo de luz/aberração conforme biblioteca; a Lua converte sua teoria geocêntrica para eclíptica verdadeira da data com nutação. Registrar a diferença para Horizons, que aplica também efeitos aparentes adicionais.

## D16 — Classificação angular sem arredondamento

Normalizar longitude no intervalo `[0, 360)` e classificar por `floor(longitude/30)`. Graus dentro do signo derivam da longitude integral em precisão dupla. Os nomes, elementos e modalidades são metadados estáticos, não resultados simulados.

## D17 — Signos possíveis com hora desconhecida

Consumir os intervalos UTC reais do dia local produzidos pelo serviço de fuso. Amostragem de 30 minutos para Sol e 20 para Lua; desembrulhar diferenças angulares para atravessar 0° e localizar limites de 30° por bisseção até cerca de 1 s. Retornar todos os signos amostrados e transições; nunca assumir meio-dia. A precisão temporal de busca é resolução do algoritmo, não alegação sobre precisão absoluta da efeméride.

## D18 — Referência de precisão pontual

Registrar comparação executada com JPL Horizons DE441, geocentro e longitude eclíptica aparente da data. Em 2024-03-20T03:06Z, diferença observada de cerca de 0,000014° para o Sol e 0,000442° para a Lua. Evidência pontual inferior a 0,05°, insuficiente para certificar a meta em geral; convenções de efeitos aparentes têm diferenças.

## D19 — Ascendente por interseção vetorial e quadro da data

Usar GAST de `Astronomy.SiderealTime` (horas) mais longitude geográfica leste (graus), e verdadeira obliquidade `e_tilt(...).tobl` (graus). Formar normais unitárias aos planos do horizonte local e da eclíptica no equatorial da data; a direção do produto vetorial fornece os dois cruzamentos. Selecionar o vetor com projeção positiva no eixo leste local e inverter a transformação equatorial/eclíptica da data para extrair longitude tropical. A formulação é testada contra a forma `atan2` publicada para o ascendente, com todos os quadrantes preservados.

Rejeitar latitude |φ| ≥ 89,999° por ambiguidade do meridiano local polar; rejeitar planos paralelos/quase paralelos ou cruzamento sem lado oriental único. Acima de |66,56°|, retornar aviso sobre cruzamentos rápidos e comportamento polar. O módulo não aplica refração e não retorna ascendente sem horário conhecido.

## D20 — Comparação externa do ascendente ainda não certificada

Astro.com publica fórmula e resolução de quadrantes em tabela técnica de casas, permitindo comparação algébrica. Neste ambiente a página de cálculo do Astro.com não forneceu uma sessão/chart reproduzível e Astro-Seek respondeu HTTP 403 às URLs de cálculo; não fabricar saídas. A comparação direta com resultados de ambos os sites continua pendente e deve preceder a aprovação final de precisão.

## D21 — Ferramenta experimental fora do sitemap até autorização

Manter todas as rotas `/mimo-astral/` fora do sitemap público enquanto não houver aprovação visual e autorização expressa de lançamento. O build local pode conter essas páginas para revisão; isso não constitui publicação. A política principal de privacidade precisa explicar o processamento local da ferramenta antes de qualquer lançamento, sem introduzir links comerciais ou alterações na loja nesta auditoria.
## Decisões — Implementação 08

- A página é um documento HTML standalone, publicado em `/mimo-astral/`; CSS próprio fica sob os seletores `.astral-page` e `.astral-*`, sem carregar os estilos da loja.
- A UI chama exclusivamente `calculateNatalChart` e apresenta os estados do núcleo sem sintetizar dados. O seletor emite `source: catalog` com país/ID para resolução local pelo serviço central.
- Os bundles UMD são servidos localmente. Moment 2.31.0 precisa preceder Moment Timezone 0.6.6 no navegador; scripts inline e CDN não são usados.
- `fetch` global é associado a `globalThis` no construtor do serviço de cidades para compatibilidade entre navegador e Node.
- Data/hora/local só existem em memória durante a sessão; reset e recarga descartam os valores. A API não recebe essas informações por URL e nenhum serviço externo é chamado.
- A rota `/mimo-astral/` é incluída na allowlist e no sitemap gerado; páginas de signos ainda são direcionadas à página 404.

## Decisões — Implementação 09

- `data/astral/signs/signs.json` é a fonte única dos metadados e textos autorais. O gerador cria uma página índice e 12 páginas canônicas estáticas sem arte provisória; após editar a base, regenerar e revisar HTMLs.
- A UI exibe interpretação e frase apenas para componente com `status: valid` e signo único. Em estados incertos, lista todas as possibilidades e pode oferecer leitura geral do signo, mas não mostra graus nem interpretação personalizada.
- O conteúdo usa linguagem possibilística e não determinística; todas as páginas exibem o aviso de entretenimento e ausência de comprovação científica.
- A chamada comercial lê `data/products.json` em runtime local, seleciona somente itens publicados/habilitados que mencionam a coleção e cria link para `/produtos/<id>/`. Não duplicar preço ou URL de checkout.
- Implementação 13: não foram adicionadas bibliotecas nem serviços. O processamento de imagem usa Chromium já instalado e uma rotina Node local; logos são copiadas sem recompressão.
- Implementação 13: `data/astral/assets/manifest.json` é a fonte central dos assets públicos. O gerador de build publica apenas os arquivos ali enumerados e valida sua existência, tamanho e associação aos signos.
- Implementação 13: preservar os arquivos de origem em `mimo-astral/referencias_mimo_astral/`, mantê-los locais e ignorados pelo Git. Não publicar pranchas, mockups ou originais.
- Implementação 13: usar WebP de qualidade 0,98 para fundo, elementos celestes e ilustrações; manter os arquivos fonte em alta resolução e as duas logos fornecidas byte a byte.
- Implementação 13: associar visualmente a arte de trigo a Virgem (o nome original não contém o signo) e manter os caminhos ASCII previstos no catálogo. Os assets entram no catálogo de conteúdo, mas não são renderizados antes da etapa de layout.
- Implementação 13: não recortar a prancha de elementos nem extrair símbolos de mockups. Falta de fontes independentes é registrada para decisão posterior.

## D22 — Validação independente delimitada do Ascendente

A validação geométrica comparativa está concluída dentro do escopo documentado: 32 casos sintéticos originais e três comparações numéricas suplementares confrontados com Swiss Ephemeris 2.10.04. Usar tolerância angular de 0,01°; a maior diferença registrada foi 0,002147°, e todos os signos definidos coincidiram. O software externo foi usado apenas como referência de auditoria, fora do runtime e sem dependência no produto. Não alterar fórmulas com base em diferenças inferiores ao limite aceito.

Essa conclusão não afirma precisão universal, certificação científica ou validação de todos os instantes/localidades. Resultados incertos continuam incertos; hora inexistente/desconhecida não gera instante artificial. Astro-Seek manual fica como confirmação complementar futura, não bloqueante por si só. Parâmetros, observações, versão e saídas originais estão preservados em RELATORIO-VALIDACAO-EXTERNA-ASCENDENTE.md.
