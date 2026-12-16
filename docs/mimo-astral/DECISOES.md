# Decisões técnicas

## D01 — Branch de implementação

A branch solicitada `feature/calculadora-astral` não existia no clone nem no remoto. Criada localmente a partir de `feature/mimo-astral`, preservando o commit da Implementação 01 e arquivos locais não rastreados.

## D02 — Preservar o build por allowlist

A saída pública é gerada por `scripts/build-pages.mjs`. Documentação, testes e `node_modules/` ficam fora da saída. Somente os dois bundles minificados e seus avisos de licença foram adicionados à allowlist para distribuição local; nenhuma página os referencia ainda.

## D03 — Separação modular

Separar domínio, serviços, UI, utilitários, dados, estilos e ativos em diretórios próprios, mantendo código astral isolado do código da loja.

## D04 — Astronomy Engine 2.1.19

Fixar `astronomy-engine` 2.1.19 (MIT, zero dependências transitivas), utilizando módulo ESM em testes/Node e bundle UMD de navegador local. A biblioteca oferece cálculos solares, lunares e planetários, mas sua instalação não aprova metodologia ou precisão de signos/ascendente; isso permanece em `CALCULOS.md`.

## D05 — Moment Timezone 0.6.6 com dados completos

Fixar `moment-timezone` 0.6.6 e sua resolução lockada `moment` 2.31.0 (MIT). No navegador, distribuir o arquivo completo `moment-timezone-with-data.min.js`, não o pacote de dez anos nem 1970–2030. A versão de dados incluída é IANA TZDB 2026f. Histórias pré-1970 podem ser incompletas por localidade.

## D06 — IANA TZDB integrada ao pacote

Usar TZDB fornecida por Moment Timezone, sem segundo pacote redundante. TZDB é de domínio público; a origem/versão é registrada e o aviso segue junto do bundle.

## D07 — GeoNames como fonte, sem dump nesta fase

GeoNames não é biblioteca npm. Não baixar/incluir um dump mundial até definir cobertura e tamanho do catálogo. Na etapa da base local, usar dados com atribuição CC BY e link visível a GeoNames; não chamar serviço remoto em runtime.

## D08 — Sem Swiss Ephemeris

Não instalada. A licença e as condições para distribuição comercial requerem análise própria antes de qualquer decisão futura.

## D09 — Sem armazenamento de dados pessoais

Dependências não introduzem servidor ou persistência. A futura calculadora deve processar entradas localmente e não registrá-las.
