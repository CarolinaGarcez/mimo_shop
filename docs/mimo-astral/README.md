# Mimo Astral

**Mimo Astral — Seu universo nas estrelas** é uma ferramenta gratuita e permanente da Mimo Digital, criada e desenvolvida pelo Vira Mato — Estúdio Criativo. Esta pasta reúne documentação e estrutura de desenvolvimento da V1.0.

## Estado da implementação

A Implementação 01 prepara repositório, arquitetura e documentação. Ainda não há calculadora, páginas HTML publicáveis, dados astronômicos ou artes. Nenhum resultado astrológico é simulado. A identidade visual aprovada será aplicada em etapa posterior.

## Convenções

- Interface futura em `/mimo-astral/`; páginas individuais em `/mimo-astral/signos/`.
- Código em `js/astral/`, estilos em `css/astral/`, dados em `data/astral/` e artes finais em `assets/astral/`.
- Documentação neste diretório; testes em `tests/astral/`.
- O site existente é estático e usa `node scripts/build-pages.mjs`, que publica somente arquivos de sua allowlist. Não adicione fontes, testes ou documentação à allowlist.
- Nesta etapa, as rotas astral estão protegidas por `_redirects`. A inclusão na saída pública é uma decisão de implementação futura, acompanhada de validação do build.

## Desenvolvimento

Não há dependências novas nem comando de teste astral nesta etapa. Consulte `ARQUITETURA.md`, `DECISOES.md` e os documentos temáticos antes de implementar módulos. O mini livro personalizado em PDF está fora do escopo da V1.0.
