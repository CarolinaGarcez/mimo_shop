# Mimo Astral Implementacao 21: privacidade, seguranca e dados

## Escopo

Foi acrescentada uma secao sobre o Mimo Astral dentro da politica existente em privacidade.html. Nenhuma politica separada foi criada. As secoes anteriores foram preservadas. Nesta tarefa nao foram alterados layout comercial, catalogo, produtos, precos, checkout, links da loja, sitemap ou robots.txt.

## Auditoria do fluxo de dados

- Data, hora e local sao lidos dos campos pelo codigo da pagina e usados pelo motor astronomico no navegador. A validacao rejeita datas inexistentes/futuras e fora da faixa configurada, horarios fora do formato permitido, coordenadas fora dos limites terrestres e fusos IANA invalidos.
- A busca de paises usa um indice JSON do mesmo site. Ao selecionar um pais, a pagina carrega o arquivo JSON de cidades correspondente, tambem do mesmo site; pesquisa e ranking das cidades ocorrem no navegador. A selecao fornece cidade/coordenadas/fuso ou, no modo manual, coordenadas e fuso validados. Isso nao e uma consulta a API externa de geocodificacao.
- O conversor usa Moment Timezone e dados de fusos IANA incluidos localmente. As posicoes usam bibliotecas locais. O codigo Astral inspecionado nao envia data, horario, coordenadas, cidade ou resultados para endpoints externos. O navegador requisita arquivos do proprio dominio, inclusive o indice e o arquivo do catalogo escolhido. O servidor de hospedagem recebe as requisicoes e pode registrar metadados tecnicos como IP e arquivos solicitados; os registros do provedor nao podem ser verificados apenas pelo codigo cliente.
- Nao ha chamadas do codigo Astral a analytics, pixels ou armazenamento de resultados. A unica chave localStorage da interface e mimo-astral-effects, com valor on/off para a preferencia de animacoes. Nao ha uso Astral de sessionStorage.
- Os campos permanecem preenchidos enquanto a pagina esta aberta. O resultado existe no estado em memoria e na interface. Nova consulta remove a apresentacao do resultado, mas mantem os campos; o comando Reiniciar formulario limpa campos e resultado. O codigo nao persiste esses dados. O comportamento de restauracao de pagina/formulario do proprio navegador e externo ao estado controlado pela aplicacao.
- A arte e desenhada em Canvas e convertida a PNG no navegador. O codigo de composicao recebe signos/posicoes e textos editoriais; nao recebe campos de data, hora, local nem coordenadas. A imagem inclui nomes de signos e posicoes confirmadas, nunca os dados de nascimento. Download grava arquivo no dispositivo sob acao da pessoa. navigator.share e chamado apenas quando se escolhe compartilhar; a pessoa escolhe eventual destino. A plataforma externa pode tratar a imagem e legenda segundo suas proprias praticas.
- O HTML da pagina inclui um link para GeoNames e links sociais no rodape. Sao navegados quando selecionados; nao sao usados para carregar o catalogo ou calcular dados.

## Verificacoes de seguranca

- Removidos os atributos name dos campos de nascimento, pais, cidade, coordenadas e fuso. O calculo usa referencias diretas aos elementos; um submit nativo de fallback nao serializa esses dados como parametros GET. Os botoes de formato de arte mantem seus nomes, sem dados pessoais.

- **Exposicao e URLs:** os campos nao sao enviados por GET nem colocados em query string/hash. Formulario e calculo rodam via JavaScript. O codigo inspecionado nao registra dados pessoais em console; nao ha logs Astral no cliente.
- **XSS/injecao:** nos modulos Astral, a montagem de textos usa createElement/textContent, atributos fixos e replaceChildren. A busca nao injeta texto como HTML. A busca por innerHTML, outerHTML, insertAdjacentHTML, eval e new Function nos modulos Astral nao encontrou uso.
- **Validacao:** datas, horas, selecao de cidade, codigos de pais, latitude/longitude e fuso IANA sao validados. Uma cidade precisa corresponder ao registro carregado; coordenadas manuais sao limitadas a latitude -90..90 e longitude -180..180.
- **Artes:** o codigo Canvas desenha dados dos signos e interpretacoes, e os testes existentes da Implementacao 19 cobrem exportacoes Stories/Feed. A inspecao do fluxo confirma que data, hora, cidade e coordenadas nao sao argumentos nem texto da arte. Destinos de share ainda podem receber a arte/legenda apos escolha voluntaria.
- **Dependencias:** npm audit executado nesta implementacao; resultado registrado abaixo. As bibliotecas Astral estao versionadas e servidas localmente no build.
- **CSP e headers:** _headers define default-src 'self', object-src 'none', base-uri 'self', frame-ancestors 'none', form-action restrito, script-src self mais hash inline e Brevo, style/font com origens Google e connect-src self/Brevo. Tambem define HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy strict-origin-when-cross-origin e Permissions-Policy para camera/geolocation/microphone/payment. Essas regras sao globais; o script Astral nao carrega Brevo nem Google Fonts. A allowlist Brevo existe para o formulario comercial, nao para o Astral.
- **Provedor:** os headers protegem o navegador conforme configurado no arquivo, mas nao revelam politicas de logs/reteno do Cloudflare nem confirmam a configuracao efetiva de producao sem uma requisicao ao site publicado. A CSP por si so nao impede o provedor de hospedagem de observar requisicoes HTTP.

## Divulgacao e build

- sitemap.xml nao contem rotas Mimo Astral. robots.txt permite crawling geral; portanto, ausencia no sitemap nao e controle de acesso e as paginas nao devem ser tratadas como secretas.
- Busca por referencias a Mimo Astral na homepage principal nao encontrou link de divulgacao. A propria ferramenta possui links de retorno a loja.
- O build usa allowlist explicita de arquivos. Os diretorios de documentacao, evidencias, backups e referencias, e arquivos ZIP internos nao estao no build reconstruido. Os JSON de catalogo de cidades e assets Astral estao no build porque a ferramenta precisa deles; sao dados de lugares publicos, nao dados de nascimento submetidos por visitantes.
- Nenhum merge, deploy ou publicacao foi realizado. A alteracao permanece local para revisao e autorizacao.

## Texto acrescentado a politica para revisao

> ### Mimo Astral
>
> O Mimo Astral e uma ferramenta interativa para calcular e apresentar interpretacoes astrologicas a partir da data, do horario e do local de nascimento informados pela pessoa visitante. Esses dados sao usados no navegador para determinar posicoes celestes e considerar o fuso horario correspondente a data e ao local.
>
> A pesquisa de paises e cidades usa catalogos JSON servidos pelo proprio site. A lista de paises e carregada primeiro; os dados de cidades sao solicitados conforme a pessoa escolhe um pais. O fuso horario e resolvido com dados IANA incluidos no site. O codigo da ferramenta nao envia nascimento, localizacao ou resultado a servicos externos de calculo ou geocodificacao. Ainda assim, o servico de hospedagem recebe as requisicoes necessarias para abrir a pagina e seus arquivos e pode registrar dados tecnicos da conexao, como endereco IP, horario e arquivos solicitados. A solicitacao do arquivo de cidades pode indicar qual catalogo de pais foi carregado.
>
> A ferramenta nao grava data, horario, local, coordenadas ou resultados em cookies, localStorage ou sessionStorage. Enquanto a pagina esta aberta, os valores permanecem nos campos e o resultado e mantido na memoria da pagina. Iniciar uma nova consulta remove o resultado da apresentacao, mas mantem os campos preenchidos. O botao para reiniciar o formulario limpa os campos e o resultado. Fechar ou recarregar a pagina encerra o estado ativo da ferramenta; o navegador pode ter mecanismos proprios de restauracao de paginas ou formularios.
>
> A preferencia para ativar ou desativar animacoes pode ser gravada no armazenamento local do navegador pela chave mimo-astral-effects, com o valor on ou off. Ela nao contem dados de nascimento e pode ser removida nas configuracoes de armazenamento do navegador.
>
> Se a pessoa escolher criar uma arte compartilhavel, o navegador monta um PNG no proprio dispositivo. A arte apresenta apenas nomes de signos e posicoes confirmadas; nao inclui data, horario, pais, cidade ou coordenadas de nascimento. Baixar a imagem salva uma copia no dispositivo. O botao de compartilhar abre o recurso do navegador ou sistema operacional somente apos acao voluntaria. Se a pessoa selecionar outro aplicativo ou servico, esse servico podera receber a imagem e a legenda e tratar esses dados conforme suas proprias praticas. A Mimo Digital nao controla as praticas ou os registros dessas plataformas externas.
>
> Duvidas sobre privacidade relacionadas ao Mimo Astral podem ser enviadas para mimodigital.studio@gmail.com.

## Resultados

- npm run test:astral: 114 testes aprovados, 0 falhas, 0 ignorados.
- npm audit: 0 vulnerabilidades.
- Build local: 479 arquivos allowlisted validados; destino backups/mimo-astral-preview-16b.
- QA Chromium do compartilhamento: seis artes PNG, dimensoes Stories/Feed, legenda, fallback, download, estados incertos, viewport 390 px; zero erros do browser e zero respostas 4xx. Verificacao da legenda/share confirmou que a data, hora, cidade e coordenadas de nascimento nao aparecem.
- git diff --check: aprovado.

## Limitacoes

Esta e uma auditoria do codigo e do build local, nao uma inspecao dos logs ou configuracoes da conta Cloudflare, Brevo ou das plataformas sociais. Os navegadores e sistemas operacionais controlam restauracao de formularios, downloads e destinos de compartilhamento. Nenhuma declaracao de conformidade juridica foi acrescentada.
