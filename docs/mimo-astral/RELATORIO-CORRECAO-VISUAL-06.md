# Mimo Astral — Correção visual 06: footer definitivo

## Resultado

O footer compartilhado foi reconstruído em três áreas: logos oficiais, links e avisos, créditos autorais. A composição usa fundo roxo profundo, divisores dourados, Space Grotesk entre 14 e 15 px e logos proporcionais sem caixas claras. O dourado de texto #F2D9A4 sobre #21162F tem contraste de 12,48:1. Em telas até 900 px, as áreas se organizam em coluna e os textos quebram naturalmente.

O crédito aparece uma vez em cada página e preserva literalmente o texto solicitado: “© 2026 Carolina Garcez | Desenvolvido por Vira Mato — Estúdio Criativo.” O logo da Vira Mato aponta para o Instagram oficial. Permanecem o aviso completo de privacidade do Astral e o aviso científico integral; foi incluído o link para a Política de Privacidade já existente. O mesmo markup está no Mimo Astral, na biblioteca zodiacal e no gerador das 12 páginas individuais.

## Comparação visual

| Tela | Antes | Depois |
| --- | --- | --- |
| Desktop, 1440 px | ![Footer antes em desktop](evidencias/correcao-visual-06/antes/1440-footer.png) | ![Footer depois em desktop](evidencias/correcao-visual-06/depois/1440-footer.png) |
| Celular, 390 px | ![Footer antes em celular](evidencias/correcao-visual-06/antes/390-footer.png) | ![Footer depois em celular](evidencias/correcao-visual-06/depois/390-footer.png) |
| Página individual de signo, desktop | ![Footer depois na página de Touro](evidencias/correcao-visual-06/depois/1440-pagina-signo-touro-footer.png) | — |

Capturas adicionais foram salvas em [evidencias/correcao-visual-06](evidencias/correcao-visual-06/).

## Verificação

- Build local validado em backups/mimo-astral-preview-cv06-final.
- Capturas e auditoria no navegador em 1920, 1440, 1280 e 390 px.
- Biblioteca zodiacal e página individual verificadas nas quatro larguras: um crédito por página, dois logos carregados e zero imagens quebradas.
- Em 390 px, a largura do documento permaneceu igual à largura do viewport.
- Fluxos de formulário, seleção de cidade, horário desconhecido e cálculo continuaram operacionais na checagem do navegador.
- A loja principal permaneceu fora do escopo.
- Nenhum merge ou deploy foi realizado.

Preview local: http://127.0.0.1:8810/mimo-astral/
