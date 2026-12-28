# Mimo Astral — Biblioteca visual · Share Studio

**Mimo Astral:** experiência gratuita, porta de entrada do ecossistema.  
**Mimo Digital:** loja de produtos digitais.  
**Vira Mato — Estúdio Criativo:** criação e desenvolvimento.

## Organização

- `mockups/`: referências visuais dos sete tipos de arte; inclui duas variações de Meu Universo Astral e o painel geral aprovado.
- `assets/share/backgrounds/`: cinco fundos temáticos sem texto.
- `assets/share/zodiac/`: doze ilustrações zodiacais individuais com transparência.
- `assets/share/decorations/`: elementos celestiais e botânicos individuais com transparência.
- `assets/share/frames/`: cinco molduras com transparência.
- `assets/share/manifest.json`: catálogo técnico, caminhos relativos, dimensões, cores de texto sugeridas.
- `originais-png/`: fundos e pranchas originais em PNG para futura edição/produção.

## Integração

1. Compare a estrutura existente do repositório do Mimo Astral antes de copiar.
2. Copie a pasta `assets/share/` para a área equivalente de assets da calculadora; mantenha os nomes em minúsculas e os caminhos do manifesto.
3. Escolha o fundo, o tipo de arte e o formato. O fundo já tem decoração nas margens; as molduras transparentes são alternativas opcionais, não camadas obrigatórias.
4. Carregue apenas os assets necessários. Use a Canvas API para desenhar fundo, ornamentos, signos, textos e créditos; preserve a proporção das ilustrações.
5. Renderize o resultado em 1080 × 1920 para Stories e 1080 × 1350 para Feed. Os arquivos de fundo têm proporções nativas variadas; planeje separadamente o enquadramento e a área de segurança de cada formato, evitando cortar ornamentos ou esticar o fundo. Esta biblioteca não inclui todas as 70 exportações finais.
6. Adicione textos dinâmicos com as fontes existentes da marca, carregadas antes da exportação. Sugestão: Young Serif (títulos), Bellefair (frases) e Space Grotesk (rótulos e créditos).
7. Preserve a assinatura do ecossistema, a chamada “Descubra seu universo gratuitamente” e o endereço CANÔNICO confirmado da calculadora. Não inclua data, horário e local de nascimento na arte por padrão.
8. Exporte PNG no navegador; ofereça download e compartilhamento quando suportado. Não altere o cálculo astronômico já existente.

## Conteúdo dos sete templates

| Tipo | Dados dinâmicos |
|---|---|
| Meu Universo Astral | Sol, Lua e Ascendente + síntese |
| Minha Essência | Signo solar + frase |
| Meu Lado Emocional | Signo lunar + frase |
| Como o Mundo me Vê | Ascendente + frase |
| Minha Energia | Elementos conforme resultados e metodologia definida |
| Meu Caos Astral | Frases lúdicas personalizadas |
| Minha Carta Astral | Resumo visual dos resultados; uma roda decorativa não equivale a um mapa natal calculado |

## Aprovação e limitações

- Os dois mockups individuais anteriores e o painel de referência são preservados como recebidos. As outras seis composições são novas propostas de design para revisão visual.
- Os textos e signos dos mockups são ilustrativos; os valores reais devem vir da calculadora.
- As ilustrações, molduras e ornamentos foram gerados em pranchas e separados em WebP, com transparência. A resolução dos recortes é adequada a elementos de composição e prévias, não a pôsteres ou ampliação irrestrita.
- Os mockups menores são referências de composição, não exportações em resolução final.
- Cores, composição e fontes devem ser testadas em celular; o endereço impresso nos mockups anteriores deve ser confirmado antes da publicação.
- Este pacote é uma biblioteca de assets, não um módulo JavaScript implementado. Nenhum repositório, commit ou deploy foi alterado.
