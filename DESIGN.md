# DESIGN.md · Convite Digital

Guia de design do site de venda de convites digitais (HTML, CSS e JS puro, GSAP para animação).
Cada regra vem com o motivo, para quem for mexer (pessoa ou IA) decidir bem nos casos que não estão aqui.
Os valores abaixo são os que estão no código hoje: `css/style.css` (`:root`) e `css/modelos/*.css`.

## 1. Para quem é e o que o site precisa fazer

- **Quem chega:** pessoas que vêm de um post no Instagram, **no celular**, com pouca paciência.
  Querem ver rápido: *modelos que deram certo*, *se é bonito*, *o valor* e *os tipos de festa*.
- **Regra de ouro:** mostrar, não explicar. Ninguém lê parágrafo. Textos curtos, convites à vista.
- **O convite aberto é o produto.** A pessoa precisa conseguir usar um modelo como se fosse convidada
  (confirmar, escolher presente, copiar Pix) e ver que isso é bonito e fácil.
- **Primeiro slide do carrossel = Confra** (confraternização). É a vitrine do post de fim de ano.
- **Direção da v2 (decidida em 03/dez/2026):** o site fica com **3 modelos** (confra, aniversário e chá de bebê),
  mais simples e profissionais, sem "cara de ilustração infantil" nem firula. A Confra nova é a régua dos outros dois.
  **Os 3 estão prontos:** Confra (confraternização), Bolo (aniversário) e Manta (chá de bebê). Nuvem, Ursinho,
  Ele ou ela, Confete e Balões saíram do carrossel; os arquivos continuam no repositório.
- **Cada convite tem o seu jeito de responder (decidido em 04/dez/2026):** sentar na mesa (Confra), acender a
  vela (Bolo), costurar o retalho (Manta). Não é o mesmo caminho com outra cara.
  Plano e desenho: `docs/superpowers/` (rascunhos aprovados em `docs/superpowers/specs/rascunhos-confra/`).

## 2. A página de vendas

Ordem: abertura → carrossel de **Modelos** → painel do organizador → valor e contato (uma seção só) → rodapé.

| Parte | Regra | Motivo |
|---|---|---|
| Abertura | Tela de início que ocupa a primeira tela: título "O convite / é só / *o começo.*", traço coral, o cartão inclinado "Você está convidado." (bolinho e cantoneiras) e a linha coral à mão atravessando a tela. "Abrir convite" desce até os modelos; os modelos só aparecem depois, como num site normal. Sem logo. | O dono quer o mínimo possível escrito. O mesmo cartão aparece no story e na arte de divulgação (`divulgacao/`), então quem vem do Instagram reconhece a página. |
| Botões | **Texto sublinhado com seta** ("Abrir convite →"). Sem caixa, sem sombra. O único botão cheio é o verde do WhatsApp. Vale para a página toda. | Pílulas escuras e botões com sombra pareciam modelo pronto / "cara de IA". |
| Modelos | Um carrossel só: o do centro grande, os do lado menores e mais claros. Tocar abre o convite por cima da página. | Um gesto só (deslizar e tocar) funciona no celular e no Instagram. |
| Painel | Título curto "Quem vem? Você vê aqui." (sem parágrafo) e um cartão com "18 de 24 já confirmaram", barra de progresso e lista curta, com nomes inventados e o aviso "Exemplo com nomes inventados". | Mostra o valor do produto (acompanhar tudo) sem inventar clientes. |
| Valor e contato | **Uma seção só e sem preço.** "Quanto custa" / "Cada convite é sob medida.", com a conversa de exemplo (o cliente pergunta o valor) e o botão verde, que já abre o WhatsApp perguntando o valor. | O valor depende da festa; o preço de vitrine afastava antes da conversa. Duas seções seguidas com dois botões para o mesmo WhatsApp era repetição. |
| Contato | Título "Vamos fazer o seu convite?", conversa de exemplo (mensagem, três pontinhos, resposta em ~2 s) e o botão verde do WhatsApp. Sem número escrito e sem escolher festa. | O botão verde com o logo é reconhecido na hora; menos coisa para ler. |

**Cores da página de vendas** (`:root`): papel `#ffffff`, tinta `#16153a` (azul-noite, nunca preto puro),
suave `#5d5c78`, linha `#e7e6f0`, azul `#2b3cff`, coral `#ff5a4d`, amarelo `#ffd84a`.
**Marca:** os balões desenhados à mão, com o preenchimento levemente fora do contorno (parece impressão
desalinhada). É o único gesto ousado da abertura; o resto é calmo.

## 3. Tipografia

| Uso | Fonte | Onde |
|---|---|---|
| Títulos da página | Instrument Serif | abertura, títulos de seção |
| Texto e botões | Inter Tight | página de vendas (e os modelos antigos Nuvem e Ele ou ela) |
| Divertida e geométrica, sem serifa | Bricolage Grotesque (400 a 800) | Balões (aposentado) |
| Arredondada e leve, sem serifa | Quicksand (500 a 700) | Manta |
| Redonda e amigável | Fredoka | Confete e Ursinho (fora do carrossel) |
| Pôster e placar | Anton | Ele ou ela |
| Etiquetas de bilhete | Space Mono | Nuvem |
| Moderna e calma, sem serifa | Outfit (títulos 600 a 800, texto 400/500/600) | Confra, Bolo |
| Manuscrita | Dancing Script | só o logo e detalhes da página |

- **Cada modelo tem a sua identidade de letra.** Não misturar as dos outros.
- **Evitar serifa nos modelos novos.** O dono achou as letras com serifa da primeira Confra
  carregadas. Em convite com pouca coisa na tela, preferir sem serifa e limpa.
- **Nada de rótulos em caixa-alta soltos acima de títulos** (parece modelo pronto). Em maiúsculas só onde
  é do assunto (etiquetas de bilhete, placar).
- **Campos de texto com 16px no mínimo:** o iPhone dá zoom automático abaixo disso.

## 4. Os 3 modelos: cada um com o seu JEITO

**Princípio mais importante:** os modelos têm que ser diferentes **no jeito de funcionar**
(estrutura e interação), não só em cor, letra e animação. Já houve rejeição por todos seguirem o mesmo
roteiro (capa, data, presença, presente, final). Antes de criar ou refazer um modelo, apresentar 2 ou 3
conceitos com prévia e deixar o dono escolher.

| Modelo | Festa | Jeito | Paleta e letra |
|---|---|---|---|
| **Confra** (v2) | Confraternização | **Mesa redonda de madeira à luz de velas**, vista de cima e inclinada (CSS 3D), em 7 telas: capa, sentar (escolher o lugar), nome, acompanhante (senta ao lado), amigo secreto (presente no centro), quem leva (objeto redondo que voa até o seu prato) e final (mesa cheia: o seu nome e o dos seus acompanhantes; os outros lugares só com prato, sem nome). Mais uma tela curta "Não vou". **Uma coisa por tela; as escolhas viram selos na mesa.** Sem Pix, **sem números e sem lista de respostas no final**, sem emojis. | fundo `#3a2a1f`→`#120c09`, madeira `#8a5a36`→`#5b371f`, prato `#f4ede2`, âmbar `#ffb347`, texto `#f6ead8`. Outfit |
| **Bolo** (v2) | Aniversário | **Acenda a sua vela**: um bolo com velas; as acesas são de quem já confirmou (sem nome, sem número). Telas: capa (quem, idade, dia, hora, local; "Vou!" e "Não vou conseguir ir"), nome ("Qual o seu nome?" → "Acender minha vela") e confirmação ("Te espero lá!", a sua vela acesa, data e "Como chegar"). "Não vou" = a sua vela solta uma fumacinha. **Sem acompanhantes, sem presentes, sem Pix**, sem números, sem emojis. Bolo no traço da marca (contorno em tinta, preenchimento deslocado). | creme `#fffaf0`, tinta `#16153a`, cobertura `#ff8fa8`, faixa coral `#ff5a4d`, amarelo `#ffd84a`; velas azul `#2b3cff`, amarelo, coral, verde `#2fbf71`. Outfit (títulos 700/800) |
| ~~Balões~~ (aposentado) | Aniversário | **Buquê de balões**: o convidado faz o próprio balão (cor + nome) e o SOLTA; ele sobe e se junta ao buquê de quem já vai. Acompanhante = outro balão ao lado; presente opcional (1 de 3) vira um selo pendurado no seu balão. Telas: capa, balão, acompanhante, presente, final (buquê de todos, o seu em destaque) + "Não vou". Sem Pix, sem números, sem lista de respostas, sem emojis. Balões com contorno em tinta e preenchimento deslocado (a marca do site). | creme `#fffaf0`, tinta `#16153a`, balões coral `#ff5a4d`, azul `#2b3cff`, amarelo `#ffd84a`, verde `#2fbf71`, rosa `#ff8fb1`. Bricolage Grotesque |
| ~~Confete~~ (aposentado) | Aniversário | Telas com botões "gordinhos" de sombra sólida; chave Rolar / Passo a passo. | branco, tinta `#16153a`, coral, azul `#2b3cff`, amarelo `#ffc400`, verde `#2fbf71`. Fredoka |
| **Manta** (v2) | Chá de bebê | **Manta de retalhos**: o convidado COSTURA um retalho (escolhe 1 de 6 tecidos, escreve o nome bordado numa etiqueta) e ele voa até a manta do bebê, ao lado dos de quem já vai (esses sem etiqueta de nome). Acompanhante = outro retalho; o tamanho da fralda (P, M, G ou "Outro") vira um selinho no seu retalho. Telas: capa, retalho, acompanhante, fralda, final (manta completa, o seu em destaque) + "Não vou". Sem Pix, sem números, sem lista de respostas, sem emojis. | creme `#faf6ec`, tinta `#2f3e34`, verde `#3f5a48`, sálvia `#7f9c84`, areia `#ecdcc0`; tecidos sálvia, areia, argila, azul, rosa e creme. Quicksand |
| ~~Ursinho~~ (aposentado) | Chá de bebê | **Livro:** páginas que viram em 3D; um ursinho fixo no topo fala e reage; chave Rolar / Passo a passo. | creme `#fbf1e0`, marrom `#7a4e2d`, azul `#7fa8d8`, rosa `#e58f8f`, sálvia `#9bb59a`. Fredoka + Instrument Serif itálico |
| ~~Nuvem~~ (aposentado) | Chá de bebê | **Passagem de voo** numa peça só: deslizar o avião no canhoto confirma, o canhoto rasga, presentes viram etiquetas de mala. | fundo `#d9e7fb`, tinta `#1f2d5c`, azul `#3049c9`. Inter Tight + Instrument Serif + Space Mono |
| ~~Ele ou ela~~ (aposentado) | Chá revelação | **Arena de jogo:** palco fixo com dois balões e placar de cabo de guerra; estourar o balão é o palpite; gaveta embaixo troca de fase. | azul `#4a8cf0`, rosa `#f0629a`, tinta `#1b2350`. Anton + Inter Tight |

Regras comuns de conteúdo dos convites:
- **Sem restrição alimentar.** Foi pedido para tirar; deixa o fluxo curto.
- **Nunca mostrar o nome de outros convidados** (privacidade, e ninguém deixa de ir por causa de quem vai).
  Os outros aparecem só como objeto (prato, vela, retalho). O convidado vê só o nome dele e dos acompanhantes dele.
  Quem vê os nomes é o organizador, no painel.
- Presença sempre pergunta **se vai**. Acompanhantes só onde o modelo pede (Confra e Manta; o Bolo não tem).
- Nenhum dos 3 modelos atuais tem Pix. Painel do organizador no final, com números que somam a resposta.
- **Dados sempre fictícios.** Datas são calculadas (sempre no futuro). Nunca usar nome, data, local ou
  Pix de pessoa real (o convite da Ana Laura é de uma pessoa real: serve só de inspiração de recursos).
- Os convites aparecem como "Modelos", sem aviso de que são desenhos (decisão do dono).

### Convite real: Churrasco da célula (fora do carrossel)
Página própria em `/churrasco/` (mesmo site e mesmo Netlify), com o modelo `js/modelos/churrasco.js`.
| Jeito | Paleta | Letra |
|---|---|---|
| **Churrasqueira acesa:** o único convite ESCURO, em telas grandes, uma coisa por vez. Abertura "Churrasco da célula do Mat" com uma churrasqueira animada (chamas, espetos que giram, fumaça) e a pergunta "Confirma aqui se você consegue vir"; depois nome, bebida, Pix e um final com os NOMES de quem vai. A faixa de fogo "desce" para o rodapé depois da abertura. **Sem acompanhantes e sem nunca mostrar quantas pessoas vão** (nem no final). | carvão `#16100d`, creme `#f6eadb`, brasa `#ff6a1a`, chama `#ffb02e` | Barlow Condensed + Barlow |

- Duas versões anteriores foram **recusadas**: (1) churrasqueira vista de cima, palco em cima e painel embaixo
  (pequena e parecida com a Confra); (2) cartaz escuro de rolagem com tudo junto na primeira tela, sem graça.
  Não voltar a esses formatos.
- Esta foi feita **vendo a tela** (Playwright liberado só para o churrasco, a pedido do dono): conferir 360×640,
  390×844 e computador.
- Os dados passam por uma **fonte** (contrato no código: listar, confirmar, atualizar, remover, assinar).
  Na página `/churrasco/` é o **Supabase** (projeto "Convite Aniversário", tabelas `churrasco_confirmacoes`
  e `churrasco_privado`, gravação só pelas funções `churrasco_*`). Com `?demo` ou no carrossel, a fonte local de mentira.
- **Sem duplicidade:** o aparelho guarda a própria confirmação (localStorage). Quem volta vê "Você já confirmou"
  e segue de onde parou; "Não vou mais conseguir" cancela de verdade; "Refazer" troca bebida e Pix na mesma confirmação.
- Chegada em tempo real = evento `assinar`; a tela ignora eventos do próprio aparelho (`quem`).
- **Painel** em `/churrasco/painel/`: login por e-mail e senha do Supabase (o mesmo do aniversário; login Google
  NÃO, porque as regras do aniversário tratam qualquer logado como admin). Só e-mails em `churrasco_admins` veem
  pagamentos (`churrasco_privado.pago`), o histórico `churrasco_cancelamentos` (preenchido por gatilho a cada
  saída) e editam `churrasco_config` (data, hora, local, valor, Pix, bebidas). O convite lê essa config antes de
  desenhar; sem ela, usa `DADOS`. Pagamento é marcado só no painel: copiar a chave Pix não marca nada.
- O fogo repete sem parar de propósito (é a cena, não um indicador): só transform e opacity, pausa quando sai
  da tela, desliga no movimento reduzido e para ao fechar.

## 5. Respiro (o que o dono pediu de novo)

- **Pouco na tela.** Se a tela parece cheia, tirar elemento antes de diminuir fonte.
- **Fundo calmo.** Fundo que disputa atenção com a informação foi rejeitado (primeiro Nuvem, com céu
  cheio de nuvens, sol, lua e estrelas). Fundo liso ou quase; no máximo 2 detalhes discretos.
- **Uma frase grande por vez** quando o modelo conduz o passo a passo (Confra).
- **Um elemento novo por etapa.** O que ainda não é da hora fica escondido.
- Contraste: texto pequeno com pelo menos **4,5:1**; textos grandes com pelo menos 3:1. Dourado e cores
  claras servem para detalhes gráficos, **não para texto pequeno**.
- Alvos de toque com **pelo menos 44px**.

## 6. Movimento

Animação feita com GSAP, organizada **por arquivo** e com um bloco `AJUSTES` no topo de cada um.
Mapa: `js/animacoes.js` (página), `js/carrossel.js` (carrossel e convite aberto),
`js/modelos/kit.js` (ferramentas comuns) e `js/modelos/<modelo>.js` (cada convite).

**Peso do movimento por contexto** (as três escolas da skill de movimento):
- **Modelos antigos de festa infantil** (Confete, Ursinho, Nuvem, Ele ou ela; fora do carrossel): podiam ser brincalhões, com molas e
  confete, mas cada animação precisa de um motivo (dar retorno, orientar ou comemorar).
- **Confra e a página de vendas:** mais contidos. Poucas animações, curtas, com acabamento (a Confra pede
  respiro). Comemorar só no fim.
- **Interações repetidas** (somar acompanhante, marcar presente): rápidas e discretas.

**Obrigatório em tudo:**
- **`prefers-reduced-motion`:** com "reduzir movimento" ligado a página aparece pronta e funciona igual,
  sem animar. Sem GSAP o site também funciona.
- **Só `transform` e `opacity`** sempre que der. Evitar animar largura, altura, `top`, `left`.
- **Nada de pulso infinito para chamar atenção** (botões, lâmpadas, indicadores que "respiram").
- **Começar de escala 0,9 ou mais**, não de zero.
- **Mola (`back.out`, `elastic`) só em momentos de comemoração**, não em botões de uso comum.
- **Sequência em cascata (stagger) só em um momento por tela**, não em todas as listas.
- Entrada de texto corrido e de navegação: sem animação, aparece na hora.
- Animações que repetem **param quando saem da tela** e são desligadas ao fechar o convite.

**Resolvido na auditoria de movimento (dez/2026):** botão do WhatsApp com só um efeito contínuo (a onda),
lâmpada da Nuvem e cadeiras da Confra pulsam só 3 vezes, entradas partem de escala ≥ 0,5 com opacidade,
toque de botão volta sem quicar, mesa da Confra encolhe por transform (FLIP), avião da Nuvem anda por `x`.

**Dívidas conhecidas** (rever quando for mexer nos modelos):
- Altura (`height: 0 → auto`) animada ao abrir blocos e ao adicionar/remover campos de acompanhante
  (`kit.js`, e os rótulos em Confete, Ursinho, Nuvem e Ele ou ela). Fica dentro do convite
  (`container-type` isola o layout), é curta e ocasional; trocar por outra técnica se travar em celular fraco.
- Largura animada nas barras de enquete e na barra de cabo de guerra.
- Ainda muitas entradas com o mesmo fade-up: falta uma "assinatura de entrada" por modelo.

## 7. Como o convite aberto funciona (para não quebrar)

- Cada modelo é registrado em `window.Modelos["<nome>"]` com `montar(alvo)` que devolve
  `{ destruir, mudarModo? }`. O carrossel chama `destruir()` ao fechar; **limpar timers e animações**.
- A chave **Rolar | Passo a passo** só aparece se o modelo tiver `mudarModo`. Modelos que não têm esse
  conceito (Confra, Nuvem, Ele ou ela) ficam sem ela, e isso é proposital.
- Modelos em telas usam `Kit.navegacao` (base: `ursinho.js`).
- Tamanhos dentro do convite usam **`cqw`** (% da largura da tela do convite), para escalar junto.
- Fechar: botão X, fundo, tecla Esc e o botão voltar do celular.
- Código novo dentro de `montar()`: funções **declaradas** (`function x()`) valem depois do `return`;
  **constantes de função** (`const x = () =>`) não. Já causou bug real.

## 8. Qualidade mínima de qualquer mudança

- Funciona no celular de 360px de largura e no computador, sem rolagem lateral.
- Foco do teclado visível; botões com nome acessível; textos para leitor de tela onde o visual esconde.
- Tudo que anima tem caminho sem animação.
- Lógica conferida por teste (sem navegador, por pedido do dono); o visual é conferido por ele no celular.
- O que não foi possível ver precisa ser dito, sem fingir que foi conferido.
