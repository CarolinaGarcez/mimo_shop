# Relatório — Implementação 16

**Branch:** `feature/calculadora-astral`
**Escopo:** identidade visual e apresentação dos resultados.
**Estado:** implementação concluída; aguardando aprovação visual. Sem merge ou deploy.

## Direção e decisões visuais

### Atualização dos créditos autorais do footer — Implementação 16A

Créditos aplicados em um único ponto de assinatura nas quatro etapas da experiência principal, no índice de signos e nas 12 páginas individuais. O texto permanece exatamente `© 2026 Carolina Garcez | Desenvolvido por Vira Mato — Estúdio Criativo.`; o nome Vira Mato é o link para o Instagram oficial. As logos oficiais da Mimo Digital e do Vira Mato acompanham a assinatura, sem molduras circulares. Space Grotesk local, dourado suave com contraste adequado em cada fundo, alinhamento central e espaçamento compacto compõem o rodapé responsivo. Foram mantidos os links sociais, retorno à loja, a informação de privacidade da experiência e o aviso científico integral. O footer comercial da loja principal não integra os seletores nem os arquivos alterados. Não houve merge ou deploy.

Foi inspecionada a referência local `mimo-astral/referencias_mimo_astral/mockups referencia/Relatório Mimo Astral_ Seu Universo nas Estrelas-4.png`. Ela reúne cartões de Sol, Lua e Ascendente e conteúdo editorial, mas é uma prancha de relatório, não uma especificação de página web responsiva. A implementação aproveita hierarquia, cartões, filetes dourados e contraste entre roxo e creme sem reconstruir o PDF, reutilizar recortes ou afirmar fidelidade pixel a pixel.

O cabeçalho dos resultados agora usa o texto aprovado “O universo que existe em você” e o parágrafo explicativo. As posições aparecem em cartões cósmicos, com ícone oficial de Sol/Lua, ilustração zodiacal oficial, signo/glifo, elemento, modalidade, graus, interpretação existente, frase e link. A arte fica inteira em `object-fit: contain`. Até três cores complementares de cada signo aparecem apenas como acentos; as doze configurações estão centralizadas em `visualSettings.palette` nos dados já existentes. Conteúdo editorial complementar (essência, características, potencialidades e pontos de reflexão) pode ser aberto em `<details>` acessíveis por teclado.

Resultados incertos mostram possibilidades rotuladas como não confirmadas, com miniaturas apenas para esses candidatos, sem grau ou interpretação individual definitiva. Horário desconhecido mantém Sol/Lua como incertos e Ascendente indisponível. O Ascendente usa o glifo tipográfico existente. Avisos técnicos permanecem visíveis. Marcadores `data-position`, `data-sign` e `data-share-surface` permitem reutilização futura sem botões de compartilhamento inativos.

## Arquivos alterados

- `js/astral/ui/mimo-astral-page.js`: montagem visual dos cartões, disclosure editorial, imagens do manifesto, resultados possíveis e cópia aprovada da chamada comercial; sem alteração do fluxo ou dos serviços de cálculo.
- `js/astral/services/sign-content.js`: acesso aos assets locais de Sol/Lua pelo catálogo/manifesto.
- `mimo-astral/index.html`, `css/astral/mimo-astral.css`: título/lead dos resultados e estilo responsivo isolado da rota Astral.
- `data/astral/signs/signs.json`: somente configuração de cores complementares das doze artes; as 36 interpretações permanecem intactas.
- Testes de catálogo e conteúdo; documentação de arquitetura, assets, direção artística, roadmap, checklist, pendências, testes e changelog.
- Automação `scripts/qa/capture-astral-implementation-16.mjs` e evidências abaixo.

## Assets utilizados

As doze ilustrações zodiacais, bem como `sol.webp` e `lua.webp`, são carregadas pelo manifesto oficial local. Alt text das ilustrações vem do catálogo. Os ícones de posição têm alt vazio porque o título adjacente já nomeia Sol e Lua. Não foram criadas imagens ou logos provisórios, cópias de arte, dependências ou requisições externas.

## Testes e evidências

- `npm run test:astral`: **114 passaram, 0 falhas**.
- `npm audit`: **0 vulnerabilidades**.
- Build `node scripts/build-pages.mjs --out-dir backups/astral-implementation-16-verified`: **410 arquivos allowlisted**.
- Chrome headless: resultado válido completo, 12 associações de imagem, signo repetido (Gêmeos/Peixes/Peixes), horário desconhecido, transições solar/lunar/ascendente, estado próximo a divisa, disclosure, novo cálculo, links, produto comercial existente, imagens carregadas, sem erros no console, sem armazenamento/cookies e sem requisições externas.
- Responsividade sem overflow em 1440, 1280, 1024, 768, 390 e 320 px.
- QA de campanha da loja repetiu a falha preexistente do fixture com uma campanha: `O carrossel não concluiu a renderização para 1 campanha(s)`. Essa ocorrência já foi registrada em auditorias anteriores e em `main`; nenhum arquivo comercial foi modificado nesta etapa.

Capturas em `evidencias/implementacao-16/`:

- `resultado-completo-desktop.png` e `resultado-completo-mobile.png`.
- `combinacao-de-signos-2-desktop.png` e `signos-repetidos-desktop.png`.
- `resultado-horario-desconhecido-desktop.png`.
- `transicao-solar-incerta-desktop.png`, `transicao-lunar-incerta-desktop.png`, `transicao-ascendente-incerta-desktop.png`.
- `resultado-proximo-da-divisa-desktop.png` e `interpretacao-expandida-desktop.png`.
- `validacao-browser.json` contém estados, viewports, doze associações e resultado detalhado.

Todos os dados usados são fictícios. O build não inclui `docs/`, testes ou scripts QA.

## Preservação e limitações

O motor astronômico, cálculos, dados de conteúdo editorial, formulário, páginas individuais, catálogo, preços, checkout, campanhas e layout da loja foram preservados. A validação externa do Ascendente continua obrigatória antes do lançamento. O Chrome headless não substitui teste com leitor de tela nem a prévia real do Cloudflare. A chamada comercial não adiciona produtos: depende apenas do catálogo atual. Compartilhamento social e PDF continuam fora desta etapa.

## Recomendações para a Implementação 17

Após a aprovação visual, implementar somente o escopo autorizado para a próxima etapa, reutilizando o manifesto e as cores centralizadas; submeter o trabalho a revisão assistiva e continuar preservando o gate de validação externa do Ascendente. Se a Implementação 17 tratar os resultados incertos ou estados de carregamento, manter as opções sem inferência arbitrária e os avisos legíveis.

## Prévia local

```powershell
node scripts/build-pages.mjs --out-dir backups/astral-preview
$env:PAGES_ROOT = (Resolve-Path 'backups/astral-preview').Path
node scripts/serve-pages-local.mjs
```

Abra `http://127.0.0.1:8788/mimo-astral/`. Para gerar capturas headless, mantenha o servidor ativo na porta 8788 e execute `node scripts/qa/capture-astral-implementation-16.mjs`.
