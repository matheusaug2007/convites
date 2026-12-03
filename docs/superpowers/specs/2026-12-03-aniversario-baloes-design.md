# Aniversário: o buquê de balões

Data: 3 de dezembro de 2026
Segundo modelo da v2 (o primeiro é a Confra, `2026-12-03-confra-mesa-redonda-design.md`). Construído em `js/modelos/baloes.js` e `css/modelos/baloes.css`.

## Por que

O site vai ficar com **3 modelos**: confraternização, aniversário e chá de bebê. Todos precisam ser simples,
bonitos e dar **sentimento de pertencimento**: a pessoa faz um gesto sobre um objeto, vê quem já está lá e
termina vendo o próprio nome entre os outros. A Confra é a régua (mesa à noite); o aniversário precisa de um
objeto e de um gesto **diferentes** (não pode ser "a Confra com outra cor").

## Decisões do dono (3/dez/2026)

- **Conceito:** buquê de balões (escolhidos entre buquê de balões, bolo das velas e cartão assinado).
  O bolo foi descartado por repetir a vela da Confra; o cartão assinado por depender de mais texto.
- **Tom:** alegre e colorido, mas sem virar desenho infantil.
- **Presente:** opcional; escolhe 1 de 3 e ele vira um selo no balão. Sem lista longa e **sem Pix**.

## O que é

Um dia claro. O convidado **faz o próprio balão** (cor e nome) e o **solta**: ele sobe e se junta ao buquê de
quem já vai. No final vê o buquê de todos, com o seu em destaque. Os balões usam a marca do site: contorno em
tinta e preenchimento levemente deslocado (parece impressão desalinhada).

## As telas

1. **Capa:** "Ana faz" + idade grande (com sombra amarela deslocada), uma linha com dia, hora e local, o buquê de
   quem já vai, "Confirmar presença" e o link "Não vou conseguir ir".
2. **Faça o seu balão:** balão grande que mostra a cor e o nome conforme a pessoa escolhe (5 cores) e escreve;
   "Soltar meu balão" só habilita com nome. É a confirmação de presença.
3. **Vai com alguém?:** o seu balão já está no buquê (no meio, na frente, com um brilho amarelo atrás).
   Cada acompanhante vira outro balão, de outra cor, no próximo lugar livre. Até 3 e até o buquê encher (10).
4. **Presente (opcional):** três objetos redondos (livro, vinho, vale-presente) ou "Não precisa".
5. **Final:** "Até dia N!", o buquê de todos com os nomes, o seu em destaque e o presente como selo; dia da
   semana e data, hora e local soltos; "Como chegar" abre o mapa.
6. **Não vou:** "Que pena! Fica pra próxima." com um link para voltar.

## O que não pode acontecer

- Números no final (quantos confirmaram) ou lista de respostas.
- Pix, vaquinha, lista longa de presentes.
- Emojis, letras com serifa fina, rótulos em caixa-alta soltos acima dos títulos.
- Balões com cara de festa infantil (muitos tons, brilhos fortes, personagens).

## Movimento

- Entrada: o buquê sobe de baixo, uma vez (único momento em cascata); depois cada balão sobe e desce devagar,
  cada um no seu ritmo (só `transform`).
- Soltar: o balão grande sobe e some; o seu aparece no buquê subindo ao lugar dele (o fio vem junto).
- Acompanhante: o novo balão sobe até o lugar dele.
- Final: o buquê dá uma subidinha em onda e o selo do presente aparece pendurado.
- Tudo com GSAP; `prefers-reduced-motion` ou sem GSAP: mesmos estados, sem animar (`K.semMov()`).

## Como funciona por dentro

- Mesma interface dos outros modelos: `window.Modelos.baloes = { nome, montar }`, `montar(alvo)` → `{ destruir }`.
- O palco é um SVG de 100 x 80 que escala com a largura; há 10 lugares fixos (`LUGARES`), um nó onde todos os
  fios se encontram e uma ordem de preferência para o seu balão (`PREFERENCIA`: o do meio, na frente).
- Cada balão é um grupo `posição > balão > flutua`, para a subida e a flutuação não brigarem.
- Conteúdo de exemplo no bloco `DADOS` do topo (nome, idade, dias, hora, local, mapa, convidados, presentes).

## Fora do escopo

- Gravar respostas em banco: é modelo de vitrine, como a Confra.
- O modelo de chá de bebê (próximo). O Confete antigo saiu do carrossel; os arquivos continuam no repositório.
