# Mimo Astral — Correção visual 04

## Redesenho dos resultados

As cartas agora mostram a posição (Sol, Lua ou Ascendente), uma única arte local, signo e símbolo apenas quando confirmados, elemento/modalidade, uma frase autoral e uma descrição simbólica breve. Removi os ícones duplicados, links repetidos, miniaturas de signos possíveis e conteúdo de interpretação completa das cartas. As interpretações completas seguem no grimório.

Quando não há signo confirmado, a carta mostra uma ilustração neutra da posição, o status Incerto/Indisponível, o motivo e as possibilidades em texto, sem escolher um dos signos possíveis. Avisos e incertezas relevantes continuam visíveis. A geometria, códigos técnicos, longitudes e opções UTC ficam em disclosures nativos recolhidos, navegáveis por teclado. Avisos técnicos de método também foram movidos para esses detalhes.

As três cartas usam moldura dourada fina e fundo roxo profundo. No desktop ficam em três colunas; em viewports menores passam a duas colunas e depois uma, sem overflow horizontal. A recomendação da coleção ficou em uma faixa compacta com links. As ações estão ordenadas como grimório (principal), editar dados (secundária) e novo cálculo (terciária).

## Verificação

A automação percorreu resultados em 1920, 1440, 1280 e 390 px. Para cada resultado verificou três cartas, exatamente uma ilustração por carta, detalhes técnicos fechados inicialmente e ausência de interpretações completas/links repetidos dentro das cartas. O cálculo com horário desconhecido confirmou que os estados incertos de Sol/Lua, os signos possíveis em texto e o Ascendente indisponível continuam visíveis. A etapa de resultados não teve overflow horizontal nem erros de console.

`npm run test:astral`: 114 passaram, 0 falharam. Build validado com 416 arquivos. `git diff --check` sem erros.

## Capturas

- Antes: [desktop 1440 — horário desconhecido](evidencias/correcao-visual-04/antes/1440-resultados-incerto.png) · [celular 390](evidencias/correcao-visual-04/antes/390-resultados.png)
- Depois: [desktop 1920 — três signos confirmados](evidencias/correcao-visual-04/depois/1920-resultados.png) · [desktop 1440 — incertezas preservadas](evidencias/correcao-visual-04/depois/1440-resultados.png) · [celular 390](evidencias/correcao-visual-04/depois/390-resultados.png)
- Relatório automatizado: [validacao-browser.json](evidencias/correcao-visual-04/depois/validacao-browser.json)
- Preview: http://127.0.0.1:8808/mimo-astral/ (`backups/mimo-astral-preview-cv04-approval`)

Alterações limitadas à interface Mimo Astral. Loja principal, valores astronômicos e motor de cálculo foram preservados. Não fiz merge nem deploy. Aguardando aprovação visual.
