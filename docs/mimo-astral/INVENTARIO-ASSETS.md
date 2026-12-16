# Inventário visual das referências

Inspeção manual das 24 imagens presentes em `mimo-astral/referencias_mimo_astral/` em 16/12/2026. As dimensões e a presença de transparência dos assets finais estão no manifesto; o tamanho abaixo é o arquivo de referência original.

## Fundo, elementos e marcas

| Origem | Bytes | Identificação após inspeção |
|---|---:|---|
| `bg/bg.png` | 2.465.876 | Fundo galáctico roxo, azul e magenta, sem transparência. |
| `elementos/Ícone Solar Dourado Ornamental.png` | 1.833.519 | Sol dourado ornamental isolado; transparência real. |
| `elementos/Lua Crescente Dourada Celestial.png` | 1.785.194 | Lua crescente dourada com estrelas; transparência real. |
| `logos/logo1.webp` | 90.904 | Logo Mimo Digital com flor de lótus e lettering magenta/creme; é byte a byte igual a `assets/img/logo/logo1.webp` da loja. |
| `logos/selo_viramato.png` | 348.522 | Selo circular verde-escuro Vira Mato — Estúdio Criativo; preservado em PNG, sem mudança de pixels. |

## Ilustrações zodiacais

Todas são composições verticais com moldura cósmica, signo ilustrado e glifo. A associação foi confirmada pelo conteúdo visual e pelo glifo, não apenas pelo nome do arquivo. Cada uma mede 1086 × 1448 px e tem fundo opaco.

| Signo | Arquivo original | Bytes |
|---|---|---:|
| Áries | `ilustrações signos/Carneiro Cósmico em Ouro e Carmesim-1.png` | 3.378.159 |
| Touro | `ilustrações signos/Touro Dourado entre Flores Celestiais-1.png` | 3.306.839 |
| Gêmeos | `ilustrações signos/Gêmeos Celestial em Simetria Dourada-1.png` | 4.387.007 |
| Câncer | `ilustrações signos/Caranguejo Celestial em Azul Lunar-1.png` | 3.876.250 |
| Leão | `ilustrações signos/Leão Celestial em Ouro e Estrelas-2.png` | 3.411.811 |
| Virgem | `ilustrações signos/Astrologia Celestial com Trigo Dourado-2.png` | 3.632.010 |
| Libra | `ilustrações signos/Balança Celestial em Ouro e Flores-2.png` | 3.837.683 |
| Escorpião | `ilustrações signos/Escorpião Dourado no Cosmos Místico-2.png` | 3.558.059 |
| Sagitário | `ilustrações signos/Arqueira Celestial sob a Lua Dourada-3.png` | 3.729.298 |
| Capricórnio | `ilustrações signos/Capricórnio Celestial em Ouro e Teal-3.png` | 3.585.630 |
| Aquário | `ilustrações signos/Aquário derramando águas cósmicas-3.png` | 4.466.091 |
| Peixes | `ilustrações signos/Peixes Celestiais em Dança Cósmica-3.png` | 3.865.408 |

## Pranchas e mockups

| Origem | Bytes | Conteúdo observado / papel |
|---|---:|---|
| `mockups referencia/Homepage cósmica Mimo Astral-1.png` | 2.240.628 | Referência desktop da apresentação: composição dividida, título à esquerda e mandala zodiacal à direita. |
| `mockups referencia/Aquário_ O Universo Fora da Caixa-2.png` | 2.429.913 | Página individual de Aquário em formato desktop. |
| `mockups referencia/Kit de Elementos Gráficos Mimo Astral.png` | 2.534.591 | Prancha rasterizada com mandala, símbolos, botões, ícones e ornamentos; não contém exports individuais. |
| `mockups referencia/Pôster Astrológico de Aquário Celestial-3.png` | 2.695.807 | Pôster vertical de Aquário; referência de futura composição social, não um conjunto de 12 artes. |
| `mockups referencia/Relatório Mimo Astral_ Seu Universo nas Estrelas-4.png` | 3.078.658 | Mockup de relatório editorial multipágina, com apresentação Sol/Lua/Ascendente e páginas em papel claro; não implementado como PDF. |
| `mockups referencia/Touro Dourado entre Flores Celestiais-1.png` | 3.306.839 | Cópia byte a byte da ilustração de Touro acima. Duplicata excluída dos assets finais. |
| `mockups referencia/Peixes Celestiais em Dança Cósmica-3.png` | 3.865.408 | Cópia byte a byte da ilustração de Peixes acima. Duplicata excluída dos assets finais. |

## Lacunas confirmadas

- O diretório `icones/` está vazio. O mockup da prancha mostra um ícone de Ascendente, mas ele não existe como arquivo isolado; não foi recortado nem recriado.
- A mandala zodiacal, os pontos estelares e ornamentos estão embutidos no fundo, nas ilustrações ou na prancha. Não há arquivos individuais para animação independente.
- Não há mockup específico do formulário/calculadora, tela mobile ou resultados como página web. O relatório é editorial e o pôster representa apenas Aquário.
- Não há conjunto pronto de artes sociais para os doze signos. A pasta `assets/astral/social/` permanece vazia.
- A marca do mockup de apresentação usa símbolo estelar para Mimo Digital e raposa para Vira Mato. Os arquivos avulsos fornecidos são respectivamente a marca de lótus (idêntica à logo da loja) e o selo circular de folhas. Os sinais do mockup não foram extraídos da imagem nem substituíram os arquivos oficiais fornecidos; confirmar a variante aprovada antes da aplicação visual.

Os originais continuam intactos no diretório local e estão ignorados pelo Git e pelo build. Só os 17 arquivos catalogados no manifesto entram na publicação.
