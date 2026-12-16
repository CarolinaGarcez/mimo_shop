# Decisões técnicas

## D01 — Reutilizar a branch existente

`feature/mimo-astral` já existe local e remotamente no mesmo commit de `main`; reutilizada sem rebase ou descarte de alterações.

## D02 — Preservar o build por allowlist

A saída pública é gerada por `scripts/build-pages.mjs`, não pela cópia integral do repositório. Não incluir novos arquivos na allowlist nesta preparação. A documentação e os testes permanecem internos.

## D03 — Separação modular

Separar domínio, serviços, UI, utilitários, dados, estilos e ativos em diretórios próprios, mantendo o código astral isolado do código da loja.

## D04 — Sem dependências nesta etapa

Não introduzir bibliotecas até a metodologia astronômica e as licenças/fontes de dados estarem definidas.

## D05 — Nenhum cálculo fictício ou arte provisória

Não exibir resultados até que os cálculos sejam implementados e validados. Não criar imagens ou logos temporários.

## D06 — Rotas internas protegidas durante preparação

`_redirects` envia `/mimo-astral/` e `/tests/` para 404 enquanto não há artefatos publicáveis. Quando a rota for habilitada, rever a proteção junto com a inclusão explícita no build.
