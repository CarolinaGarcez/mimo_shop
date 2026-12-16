# Checklist — futura identidade visual do Mimo Astral

## Gate t?cnico atualizado ? Implementa??o 12

Antes de iniciar a fase visual, revise `RELATORIO-ESTABILIZACAO-IMPLEMENTACAO-12.md`. A compara??o direta do Ascendente segue pendente; use `ASCENDENTE-CASOS-REFERENCIA-MANUAL.md` e registre somente sa?das externas observadas. N?o marque esse gate como conclu?do com os valores do pr?prio motor. O teste do fixture de campanha foi reproduzido em `main` e est? identificado como preexistente. A identidade visual aguarda aprova??o expl?cita.

A identidade visual não faz parte da Implementação 11. Iniciar esta lista somente após aprovação da auditoria e entrega dos assets/brand guide aprovados.

## Aprovação e materiais

- [ ] Receber arquivos-fonte, paleta, tipografia, espaçamentos e regras de uso aprovadas.
- [ ] Registrar origem, direitos/licenças e responsável por cada arte.
- [ ] Receber ou aprovar 12 ilustrações zodiacais; conferir alt text e formatos.
- [ ] Receber fundos, ícones, elementos celestes e eventuais artes sociais finais.
- [ ] Confirmar que não serão usados placeholders nem caminhos inexistentes.

## Implementação isolada

- [ ] Mapear tokens em CSS exclusivo sob `.astral-page` e `css/astral/`.
- [ ] Preservar integralmente o CSS, DOM e layout comercial da loja fora da rota Astral.
- [ ] Aplicar as configurações por signo já preparadas em `data/astral/signs/signs.json`.
- [ ] Não criar imagens de compartilhamento nem PDF sem aprovação de escopo.
- [ ] Conferir ícones, fontes locais, carregamento, responsividade e movimento reduzido.

## Acessibilidade, SEO e privacidade

- [ ] Testar contraste de texto, foco, labels, ordem de heading e nomes acessíveis.
- [ ] Validar teclado e leitor de tela em apresentação, formulário, resultados e páginas dos signos.
- [ ] Repetir viewports 320/360/390/768/1024/1440 px e checar overflow.
- [ ] Manter dados de nascimento fora de URLs, storage, cookies, analytics, logs e requests externos.
- [ ] Revisar alt text, títulos, descriptions, canonicals e Open Graph sem dados pessoais.
- [ ] Manter as páginas dos signos fora do sitemap até a aprovação explícita de lançamento.

## QA e publicação

- [ ] Rodar `npm run test:astral`, `npm audit` e build por allowlist.
- [ ] Repetir teste funcional browser, console, performance e falhas de rede.
- [ ] Reexecutar regressão da homepage, catálogo, produtos, preços, campanhas e links de checkout.
- [ ] Conferir CSP, headers e redirects no ambiente Cloudflare Preview autorizado.
- [ ] Conferir loja intacta e revisar diffs contra `main`.
- [ ] Solicitar aprovação separada antes de merge, sitemap de produção ou deploy.
