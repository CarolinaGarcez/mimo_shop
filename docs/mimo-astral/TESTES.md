# Testes

## Implementação 01

A estrutura não continha testes astral nem recebeu teste de aplicação da loja.

## Implementação 02 — executado

Ambiente: Node v26.14.0, npm 11.21.3.

- `npm run test:astral:dependencies`: 2 testes passaram. Astronomy Engine importa e calcula longitude solar finita para uma data de referência; Moment Timezone importa TZDB 2026f e resolve zona/offset histórico (1900) e horário de verão (2006/2007).
- `npm audit`: zero vulnerabilidades reportadas na árvore instalada.
- `node scripts/build-pages.mjs`: passou e validou 118 arquivos allowlisted, incluindo bundles e licenças.
- Os bundles foram medidos com leitura de bytes e gzip padrão do Node. Astronomy Engine: 116.424 B / 46.706 B gzip; Moment Timezone completo: 735.209 B / 40.302 B gzip.

Estes são testes básicos de instalação e funcionamento, não validam precisão de posições do Sol/Lua, ascendente, zodíaco, conversões para todos os locais ou completude histórica local. A cobertura pré-1970 pode variar por zona.

## Próximos testes

Criar testes de domínio e conversões de data/hora, horário desconhecido, limites de signo, fusos históricos e transições de horário de verão. Usar casos de referência independentes e documentar tolerância; cobrir datas e locais extremos do intervalo suportado. Testar validação, acessibilidade e ausência de persistência de entradas. Verificar em cada build que documentação, testes e fontes não aparecem em `public/`.
