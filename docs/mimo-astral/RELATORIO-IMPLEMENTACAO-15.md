# Relatório — Implementação 15

## Resultado

A identidade visual aprovada foi aplicada à seção da calculadora com estilos isolados sob `.astral-home-page`. O formulário recebeu superfície creme, acentos lilás e dourados, tipografia local, hierarquia de campos, estados de foco/erro/carregamento e ajustes responsivos. Título, texto de apoio, nota de privacidade, ajuda para horário desconhecido e rótulo do botão foram refinados. A composição reutiliza os tokens e fontes da Implementação 14.

Não foi localizado mockup específico para a calculadora. Assim, o formulário segue a direção artística e o sistema visual aprovados na capa; não se afirma correspondência com um mockup inexistente. O conteúdo dos resultados e a lógica de cálculo foram preservados, com apenas contraste reforçado nos links.

## Evidências e validação no navegador

Capturas e saída estruturada estão em `evidencias/implementacao-15/` (não publicadas pelo build): formulário vazio, erro, busca de cidades, formulário preenchido, horário desconhecido, horário ambíguo, horário inexistente, resultado incerto e layouts desktop/mobile.

O Chrome headless confirmou busca e seleção local de Santos/SP e New York, cálculo conhecido, reset, entrada manual, mensagens para horário desconhecido, horário ambíguo e horário inexistente, foco por teclado, ausência de erros no console e ausência de requisições externas. Cinco larguras (1440, 1280, 768, 390 e 320 px) não apresentaram rolagem horizontal. Cookies, localStorage e sessionStorage permaneceram vazios.

Baseline de navegador: Santos/SP, 15/06/1990 às 12:00 locais converteu para `1990-06-15T15:00:00.000Z`; Sol em Gêmeos (24,2489° dentro do signo), Lua em Peixes (17,0313°) e Ascendente em Virgem (19,6343°). O caso ambíguo New York, 07/11/2021 às 01:30, exibiu as duas opções UTC (`05:30Z` e `06:30Z`) sem escolha arbitrária. Os valores são entradas de teste fictícias.

## Verificações

- `npm run test:astral`: 114 testes passaram, nenhum falhou.
- `npm audit --omit=dev`: zero vulnerabilidades reportadas.
- `node scripts/build-pages.mjs --out-dir backups/astral-implementation-15-final-20261216`: build válido com 410 arquivos allowlisted; documentação, testes e evidências não entram na saída.
- `git diff --check`: executado; removido o espaço em branco excedente ao fim do changelog.
- `npm run qa:shop:campaign-browser -- http://127.0.0.1:8789/scripts/qa/campaign-browser-check.php`: repetiu a falha conhecida de renderização do carrossel para uma campanha, documentada em auditorias anteriores e reproduzida na `main`. Não houve alteração de arquivos comerciais nesta implementação.

## Limitações e pendências

- Ainda não existe mockup específico do formulário; aprovação visual da responsável segue pendente.
- O navegador mostra ambas as opções de um horário ambíguo, mas não oferece um controle para escolher uma delas.
- Não foi feita auditoria com leitor de tela nesta etapa.
- A campanha que falha no teste de regressão continua pendente e fora do escopo desta alteração.
- A validação externa do Ascendente permanece obrigatória antes do lançamento.

## Arquivos e preservação

Alterados: `mimo-astral/index.html`, `js/astral/ui/mimo-astral-page.js`, `css/astral/mimo-astral.css` e documentação de direção artística, arquitetura, checklist, pendências, roadmap, testes e changelog. Adicionados: este relatório, `scripts/qa/capture-astral-implementation-15.mjs` e evidências locais. Nenhuma lógica astronômica, cadastro de produto, preço, checkout, campanha ou layout da loja foi alterado. Não houve merge nem deploy.

## Como abrir localmente

```powershell
node scripts/build-pages.mjs --out-dir backups/astral-preview
$env:PAGES_ROOT = (Resolve-Path 'backups/astral-preview').Path
node scripts/serve-pages-local.mjs
```

Abra `http://127.0.0.1:8788/mimo-astral/`. A automação Chrome pode ser repetida com `node scripts/qa/capture-astral-implementation-15.mjs` enquanto o servidor local estiver ativo.
