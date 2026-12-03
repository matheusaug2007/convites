# Chá de bebê: a manta de retalhos

Data: 3 de dezembro de 2026
Terceiro e último modelo da v2 (os outros: Confra e Balões). Construído em `js/modelos/manta.js` e `css/modelos/manta.css`.
Com ele o site fica com os **3 modelos** pedidos: confraternização, aniversário e chá de bebê.

## Por que

Mesma ideia dos outros dois: a pessoa faz um gesto sobre um objeto, vê quem já está lá e termina vendo o próprio
nome entre os outros (pertencimento). O objeto e o gesto precisam ser **diferentes** da mesa (Confra) e do
buquê (Balões). No chá de bebê o objeto mais afetivo é a manta que o bebê vai usar: cada convidado costura um
retalho nela.

## Decisões do dono (3/dez/2026)

- **Conceito:** manta de retalhos (entre manta, varal de roupinhas e árvore de folhas). O varal parecia com o
  buquê (coisas penduradas em fios); a árvore deixaria os nomes pequenos.
- **Paleta:** neutra (sálvia, creme e areia), para servir a menino ou menina; o cliente troca por azul ou rosa.
- **Presente:** o tamanho da fralda (P, M, G ou "Outro") vira um selinho no retalho. Sem Pix.

## O que é

Um dia calmo. O convidado **escolhe o tecido** (6 opções), **escreve o nome** (bordado numa etiqueta) e
**costura**: o retalho grande voa até a manta e se une aos de quem já vai. No final vê a manta completa com o
seu retalho em destaque.

## As telas

1. **Capa:** "Chá de bebê" + "da Maya", uma linha com dia, hora e local, a manta (4 x 3 retalhos, os de quem já vai
   com o nome na etiqueta e os outros vazios, tracejados), "Costurar meu retalho" e "Não vou conseguir ir".
2. **Escolha o seu retalho:** retalho grande que mostra o tecido e o nome conforme a pessoa escolhe e escreve;
   "Costurar" só habilita com nome. É a confirmação de presença.
3. **Vai com alguém?:** o seu retalho já está na manta, no meio, com a borda mais grossa. Cada acompanhante vira
   outro retalho, de outro tecido, no próximo lugar livre. Até 3 e até a manta encher (12 lugares).
4. **Fralda:** P, M, G ou "Outro" (objetos redondos) ou "Não precisa".
5. **Final:** "Até dia N!", a manta completa com os nomes, o seu retalho em destaque com o selinho da fralda;
   dia da semana e data, hora e local soltos; "Como chegar" abre o mapa.
6. **Não vou:** "Que pena! Fica pra próxima." com um link para voltar.

## O que não pode acontecer

- Números no final (quantos confirmaram) ou lista de respostas.
- Pix, vaquinha, lista longa de presentes.
- Emojis, serifa fina, rótulos em caixa-alta soltos acima dos títulos.
- Cara de desenho infantil: nada de personagens, cores berrantes ou brilhos fortes.

## Movimento

- Entrada: os retalhos aparecem com um leve crescer (único momento em cascata). A manta fica parada: é um modelo
  calmo, sem movimento contínuo.
- Costurar: o retalho grande voa até o seu lugar na manta (a manta aparece enquanto ele voa) e a linha da costura
  "corre" uma vez em volta do retalho.
- Acompanhante: o novo retalho aparece no lugar dele e a costura corre.
- Final: a manta dá uma respirada em onda e o selinho da fralda aparece no seu retalho.
- Tudo com GSAP; `prefers-reduced-motion` ou sem GSAP: mesmos estados, sem animar (`K.semMov()`).

## Como funciona por dentro

- Mesma interface dos outros modelos: `window.Modelos.manta = { nome, montar }`, `montar(alvo)` → `{ destruir }`.
- O palco é um SVG de 100 x 76 que escala com a largura; há 12 lugares (`LUGARES`, grade 4 x 3 de retalhos de
  20 x 20) e uma ordem de preferência para o seu retalho (`PREFERENCIA`: o do meio primeiro).
- Os 6 tecidos são `<pattern>` (`mt-p0` a `mt-p5`): bolinhas, listras, ondas, estrelas, xadrez e ponto cruz.
- O retalho grande é desenhado centrado em 0,0 e ampliado; o voo escala a partir do centro
  (`transformOrigin: "50% 50%"`), senão pousa fora do lugar.
- Conteúdo de exemplo no bloco `DADOS` do topo (bebê, dias, hora, local, mapa, convidados, tamanhos de fralda).

## Fora do escopo

- Gravar respostas em banco: é modelo de vitrine, como os outros.
- Nuvem, Ursinho e Ele ou ela saíram do carrossel; os arquivos continuam no repositório.
