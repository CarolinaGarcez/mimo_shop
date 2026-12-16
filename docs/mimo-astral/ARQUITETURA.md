# Arquitetura — Mimo Astral

A loja é um site estático HTML, CSS e JavaScript, publicado pelo build próprio em `scripts/build-pages.mjs`. A saída usa allowlist explícita. Documentação, testes, fontes e `node_modules/` são excluídos. Código novo permanece fora da saída até integração explícita.

## Módulos e bibliotecas

- `js/astral/core/`: regras de domínio e coordenação dos cálculos, sem dependência da interface.
- `js/astral/services/`: adaptadores locais para cálculos, fusos e dados; sem API paga/remota.
- `js/astral/ui/`: apresentação, formulários, resultados e páginas de signos.
- `js/astral/utils/`: funções genéricas pequenas, sem regras de domínio duplicadas.
- `data/astral/cities/`: futuro catálogo de cidades derivado de fonte com proveniência/licença documentadas.
- `data/astral/signs/`: metadados e conteúdo simbólico dos signos.
- `css/astral/`: estilos isolados, aplicados com a identidade visual definitiva.
- `mimo-astral/` e `mimo-astral/signos/`: rotas da ferramenta e páginas individuais.
- `tests/astral/`: testes determinísticos e casos de referência.
- `assets/astral/`: destinos de artes finais; não criar referências a arquivos ausentes.
- `vendor/astral/`: bundles minificados locais permitidos no build e avisos de licença; `node_modules/` permanece desenvolvimento local, não publicado.

## Dependências astronômicas

`astronomy-engine` 2.1.19 fornece módulos para Node e um bundle browser sem dependências de runtime. `moment-timezone` 0.6.6 depende de `moment` 2.31.0; o bundle browser local inclui Moment e dados completos da TZDB 2026f. GeoNames será a origem de um catálogo local futuro, condicionado à definição de cobertura e atribuição. Versões, licenças, tamanho e limitações estão em `DEPENDENCIAS.md`.

Os bundles locais estão allowlisted mas ainda não referenciados por páginas, pois esta implementação apenas prepara as dependências. O build não copia documentação, testes ou `node_modules/`.

## Limites

Não alterar arquivos, catálogo, preços, checkout ou campanhas da loja. Nenhum cálculo ou resultado astrológico completo está implementado/aprovado. Antes de habilitar resultados, definir metodologia, intervalo e testes astronômicos independentes. Não persistir dados pessoais de nascimento.
