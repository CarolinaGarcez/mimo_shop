# Mimo Astral

**Mimo Astral — Seu universo nas estrelas** é uma ferramenta gratuita e permanente da Mimo Digital, criada e desenvolvida pelo Vira Mato — Estúdio Criativo. Esta pasta reúne a documentação interna da V1.0.

## Estado do desenvolvimento

- Implementação 01 preparou arquitetura e documentação.
- Implementação 02 fixou Astronomy Engine e Moment Timezone com dados TZDB completos.
- Implementação 03 criou um catálogo local GeoNames, importador reproduzível, busca por país e validação de localização manual.
- Implementação 04 criou conversão histórica de hora civil e intervalos UTC para dias locais sem horário.
- Implementação 05 calculou longitudes geocêntricas tropicais do Sol e da Lua e signos possíveis em dias sem horário.
- Implementação 06 implementou o ascendente por interseção geométrica oriental, com comparação algébrica publicada; validação direta com Astro.com/Astro-Seek ainda pendente.
- A página funcional provisória foi integrada em `/mimo-astral/`: apresentação, formulário, seleção local de cidade ou coordenadas, resultados do motor e estados de incerteza. A identidade visual definitiva, interpretações simbólicas editoriais e páginas individuais dos signos permanecem futuras. Não há resultados astrológicos simulados.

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

## Convenções

- Interface futura em `/mimo-astral/`; páginas de signos em `/mimo-astral/signos/`.
- Código em `js/astral/`, estilos em `css/astral/`, dados em `data/astral/`, artes finais em `assets/astral/`.
- Testes em `tests/astral/`; documentação interna neste diretório.
- O site estático usa `node scripts/build-pages.mjs`, com allowlist. Fontes do GeoNames, documentação, testes e `node_modules/` não entram na publicação.

## Abrir localmente

Na raiz do repositório, execute `node scripts/build-pages.mjs` e, em outro terminal, `node scripts/serve-pages-local.mjs`. Abra `http://127.0.0.1:8788/mimo-astral/`. O servidor estático precisa servir os módulos e JSON locais pelo mesmo host; não abra o HTML por `file://`. A saída fica em `public/` e contém apenas os arquivos na allowlist.
- As rotas da ferramenta permanecem protegidas até integração da página completa. O mini livro personalizado em PDF está fora do escopo da V1.0.

## Testes

Execute `npm run test:astral` para os testes de dependências e catálogo. Consulte `TESTES.md` para resultados e limitações.
