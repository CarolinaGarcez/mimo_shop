# Relatório de estabilização — Implementação 12

**Data:** 16/12/2026  
**Branch:** `feature/calculadora-astral`  
**Base inicial:** `ed8f91e`; 14 commits à frente de `main`; nenhuma divergência entre `main` e `origin/main`.  
**Estado inicial:** somente `docs/auditoria/` estava não rastreado; foi preservado sem leitura/modificação/commit.

## Resumo

A suíte astral passou com **111/111 testes**. O build local validou 390 arquivos da allowlist e as dez páginas dinâmicas de produtos. No Chrome headless foram exercitados seleção local de Santos, busca/sugestão e envio do formulário, três transições limítrofes, horário desconhecido, ambíguo e inexistente. A UI omitiu graus/interpretações nos casos incertos, e o caso inexistente terminou no alerta do formulário sem apresentar resultados.

Foi corrigida a falta de tratamento visível para um horário local inexistente: a API já recusava o horário, mas a interface apresentava cartões indisponíveis. Agora ela apresenta o erro no resumo acessível, foca o campo de hora e não mostra a seção de resultados.

O ascendente foi protegido contra a precisão real da entrada: o controle aceita `HH:mm`, portanto o serviço calcula os extremos de ±30 segundos. Se o minuto abranger dois signos, retorna `uncertain-sign-boundary`, sem signo/grau único e com ambos os signos possíveis. A API direta preserva resolução zero por padrão; o serviço natal envia `timeResolutionSeconds: 60`.

## Validação externa do Ascendente

Não foi possível obter 30 saídas externas reproduzíveis neste ambiente. O Astro-Seek respondeu **HTTP 403** em `https://horoscopes.astro-seek.com/ascendant-rising-sign-calculator`. O Astro.com abriu uma verificação de navegador e não entregou a tabela do Ascendente sem concluir o fluxo de perfil/chart. Nenhum valor externo foi inventado ou derivado do próprio motor para preencher a referência.

Para permitir execução manual, foram preparados **32 casos fictícios** em [ASCENDENTE-CASOS-REFERENCIA-MANUAL.md](ASCENDENTE-CASOS-REFERENCIA-MANUAL.md) e os mesmos dados estruturados em [ASCENDENTE-CASOS-REFERENCIA-MANUAL.json](ASCENDENTE-CASOS-REFERENCIA-MANUAL.json). Eles incluem os doze signos, localidades brasileiras e internacionais, hemisférios norte/sul, DST brasileiro histórico, fusos positivos/negativos, épocas entre 1965 e 2024, latitude elevada, horário limítrofe e entradas com diferentes fusos. Coordenadas e nomes de cidades do roteiro vêm do snapshot local GeoNames; UTC vem do Moment Timezone/TZDB aprovado. Os resultados do Astronomy Engine aparecem apenas na coluna “calculado”. Todos os campos externos `expected` e diferenças permanecem `null`/em branco, com status “Aguardando”.

O roteiro pede zodiac tropical, coordenadas exatas, registro dos valores de entrada aceitos pelo site, UTC, grau numérico, signo e diferença angular circular. Astro-Seek informa que considera DST usando a base Olson e alerta para limitações dos registros pré-1970 ([FAQ de fusos do Astro-Seek](https://www.astro-seek.com/faq?f_link_color=2)). A página de charts do Astro.com está em [Free Charts and Data](https://www.astro.com/free/free_chart_e.htm); a ferramenta não forneceu output reproduzível nesta execução. **O Ascendente permanece aprovado com ressalvas, não integralmente validado.**

## Transições e faixa cautelar

Casos rodados no navegador local, com inputs sintéticos e localização manual `0°, 0°, Etc/UTC`, salvo onde indicado:

| Caso | Instante/local | Evidência no navegador | Resultado |
|---|---|---|---|
| Solar, limite 90° | 2024-06-20 20:51 UTC | Sol marcado “Incerto”; Gêmeos/Câncer listados; sem grau e interpretação solar | Passou |
| Lunar, limite 300° | 2024-12-05 04:21 UTC | Lua marcada “Incerto”; Capricórnio/Aquário listados; sem grau e interpretação lunar | Passou |
| Ascendente, limite 270° | 2024-01-08 04:51 UTC | Sagitário/Capricórnio listados por precisão de 1 minuto; sem grau e interpretação do ascendente | Passou |
| Horário desconhecido | 2024-03-20, UTC | Sol e Lua incertos; Ascendente indisponível; nenhum grau posicional | Passou |
| Horário duplicado | Nova York, 2021-11-07 01:30 | Duas opções UTC, 05:30Z e 06:30Z; nenhuma posição escolhida | Passou |
| Horário inexistente | Nova York, 2021-03-14 02:30 | Erro em `role=alert`, foco no horário e área de resultados oculta | Passou após correção |

A faixa solar/lunar de **0,0011°** foi mantida, não ampliada. Sua justificativa continua sendo empírica: no conjunto de 50 posições do JPL Horizons DE441 da Implementação 11, a maior diferença foi 0,001022893° (Lua); 0,0011° contém essa observação com margem de cerca de 0,000077°. A amostra possuía dez posições solares dentro da banda, inclusive uma divergência de classificação; a banda preveniu classificação definitiva incorreta. Isso **não é um limite formal de precisão**, e havia poucas posições lunares próximas a ingressos. Os testes do motor e a validação de navegador confirmaram que dentro dela a UI omite o grau e a interpretação. A documentação continua exigindo ampliar referências lunares/Sol antes de alegar precisão geral.

Para o Ascendente, não se reaproveitou indevidamente a banda angular Sol/Lua: a incerteza é calculada diretamente no domínio do input, usando os dois extremos do intervalo representado pelo minuto. Isso corresponde à resolução `HH:mm` da interface, não a uma estimativa universal de erro da efeméride. Entradas com segundos podem informar outra resolução pela API; o formulário atual não aceita segundos.

## Diagnóstico do QA do carrossel

O helper `scripts/qa/campaign-browser-check.php` falhou no fixture de uma campanha com `O carrossel não concluiu a renderização para 1 campanha(s)`. Reproduzi a mesma falha em `feature/calculadora-astral` e em uma worktree limpa e destacada de `main` (`f4065e0`), com PHP 8.4.24, Chrome headless, mesmo helper, fixtures e servidor local. Em ambos, o helper viu o fallback “Não foi possível carregar as novidades” e zero slides.

`index.html`, `js/product-data.js`, `js/campaign-carousel.js`, `data/campaigns.json`, `data/products.json` e o próprio helper não diferem entre `main` e a branch. A homepage real no build local continua exibindo a campanha e dez produtos. A falha é **preexistente e específica do caminho de fixture/harness em ambiente local**, não uma alteração do Mimo Astral. A causa interna exata do fallback do fixture não foi isolada e segue pendente. Nenhum dado comercial foi alterado para contornar o teste.

Resumo serializado da execução do navegador (sem texto de interpretação ou dados pessoais reais): [EVIDENCIAS-IMPLEMENTACAO-12-BROWSER.json](EVIDENCIAS-IMPLEMENTACAO-12-BROWSER.json).

## Acessibilidade funcional

- Chrome encontrou **10 controles de formulário e nenhum sem label**; a pesquisa de cidade tem label; sugestões usam `<select>` nativo.
- A ordem de foco por Tab percorreu link de salto, marca, navegação Apresentação/Calculadora/Resultados, CTA e data.
- Erros usam `role="alert"`; status de carregamento/cálculo usa `aria-live="polite"` e `aria-busy` no seletor; erros focam o campo correspondente. O fluxo de horário inexistente focou `birth-time`.
- Ao concluir um cálculo, o foco foi movido ao heading de Resultados (`tabindex=-1`). A busca de Santos exibiu sugestão diferenciada por região; a seleção chegou ao cálculo e apresentou “Santos — São Paulo — Brasil”.
- Não foi instalado axe-core nem outra biblioteca paga. Sem leitor de tela disponível, **nenhum teste manual de leitor de tela é declarado**. Contraste será refeito após aplicação da identidade visual.

## Segurança, privacidade e configuração de publicação

- No navegador, as requisições observadas foram same-origin para o build local e recursos `data:` do próprio navegador; nenhuma origem de serviço externo foi chamada durante cálculo, pesquisa de cidade ou seleção de sugestão.
- URL permaneceu sem query; `document.cookie` vazio; `localStorage` e `sessionStorage` com zero entradas. Busca/cálculos e dados de nascimento permaneceram no navegador. Busca textual não apareceu em logs de servidor/código de produção; a rota Astral não chama analytics, `console`, `sendBeacon` nem APIs externas para o cálculo.
- Astronomy Engine, Moment e TZDB são carregados dos arquivos versionados locais. Nenhuma dependência ou lockfile mudou; `npm audit` reportou zero vulnerabilidades.
- `_headers` contém CSP de primeira parte para scripts/conexões da aplicação e exceções já existentes para Brevo/Google Fonts na loja; não foi alterado. Os scripts astronômicos usam arquivos locais e não exigem CDN ou inline script. `_redirects` e a allowlist do build foram aceitos pelo build local.
- O servidor de preview local não aplica os headers/redirects do edge. A confirmação dos valores efetivos Cloudflare depende de publicação autorizada ou preview autorizado; nada disso foi feito nesta implementação.

## Regressão, build e testes

| Verificação | Resultado |
|---|---|
| `npm run test:astral` | 111/111 aprovados, incluindo 50 comparações já fixadas contra JPL e novos casos de precisão do Ascendente |
| `npm audit` | 0 vulnerabilidades (críticas, altas, moderadas, baixas ou informativas) |
| `node scripts/build-pages.mjs --out-dir backups/mimo-astral-impl12-audit-browser` | 390 arquivos allowlisted validados e dez páginas dinâmicas de produto |
| Navegação local | `/`, `/catalogo`, `/mimo-astral/`, índice e **12/12 páginas de signo** responderam HTTP 200 |
| Exclusão de arquivos internos | `docs/`, `tests/`, fixtures de referência e `node_modules/` ausentes da saída; sitemap permanece sem URLs dos signos |
| Regressão comercial | homepage local com campanha e dez produtos; dados de produtos, preços, checkout e campanhas não alterados |
| QA original da loja | falha igual na branch e em `main`, registrada acima; não foi mascarada |

Não existe script `npm test` original de loja no `package.json`. O PHP auxiliar de campanha foi o teste original disponível. Nenhuma compra foi iniciada.

## Pendências resolvidas e restantes

**Resolvidas nesta etapa:** UI agora trata horário local inexistente como erro do formulário; transições de ascendente no minuto informado deixam de ser resultado definitivo; cobertura browser confirmou transições do Sol/Lua/Ascendente, horários desconhecido/duplicado/inexistente, busca e seleção local de cidade; o mesmo QA de campanha foi reproduzido na `main`.

**Restantes:** preencher manualmente os 32 outputs externos do Ascendente e investigar divergências; ampliar amostras JPL perto de ingressos, sobretudo lunares; isolar a causa do fixture de campanha; testar leitor de tela; contrastar a identidade visual quando aplicada; verificar headers/redirects reais num preview Cloudflare autorizado. A aprovação externa completa do Ascendente permanece bloqueada pelos outputs faltantes.

## Critérios antes da identidade visual

1. Executar o roteiro manual externo ou revisar explicitamente o Ascendente ainda com ressalva; inserir somente valores realmente lidos na ferramenta, sem transcrever o cálculo local como referência.
2. Manter a suite (111/111), build isolado, guarda solar/lunar e incerteza do minuto do Ascendente aprovados.
3. Resolver ou aceitar formalmente o defeito preexistente do fixture de campanha; garantir a regressão da homepage/catálogo/dados comerciais.
4. Obter aprovação e arquivos de marca/arte. Na fase visual, repetir contraste, viewports e leitor de tela.
5. Fazer preview Cloudflare autorizado para verificar CSP, redirects e headers reais antes do lançamento; não é necessário deploy para esta Implementação 12.

## Arquivos modificados nesta etapa

Código: `js/astral/services/ascendant.js`, `js/astral/core/natal-calculation.js`, `js/astral/ui/mimo-astral-page.js`; testes: `tests/astral/ascendant.test.js`, `tests/astral/natal-calculation.test.js`; documentação: `docs/mimo-astral/` e orientações de execução/publicação na raiz. Nenhum produto, checkout, preço, campanha, layout da loja, dependência, lockfile ou ativo visual foi alterado.

## Comandos locais

Na raiz do repositório, PowerShell:

```powershell
npm ci
npm run test:astral
npm audit
node scripts/build-pages.mjs --out-dir backups/mimo-astral-audit-local
$env:PAGES_ROOT = (Resolve-Path 'backups/mimo-astral-audit-local').Path
node scripts/serve-pages-local.mjs
```

Abra `http://127.0.0.1:8788/mimo-astral/`. Use outro nome se o diretório de build já existir. O servidor local não representa headers/redirects do edge.

Nenhum merge ou deploy foi realizado. A Implementação 13 e a identidade visual não foram iniciadas.
