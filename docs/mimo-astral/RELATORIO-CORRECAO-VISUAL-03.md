# Mimo Astral — Correção visual 03

## Redesenho

A calculadora foi ampliada para até 1080 px e reorganizada em duas colunas no desktop: aproximadamente 40% para a apresentação editorial e 60% para o formulário. A coluna artística combina o título, a lua ilustrada em tamanho maior, uma frase breve em Bellefair e ornamentos discretos. A coluna de formulário mantém a data e hora lado a lado, seguida pela opção de horário desconhecido, país, cidade, opções avançadas fechadas, privacidade e ações.

No celular, a calculadora passa a uma coluna e reduz a ilustração para 60 px antes de reduzir o texto. Rótulos computados em 16 px, campos em Space Grotesk com 52 px de altura, botão em 50 px. Os textos auxiliares permanecem em 14 px; mensagens de erro aparecem com texto escuro sobre rosa claro e borda contrastante. O foco de teclado usa contorno visível de 3 px. As listas GeoNames são ocultas quando vazias e sugestões surgem como menu suspenso com rolagem interna.

Alterei somente estilos do Mimo Astral. GeoNames, fusos históricos, coordenadas, validações, cálculos, etapas e loja principal permanecem com sua lógica e comportamento existentes.

## Testes no navegador

- As capturas comparam a versão anterior e a nova em desktop e celular.
- O envio vazio mostra erros e marca os campos inválidos.
- Marcar horário desconhecido desativa o campo de hora e o torna opcional.
- A busca localiza Santos em Brasil/São Paulo; selecionar a cidade fecha o menu e exibe coordenadas e fuso.
- O cálculo com horário desconhecido conclui e avança para os resultados.
- O fluxo de cálculo manual, resultados e grimório passou nas quatro larguras: 1920, 1440, 1280 e 390 px.
- Sugestões começam ocultas; etapas inativas não ocupam espaço; sem overflow horizontal nem erros de console.

Build local validado com 416 arquivos. `npm run test:astral`: 114 passaram, 0 falharam. `git diff --check` sem erros de whitespace.

## Evidências

- Antes: [calculadora desktop 1440](evidencias/correcao-visual-03/antes/1440-calculadora.png) · [calculadora celular 390](evidencias/correcao-visual-03/antes/390-calculadora.png)
- Depois: [calculadora desktop 1440](evidencias/correcao-visual-03/depois/1440-calculadora.png) · [calculadora celular 390](evidencias/correcao-visual-03/depois/390-calculadora.png) · [validação dos erros](evidencias/correcao-visual-03/depois/1440-erros-validacao.png) · [menu de cidades](evidencias/correcao-visual-03/depois/1440-sugestoes-cidade.png)
- Relatório da automação: [validacao-browser.json](evidencias/correcao-visual-03/depois/validacao-browser.json)
- Preview: http://127.0.0.1:8805/mimo-astral/ (build em `backups/mimo-astral-preview-cv03-approved`)

Não fiz merge nem deploy. Aguardando aprovação visual.

