# Confra nova: a mesa redonda à luz de velas

Data: 3 de dezembro de 2026
Rascunhos aprovados (em `rascunhos-confra/`): `mesa-clima.html` (clima B), `fluxo-confra-v3.html` (as 7 telas) e `letras-confra.html` (letra C, Outfit).

## Por que

O dono vai vender convites de confraternização em dezembro e quer um modelo de vitrine que pareça
profissional, sem "cara de IA". A referência foi um convite gerado por outra IA: simples, com só o
essencial, muito espaço e um único enfeite. Os modelos de hoje parecem ilustração infantil e têm firula
demais. O site vai ficar com 3 modelos (confra, aniversário, chá de bebê); a Confra é o primeiro a ser
refeito e serve de régua para os outros.

## O que é

Um convite de confraternização em que o convidado **senta numa mesa redonda** vista de cima e um pouco
inclinada, de madeira, à luz de velas. A sensação que importa é de **pertencimento**: a pessoa escolhe o
lugar dela, vê quem já está ali e termina vendo a mesa cheia com o nome dela no meio.

## Objetivos

- Simples e tranquilo: uma coisa por tela, quase nada escrito, botões grandes para o dedo.
- Feito para celular (99% dos acessos), abrindo rápido no 4G.
- Cada resposta é um gesto **na mesa** (sentar, prato ao lado, presente no centro, objeto que voa até o prato).
- Animação com propósito, que dá vontade de continuar, não enfeite.

## Fora do escopo (agora)

- Gravar respostas num banco: é modelo de vitrine, como os de hoje. Ligar ao Supabase fica para o primeiro cliente.
- Os outros dois modelos (aniversário e chá de bebê) e a nova tela inicial do site: próximas etapas.
- Tirar Confete, Ursinho, Nuvem e Ele ou ela do carrossel: decisão já tomada (ficam 3), mas acontece quando os novos existirem.

## O que não pode acontecer

- **Números no final** (quantos confirmaram, painel com contagem). O final mostra a mesa com os nomes.
- **Resumo em forma de lista de respostas** ("Você leva: gelo · Amigo secreto: sim"). As escolhas aparecem na mesa, como selos.
- **Fileira de botões-pílula para escolher** (como a primeira versão da tela 6).
- Vaquinha / Pix na Confra.
- Letras finas nos títulos.
- Emojis (regra da casa: nada de ✨ e afins).

## Abordagens consideradas

1. **Escrever a Confra do zero sobre o Kit dos modelos** *(escolhida)*: arquivo novo, mesma interface
   (`window.Modelos.confra = { nome, montar }`, `montar(alvo)` devolve `{ destruir }`). A lógica antiga é
   toda de mesa retangular, vaquinha e painel numérico; quase nada se aproveita, e começar limpo deixa fácil
   trocar cores e textos por cliente.
2. Reformar a Confra atual por partes: sobra código morto misturado; descartada.

Para a mesa, três jeitos foram vistos: **perspectiva em código (CSS 3D)** *(escolhido: parece 3D e é leve)*,
3D de verdade com Three.js (pesado e demorado, fica para depois se quiser evoluir) e ilustração chapada
(próxima demais do que existe).

## Decisões do dono

- **Clima B:** madeira e velas, à noite. Fundo `radial-gradient` de `#3a2a1f` a `#120c09`; mesa de madeira
  (`#8a5a36` → `#5b371f`) com brilho de vela no centro; pratos creme `#f4ede2`; destaque âmbar `#ffb347`;
  texto creme `#f6ead8`.
- **Letra: Outfit** (títulos 600, texto 400/500/600). Sai a Instrument Serif fina e a DM Sans deste modelo.
- **Mesa redonda em perspectiva**, 8 lugares em volta, nomes por fora da mesa sem encostar na borda da tela.
- Pix e lista de presentes são peças opcionais nos modelos que as têm; **a Confra não tem Pix**.
- Acompanhante senta **ao lado** do convidado.

## As telas (ordem do convidado)

1. **Capa** (o que o cliente personaliza): etiqueta pequena com o nome da empresa/grupo, título "Confra 2026",
   uma linha com dia, hora e local; a mesa com quem já confirmou (lugares livres vazados); botão
   "Escolher meu lugar" e link "Não vou conseguir ir".
2. **Sentar:** "Onde você quer sentar?"; os lugares livres brilham; tocar num lugar escolhe.
   Embaixo, só a dica "Toque num lugar livre".
3. **Seu nome:** "Como te chamamos?"; o prato aparece no lugar escolhido; campo "Seu nome" e botão "Sentar".
4. **Acompanhante:** "Vai com alguém?"; o lugar ao lado vira prato com o nome digitado;
   "+ Mais alguém" (até 3) e "Pronto". Se não tiver lugar livre ao lado, usa o livre mais próximo.
5. **Amigo secreto:** "Entra no amigo secreto?"; um presente aparece no centro da mesa no lugar da vela;
   linha "Valor R$ 50 · sorteio dia 12"; "Quero entrar" e link "Dessa vez não".
6. **Quem leva o quê:** "Quer levar algo?"; a mesa, e embaixo três **objetos redondos com ícone**
   (Sobremesa, Gelo, Playlist). Tocar num faz ele acender e **voar até o prato** do convidado; isso já é a
   resposta (sem botão de confirmar). Link "Não precisa". Itens já pegos por outros não aparecem.
7. **Final:** etiqueta "Confra 2026", título "Até dia 19!" (dia real da data), a mesa cheia com todos os
   nomes, o do convidado em âmbar com **selos** ao lado (gelo, presente) conforme o que escolheu; embaixo,
   três linhas soltas com ícone: dia da semana e data, hora, local; link "Como chegar" (abre o mapa).

**Não vou conseguir ir:** uma tela curta e gentil ("Que pena! Fica pra próxima.") com a mesa sem o seu lugar
e um link para voltar, caso tenha tocado sem querer.

## Movimento

- Abertura: a mesa entra de cima e assenta; os pratos de quem já está aparecem um a um; a vela acende.
- Sentar: o lugar escolhido pulsa e o prato "pousa" nele; a mesa gira devagar para trazer o seu lugar à frente.
- Acompanhante: o prato desliza do seu para o lado.
- Amigo secreto: a vela dá lugar ao presente, que cai de leve no centro.
- Quem leva: o objeto voa do rodapé até o seu prato e vira selo.
- Final: a mesa se afasta um pouco para caber tudo; os nomes aparecem em onda; brilho suave das velas.
- Tudo com GSAP (já usado no site). Quem pede "reduzir movimento" vê os estados finais, sem animar.

## Restrições

- Mesma interface dos outros modelos (`js/modelos/kit.js`), aberto por cima da página pelo carrossel.
- Tamanhos em `cqw` (o convite escala com a largura da tela), como os outros modelos.
- Campos de texto com 16px no mínimo (iPhone não dá zoom).
- Dados sempre de exemplo e data sempre no futuro (`Kit.dataFutura`).
- Conteúdo de exemplo num bloco `DADOS` no topo do arquivo, para trocar por cliente
  (empresa, título, data, hora, local, endereço do mapa, amigo secreto ligado/valor/sorteio,
  itens do "quem leva", nomes já sentados, cores).

## O que muda no projeto

- `js/modelos/confra.js` e `css/modelos/confra.css`: reescritos.
- `index.html`: incluir Outfit no link do Google Fonts; refazer a capinha da Confra no carrossel
  (slide `data-modelo="confra"`) no novo visual.
- `divulgacao/story.html` também monta a Confra: o vídeo já gravado não muda; se for regravado, sai com a nova.
- `DESIGN.md`: atualizar a linha da Confra (jeito, paleta, letra) e a regra das letras.

## Deixado para quem construir

- Desenho exato de pratos, taças e talheres em CSS/SVG, desde que continue limpo.
- Tempos e curvas das animações.
- Texto da tela "Não vou".
