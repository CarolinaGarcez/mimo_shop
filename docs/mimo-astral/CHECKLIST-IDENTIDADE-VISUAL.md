# Checklist da identidade visual — Mimo Astral

## Implementação 16 — resultados

- [x] Aplicar cards Sol/Lua/Ascendente com CSS isolado, fontes e tokens locais.
- [x] Resolver imagens de signo e ícones de Sol/Lua pelo manifesto; usar `contain`, dimensões e alt text disponíveis.
- [x] Apresentar interpretação e frase existentes; disponibilizar essência, características, potencialidades e reflexões em controles nativos expansíveis.
- [x] Preservar incerteza: graus/interpretações/arte confirmada não são atribuídos a possibilidade; Ascendente indisponível mantém glifo tipográfico.
- [x] Usar acentos cromáticos centralizados nos registros de signos sem afastar a paleta principal.
- [x] Não acrescentar ação falsa para compartilhar; manter pontos de extensão sem funcionalidade anunciada.
- [ ] Aprovação visual da composição responsiva pela responsável.
- [ ] Revisão manual assistiva e validação externa obrigatória do Ascendente.

## Gate técnico

- [x] Implementação 12 estabilizada e relatório registrado.
- [x] Artes fornecidas inventariadas; 17 assets organizados e verificados pelo manifesto.
- [x] Referências originais mantidas localmente, ignoradas pelo Git e fora da allowlist de publicação.
- [ ] Validação externa do Ascendente continua pendente; consultar `ASCENDENTE-CASOS-REFERENCIA-MANUAL.md` e o relatório da Implementação 12.
- [ ] Investigar o teste preexistente de campanha identificado na auditoria da Implementação 11, sem incluí-lo nesta etapa de assets.

## Antes de implementar a composição

- [x] Utilizar as marcas oficiais avulsas fornecidas. Os símbolos de estrela/raposa do mockup não foram extraídos nem usados no lugar dos logos oficiais.
- [ ] Receber arte independente de Ascendente e elementos/ornamentos para movimento; a mandala vetorial da implementação é uma composição geométrica, não asset entregue.
- [ ] Aprovar a adaptação mobile inicial e a futura composição da calculadora; só há mockup de homepage desktop.
- [ ] Definir o tratamento visual do relatório sem implementar PDF, que não pertence ao escopo atual.
- [ ] Confirmar direitos e aprovação de uso das artes e das marcas.

## Aplicação visual isolada

- [x] Aplicar `#21162F`, `#C9AFE9`, `#DCC197` e `#FCF6EF` na capa, isolados sob `.astral-home-page`.
- [x] Usar Young Serif e Space Grotesk locais, com licença OFL mantida.
- [ ] Integrar ilustrações a páginas individuais e resultados sem introduzir caminhos quebrados.
- [ ] Não recortar a prancha rasterizada para simular assets individuais sem aprovação.
- [x] Criar adaptação responsiva inicial e validar 320/360/390/768/1024/1280/1440 px; aprovação visual mobile continua pendente.
- [x] Respeitar `prefers-reduced-motion`; efeitos completos permanecem reservados à Implementação 18.

## Implementação 14 — capa construída

- [x] Aplicar paleta e fontes locais na capa, isolada à classe `.astral-home-page`.
- [x] Usar logos Mimo Digital e Vira Mato fornecidas, sem alterar desenho, proporção ou cores.
- [x] Usar fundo galáctico local e manter a mandala em SVG separada.
- [x] Incluir conceitos de Sol, Lua e Ascendente; marcar a representação de Ascendente como tipográfica.
- [x] Incluir navegação, créditos, perfis oficiais e aviso de entretenimento.
- [x] Adaptar inicialmente a composição a notebook, tablet e celular sem referências mobile.
- [ ] Aprovação visual das capturas desktop/mobile pela responsável antes da Implementação 15.
- [ ] Revisão assistiva completa de contraste/leitor de tela.
- [ ] Completar efeitos visuais na Implementação 18, respeitando `prefers-reduced-motion`.
- [ ] Manter validação externa do Ascendente como gate obrigatório antes do lançamento.

## Implementação 15 — calculadora

- [x] Reutilizar paleta, fontes e tokens da capa com CSS isolado à rota Astral.
- [x] Estilizar campos civil/local, seleção de país/cidade, localização manual, checkbox, estados de foco/seleção/erro/carregamento e ações.
- [x] Exibir explicação do horário desconhecido, aviso de privacidade, estado incerto e erro sem depender só de cor.
- [x] Preservar busca GeoNames local e testar sugestões brasileiras/internacionais, cidades homônimas via label região/país e falhas históricas.
- [x] Confirmar data, hora, resultados conhecidos/indeterminados, ambiguidade, entrada manual, reset e fluxo de teclado no Chrome.
- [x] Testar overflow em 1440, 1280, 768, 390 e 320 px; salvar capturas em pasta interna excluída do build.
- [ ] Aprovação visual da calculadora, já que não existe mockup específico.
- [ ] Revisão manual com leitor de tela e confirmação de contraste assistiva.
- [ ] Qualquer controle futuro de escolha de instante ambíguo precisa de definição funcional; hoje ambas as opções são mostradas sem preferência automática.

## Acessibilidade, privacidade e regressão

- [ ] Verificar contraste e texto alternativo com leitor de tela; foco/teclado e headings da rota foram inspecionados no navegador.
- [ ] Manter os dados de nascimento fora de URL, storage, cookies, analytics, logs e requests externos.
- [x] Reexecutar testes Astral, npm audit e build por allowlist. O QA original da loja foi executado e repetiu a falha preexistente do fixture de uma campanha.
- [x] Confirmar que os arquivos alterados nesta etapa não incluem DOM/CSS comercial, produtos, campanhas, preços ou checkout; alteração de build limita-se à extensão SVG do manifesto Astral.
- [ ] Não publicar páginas incompletas no sitemap e não realizar merge ou deploy sem autorização própria.
