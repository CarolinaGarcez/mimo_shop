# Mimo Astral — implementação 23: auditoria final da versão 1.0

Data: 18/12/2026  
Branch: `feature/calculadora-astral`  
Preview local: `http://127.0.0.1:8822/mimo-astral/`  
Estado: **BLOQUEADO para encerramento visual e lançamento**. Nesta retomada, os 114 testes Astral, `npm audit`, build e fixture do carrossel passaram. As evidências anteriores do formulário em 1920×1080 e 1280×800 foram preservadas. O zoom real de 200% ainda exige conferência manual; a aprovação visual humana e as verificações dependentes do ambiente publicado também continuam pendentes.

## Escopo e alterações

Nenhuma funcionalidade foi adicionada. A etapa revisou responsividade, experiência, acessibilidade, privacidade/segurança, regressão da loja, build e estado do Git. Atualizou-se o script local de axe para os campos atuais sem `name` e para exercitar a validação vazia; atualizou-se o script de virada do grimório para o endereço configurável do preview e o picker vigente. Não houve alteração em campanha, catálogo, produtos, preços, links de checkout, sitemap, layout comercial, merge ou deploy.

## Responsividade — zoom de 100%

Os viewports foram configurados por CDP com CSS pixels e `deviceScaleFactor: 1`; isso é emulação de viewport a 100%, não zoom. Em três lotes de Chrome, as rotas do portal, da biblioteca e das doze páginas individuais foram abertas nas nove resoluções. Não foi observado scroll horizontal nem elementos relevantes fora dos limites do viewport. Os resultados e o grimório foram calculados e medidos também nas nove larguras (dados fictícios). Footer acompanhou a largura do documento; sem conteúdo cortado detectado no grimório. Os elementos decorativos de ilustrações de resultado usam recorte intencional (`overflow` local), sem causar overflow da página.

| Viewport CSS | Rotas portal/biblioteca/12 signos | Resultado/grimório | Formulário | Overflow horizontal |
|---|---|---|---|---|
| 1920 × 1080 | verificado | verificado | verificado após prontidão; formulário, resultado, edição e novo cálculo | não observado |
| 1440 × 900 | verificado | verificado | verificado | não observado |
| 1366 × 768 | verificado | verificado | verificado | não observado |
| 1280 × 800 | verificado | verificado | verificado após prontidão; formulário, resultado, edição e novo cálculo | não observado |
| 1024 × 768 | verificado | verificado | verificado | não observado |
| 768 × 1024 | verificado | verificado | verificado | não observado |
| 390 × 844 | verificado | verificado | verificado | não observado |
| 375 × 812 | verificado | verificado | verificado | não observado |
| 320 × 700 (largura solicitada) | verificado | verificado | verificado | não observado |

A mandala em 390 px foi medida entre x=26,8 e x=363,2 dentro do viewport de 390 px, com largura visual de cerca de 336,3 px e transformação rotacional preservada. Não reproduzi extravasamento horizontal de 7 px. Isso não descarta diferenças de pintura/subpixel em dispositivos físicos.

**Zoom 200% real:** não disponível nesta execução headless. A preferência de zoom do perfil e Ctrl++ não alteraram o DPR/zoom observado. As capturas antigas de “zoom 200%” simulavam escala e não foram usadas como evidência. Não foi apresentada simulação como zoom real. Requer repetição em navegador gráfico/dispositivo.

## Experiência e navegador

- Portal, biblioteca zodiacal e 12 rotas individuais abriram no preview sem requests falhas ou overflow horizontal.
- `tests/astral` cobre os contratos astronômicos e de conteúdo; resultado integral abaixo.
- O QA de compartilhamento da Implementação 19 concluiu: seis combinações PNG (três temas × Stories/Feed), dimensões 1080×1920/1080×1350, doze signos ilustrados, download Blob, cópia de legenda, Web Share, cancelamento e fallback. A legenda/compartilhamento de fixture não continha data, hora, cidade, fuso ou coordenadas.
- Grimório: quatro viradas animadas, limites de botões, navegação por setas, toque horizontal em 390 px e navegação com movimento reduzido passaram; zero erros do navegador.
- Formulário vazio: resumo de erro visível e foco movido para `birth-date`.
- Não foi feita validação em Safari/iOS/Android reais nem com leitor de tela físico.

## Acessibilidade

Axe-core 4.14.1 executou em 18 estados: portal móvel/desktop, formulário, revelação com horário desconhecido, grimório, biblioteca e 12 signos. Resultado: **0 violações** nas regras `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` e best-practice; sem exceções JavaScript. Evidência: `evidencias/auditoria-refinamento-final/axe-current.json`.

Verificação de teclado observada: setas no grimório, Escape no diálogo de compartilhamento com retorno de foco ao acionador, limites das páginas e foco no resumo de erro. Axe não substitui avaliação humana. Contraste automatizado não reportou violações; legibilidade em telas reais, zoom de 200%, leitores de tela, teclado físico e foco em todos os estados exigem revisão humana/dispositivo.

## Regressão separada da loja — carrossel

O endereço correto é `/scripts/qa/campaign-browser-check.php`; o runner anterior acessava `/campaign-browser-check.php`, caminho inexistente. Com a rota corrigida, foi confirmado que `srcdoc` expunha `location.origin` como `null`; definir uma `<base>` corrigia caminhos relativos de assets, mas não a validação de URLs feita pelo carrossel. O harness passou a carregar um documento vazio pela mesma origem HTTP do servidor PHP, trocar a URL daquele documento para `/` com `history.replaceState()` e escrever nele a homepage injetada. Isso preserva origem, base e resolução de URLs usadas pelos scripts comerciais.

O fixture real passou nos cenários de zero, uma, duas e cinco campanhas, e duas campanhas com movimento reduzido. Foram verificados estrutura acessível, navegação por botões/indicadores/teclado/gesto, autoplay e pausa, imagens decodificadas, links locais de produtos e overflow responsivo. O mesmo harness instrumentado passou na branch e em worktree limpo de `main` b6c56c9, com zero erros JavaScript/console e zero requisições falhas em ambas as execuções. Causas adicionais de falso negativo eram a lazy loading de imagens fora do viewport, nome de botão acessível pelo texto visível, ausência intencional de `aria-controls` no botão de pausa e supressão de clique por 400 ms após swipe; os contratos do QA foram alinhados a esses comportamentos comprovados.

Resultado: **aprovado nos cenários testados**. A comparação não encontrou diferença na lógica comercial. `js/campaign-carousel.js`, `data/campaigns.json`, `data/products.json` e `index.html` não foram modificados. Evidências completas de eventos, requisições/respostas e resultados estão em `evidencias/implementacao-23b/campaign-branch.json` e `campaign-clean-main.json`.

## Testes finais

| Verificação | Resultado |
|---|---|
| `npm run test:astral` | **Passou: 114/114**, 0 falhas, 0 skips |
| `npm audit` | **Passou: 0 vulnerabilidades** |
| axe-core 4.14.1 | **Passou: 0 violações em 18 estados** |
| Navegador Astral / assets | **Passou** no fluxo de compartilhamento e páginas; sem erros/request failures |
| Navegador grimório | **Passou** em animação, teclado, toque e movimento reduzido |
| Privacidade/segurança | Revisão estática + testes existentes: entrada validada, sem dados de nascimento em URLs/legendas/arte, localStorage limitado a `mimo-astral-effects`; CSP e headers configurados em `_headers`; nenhuma vulnerabilidade do npm audit |
| Carrossel comercial | **Passou**: cinco cenários na branch e na `main` limpa, zero erros de console e zero requisições falhas |
| Build completo/preview allowlist | **Passou: 479 arquivos** |
| `git diff --check` | **Passou** após remover a linha vazia excedente do harness |
| Zoom real 200% | **Indisponível** no Chrome headless; não simulado |

Limitações de segurança: `_headers` registra política configurada, não comprova headers ativos no domínio de produção nem retenção de logs do provedor. Leitores de tela, navegação em aparelhos e exploração dinâmica de XSS não foram substituídos por garantia jurídica ou certificação.

## Política de privacidade do Mimo Astral

A seção única do Astral em `privacidade.html` foi conferida com `city-data.js`, `timezone-conversion.js`, `mimo-astral-page.js` e `share-art-canvas.js`. Países e cidades são carregados dos JSON servidos pelo site; o fuso usa a base IANA incluída. Data, hora, local, coordenadas e resultados ficam nos campos/memória enquanto a página está aberta, sem persistência em cookies, localStorage ou sessionStorage pelo código do Astral. Nova consulta remove a apresentação anterior do resultado e conserva os campos; reiniciar limpa ambos. A única persistência local própria é `mimo-astral-effects=on|off`. O canvas gera PNG no dispositivo com nomes e posições confirmadas; o código da arte não escreve data, hora, local ou coordenadas. A saída externa ocorre apenas depois de a pessoa selecionar compartilhar.

Texto final da seção:

> O Mimo Astral é uma ferramenta interativa para calcular e apresentar interpretações astrológicas a partir da data, do horário e do local de nascimento informados pela pessoa visitante. Esses dados são usados no navegador para determinar posições celestes e considerar o fuso horário correspondente à data e ao local.
>
> A pesquisa de países e cidades usa catálogos JSON servidos pelo próprio site. A lista de países é carregada primeiro; os dados de cidades são solicitados conforme a pessoa escolhe um país. O fuso horário é resolvido com dados IANA incluídos no site. O código da ferramenta não envia nascimento, localização ou resultado a serviços externos de cálculo ou geocodificação. Ainda assim, o serviço de hospedagem recebe as requisições necessárias para abrir a página e seus arquivos e pode registrar dados técnicos da conexão, como endereço IP, horário e arquivos solicitados. A solicitação do arquivo de cidades pode indicar qual catálogo de país foi carregado.
>
> A ferramenta não grava data, horário, local, coordenadas ou resultados em cookies, localStorage ou sessionStorage. Enquanto a página está aberta, os valores permanecem nos campos e o resultado é mantido na memória da página. Iniciar uma nova consulta remove o resultado da apresentação, mas mantém os campos preenchidos. O botão para reiniciar o formulário limpa os campos e o resultado. Fechar ou recarregar a página encerra o estado ativo da ferramenta; o navegador pode ter mecanismos próprios de restauração de páginas ou formulários.
>
> A preferência para ativar ou desativar animações pode ser gravada no armazenamento local do navegador pela chave `mimo-astral-effects`, com valor `on` ou `off`. Ela não contém dados de nascimento e pode ser removida nas configurações de armazenamento do navegador.
>
> Se a pessoa escolher criar uma arte compartilhável, o navegador monta um PNG no próprio dispositivo. A arte apresenta apenas nomes de signos e posições confirmadas; não inclui data, horário, país, cidade ou coordenadas de nascimento. Baixar a imagem salva uma cópia no dispositivo. O botão de compartilhar abre o recurso do navegador ou sistema operacional somente após ação voluntária. Se a pessoa selecionar outro aplicativo ou serviço, esse serviço poderá receber a imagem e a legenda e tratar esses dados conforme suas próprias práticas. A Mimo Digital não controla as práticas ou os registros dessas plataformas externas.
>
> Dúvidas sobre privacidade relacionadas ao Mimo Astral podem ser enviadas para [mimodigital.studio@gmail.com](mailto:mimodigital.studio@gmail.com).

O preview não confirma os headers/CSP efetivamente entregues no domínio, os registros do provedor, nem as políticas das plataformas escolhidas para compartilhamento. Essas verificações dependem de ambiente publicado e só devem ocorrer depois de autorização expressa de publicação.

## Build e divulgação

Preview reconstruído em `backups/mimo-astral-preview-16b`, servindo em `http://127.0.0.1:8822/mimo-astral/`. `sitemap.xml` continua sem rotas Astral; isso não é controle de acesso. A busca na loja principal não encontrou link público para Astral. O build tem allowlist e validações próprias: documentos internos, evidências, backups e ZIPs não entraram nos 479 arquivos publicados no preview. Nenhum deploy ou merge foi feito.

Comando para reconstruir:

```powershell
node scripts/build-pages.mjs --out-dir backups/mimo-astral-preview-16b --replace-existing
```

O servidor de preview local já estava ativo na porta 8822. Não iniciar publicação remota sem aprovação.

## Revisão do Git e proposta de próximo commit

Branch `feature/calculadora-astral`, alinhada ao remoto no início da inspeção. Alterações locais seguem **não staged**; não executei `git add`. `.gitignore` exclui `/backups/`, ZIPs, diretórios de referência e caches, e reabre `docs/mimo-astral/**` (portanto evidências podem aparecer no status e exigem seleção explícita). O build gera em `backups`, fora da allowlist de produção. Não foram encontrados ZIPs no preview. Há assets binários oficiais e evidências volumosas (GIF/PNG, evidências 18/19/auditoria somam dezenas de MB); revisar individualmente antes de versionar.

Arquivos de implementação candidatos a commit (selecionar explicitamente, depois da revisão visual):

- `css/astral/mimo-astral.css`, `data/astral/assets/manifest.json`, `data/astral/signs/signs.json`;
- `js/astral/ui/city-picker.js`, `js/astral/ui/mimo-astral-page.js`, `js/astral/ui/share-art-canvas.js`;
- `mimo-astral/index.html` e `mimo-astral/signos/**/index.html`;
- `privacidade.html`, `scripts/build-pages.mjs`, `scripts/generate-astral-sign-pages.mjs`, `scripts/import-astral-official-assets.mjs`, `scripts/write-astral-asset-inventory.mjs`;
- `tests/astral/assets.test.js`, `tests/astral/sign-content.test.js`;
- documentação-fonte revisada (`ARQUITETURA.md`, `ASCENDENTE-CASOS-REFERENCIA-MANUAL.md`, `CHANGELOG.md`, `DECISOES.md`, `DIRECAO-ARTISTICA.md`, `INVENTARIO-ASSETS.md`, `PENDENCIAS.md`, `ROADMAP.md`) e relatórios 18–23/validação externa, após remover erros de codificação/revisar conteúdo.

Não incluir automaticamente `docs/mimo-astral/evidencias/**`, GIFs/PNGs de captura, ZIPs, backups, fontes de inspiração, `node_modules`, build do preview ou arquivos internos. Os arquivos fonte dos assets oficiais precisam de aprovação individual de tamanho/licença; o build usa os arquivos referenciados pelo manifesto.

## Pendências e aceite

### Pendências técnicas

- Não há falhas nos testes automatizados executados nesta retomada. O teste do carrossel passou nos cinco cenários na branch e no checkout limpo de `main`; nenhuma alteração comercial foi feita.
- A conferência real de zoom a 200% continua pendente porque a tentativa automatizada anterior não alterou o zoom reportado pelo Chrome.
- Dois arquivos de origem (`planet-sol.webp` e `planet-lua.webp`) seguem sem referência no manifesto/build; a limpeza física foi adiada para preservar os originais. Astro-Seek continua uma comparação complementar futura, não impeditiva por si só.

### Limitações do ambiente

- O preview local não comprova headers, CSP, redirecionamentos, logs ou retenção do provedor no ambiente publicado.
- A execução por automação não substitui teste com leitor de tela, dispositivo físico ou inspeção visual humana.

### Verificações manuais e aprovação

- Conferir o zoom real de 200% no Chrome ou Edge conforme o roteiro deste relatório.
- Revisar contraste, legibilidade, foco e conteúdo cortado; executar teclado integral e leitor de tela em dispositivo compatível.
- A aprovação visual explícita da responsável permanece pendente.
- A classificação desta entrega é **bloqueada para encerramento final** até registrar as conferências manuais e a aprovação visual.

### Após autorização de publicação

- Verificar no domínio publicado os headers/CSP e redirecionamentos realmente servidos, além das práticas de registros técnicos do provedor.
- Nenhum merge ou deploy foi realizado. O lançamento requer autorização expressa separada.

## Implementação 23B — retomada

- Corrigida a rota usada pelo runner para `/scripts/qa/campaign-browser-check.php`.
- Confirmado que `srcdoc` deixa `location.origin` como `null`; o documento same-origin tem URL ajustada para `/` antes de injetar a página real com `document.open/write`, eliminando também os 404 de imagens relativos ao caminho de QA.
- O harness instrumenta carregamento, erros JavaScript, requisições/respostas, substituição de `fetch`, montagem do carrossel e comunicação do resultado. A medição de imagens eager/visíveis evita confundir lazy loading fora da viewport com falha de renderização.
- Corrigidos contratos do próprio teste: nomes acessíveis podem vir do texto visível; o botão de pausa não precisa de `aria-controls`; a retomada do autoplay é verificada depois do foco sair da região e após a janela de supressão de clique do swipe.
- Branch atual e worktree temporário limpo de `main` passaram os cinco cenários: zero, uma, duas e cinco campanhas, e duas campanhas com movimento reduzido. Também passaram navegação, imagens, links de produtos, controles e overflow responsivo do carrossel. Evidências reproduzíveis: `evidencias/implementacao-23b/campaign-branch.json` e `campaign-clean-main.json`.
- O teste comparativo executou os mesmos arquivos instrumentados de QA em `main` b6c56c9; os dois arquivos de QA do worktree foram restaurados e o worktree voltou a ficar limpo.
- As evidências do formulário 1920×1080 e 1280×800 foram mantidas sem repetição.
- `npm run test:astral`: 114 aprovados, zero falhas. `npm audit`: zero vulnerabilidades. Build: 479 arquivos da allowlist. Resultado de `git diff --check` será atualizado após a última limpeza dos arquivos de QA/documentação.

## Roteiro manual de zoom real a 200%

1. Abra `http://127.0.0.1:8822/mimo-astral/` no Chrome ou Edge de desktop.
2. Use `Ctrl+0`, abra o menu do navegador e confirme que o zoom exibido é 100%.
3. Use `Ctrl++` ou o menu até o próprio navegador exibir 200%; não use emulação de escala do DevTools.
4. Percorra portal, formulário, resultados, grimório, biblioteca e páginas de signos. Verifique rolagem horizontal, texto cortado, controles sobrepostos, foco visível, autocomplete, erros e footer.
5. Registre o zoom mostrado pelo navegador e capturas das telas com qualquer problema. Volte a 100% com `Ctrl+0`.

## Inventário final do Git

Branch atual: `feature/calculadora-astral`. Não há arquivos staged nem commit novo. Há 37 arquivos rastreados modificados e 57 não rastreados. O worktree temporário de `main` b6c56c9 foi restaurado e está limpo. Os assets oficiais em `assets/astral/` já estão rastreados (93 arquivos) e não aparecem como alterações locais. Não houve diff em `js/campaign-carousel.js`, `index.html`, `data/campaigns.json` ou `data/products.json`.

O inventário dos arquivos candidatos não encontrou nenhum arquivo com 80 MiB ou mais. A árvore de evidências contém 820 arquivos e aproximadamente 458,5 MiB; três GIFs individuais têm entre 11 e 13 MiB (`implementacao-18/virada-grimorio.gif`, `refinamento-final-04/virada-grimorio.gif`, `implementacao-18/efeitos-desktop.gif`). Não adicionar a árvore completa de evidências ao commit. ZIPs, arquivos 7z e backups não foram encontrados fora das áreas ignoradas de build/backup. `.gitignore` mantém `/backups/` excluído e reabre `docs/mimo-astral/**`; a allowlist do build publicou somente 479 arquivos e deixou relatórios e evidências internas fora do preview.

Arquivos novos e alterados de texto revisados como UTF-8 válido; os dois relatórios atualizados e os dois JSONs de comparação foram gravados sem BOM. Os JSONs de evidência carregam resultado `aprovado` e os traces completos das duas execuções. `git diff --check` passou depois da remoção da linha vazia excedente no harness. Não executar `git add .`; o próximo commit deve selecionar arquivos explícitos após a revisão visual e aprovação.

