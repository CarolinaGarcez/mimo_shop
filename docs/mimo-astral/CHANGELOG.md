# Changelog

## 1.0.1 — Implementação 02

- Criados `package.json` e `package-lock.json` com Astronomy Engine 2.1.19, Moment Timezone 0.6.6 e Moment 2.31.0 resolvido pelo lock.
- Preparados bundles minificados locais em `vendor/astral/`, com licenças/atribuições, e adicionados à allowlist do build; sem CDN e sem publicar `node_modules/`.
- Selecionado bundle de dados completo da TZDB 2026f; não usar variante de dez anos ou limitada a 1970–2030.
- Adicionados dois testes básicos de importação e funcionamento via `node:test`.
- Documentadas fonte GeoNames/licença CC BY e decisão de não baixar dump até definir a cobertura local.
- Testes: 2/2 aprovados; `npm audit` sem vulnerabilidades; build validou 118 arquivos.
- Sem implementação da calculadora, alteração comercial ou deploy.

## 1.0.0 — Implementação 01

- Auditado estado Git, convenções do site estático e build Cloudflare Pages.
- Reutilizada a branch `feature/mimo-astral` existente.
- Criada estrutura modular vazia para páginas, código, dados, artes e testes.
- Criada documentação interna do produto.
- Protegidas as rotas internas `/mimo-astral/` e `/tests/` durante a preparação.
- Nenhum cálculo, ativo visual, dependência, mudança de loja ou publicação adicionados.
