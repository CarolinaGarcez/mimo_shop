# Catálogo de assets — Mimo Astral

## Implementação 16 — uso na apresentação de resultados

- Os doze assets com `sign` no manifesto são usados no cartão do signo somente quando há um resultado único confirmado. O serviço confere os registros pelo manifesto local; a imagem conserva proporção, não é recortada/recolorida e usa o alt text catalogado.
- `sol` e `lua` do mesmo manifesto ilustram os cabeçalhos dos dois posicionamentos; o Ascendente conserva o glifo tipográfico `ASC`, sem arte criada.
- Atributos `data-share-surface`/`data-position`/`data-sign` identificam a estrutura para uma futura implementação de imagens sociais, mas nenhuma imagem compartilhável é gerada nesta etapa.
- A paleta (até três acentos) de cada signo fica na propriedade `visualSettings.palette` de `data/astral/signs/signs.json`, centralizada para reutilização. Não foi adicionado asset novo nem referência fora do manifesto.

## Implementação 13

Os arquivos finais preparados estão em `assets/astral/`. O manifesto versionado `data/astral/assets/manifest.json` registra identificador, caminho público, finalidade, dimensões, formato, bytes, transparência real, texto alternativo e signo ou marca associado. A lista de imagens publicada é montada a partir desse manifesto pelo build.

Há 17 assets listados: 1 fundo, 2 ilustrações celestes, 12 ilustrações zodiacais e 2 logos. Não há imagem referenciada sem arquivo. Os caminhos dos doze signos também são preenchidos em `data/astral/signs/signs.json`; o catálogo de conteúdo associa a ilustração correta a cada signo sem alterar a apresentação atual.

### Organização

- `assets/astral/backgrounds/`: fundo galáctico.
- `assets/astral/zodiac/`: as doze ilustrações, em nomes ASCII padronizados.
- `assets/astral/celestial/`: Sol e Lua, com transparência confirmada por leitura dos pixels.
- `assets/astral/logos/`: cópias fornecidas das marcas, sem recompressão ou alteração de cor.
- `assets/astral/icons/`: vazio; o material de ícones recebido é uma prancha composta, não arquivos isolados.
- `assets/astral/elements/`: vazio; estrelas, mandala e ornamentos aparecem incorporados em composições e na prancha.
- `assets/astral/social/`: vazio; foi recebido um pôster de Aquário, mas não um conjunto exportável de artes sociais.
- `assets/fonts/`: Young Serif e Space Grotesk locais, com arquivos de licença OFL já existentes; são compartilhados pela loja e não foram duplicados.

### Produção e publicação

`npm run assets:astral:optimize` recria as cópias WebP a partir das referências locais usando Chrome, Chromium ou Edge instalado, sem dependência npm nova. A qualidade configurada é 0,98; não há recorte, redimensionamento ou alteração da proporção. As duas logos são copiadas byte a byte. O diretório local `mimo-astral/referencias_mimo_astral/` está ignorado pelo Git e não entra no build. O build copia exclusivamente os assets enumerados pelo manifesto, valida caminhos e tamanho registrado e recusa entradas fora de `assets/astral/`.

Mockups, material fonte, testes, scripts e documentação continuam fora da saída do Cloudflare Pages. A saída de build contém apenas os arquivos aprovados por allowlist.

Consulte [INVENTARIO-ASSETS.md](INVENTARIO-ASSETS.md), [DIRECAO-ARTISTICA.md](DIRECAO-ARTISTICA.md) e [RELATORIO-IMPLEMENTACAO-13.md](RELATORIO-IMPLEMENTACAO-13.md) para origem, inspeção, comparação de tamanhos e limitações.

## Implementação 14 — assets em uso na capa

A homepage utiliza `galaxia` como fundo; `mandala-zodiacal` é um SVG vetorial local criado para a composição, com Sol e Lua colocados como imagens locais independentes; os ícones oficiais de Sol/Lua acompanham os três conceitos introdutórios. `mimo-digital` está no cabeçalho e no rodapé; `vira-mato` aparece no rodapé. Os dois logos mantêm seus arquivos, proporções, cores e pixels originais. O selo Vira Mato escuro está sobre uma base creme para preservar legibilidade sem alterar a arte.

O manifesto agora contém 18 assets. O SVG tem 760 × 760 e foi incluído na mesma validação de caminho/tamanho e allowlist do build. A mandala é uma construção vetorial da implementação, não um asset fornecido ou aprovação final de ilustração independente.
