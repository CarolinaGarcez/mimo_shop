# Auditoria, limpeza e otimização do Mimo Shop — resultado parcial

**Estado:** incompleta. Nenhum arquivo do projeto foi removido, convertido, movido ou reorganizado nesta auditoria. Os critérios de conclusão não foram atingidos.

## Armazenamento

As medidas são somas aparentes dos comprimentos dos arquivos e incluem cópias completas de builds em `backups`; não equivalem à alocação física do NTFS.

| Medida | Inicial | Final | Observação |
|---|---:|---:|---|
| Projeto, excluindo `.git` | ~9,524 GB | ~9,524 GB | Nenhuma limpeza executada |
| `.git` por soma de arquivos | ~0,815 GB | ~0,815 GB | Histórico preservado |
| Projeto total aparente | ~10,339 GB | ~10,339 GB | Soma dos valores acima |
| Espaço livre C: | 0 bytes | 1.254.961.152 bytes (~1,17 GiB) | A variação ocorreu sem exclusão atribuível a esta auditoria |
| Redução atribuível à auditoria | — | 0% | 0 bytes liberados por alterações do projeto |

Pastas principais: `backups` ~8,514 GB / 104 diretórios; `docs` ~651 MB; `.git` ~815 MB; `assets` ~137 MB; `public` ~67 MB; `mimo-astral` ~112 MB; `data` ~32 MB; `node_modules` ~9 MB. Valores aparentes podem contar cópias repetidas.

## Git e prevenção

- 1.467 arquivos rastreados; 166 arquivos não rastreados; 44.986 arquivos ignorados; 199 entradas no status antes da auditoria.
- O estado local já continha alterações e uma exclusão pendente de `DEPLOYMENT.md`. Nada disso foi revertido ou alterado nesta auditoria.
- `git count-objects -vH`: 649,92 MiB de objetos loose, 183,97 MiB em pack, 0 bytes de garbage e 0 objetos prune-packable. Nenhuma compactação, prune ou reescrita de histórico foi feita.
- O `.gitignore` já cobre `backups`, `public`, `node_modules`, `.wrangler`, caches comuns, logs, temporários, relatórios de navegador e arquivos ZIP nomeados do projeto. Não foi alterado para evitar ignorar artefatos de deploy.
- Há 104 cópias de builds e previews sob `backups`. Quatro builds DCF04 desta conversa somam aproximadamente 322 MB aparentes e são saídas regeneráveis. A tentativa de remover somente essas quatro pastas foi **rejeitada pela revisão automática por ser uma exclusão recursiva**. Não foi usada outra ferramenta para contornar o bloqueio.

## Imagens, duplicidades e referências

Inventário recursivo, excluindo `.git`:

| Formato | Arquivos | Tamanho aparente |
|---|---:|---:|
| PNG | 3.314 | ~4,731 GB |
| WebP | 10.334 | ~2,170 GB |
| JPG/JPEG | 630 | ~191 MB |
| GIF | 12 | ~125 MB |

Esses números incluem muitas cópias em `backups`. Fora de `backups`, há 1.362 imagens: 1.097 PNG (~802,8 MB), 242 WebP (~40,2 MB), 12 JPG (~3,7 MB) e 11 GIF (~116,1 MB).

- SHA-256 encontrou 810 grupos de conteúdo idêntico no conjunto completo; 14.037 arquivos participam desses grupos, com ~6,936 GB aparentes de cópias adicionais. A maior parte é repetição integral de arquivos em builds.
- Fora de `backups`, há 228 grupos de imagens idênticas, 312 cópias além de um exemplar e ~199,7 MB aparentes. Várias são capturas históricas ligadas a auditorias distintas; foram preservadas até a revisão de suas referências.
- Não foi feita análise perceptual automatizada de similaridade; imagens visualmente parecidas não foram consideradas duplicatas.
- Não foi possível completar um mapa de dependências de cada imagem e caminho dinâmico. Não houve atualização de referências nem exclusões.
- A loja já entrega variantes WebP responsivas em `assets/img/optimized`, com PNG/JPG como fallbacks de `<picture>`, catálogo ou arquivos fonte. `index.html` usa `/assets/img/bg/banner.png` em Open Graph e Twitter; esse PNG foi preservado por compatibilidade social.
- Os assets publicados do Mimo Astral usam WebP no manifesto e nos dados dos signos. PNGs em `mimo-astral/referencias_mimo_astral` são fontes oficiais e foram preservados.
- Foram encontrados GIFs de evidência grandes, incluindo gravações do cursor (~22,26 MB e ~21,86 MB) e animações de páginas (~12,95 MB). Foram preservados por documentarem interações solicitadas.
- Não há `cwebp`, ImageMagick ou Pillow instalados. Nenhuma imagem foi convertida e a economia com WebP foi 0 bytes.

## Organização e validação

- Não houve reorganização de pastas, alteração de produtos, links, preços, checkouts, CSS ou funcionalidades.
- **Executado:** `npm run test:astral` — 114 testes passaram; 0 falharam, 0 cancelados ou ignorados.
- **Não executados:** build de produção após limpeza, inspeção visual antes/depois, catálogo e links de compra no navegador, checkouts, console/404, responsividade, acessibilidade, SEO, Canvas, compartilhamento, Grimório, animações e regressão comercial. Não houve limpeza após a qual executar uma comparação pós-alteração.
- Um build DCF04 anterior falhou por falta de espaço (`ENOSPC`); não é contado como build de produção validado.

## Pendências para conclusão

1. Liberar espaço no sistema por meio de uma ação de limpeza autorizada pela revisão de segurança; não remover builds nem evidências sem concluir sua classificação e referências.
2. Reavaliar as 104 builds e previews para escolher uma única saída necessária e classificar os snapshots históricos.
3. Construir mapa de referências estáticas e dinâmicas para imagens, relatórios, produtos e SEO.
4. Converter somente imagens elegíveis, comparar dimensões, transparência, aparência e tamanhos, atualizar todas as referências e manter originais quando forem fontes, fallbacks ou exigência de integração.
5. Reexecutar testes, build, validação de loja/Astral e inspeção visual antes/depois; registrar os resultados medidos.

**Conclusão:** este arquivo consolida a auditoria parcial. A limpeza, otimização e validação integral permanecem pendentes; não se declara a tarefa concluída.
