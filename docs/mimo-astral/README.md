# Mimo Astral

## Implementação 12 — estabilização técnica

Resumo, evidências e limitações: [RELATORIO-ESTABILIZACAO-IMPLEMENTACAO-12.md](RELATORIO-ESTABILIZACAO-IMPLEMENTACAO-12.md). Para validação externa manual do Ascendente, use a planilha com 32 casos em [ASCENDENTE-CASOS-REFERENCIA-MANUAL.md](ASCENDENTE-CASOS-REFERENCIA-MANUAL.md). Os valores externos ainda estão vazios; o Ascendente segue aprovado com ressalvas.

Comandos locais: `npm ci`, `npm run test:astral`, `npm audit`, build isolado em `backups/<nome-novo>` e `node scripts/serve-pages-local.mjs`. A identidade visual não começou.

## Implementacao 11 — auditoria tecnica

A auditoria funcional, de privacidade, regressao e astronomia foi registrada em [RELATORIO-AUDITORIA-IMPLEMENTACAO-11.md](RELATORIO-AUDITORIA-IMPLEMENTACAO-11.md). A suite final passou 109/109. As 50 comparacoes Sun/Lua usam respostas NASA/JPL Horizons fixadas. Foram adicionadas uma guarda de signo perto de limites e correcao do servidor local. A lista para a futura fase visual esta em [CHECKLIST-IDENTIDADE-VISUAL.md](CHECKLIST-IDENTIDADE-VISUAL.md); a identidade final nao foi iniciada.


## Implementacao 10 — paginas de signos

O gerador estatico `scripts/generate-astral-sign-pages.mjs` cria o indice e as 12 paginas individuais a partir da base central. Execute `node scripts/generate-astral-sign-pages.mjs` apos editar os conteudos. As paginas incluem links de navegacao, metadados SEO e chamada ao produto Universo Mistico do catalogo existente. O build publica os arquivos de rota, mas retira suas URLs do sitemap ate aprovacao do lancamento. Nenhuma arte ou paleta final e definida nesta etapa.


**Mimo Astral — Seu universo nas estrelas** é uma ferramenta gratuita e permanente da Mimo Digital, criada e desenvolvida pelo Vira Mato — Estúdio Criativo. Esta pasta reúne a documentação interna da V1.0.

## Estado do desenvolvimento

- Implementação 01 preparou arquitetura e documentação.
- Implementação 02 fixou Astronomy Engine e Moment Timezone com dados TZDB completos.
- Implementação 03 criou um catálogo local GeoNames, importador reproduzível, busca por país e validação de localização manual.
- Implementação 04 criou conversão histórica de hora civil e intervalos UTC para dias locais sem horário.
- Implementação 05 calculou longitudes geocêntricas tropicais do Sol e da Lua e signos possíveis em dias sem horário.
- Implementação 06 implementou o ascendente por interseção geométrica oriental, com comparação algébrica publicada; validação direta com Astro.com/Astro-Seek ainda pendente.
- Implementação 08 integrou a página funcional provisória em `/mimo-astral/`: apresentação, formulário, seleção local de cidade ou coordenadas, resultados do motor e estados de incerteza. A identidade visual definitiva permanece futura. Não há resultados astronômicos simulados.
- Implementação 09 acrescentou conteúdo autoral estruturado para os 12 signos, 36 interpretações (Sol, Lua e ascendente), páginas estáticas individuais e apresentação personalizada que só interpreta posições confirmadas.
- Implementação 10 completou template estático reutilizável, navegação, SEO e CTA de produto para as doze páginas; suas URLs ficam fora do sitemap até a aprovação do lançamento.
- A chamada da coleção Universo Místico consulta o catálogo de produtos publicado e habilitado; atualmente identifica o Calendário Pôster 2027, sem copiar preço ou checkout para o Mimo Astral.

## Dados locais de cidades

Fonte oficial GeoNames sob CC BY 4.0, com atribuição exibida no seletor. O snapshot de 16/12/2026 tem 70.235 localidades em 245 códigos de país/território, 4.423 no Brasil. Veja o inventário em [`CIDADES.md`](CIDADES.md) e a proveniência/checksums no `data/astral/cities/index.json`.

O processamento pode ser repetido com:

```powershell
npm run data:astral:import
```

O comando baixa os dumps oficiais atualizados e regenera os arquivos. Para reprocessar a cópia de origem já baixada:

```powershell
npm run data:astral:import -- --offline
```

A atualização online requer acesso à Internet e `curl` (`curl.exe` no Windows) disponível no `PATH`; o modo offline usa os arquivos em cache e não requer rede.

A cobertura internacional usa lugares povoados do `cities5000`; lugares menores podem não aparecer. Brasil utiliza o dump nacional completo de povoações. A busca por país carrega JSON local sob demanda, sem enviar consultas ou dados de nascimento a serviços externos. Alternativamente, pode-se informar coordenadas e fuso IANA manualmente.

## Signos e conteúdo

O arquivo `data/astral/signs/signs.json` é a fonte estruturada de nomes, símbolos, regências, elementos, modalidades, características e interpretações. As páginas estáticas são geradas a partir dessa fonte com `node scripts/generate-astral-sign-pages.mjs`; rode o gerador depois de alterar os textos e revise o diff. As páginas geradas ficam em `mimo-astral/signos/<slug>/` e são publicadas pela allowlist.

As interpretações são leituras simbólicas, não diagnósticos nem fatos comprovados sobre personalidade. Resultados incertos mostram apenas posições/signos possíveis e não exibem interpretação personalizada como confirmada.

## Convenções

- Interface em `/mimo-astral/`; índice e 12 páginas individuais em `/mimo-astral/signos/`.
- Código em `js/astral/`, estilos em `css/astral/`, dados em `data/astral/`, artes finais em `assets/astral/`.
- Testes em `tests/astral/`; documentação interna neste diretório.
- O site estático usa `node scripts/build-pages.mjs`, com allowlist. Fontes do GeoNames, documentação, testes e `node_modules/` não entram na publicação.

## Abrir localmente

Na raiz do repositório, execute `node scripts/build-pages.mjs` e, em outro terminal, `node scripts/serve-pages-local.mjs`. Abra `http://127.0.0.1:8788/mimo-astral/`. O servidor estático precisa servir os módulos e JSON locais pelo mesmo host; não abra o HTML por `file://`. A saída fica em `public/` e contém apenas os arquivos na allowlist.

O mini livro personalizado em PDF continua fora do escopo da V1.0.

## Testes

Execute `npm run test:astral` para os testes de dependências, catálogo, motor, conteúdo e integração. Consulte `TESTES.md` para resultados e limitações.
