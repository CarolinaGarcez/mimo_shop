# Mimo Astral — Implementação 19

## Entrega

Na etapa Revelação, o botão **Compartilhar meu universo astral** abre um diálogo acessível para escolher Stories (1080 × 1920) ou Feed (1080 × 1350) e um dos três temas. O Canvas é a prévia e a mesma superfície é exportada como PNG. A composição usa apenas fundos, mandala, símbolos, signos, constelações, ornamentos, fontes e logos locais aprovados. As imagens são criadas no dispositivo.

O fluxo inclui download PNG, Web Share API de arquivo quando `navigator.canShare({ files })` permite, alternativa de download em navegadores sem compartilhamento de arquivos, cópia da legenda e retorno aos resultados. Escape fecha o diálogo e devolve foco ao botão de abertura. A legenda e a imagem só mostram posições `valid` com signo presente no catálogo. Lua/Ascendente/Sol incertos ou indisponíveis são omitidos; a frase editorial só aparece com Sol confirmado. A arte e a legenda não incluem dados de nascimento ou localização.

## Temas e formatos

- **Universo Místico:** nebulosa local, estrelas e mandala zodiacal.
- **Grimório Celestial:** papel creme, moldura e ramos Art Nouveau oficiais.
- **Céu Cósmico:** fundo azul local, mandala discreta e constelação oficial.
- Cada tema tem saídas Stories e Feed; nomes, frases e glifos conservam acentos e fontes locais.
- A composição deixa margens de segurança, respeita proporções das artes e não inclui URL pública nem QR Code.

## Validação executada

- Build local: `node scripts/build-pages.mjs --out-dir backups/mimo-astral-preview-19e` — passou; saída allowlist com 481 arquivos.
- QA Chrome desktop e celular: botão oculto antes do cálculo, acesso após cálculo, prévia Stories, fontes locais, dimensões PNG, download, compartilhamento de arquivo (stub local), cancelamento, fallback, cópia da legenda e checagem de privacidade passaram. `browserErrors` e respostas HTTP 4xx: zero.
- Geradas seis imagens PNG reais com os três temas e dois formatos. O fixture é sintético e fictício, não representa uma pessoa real; combinou os doze signos ao longo das seis artes.
- Gerador exercitado com cada um dos doze signos, nomes longos, Sol incerto, Lua incerta e Ascendente indisponível; somente posições confirmadas aparecem.
- A prévia móvel não causa rolagem horizontal. A interface mobile e foco após Escape foram conferidos no navegador.
- A Web Share API de sistema foi validada com substitutos locais de teste; nenhum dado foi enviado a uma rede ou aplicativo externo.
- `npm run test:astral`: 108/114 passaram; seis falhas nas verificações de manifesto/assets e conteúdo zodiacal persistem da Implementação 18 e permanecem fora da camada de compartilhamento (`asset manifest`, `sign records`, transparência de assets, metadados dos signos, páginas/ilustrações e `sign content`).

## Limitações

O suporte à partilha de arquivos depende do navegador, sistema e contexto seguro. Quando `navigator.canShare({ files })` não aceita o PNG, o botão de compartilhar baixa o arquivo e informa que deve ser partilhado manualmente. A publicação automática no Instagram não é oferecida. Não há URL/QR público na arte. A frase feed é omitida se o Sol não estiver confirmado; posições sem confirmação ficam fora da imagem/legenda. Assets e conteúdo zodiacal seguem a cobertura já aprovada pelo manifesto local.

## Evidências

- `evidencias/implementacao-19/universo-mistico-stories.png`
- `evidencias/implementacao-19/grimorio-celestial-stories.png`
- `evidencias/implementacao-19/ceu-cosmico-stories.png`
- `evidencias/implementacao-19/universo-mistico-feed.png`
- `evidencias/implementacao-19/grimorio-celestial-feed.png`
- `evidencias/implementacao-19/ceu-cosmico-feed.png`
- `evidencias/implementacao-19/preview-mobile.png`
- `evidencias/implementacao-19/validacao-compartilhamento.json`
- `scripts/qa/capture-astral-implementation-19.mjs`

Preview local: `http://127.0.0.1:8819/mimo-astral/`. Nenhum deploy, merge ou link público foi adicionado.

## Revalidação no build final de auditoria

A suíte atual `capture-astral-implementation-19.mjs` foi repetida no preview final `http://127.0.0.1:8822/mimo-astral/`; manteve os seis PNGs e validou download, cópia, suporte/fallback, incertezas, dimensões e responsividade sem erro de browser ou resposta 4xx.
