# Checklist da identidade visual — Mimo Astral

## Gate técnico

- [x] Implementação 12 estabilizada e relatório registrado.
- [x] Artes fornecidas inventariadas; 17 assets organizados e verificados pelo manifesto.
- [x] Referências originais mantidas localmente, ignoradas pelo Git e fora da allowlist de publicação.
- [ ] Validação externa do Ascendente continua pendente; consultar `ASCENDENTE-CASOS-REFERENCIA-MANUAL.md` e o relatório da Implementação 12.
- [ ] Investigar o teste preexistente de campanha identificado na auditoria da Implementação 11, sem incluí-lo nesta etapa de assets.

## Antes de implementar a composição

- [ ] Confirmar as variantes das marcas: os logos avulsos diferem dos símbolos de estrela/raposa vistos na homepage mockup.
- [ ] Receber arquivos independentes da mandala, ícone de Ascendente, estrelas/ornamentos e versões de ícones, caso devam ter movimento separado.
- [ ] Receber referência ou aprovação de composição mobile e do formulário/calculadora.
- [ ] Definir o tratamento visual do relatório sem implementar PDF, que não pertence ao escopo atual.
- [ ] Confirmar direitos e aprovação de uso das artes e das marcas.

## Aplicação visual isolada

- [ ] Aplicar `#21162F`, `#C9AFE9`, `#DCC197` e `#FCF6EF` em CSS isolado sob `.astral-page`.
- [ ] Usar Young Serif e Space Grotesk locais, com licença OFL mantida.
- [ ] Integrar ilustrações a páginas individuais e resultados sem introduzir caminhos quebrados.
- [ ] Não recortar a prancha rasterizada para simular assets individuais sem aprovação.
- [ ] Criar uma composição responsiva própria e validá-la em 320/360/390/768/1024/1440 px.
- [ ] Respeitar `prefers-reduced-motion`; animações continuam fora da Implementação 13.

## Acessibilidade, privacidade e regressão

- [ ] Verificar texto alternativo, contraste, foco, headings, teclado e leitor de tela.
- [ ] Manter os dados de nascimento fora de URL, storage, cookies, analytics, logs e requests externos.
- [ ] Reexecutar testes Astral, auditoria de dependências, build por allowlist e testes originais da loja.
- [ ] Comparar DOM/CSS/arquivos da loja com `main`; não alterar produtos, campanhas, preços ou checkout.
- [ ] Não publicar páginas incompletas no sitemap e não realizar merge ou deploy sem autorização própria.
