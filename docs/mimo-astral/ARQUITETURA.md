# Arquitetura — Mimo Astral

A loja é um site estático HTML, CSS e JavaScript, publicado pelo build próprio em `scripts/build-pages.mjs`. O diretório `docs/` é excluído por allowlist. Código novo permanece fora da saída até ser explicitamente integrado ao build.

## Módulos previstos

- `js/astral/core/`: regras de domínio e coordenação dos cálculos, sem dependência da interface.
- `js/astral/services/`: adaptadores de dados locais e serviços puros de conversão/consulta. Sem API paga.
- `js/astral/ui/`: apresentação, formulários, resultados e páginas de signos.
- `js/astral/utils/`: funções genéricas pequenas, sem regras de domínio duplicadas.
- `data/astral/cities/`: catálogo de cidades e coordenadas, com proveniência/licença documentadas.
- `data/astral/signs/`: metadados e conteúdo simbólico dos signos.
- `css/astral/`: estilos isolados, aplicados quando a identidade visual definitiva for fornecida.
- `mimo-astral/` e `mimo-astral/signos/`: rotas de apresentação/calculadora/resultados e páginas individuais.
- `tests/astral/`: testes determinísticos e casos de referência.
- `assets/astral/`: destinos de artes finais; não criar referências a arquivos ausentes.

## Limites

Não alterar arquivos, catálogo, preços, checkout ou campanhas da loja na implementação astral sem autorização específica. O build deverá incluir somente arquivos astral necessários à publicação e continuar excluindo documentação, testes e fontes. Os cálculos não devem ser habilitados antes de metodologia, dados e validação serem aprovados.
