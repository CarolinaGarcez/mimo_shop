# Pendências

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
