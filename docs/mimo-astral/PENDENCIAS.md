# Pendências

## Implementação 16

- A prancha editorial disponível orienta hierarquia, mas não especifica uma página web responsiva; aprovação visual desta composição continua pendente.
- A validação externa do Ascendente segue obrigatória antes do lançamento, inalterada por esta camada de apresentação.
- Revisão manual com leitor de tela/contraste assistivo não foi substituída pelos testes de teclado e Chrome.
- Artes de compartilhamento continuam reservadas à Implementação 19; os atributos nos cards apenas preparam a estrutura.
- A apresentação de detalhes editoriais é expansível; os cartões individuais ainda não foram submetidos à revisão editorial final.

## Implementação 12 — estado atualizado

- **Pendente/bloqueado:** comparar manualmente o Ascendente nos 32 casos de `ASCENDENTE-CASOS-REFERENCIA-MANUAL.md`. Astro-Seek respondeu HTTP 403 e Astro.com exigiu verificação de navegador; não existem valores externos fabricados. O motor segue com aprovação condicionada.
- **Pendente:** ampliar amostras JPL próximas a ingressos lunares e solares; 0,0011° é banda empírica, não erro máximo garantido.
- **Pendente, preexistente:** isolar a falha do fixture de uma campanha no helper. A mesma falha ocorre em `main`; homepage comercial real renderiza.
- **Pendente:** teste manual com leitor de tela; contraste após identidade visual; headers/redirects reais Cloudflare após preview autorizado.
- **Concluído nesta etapa:** incerteza do Ascendente por resolução de minuto; erro UI de horário inexistente; browser checks de estados incertos, pesquisa e seleção de cidade.

## Pendencias da auditoria — Implementacao 11

- Capturar e comparar charts diretos Astro.com/Astro-Seek com inputs e convenções idênticos para validar ascendente externamente.
- Expandir as 50 referências independentes, especialmente datas anteriores a 1972 e mais posições lunares próximas de divisas; reavaliar a faixa cautelar de signo.
- Diagnosticar falha do fixture de uma campanha no auxiliar `scripts/qa/campaign-browser-check.php`; a campanha real da loja renderizou no navegador.
- Completar auditoria de leitor de tela, contraste e execução de headers/redirects no edge após autorização de preview.
- Revalidar `npm audit` quando dependências forem atualizadas.


- Incluir as URLs dos signos no sitemap somente apos aprovacao do lancamento.
- Definir identidade visual e fornecer as ilustracoes, fundos, elementos graficos e artes sociais finais aprovados.

- Ampliar a validação da meta de 0,05° em múltiplas datas, épocas e faixas lunares; dois pontos JPL registrados ainda não comprovam precisão geral.
- Comparar charts diretos do ascendente com Astro.com e Astro-Seek usando os mesmos instantes UTC e coordenadas; o fluxo de cálculo do Astro.com não foi concluído e Astro-Seek respondeu 403 neste ambiente.
- Ampliar verificações do ascendente em várias épocas e validar tolerância contra outputs externos; equivalência atual com a fórmula publicada não substitui essa comparação.
- Avaliar casos de timezone anteriores a 1970 para localidades com dados históricos escassos.
- A cobertura fora do Brasil usa GeoNames `cities5000`; adicionar recortes menores apenas com critérios de tamanho/desempenho e atribuição mantidos.
- Revisar a qualidade e pertinência dos nomes alternativos automáticos; a lista multilíngue completa `alternateNamesV2.zip` não foi importada.
- Testar em navegador real falhas de carregamento/repetição de cidade, entrada manual, lacuna/ambiguidade histórica e tamanhos móveis; o smoke test headless cobriu formulário, Santos, cálculo conhecido, desconhecido e reset.
- Fazer revisão de acessibilidade com leitor de tela e auditoria de contraste da identidade visual final.
- Revisar amostragem astronômica adaptativa e ampliar referências independentes, mantendo parâmetros/convenções equivalentes.
- Revisar com a responsável editorial o tom das interpretações antes da publicação comercial permanente.
- Confirmar futuramente novos itens da coleção Universo Místico no catálogo; a chamada atual reflete apenas produtos publicados e habilitados já cadastrados.
- Criar e aprovar as 12 ilustrações finais; as páginas usam símbolos textuais enquanto os caminhos esperados permanecem apenas metadados.
- Fornecer identidade visual final e ativos com direitos/licenças documentados.
- Revisar efeitos de CSP/headers no ambiente Cloudflare Pages real após implementação da rota; o build valida configuração, mas o smoke browser usou servidor estático local.
- Revisar privacidade e política pública antes do lançamento.

## Implementação 13 — preparação visual

- [ ] Confirmar a variante de logo a apresentar: os arquivos avulsos fornecidos mostram lótus e selo botânico, enquanto a homepage mockup mostra estrela e raposa; os símbolos do mockup não existem isolados.
- [ ] Receber os elementos independentes de mandala zodiacal, ícone do Ascendente, partículas, estrelas e ornamentos se forem necessários para animação.
- [ ] Receber/aprovar composições de calculadora e mobile. Só há mockups de homepage desktop, página de Aquário, relatório editorial, pôster de Aquário e prancha achatada.
- [ ] Produzir/aprovar artes sociais para os demais signos, quando essa etapa for iniciada.
- [ ] Aplicar layout e animações numa etapa posterior; nesta implementação os assets ficam catalogados e associados, sem alterar a apresentação atual.
- [ ] Manter pendente a referência externa do Ascendente e o teste de campanha preexistente apontados nas auditorias anteriores.

A pendência anterior de criar doze ilustrações foi atendida pelas artes fornecidas e otimizadas nesta etapa; a tarefa atual é definir sua composição no layout futuro.

## Implementação 14 — pendências visuais e gates preservados

- A mandala geométrica SVG foi construída para esta capa, mas não substitui uma eventual arte zodiacal autoral independente; revisar a composição nas capturas e aprovar antes de chamar a apresentação de visualmente final.
- O glifo `ASC` é tipográfico e deliberadamente simples porque não existe ícone oficial isolado de Ascendente.
- A adaptação mobile/tablet é inicial: não há mockup mobile para comparação. Confirmar hierarquia, quebra e densidade visual após revisão da proprietária.
- Teste manual com leitor de tela ainda pendente; contraste do conteúdo funcional deve ser revisto em ambiente assistivo.
- Validação externa do Ascendente continua obrigatória antes do lançamento; nenhuma mudança funcional ou astronômica ocorreu nesta etapa.
- Falha preexistente do fixture de campanha continua documentada na auditoria e não foi alterada.
- Efeitos de cursor, rastro, cintilação, rotação da mandala, flutuação da Lua e transições entre seções estão reservados para Implementação 18.

## Implementação 15 — pendências e limites

- Não há mockup da calculadora; a composição usa a direção visual da capa e precisa de aprovação visual da proprietária.
- O seletor funcional não oferece um botão para escolher um dos dois instantes de um horário ambíguo. Mantém e mostra ambas as opções, sem seleção arbitrária; qualquer novo fluxo de escolha exige decisão funcional própria.
- Leitor de tela e revisão assistiva manual continuam pendentes; testes de teclado, foco, textos de estado e overflow foram automatizados no Chrome.
- A seção de resultados não foi redesenhada. Para manter contraste no tema atual, somente os links da seção tiveram a cor escurecida.
- A falha conhecida do teste de uma campanha permanece; validação externa do Ascendente ainda é obrigatória antes do lançamento.
## Implementação 18

- [ ] Rever visualmente os efeitos em desktop e celular antes da Implementação 19.
- [ ] Validar com leitor de tela; o controle dos efeitos tem rótulo e estado pressionado, mas revisão manual continua pendente.
- [ ] Constelações são WebP rasterizados: a revelação é por opacidade/brilho e não anima estrelas/linhas individualmente.
- [x] Registrar execução do build e capturas reais; 6 dos 114 testes astronômicos falham em validações de assets/conteúdo zodiacal fora do escopo desta etapa.
## Implementação 19

- [ ] Aprovação visual das seis composições antes de encerrar a implementação.
- [ ] Compartilhamento de arquivo depende de `navigator.canShare({ files })`; navegadores incompatíveis recebem download local e instrução para compartilhar manualmente.
- [ ] Não há link oficial nem QR Code na arte até aprovação de lançamento.
- [x] As seis amostras são identificadas como dados sintéticos de QA no relatório; os arquivos de produção não recebem marca d'água de teste.
# Auditoria integrada do refinamento final

- [ ] Revisão e aprovação visual humana das implementações 18/19 e do preview reconstruído em `backups/mimo-astral-preview-16b`.
- [ ] Atualizar a política principal de privacidade para descrever o processamento local de data/hora/local de nascimento, descarte ao recarregar/encerrar, memória local de preferência de efeitos, ausência de analytics próprios e compartilhamento apenas após ação explícita. A restrição da auditoria impede editar a loja nesta etapa.
- [x] Validação geométrica independente concluída na Implementação 22 dentro do escopo registrado; ver seção de encerramento abaixo.
- [ ] Resolver as seis falhas atuais da suíte de assets/conteúdo zodiacal (manifesto, associação/metadata dos assets e HTML/conteúdo publicado) antes da liberação; os arquivos relacionados não mudaram nesta branch em relação à `main`, então as falhas são preexistentes.
- [x] Rodar axe-core atual nas quatro etapas, biblioteca e doze páginas zodiacais: 17 varreduras sem violações. A execução ampliada CV07 de zoom/capturas não terminou nesta rodada.
- [ ] Rever a falha preexistente do carrossel da loja: campanha de fixture não conclui renderização no teste de browser; nenhuma alteração comercial foi feita.
- [ ] Completar a matriz de viewport/zoom em navegador e revisar manualmente o overflow decorativo de ~7 px da mandala em 390 px, embora não haja rolagem horizontal.
- [ ] Após aprovação, revisar rotas, headers, navegação institucional e critérios de publicação; somente então aguardar autorização expressa para lançamento.


## Implementação 20

- Revisão visual humana do preview reconstruído e aprovação da responsável continuam pendentes antes de merge ou deploy.
- Os arquivos de origem duplicados assets/astral/icons/planet-sol.webp e planet-lua.webp permanecem sem referência no manifesto ou build. A remoção física foi bloqueada pela revisão automática do ambiente; o relatório registra a limitação.
- Axe-core 4.14.1 foi obtido temporariamente e executado nesta etapa; zero violações nos 18 cenários, incluindo mobile 390 px e as 12 páginas zodiacais.

## Implementação 23 — gate de encerramento

- [x] Suite Astral, dependências, build local, axe-core, páginas dos 12 signos e estados de compartilhamento verificados.
- [x] Matriz de 100% executada em 9 larguras; mandala sem overflow reproduzível em 390 px.
- [x] Formulário após prontidão em 1920×1080 e 1280×800: autocomplete, validação, cálculo, edição, novo cálculo, preservação dos campos e descarte do resultado anterior registrados em evidência.
- [ ] Realizar teste de zoom real a 200% em navegador gráfico; escala simulada não vale.
- [x] Timeout do fixture diagnosticado como erro de rota e de harness; fixture corrigido e passou em branch e main limpa sem alterações comerciais.
- [ ] Concluir inspeção humana de leitor de tela e dispositivos.
- [ ] Aprovação visual da responsável e autorização explícita de lançamento. Não fazer merge/deploy antes delas.

Relatório: `RELATORIO-FINAL-MIMO-ASTRAL-V1.md`.

## Atualização — encerramento da Implementação 22

- [x] Comparação geométrica independente do Ascendente: 32 casos originais e três comparações numéricas suplementares com Swiss Ephemeris 2.10.04. Maior diferença 0,002147°, dentro da tolerância de 0,01°; signos definidos concordantes.
- [x] Preservados os estados incertos: em especial, o caso 31 permanece incerto porque a janela de precisão temporal atravessa a divisa, embora o instante central concorde.
- [ ] Comparação manual dos 32 casos com Astro-Seek: complementar/futura, não bloqueia isoladamente a validação geométrica concluída. O serviço não ficou acessível e não houve tentativa de contornar bloqueio.
- [ ] Revisão visual humana e autorização de lançamento seguem pendentes conforme Implementação 23.
- [ ] Implementação 20: a pendência física dos arquivos órfãos planet-sol.webp e planet-lua.webp permanece; eles não integram manifesto nem build. Decidir limpeza posteriormente, sem apagar originais sem autorização.
- [ ] Implementação 21: confirmar em ambiente publicado os headers realmente servidos e as práticas de registro/retenção do provedor; o código local não comprova configuração nem logs de terceiros. Revisão humana de privacidade continua necessária antes do lançamento.

Detalhes e ressalvas: RELATORIO-VALIDACAO-EXTERNA-ASCENDENTE.md, RELATORIO-IMPLEMENTACAO-20.md e RELATORIO-IMPLEMENTACAO-21.md.

## Implementação 23B — estado atualizado

### Resolvido tecnicamente

- [x] Fixture real do carrossel: zero, uma, duas e cinco campanhas, duas campanhas com movimento reduzido, navegação, imagens carregadas, links de produto e overflow responsivo; passou na branch atual e no worktree limpo de `main` b6c56c9.
- [x] Formulário em 1920×1080 e 1280×800: evidências reproduzíveis preservadas em `evidencias/implementacao-23b/`; não repetido nesta retomada.
- [x] `npm run test:astral`: 114 aprovados, zero falhas.
- [x] `npm audit`: zero vulnerabilidades conhecidas.
- [x] Build local: 479 arquivos allowlisted validados.

### Limitações do ambiente e conferências manuais

- [ ] Zoom real a 200% no navegador local; automação anterior não alterou o zoom exibido pelo navegador. Seguir roteiro em `RELATORIO-FINAL-MIMO-ASTRAL-V1.md`.
- [ ] Revisão humana de contraste, legibilidade, foco e conteúdo cortado; validação com leitor de tela/dispositivo físico.
- [ ] Aprovação visual da responsável. O encerramento permanece bloqueado até esta conferência.
- [ ] A comparação manual complementar com Astro-Seek segue futura: o serviço estava indisponível/bloqueou acesso neste ambiente; a validação geométrica independente com Swiss Ephemeris permanece concluída dentro do escopo registrado e esta comparação não bloqueia isoladamente.
- [ ] `assets/astral/icons/planet-sol.webp` e `planet-lua.webp` continuam sem referência no manifesto/build. A limpeza física foi adiada para preservar os arquivos originais; não afeta a funcionalidade nem o conteúdo publicado pelo build.

### Verificações posteriores à publicação

- [ ] Após autorização expressa para publicação, conferir no ambiente servido os headers/CSP e redirecionamentos efetivos e confirmar as práticas de logs e retenção do provedor. O preview local não comprova esses pontos.
- [ ] Autorização expressa de lançamento continua separada da aprovação visual. Não realizar merge ou deploy antes dela.
