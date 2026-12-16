# Relatório — Implementação 13

**Branch:** `feature/calculadora-astral`
**Data:** 16/12/2026
**Situação:** organização técnica dos assets concluída; layout definitivo não aplicado.

## Resultado

Foram visualmente inventariadas as 24 imagens fornecidas. Foram organizadas 17 cópias de produção: fundo, dois elementos celestes, doze ilustrações zodiacais e duas logos. As origens permanecem intactas no diretório local ignorado pelo Git. Os signos agora apontam para nomes ASCII e caminhos reais, validados pelo manifesto. O catálogo de conteúdo associa os arquivos às páginas e aos resultados, sem renderizá-los nem alterar o layout atual.

As artes convertidas foram codificadas como WebP no Chrome local a qualidade 0,98, sem recortar ou redimensionar. A transparência real foi lida nos pixels: Sol e Lua são transparentes; fundo e ilustrações zodiacais são opacos. Os logos foram copiados byte a byte: Mimo Digital já estava em WebP; Vira Mato permanece PNG para preservar integralmente seus pixels e cores.

### Tamanho

| Conjunto | Antes | Depois | Redução |
|---|---:|---:|---:|
| 17 arquivos organizados | 51.558.260 bytes | 14.518.254 bytes | 37.040.006 bytes (71,8%) |
| Todas as 24 referências locais, incluindo mockups | 71.710.104 bytes | — | — |

As dimensões originais foram mantidas. O fundo tem 1672 × 941 px; as ilustrações zodiacais, 1086 × 1448 px cada. Não gerei variantes de tamanho responsivo porque a composição final ainda não está definida; os originais continuam locais para futuras exportações sociais.

## Marcas e mockups

- `logo1.webp` é a marca Mimo Digital fornecida; seu SHA-256 é idêntico a `assets/img/logo/logo1.webp`, já existente na loja.
- `selo_viramato.png` é a marca Vira Mato fornecida; foi preservada sem recompressão. O mockup da homepage mostra símbolo de raposa, que não veio como arquivo independente.
- Os mockups observados são: homepage desktop, página individual de Aquário, prancha de elementos, pôster de Aquário e relatório editorial. Os mockups de Touro e Peixes repetem byte a byte suas ilustrações, e foram excluídos do catálogo final.
- Não foi encontrado mockup específico do formulário/calculadora ou de mobile. A prancha não foi dividida em recortes; mandala, Ascendente, estrelas e adornos não estão disponíveis em arquivos separados. Esses pontos estão documentados em `INVENTARIO-ASSETS.md` e `DIRECAO-ARTISTICA.md`.

## Arquitetura e segurança da publicação

- `data/astral/assets/manifest.json` centraliza os 17 arquivos, dimensões, formatos, tamanhos, transparência, alt text e associações.
- `js/astral/services/asset-catalog.js` valida o manifesto local; `sign-content.js` associa a arte do signo usado na interpretação.
- `scripts/optimize-astral-assets.mjs` recria os WebP sem bibliotecas npm adicionais: `npm run assets:astral:optimize`.
- `scripts/build-pages.mjs` publica somente assets no manifesto e falha para arquivo ausente, tamanho divergente, formato inesperado ou caminho externo a `assets/astral/`.
- O build testado não publicou mockups, fontes de referência, documentação, testes, scripts, `node_modules/` ou arquivos temporários. A pasta local de referências permanece intacta e agora está em `.gitignore`.
- Young Serif e Space Grotesk foram encontrados em `assets/fonts/`, junto às licenças OFL já existentes; não foram duplicados nem baixados.

## Testes e evidências

| Verificação | Resultado |
|---|---|
| `npm run test:astral` | Aprovada: 114 testes passaram, nenhum falhou. Inclui caminhos, 12 associações, bytes, duplicatas e transparência. |
| `node scripts/build-pages.mjs --out-dir backups/astral-implementation-13-check` | Aprovada: 409 arquivos declarados na allowlist e 419 arquivos na saída final (inclui dez páginas de produto geradas); 17 assets Astral presentes e zero arquivos bloqueados. |
| Duplicatas no conjunto de origem | 2 mockups são cópias exatas das imagens de Touro e Peixes; ambos não foram duplicados no catálogo. Nenhuma duplicata entre os 17 arquivos finais. |
| Transparência | Aprovada por varredura de alpha em todos os pixels: Sol, Lua e os dois logos contêm transparência; fundo e doze artes zodiacais não. |
| Regressão da loja | Falhou no fixture de uma campanha: o helper executou e repetiu “O carrossel não concluiu a renderização para 1 campanha(s)”, falha já reproduzida em `main` na Implementação 12. Os arquivos comerciais consultados — homepage, catálogo, scripts comerciais, produtos, preços, campanhas e checkouts — não foram alterados nesta implementação. |
| Lockfile e dependências | `package-lock.json` preservado; nenhuma dependência adicionada ou alterada. |

O auxiliar executável de regressão é `scripts/qa/run-campaign-browser-check.mjs`, acionado por `npm run qa:shop:campaign-browser -- URL`; ele requer que o servidor local que serve o build esteja ativo. O build e o navegador foram usados localmente, sem deploy.

## Arquivos da implementação

- Assets gerados em `assets/astral/backgrounds/`, `celestial/`, `logos/` e `zodiac/`; diretório `elements/` preparado e vazio, como `icons/` e `social/`.
- Manifesto em `data/astral/assets/manifest.json`; caminhos ajustados na base `data/astral/signs/signs.json`.
- Serviço de catálogo e integração de conteúdo em `js/astral/services/`.
- Pipeline de otimização, validação do build e auxiliar de regressão em `scripts/`.
- Testes em `tests/astral/assets.test.js` e `tests/astral/sign-content.test.js`.
- Documentação atualizada: `ASSETS.md`, `ARQUITETURA.md`, `DECISOES.md`, `ROADMAP.md`, `PENDENCIAS.md`, `CHANGELOG.md` e `CHECKLIST-IDENTIDADE-VISUAL.md`; novos arquivos `INVENTARIO-ASSETS.md`, `DIRECAO-ARTISTICA.md` e `RELATORIO-IMPLEMENTACAO-13.md`.

## Pendências para a Implementação 14

1. Confirmar qual variante de Mimo Digital e Vira Mato deve aparecer no Mimo Astral, já que os símbolos do mockup não acompanham os arquivos avulsos.
2. Receber arquivos independentes da mandala, Ascendente e elementos para movimento se forem necessários.
3. Aprovar a composição da calculadora e os layouts mobile; não há essas referências visuais.
4. Aplicar a paleta `#21162F`, `#C9AFE9`, `#DCC197` e `#FCF6EF`, e as fontes locais, em CSS isolado; validar responsividade, acessibilidade e regressão.
5. Manter o gate de validação externa do Ascendente e o problema conhecido do fixture de campanha registrados antes do lançamento.

Nenhuma posição astronômica, lógica da calculadora, produto, preço, checkout ou arquivo de layout da loja foi alterado. Não foi feito merge ou deploy.
