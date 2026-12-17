# Roadmap

## Gate antes da identidade visual — Implementação 12

A etapa técnica foi estabilizada, mas a validação externa do Ascendente segue em ressalva. Próximo passo técnico: preencher os 32 casos manuais com saídas visíveis Astro.com/Astro-Seek, investigar diferenças e expandir referências JPL perto de ingressos lunares. A fase visual somente começa após aprovação explícita; contrastes e leitores de tela deverão ser repetidos após as artes aprovadas. Preview de Cloudflare também depende de autorização.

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
