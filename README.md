# Convite Digital · página de vendas

Site estático (HTML, CSS e JS puro). Não precisa instalar nada.
A primeira versão está em `Downloads/convite-digital-site-versao-1`; as outras, no histórico do Git.

## Design
As regras de visual, letras, respiro e movimento (e o porquê de cada uma) estão em [DESIGN.md](DESIGN.md).
Leia antes de criar ou mudar um modelo.

## Rodar no computador
1. Abra a pasta no VS Code.
2. Instale a extensão "Live Server" e clique em "Go Live".

## Estrutura
- `index.html`: conteúdo (abertura, carrossel de modelos, painel do organizador, valor, contato).
- `css/style.css`: visual geral e as prévias dos convites no carrossel. Cores no bloco `:root`.
- `css/carrossel.css`: carrossel e o convite aberto por cima da página.
- `css/modelos/<modelo>.css`: visual de cada convite.
- `js/main.js`: link do WhatsApp (e a mensagem que já vai pronta).
- `js/carrossel.js`: carrossel (deslizar, setas, bolinhas) e abrir/fechar o convite.
- `js/modelos/kit.js`: ferramentas que todos os modelos usam.
- `js/modelos/<modelo>.js`: cada convite (conteúdo, regras e animações próprias).
- `js/animacoes.js`: animações da página (entrada, balões, carrossel, painel, contato).
- `churrasco/index.html`: **convite real** (churrasco da célula), em página própria, no mesmo site. Endereço: `/churrasco/`. Usa `js/modelos/churrasco.js` e `css/modelos/churrasco.css`. Não aparece no carrossel.

## O que editar
- **Preço:** a página de vendas não mostra preço ("sob medida"). O preço antigo ficou comentado no `index.html`, na seção `VALOR`.
- **Churrasco (convite real):** bloco `CONTEÚDO` no topo de `js/modelos/churrasco.js` (data, hora, local, valor, chave Pix). Para ver o pessoal chegando sem banco, abra `/churrasco/?demo`.
- **WhatsApp:** no topo de `js/main.js` (`WHATSAPP`).
- **Textos de um convite:** bloco `CONTEÚDO` no topo de `js/modelos/<modelo>.js`.
- **Velocidade das animações:** bloco `AJUSTES` no topo de cada arquivo JS.

## Modelos
Os convites são **demonstrações**, com nomes fictícios.

| Modelo | Festa | Situação |
|---|---|---|
| Confra | Confraternização | **Primeiro do carrossel.** Abre e funciona (`js/modelos/confra.js`): o convite é uma **mesa redonda de madeira à luz de velas**: você senta num lugar (confirma), escreve o nome, chama quem vai junto (senta ao lado), entra no amigo secreto e escolhe o que leva (o objeto voa até o seu prato e vira selo). No final, a mesa cheia com os nomes, sem números e sem Pix. Uma coisa por tela, letra Outfit. Não usa a chave Rolar/Passo a passo |
| Balões | Aniversário | **2º do carrossel.** Abre e funciona (`js/modelos/baloes.js`): o convidado faz o próprio balão (cor e nome) e o solta; ele sobe e se junta ao buquê de quem já vai. Acompanhante vira outro balão; presente opcional vira um selo no seu balão. No final, o buquê de todos, sem números e sem Pix. Dia claro e alegre, letra Bricolage Grotesque. Não usa a chave Rolar/Passo a passo |
| Confete | Aniversário | **Fora do carrossel** (substituído pelos Balões). Os arquivos (`js/modelos/confete.js`) continuam no repositório |
| Manta | Chá de bebê | **3º do carrossel.** Abre e funciona (`js/modelos/manta.js`): o convidado costura um retalho na manta do bebê (tecido e nome bordado), que voa até a manta ao lado dos de quem já vai. Acompanhante vira outro retalho; o tamanho da fralda vira um selinho. No final, a manta completa, sem números e sem Pix. Calmo e delicado, letra Quicksand. Não usa a chave Rolar/Passo a passo |
| Nuvem | Chá de bebê | **Fora do carrossel** (substituído pela Manta). Os arquivos (`js/modelos/nuvem.js`) continuam no repositório |
| Ursinho | Chá de bebê | **Fora do carrossel** (substituído pela Manta). Os arquivos (`js/modelos/ursinho.js`) continuam no repositório |
| Ele ou ela | Chá revelação | **Fora do carrossel** (o site ficou com 3 modelos). Os arquivos (`js/modelos/ele-ou-ela.js`) continuam no repositório |

### Rolar ou passo a passo
Todo convite aberto tem, no topo, a chave **Rolar | Passo a passo** (começa em Rolar):
- **Rolar:** as telas ficam uma embaixo da outra; os itens aparecem quando a tela chega.
- **Passo a passo:** uma tela por vez, com os botões.

A chave é do site (`index.html` + `js/carrossel.js`); cada modelo implementa os dois jeitos na função
`mudarModo(modo)` que devolve em `montar()`. Se um modelo não tiver `mudarModo`, a chave some.

### Criar um modelo novo
**Cada modelo deve ter um jeito próprio de funcionar** (estrutura e interação), não só outro visual:
a Confra é uma mesa redonda à luz de velas, o Confete são telas com botões, o Ursinho é um livro, o Nuvem é uma passagem de uma peça só e o
Ele ou ela é uma arena com palco fixo, placar ao vivo e uma gaveta que troca de conteúdo.

Para um modelo em telas (rolar / passo a passo), use o **Ursinho** como base: ele usa `Kit.navegacao` (em `js/modelos/kit.js`), que já resolve rolar, passo a passo,
bolinhas e voltar; o modelo só define como a página troca e o que cada tela faz.
(O Confete tem a mesma lógica escrita dentro do próprio arquivo e pode migrar para o kit depois.)

1. Copie `js/modelos/ursinho.js` e `css/modelos/ursinho.css` com o novo nome.
2. No fim do JS, registre com o mesmo nome do `data-modelo` do slide: `window.Modelos["nuvem"] = { montar }`.
3. Inclua os dois arquivos no `<head>` do `index.html`.
O botão "Abrir convite" aparece sozinho quando o modelo existe.
Cada modelo deve ter jeito próprio (layout, interação e movimento), não só outras cores.

## Animações
Feitas com GSAP (carregado de cdnjs). Se o GSAP não carregar, o site funciona sem animação.
Quem ativou "reduzir movimento" no celular ou no computador vê tudo pronto, sem animar.

## Publicar (Netlify)
Com o projeto do Netlify ligado ao repositório do GitHub, cada `git push` publica o site sozinho.
