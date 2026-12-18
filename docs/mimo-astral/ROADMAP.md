# Roadmap

## Gate antes da identidade visual — Implementação 12

Registro histórico anterior à Implementação 22: a validação independente do Ascendente foi concluída dentro do escopo testado; a comparação manual com Astro-Seek é complementar e futura. A fase visual somente começa após aprovação explícita; contrastes e leitores de tela deverão ser repetidos após as artes aprovadas. Preview de Cloudflare também depende de autorização.

## Implementacao 11 — auditoria e aprovacao visual

Auditoria técnica concluída com ressalvas registradas em `RELATORIO-AUDITORIA-IMPLEMENTACAO-11.md`. Próxima etapa visual só começa após aprovação explícita; o checklist de assets, acessibilidade, regressão e gates está em `CHECKLIST-IDENTIDADE-VISUAL.md`. A comparação externa direta de ascendente e pontos de auditoria de acessibilidade/edge permanecem pendentes.


## Implementacao 10

Paginas estaticas dos doze signos geradas da base central e integradas ao build. A inclusao dessas URLs no sitemap de producao fica para a aprovacao de lancamento.

1. **Implementação 01 — preparação:** auditoria, branch, diretórios, documentação e proteção de arquivos internos. Concluída neste commit após revisão.
2. **Metodologia e dados:** método definido para fusos, GeoNames, Sol/Lua e ascendente tropical; validação ampliada de precisão e comparação direta do ascendente com sites externos pendentes.
3. **Núcleo astronômico:** conversão civil UTC, longitudes solares/lunares e interseção geométrica oriental implementadas com testes locais; comparação externa e integração entre etapas permanecem pendentes.
4. **Interface funcional:** apresentação, formulário, horário desconhecido, validação e resultados acessíveis. Concluída na Implementação 08, com identidade visual provisória.
5. **Conteúdo:** doze páginas de signos, interpretações solares/lunares/ascendentes e chamada baseada no catálogo da coleção Universo Místico. Concluída na Implementação 09.
6. **Integração e lançamento:** identidade visual aprovada, allowlist, CSP, rotas, sitemap/robots, revisão de privacidade, QA e aprovação explícita antes de publicação.

7. **Preparação visual (Implementação 13):** inventário visual, otimização local sem dependências novas, assets originais preservados, manifesto e validação de publicação. Concluída sem aplicar layout ou animações.
8. **Identidade visual (Implementação 14):** capa aplicada com tokens e marcas fornecidas, composição vetorial zodiacal, responsividade inicial, descrições Sol/Lua/Ascendente e rodapé. Revisar capturas e aprovar visualmente antes de avançar. Animações ficam para a Implementação 18; comparação externa do Ascendente permanece gate de lançamento.
9. **Calculadora (Implementação 15):** experiência de formulário estilizada com a identidade da capa; aguardando aprovação visual.
10. **Resultados (Implementação 16):** cartões personalizados com ativos locais, estados incertos explícitos, conteúdo recolhível e integração de produto existente. O fluxo visual foi corrigido na Implementação 16B para quatro etapas exclusivas, calculadora editorial compacta, autocomplete e Grimório por capítulos. Aguardar aprovação visual antes da Implementação 17.

Cada etapa depende de critérios de aceite registrados antes de começar. Este roadmap não autoriza merge ou deploy.

11. **Revisão 16B.2:** refinamento da interface e das páginas dos signos concluído em preview local, com regressões astronômicas aprovadas. Aguardando análise visual humana; não realizar merge ou deploy sem autorização.

12. **Identidade tipográfica 16C:** incorporar Henny Penny, Princess Sofia e Bellefair localmente com licenças, aplicar a hierarquia Astral e apresentar preview/capturas para aprovação. Sem alteração comercial, merge ou deploy.
## Implementação 18 — concluída para revisão visual

Implementados cursor/rastro, estrelas, movimento de mandala e lua, transições, revelação sequencial e controle de efeitos. Build local e QA desktop/mobile, incluindo virada 3D, executados; seis testes de assets/conteúdo zodiacal fora do escopo falham e foram registrados no relatório. A aprovação visual da responsável continua necessária antes de iniciar a Implementação 19.
## Implementação 19 — concluída para revisão visual

Personalização local Canvas, seis composições Stories/Feed, três temas, exportação PNG, Web Share com fallback, legenda e privacidade implementadas. As seis amostras fictícias e a validação ficam no relatório 19. Aguardar aprovação visual antes de nova implementação.
# Auditoria integrada final — revisão antes de lançamento

Implementações 18/19 auditadas no preview local. O build foi reconstruído em `backups/mimo-astral-preview-16b`. A listagem do sitemap foi corrigida para omitir todas as rotas Mimo Astral enquanto não houver aprovação e autorização de lançamento. O aceite continua condicionado à aprovação visual humana, à conclusão das pendências de privacidade e conteúdo/assets, à comparação externa do ascendente e à revisão das evidências de acessibilidade e loja. Nenhuma etapa aqui autoriza merge ou deploy.


## Implementação 20 — estabilização técnica

Conclu?da para revisão: contratos dos testes de assets e conteúdo alinhados à arquitetura atual sem reduzir validações; corrigida a margem responsiva da mandala em 390 px; preview local reconstruído. Suíte Astral 114/114, npm audit sem vulnerabilidades, build de 479 arquivos e verificações de navegador executadas. Detalhes e ressalvas em RELATORIO-IMPLEMENTACAO-20.md. Aguardando aprovação visual; sem alterações da loja, merge ou deploy.

## Auditoria final — Implementação 23

O projeto permanece **bloqueado para aceite técnico final**: a regressão do carrossel não produziu resultado e duas dimensões do formulário precisam de repetição com hidratação confirmada. Zoom real de 200% requer navegador gráfico. A matriz automatizada não encontrou rolagem horizontal no portal, biblioteca, signos, resultados ou grimório. Ver `RELATORIO-FINAL-MIMO-ASTRAL-V1.md` para comandos, evidências, limitações e proposta de arquivos para commit. Não merge/deploy sem aprovação visual e autorização expressa.

## Implementação 22 — validação geométrica independente concluída

A geometria do Ascendente foi comparada com Swiss Ephemeris 2.10.04 em 32 casos originais e três comparações numéricas suplementares. Diferença máxima: 0,002147°; tolerância previamente congelada para a avaliação formal: 0,01°. Todos os signos definidos concordaram. Estados incertos permaneceram incertos. Considera-se concluída a validação independente dentro desse escopo de entradas e metodologia; não é certificação científica nem precisão universal. A comparação manual com Astro-Seek fica como complemento futuro, não impeditivo por si só. Ver RELATORIO-VALIDACAO-EXTERNA-ASCENDENTE.md.

As pendências da Implementação 20 sobre contratos/testes e correção responsiva foram concluídas. Na Implementação 21, a seção Astral da política e as verificações locais de privacidade foram concluídas; permanecem limitações fora do código, como confirmação dos headers/logs efetivos do provedor e revisão humana da política. O gate de aprovação visual e lançamento da Implementação 23 continua separado.
