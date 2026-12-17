# Relatório — Implementação 16B

**Branch:** `feature/calculadora-astral`  
**Escopo:** correção da arquitetura de etapas e redesign editorial da calculadora, das sugestões de cidades e do footer astral.  
**Estado:** preview local disponível; aguardando aprovação visual. Sem merge ou deploy.

## Diagnóstico

A branch ativa era `feature/calculadora-astral`. Os commits `0d240e4` (capa), `5b03862` (calculadora) e `a33b985` (resultados) estavam presentes, mas nenhum implementava a navegação por quatro estados. Em `mimo-astral/index.html`, capa, calculadora e resultados eram seções empilhadas; o módulo `js/astral/ui/mimo-astral-page.js` navegava com `scrollIntoView()`. `js/astral/ui/city-picker.js` mantinha um `<select size="5">` visível mesmo sem consulta.

A rota real é `/mimo-astral/`, servida pelo HTML estático `mimo-astral/index.html`, pela folha `/css/astral/mimo-astral.css` e pelo bootstrap `/js/astral/ui/mimo-astral-bootstrap.js`, que importa o módulo de interface. O build Pages inclui essas mesmas fontes por allowlist. O primeiro servidor de diagnóstico serviu um snapshot anterior às alterações; foi encerrado e substituído por build novo em `backups/astral-16b-current`. A causa das etapas empilhadas foi ausência da implementação do controlador, e não cache do navegador. A configuração `_headers` não define cache imutável para esses recursos.

No footer, a versão anterior tinha créditos e logos, porém os estilos faziam as logos parecerem selos dentro de círculos; a assinatura não compunha uma linha editorial com links. O HTML indicava um site como destino do logo Vira Mato, enquanto o crédito textual usava Instagram.

## Implementação

- Controlador centralizado em memória para `intro`, `calculator`, `results` e `grimoire`; alternância por `hidden`, foco no título, indicador da etapa e entradas de histórico sem dados pessoais na URL.
- Capa exclusiva no primeiro estado. CTA substitui a capa pela calculadora.
- Calculadora redesenhada como página creme editorial, com largura máxima de 624 px, filete/moldura dourada, títulos Young Serif e campos Space Grotesk. Data e horário ficam lado a lado em telas largas.
- Campos manuais de coordenadas/fuso agora ficam dentro de “Opções avançadas de localização”, recolhidas por padrão. A validação continua usando as funções geográficas existentes; erros de localização manual abrem a área e focam latitude.
- Seletor de cidades usa combobox/listbox compacto, limitado a oito sugestões visíveis e com Escape, setas e Enter. A busca, diferenciação de homônimos, validação e dados GeoNames não foram alterados.
- Resultados aparecem após cálculo como cartas e retêm estados de incerteza. “Abrir meu grimório astral” mostra capítulos em páginas únicas; posições sem signo confirmado exibem aviso sem inventar leitura.
- Footer Astral horizontal em desktop e vertical em celular, com marcas oficiais sem molduras circulares, redes, retorno à loja, texto de privacidade, aviso científico integral e assinatura exata `© 2026 Carolina Garcez | Desenvolvido por Vira Mato — Estúdio Criativo.`
- Nenhum arquivo comercial da loja, produto, preço, checkout, homepage, redirects ou sitemap foi alterado nesta etapa.

## Evidências atuais

Capturas reais do Chrome headless foram geradas após novo build em `docs/mimo-astral/evidencias/implementacao-16b/`:

- Desktop 1440 × 1000: capa, calculadora, resultados, Grimório e footer.
- Mobile 390 × 844: capa, calculadora, resultados, Grimório e footer.
- `validacao-browser.json`: etapas ativas, dimensões, overflow e erros de navegador.

Automação reproduzível: `node scripts/qa/capture-astral-implementation-16b.mjs`, com o servidor de preview ativo. Porta padrão da automação: `8790`, configurável por `ASTRAL_QA_PORT`.

Comparação observável: antes, as três seções eram exibidas consecutivamente e a CTA apontava por âncora; agora a CTA troca a seção, removendo completamente a capa do layout. Antes, sugestões vazias ocupavam altura de lista nativa; agora a lista fechada não ocupa espaço. A calculadora saiu do painel largo e virou uma página editorial estreita.

## Verificações

- `npm run test:astral`: **114 passaram, 0 falhas**.
- `npm audit`: **0 vulnerabilidades**.
- Build local Pages allowlisted: **410 arquivos**, em `backups/astral-16b-current`.
- Chrome headless, desktop e mobile: somente uma etapa ativa; `hidden` gera altura zero; CTA, cálculo, grimório, edição e retornos funcionaram; nenhum overflow horizontal ou erro no console.
- Regressão comercial: não concluída. O helper existente exige `campaign-browser-check.php` servido com PHP; o servidor local padrão de páginas é estático e não processa esse endpoint. `git diff` confirma que os arquivos comerciais não foram modificados.
- `git diff --check`: aprovado (há apenas aviso de normalização CRLF de `ARQUITETURA.md`).

## Abrir o preview atualizado

```powershell
node scripts/build-pages.mjs --out-dir backups/astral-16b-current
$env:PAGES_ROOT = (Resolve-Path 'backups/astral-16b-current').Path
$env:PORT = '8790'
node scripts/serve-pages-local.mjs
```

Abra `http://127.0.0.1:8790/mimo-astral/`. Para as capturas, em outro terminal execute:

```powershell
$env:ASTRAL_QA_PORT = '8790'
node scripts/qa/capture-astral-implementation-16b.mjs
```

Esse diretório contém o build atual gerado nesta sessão. Recrie-o em um diretório novo após novas alterações, pois o build não sobrescreve previews existentes.

## Pendências e limites

O QA comercial requer ambiente PHP para concluir o teste do carrossel. As capturas são do Chrome headless atual, não substituem a inspeção em navegador assistivo ou a prévia de produção. Nenhum commit foi criado nesta sessão, pois o pedido exige aguardar aprovação visual. Não avançar à Implementação 17 antes da aprovação.
