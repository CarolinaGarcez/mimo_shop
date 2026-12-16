# Privacidade

## Verificação da Implementação 12

No Chrome headless com dados sintéticos, a URL não recebeu query, cookies estavam vazios e LocalStorage/SessionStorage tinham zero entradas. Requisições de cálculo e busca foram para o build local; não houve requisição a GeoNames/Nominatim ou outro terceiro. Nenhuma exceção ou log com dados de nascimento foi observado. A inspeção do edge Cloudflare permanece pendente porque não houve deploy/preview autorizado.

## Evidencia de auditoria — Implementacao 11

No Chrome headless, o fluxo astral usou requests de mesma origem para módulos, índice/arquivo local de cidades, conteúdo e catálogo estático. A única origem `data:` observada era SVG de ícones nativos de data/hora do navegador. Com dados sintéticos, a URL não recebeu query/hash, `document.cookie` ficou vazio e local/session storage tinham zero entradas; não houve exceções JS nem envio a geocodificação/analytics. A inspeção está limitada à rota astral e ao servidor local, não aos cabeçalhos reais Cloudflare.


A pesquisa de cidades ocorre no navegador usando somente dados GeoNames empacotados no próprio site. Carrega-se um índice local pequeno; o arquivo estático do país escolhido é buscado no mesmo domínio. Consultas, sugestões e seleção não são enviadas à GeoNames, Nominatim, mecanismos de busca ou outros serviços.

Data, horário e local de nascimento não são transmitidos nem persistidos por esta funcionalidade. O módulo não usa cookies, localStorage, sessionStorage nem logs para essas entradas. A entrada manual também é processada localmente. O link de atribuição para GeoNames abre apenas se a pessoa usuária clicar; não contém dados de nascimento.

O serviço central de cálculo também opera apenas em memória: não mantém histórico entre chamadas, não escreve no console e normaliza exceções sem incluir valores de entrada ou stack trace na resposta. A integração usa somente os arquivos estáticos same-origin do catálogo local; fusos e cálculos astronômicos são executados nas bibliotecas já carregadas no cliente/Node.

O seletor exibe atribuição CC BY 4.0 a GeoNames. Esta nota interna não substitui revisão da política pública antes do lançamento.

Na Implementação 09, o navegador também carrega por caminhos same-origin a base editorial estática dos signos e `data/products.json`. Esses arquivos não recebem informações do formulário. A chamada da coleção é filtrada localmente e aponta para uma rota interna de produto; não envia data, hora ou local de nascimento.
## Implementação 08 — formulário

Data, horário e local permanecem em memória na página e são passados diretamente ao motor local. Não são salvos em cookies, local/session storage, URL ou logs; não há ferramenta de análise nem requisições de geocodificação. As requisições de catálogo são somente arquivos JSON estáticos do mesmo site. Recarregar/fechar a página descarta os valores.
