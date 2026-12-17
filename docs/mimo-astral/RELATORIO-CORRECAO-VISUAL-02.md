# Mimo Astral — Correção visual 02

## Alterações

Ajustei a identificação Mimo Astral e a logo no cabeçalho, dei fundo escuro translúcido ao masthead, e aumentei a área clicável dos links para 44 px de altura. O menu agora usa Space Grotesk em 15–16 px. Em telas estreitas, o cabeçalho passa a duas linhas compactas, com marca e retorno à loja na primeira e navegação na segunda.

A capa agora usa um container de até 1320 px, duas colunas equilibradas no desktop e uma composição vertical no celular. A mandala preserva proporção com `object-fit: contain`. O título ganhou destaque dourado; o subtítulo mantém Princess Sofia e a apresentação usa Bellefair. O botão tem pelo menos 48 px de altura. Ajustei o gradiente escuro para manter contraste sob o texto e reduzi a altura reservada à capa para deixar o footer acessível sem uma página longa em desktop. A altura continua flexível: quando o conteúdo excede a janela, a página cresce e pode rolar sem corte.

As regras estão limitadas ao `.astral-home-page`; não alterei a loja principal nem a navegação por etapas.

## Capturas e checagens

Capturas de capa e das etapas seguintes em 1920, 1440, 1280 e 390 px foram geradas em `evidencias/correcao-visual-02/antes` e `evidencias/correcao-visual-02/depois`. Em cada largura, a automação confirmou que apenas `apresentacao` aparece no início. Ao acionar “Descobrir meu universo astral”, apenas `calculadora` fica ativa e substitui a capa. Etapas inativas não ocupam espaço. As larguras verificadas não apresentaram overflow horizontal; o console do navegador ficou sem erros.

- Relatório antes: [validacao-browser.json](evidencias/correcao-visual-02/antes/validacao-browser.json)
- Relatório depois: [validacao-browser.json](evidencias/correcao-visual-02/depois/validacao-browser.json)
- Build local: `backups/mimo-astral-preview-cv02-final`
- Preview: http://127.0.0.1:8803/mimo-astral/

O build foi validado com 416 arquivos. Não foi feito merge ou deploy. Aguardando revisão visual.
