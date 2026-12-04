# Três convites com jeitos diferentes, sem nomes dos outros

Data: 4 de dezembro de 2026
Rascunho aprovado: `.superpowers/brainstorm/1177-1796383429/content/bolo-estilo.html` (estilo A, "No traço da marca").

## Por que

O dono sentiu dois problemas nos 3 modelos do site (Confra, Balões, Manta):

1. **Privacidade.** O convidado vê o nome de todo mundo que confirmou. Isso expõe quem vai e pode fazer
   alguém desistir de ir por causa de outro convidado. Os outros podem aparecer, mas **sem nome**
   (pratos, velas, retalhos); só o nome do próprio convidado e dos acompanhantes dele aparece.
2. **Tudo igual.** Os três seguem o mesmo caminho (capa, digita o nome, aparece junto com os outros) e só
   muda a cara. Cada um precisa ter o seu jeito de responder.

## O que muda em cada modelo

### Confra (mesa redonda): mesmo caminho, sem nomes dos outros

- O fluxo continua igual: capa → sentar → nome → acompanhantes → amigo secreto → quem leva → fim (e "não vou").
- Os lugares ocupados continuam com prato (a pessoa ainda escolhe onde sentar, com o aconchego da mesa),
  mas **sem o nome** de quem está lá. Vale para capa, sentar e fim.
- Na mesa só aparecem o nome do convidado (âmbar, com os selos) e o dos acompanhantes dele.
- No código: `DADOS.lugares` deixa de guardar nomes e passa a marcar só ocupado/livre
  (`[true, true, true, null, null, true, true, true]`), para que um cliente real nunca coloque nomes ali.

### Aniversário: modelo novo "Bolo" (substitui os Balões)

Um bolo com velas. **Acender a sua vela é a confirmação.** As velas acesas são de quem já confirmou,
sem nome e sem número.

Telas:

1. **Capa:** "Ana faz" / idade grande (com a sombra amarela deslocada) / uma linha "Seg, 21 dez · 19h · Casa da Ana";
   o bolo com algumas velas acesas e a vela do convidado apagada com contorno pontilhado coral;
   botão "Vou!" e link "Não vou conseguir ir".
2. **Nome:** "Qual o seu nome?"; o bolo; campo "Seu nome" e botão "Acender minha vela" (desabilitado com campo vazio).
3. **Confirmado:** "Te espero lá!" / "Sua vela já está acesa."; o bolo com a vela dele acesa;
   embaixo a linha de data, hora e local e o link "Como chegar" (abre o mapa).

**Não vou:** a vela do convidado solta só uma fumacinha (como vela que acabou de apagar), com uma frase curta e
gentil e um link "Voltar" para a capa, caso tenha tocado sem querer.

Sem acompanhantes, sem presentes, sem Pix.

Visual (estilo A aprovado): fundo creme `#fffaf0` com brilho `#fff1cf` no alto; tinta `#16153a` nos contornos e
no botão; cobertura rosa `#ff8fa8` com pingos; faixa coral `#ff5a4d`; prato com sombra amarela `#ffd84a`; velas
coloridas (azul `#2b3cff`, amarelo `#ffd84a`, coral `#ff5a4d`, verde `#2fbf71`) com chamas amarelas contornadas.
Letra Outfit (títulos 700/800).

Movimento:
- Abertura: o bolo entra e assenta; as velas acesas acendem uma a uma; a vela do convidado fica esperando.
- Confirmar: a chama da vela dele acende com um pequeno "puf" e um brilho; o bolo dá um balanço leve.
- Não vou: fumacinha subindo da vela dele.
- Quem pede "reduzir movimento" vê os estados finais.

### Chá de bebê (Manta): mesmo caminho, sem nomes dos outros

- O fluxo continua: capa → retalho → acompanhantes → fralda → fim (e "não vou"). Sem Pix (já não tem).
- Os retalhos de quem já vai aparecem **sem etiqueta de nome** (só o tecido). A etiqueta com nome fica só no
  retalho do convidado e nos dos acompanhantes. A escolha de fralda continua como selo no retalho dele.
- No código: `DADOS.convidados` deixa de ter nome (`[tecido, lugar]`).

## Fora do escopo

- O convite real do churrasco (`/churrasco/`) também mostra nomes; o dono decide depois. Não mexer.
- Gravar respostas em banco: continuam modelos de vitrine.
- O vídeo de divulgação já gravado (`divulgacao/story.html`) não muda.

## O que não pode acontecer

- Nome de outro convidado em qualquer tela, nem em texto escondido para leitor de tela.
- Número de confirmados.
- Lista de respostas, fileira de botões-pílula, letras finas nos títulos, emojis.
- No Bolo: acompanhantes, presentes ou Pix.

## Abordagens consideradas

1. **Bolo como arquivo novo do zero** sobre o Kit *(escolhida)*: `js/modelos/bolo.js` e `css/modelos/bolo.css`
   (prefixo `bo-`), mesma interface (`window.Modelos.bolo = { nome, montar }`). Os Balões saem do carrossel.
2. Reformar os Balões para virar bolo: sobra muito código de outro desenho; descartada.

Para Confra e Manta não há alternativa real: é tirar os nomes dos dados e do desenho.

## O que muda no projeto

- Novo: `js/modelos/bolo.js`, `css/modelos/bolo.css`.
- `index.html`: o slide `data-modelo="baloes"` vira `data-modelo="bolo"` (nome "Bolo", festa "Aniversário"),
  com capinha nova (mini bolo do estilo A); trocar os links de `baloes.css`/`baloes.js` pelos do bolo.
- `css/style.css`: bloco `.t-baloes` vira `.t-bolo`.
- `js/modelos/confra.js`: dados sem nomes; `desenharNomes()` só desenha o convidado e acompanhantes.
- `js/modelos/manta.js` (e o CSS se precisar): retalhos dos outros sem etiqueta.
- Os arquivos dos Balões ficam no repositório, só deixam de ser carregados (dá para voltar se quiser).
- `DESIGN.md`: trocar a linha do aniversário pelo Bolo; acrescentar a regra "nunca mostrar nome de outros convidados".
- Já feito e ainda sem commit: a faixa azul do topo do convite aberto saiu (`css/carrossel.css`).

## Restrições

- Mesma interface do Kit; o carrossel chama `montar()` ao abrir e `destruir()` ao fechar.
- Tamanhos em `cqw`; campos com no mínimo 16px; toques com no mínimo 44px.
- Data sempre futura (`Kit.dataFutura`); conteúdo de exemplo num bloco `DADOS` no topo
  (aniversariante, idade, dias, hora, local, mapa, quantas velas e quais acesas).
- Celular primeiro: cabe sem rolar a 360×640 e 385×766.

## Deixado para quem construir (minhas escolhas, dá para corrigir)

- Quantidade de velas: 8, com 5 acesas no exemplo; a do convidado no meio.
- Texto do "não vou": "Que pena! Fica pra próxima."
- Desenho exato da fumaça, tempos e curvas das animações.
