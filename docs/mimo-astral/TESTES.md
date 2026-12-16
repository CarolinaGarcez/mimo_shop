# Testes

## Implementação 03 — executado

Ambiente: Node v26.14.0, npm 11.21.3. Dados obtidos em 16/12/2026 do dump oficial GeoNames.

- Importação online oficial e reprodução offline: 70.235 localidades em 245 códigos, incluindo 4.423 no Brasil; zero descartes por coordenadas inválidas ou fuso ausente/desconhecido. A reprodução `npm run data:astral:import -- --offline` gerou os mesmos totais.
- `npm run test:astral`: 9 testes passaram (7 de cidades e 2 das dependências astronômicas). Incluem Santos com registro e coordenadas oficiais, cidade internacional, acentos/maiúsculas, homônimos por estado, cidade inexistente, coordenadas e fuso válidos/inválidos, integridade de todos os 70.235 registros, carregamento sob demanda/cache e falhas HTTP.
- `npm audit`: zero vulnerabilidades conhecidas reportadas.
- `node scripts/build-pages.mjs`: validado após integração da base; a saída contém índice, 245 arquivos de país e módulos locais, sem `docs/`, `tests/`, fontes ZIP ou `node_modules/`.

O teste cobre a lógica do serviço, não um navegador real. A interface modular ainda precisa ser integrada/testada em uma página da calculadora. A completude dos registros, nomes alternativos e coordenadas é limitada ao que o GeoNames disponibiliza; a cobertura internacional omite muitos lugares abaixo do corte de `cities5000`.

## Próximos testes

Validar integração visual do seletor, acessibilidade por teclado/leitor de tela e falhas/repetição de carregamento no navegador. Depois, testar timezone histórico com casos de referência e a metodologia astronômica independente. Verificar em cada build que conteúdo interno não entra em `public/`.
