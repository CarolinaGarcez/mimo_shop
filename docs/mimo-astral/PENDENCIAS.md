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
