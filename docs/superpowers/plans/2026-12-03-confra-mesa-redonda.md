# Confra mesa redonda: plano de construção

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar o modelo Confra por uma mesa redonda de madeira à luz de velas, em 7 telas simples, com letra Outfit.

**Architecture:** Reescrever `js/modelos/confra.js` e `css/modelos/confra.css` do zero sobre o Kit dos modelos (`window.Modelos.confra = { nome, montar }`, `montar(alvo)` → `{ destruir }`). Um único estado (`estado.tela`, lugares, escolhas) e uma função `desenhar()` por tela; a mesa é um elemento fixo que só muda de classe/posição entre telas, para as animações serem contínuas.

**Tech Stack:** HTML/CSS/JS puro, GSAP 3.12 (já no site), `container-type:inline-size` + unidades `cqw`. Sem build, sem framework de teste: a verificação é feita com Playwright contra `npx http-server -p 8123 -c-1`.

**Spec:** `docs/superpowers/specs/2026-12-03-confra-mesa-redonda-design.md`

## Global Constraints

- Cores: fundo `#3a2a1f`→`#120c09`, madeira `#8a5a36`→`#5b371f`, prato `#f4ede2`, âmbar `#ffb347`, texto `#f6ead8`, texto escuro sobre âmbar `#1f140d`.
- Letra: Outfit (600 nos títulos; 400/500/600 no resto). Nada de serifa fina neste modelo.
- Sem números de confirmados no final; sem lista de respostas; sem Pix; sem emojis.
- Tamanhos em `cqw`; campos de texto com no mínimo 16px; alvos de toque com no mínimo 44px.
- Data sempre futura (`Kit.dataFutura(dias)`); todo conteúdo de exemplo no bloco `DADOS` do topo.
- `prefers-reduced-motion` ou sem GSAP: mesmos estados, sem animar (`K.semMov()`).
- Interface do Kit inalterada: o carrossel chama `montar()` ao abrir e `destruir()` ao fechar.

## Review Focus

- Abrir, fechar e abrir de novo o convite: nada duplicado, nenhum timer ou tween órfão (destruir limpa tudo).
- Celular baixo (360×640): título, mesa, nomes e botões cabem sem cortar nem rolar em todas as telas.
- Nomes compridos ("Maria Eduarda") não estouram a borda nem encavalam com outro nome (cortar com reticências em ~10 caracteres na mesa).
- Tocar duas vezes rápido (sentar/itens): não cria dois pratos nem dois voos (trava `estado.ocupado` durante animação).
- Acompanhante quando os lugares vizinhos estão ocupados: vai para o livre mais próximo; sem lugar livre, o botão "+ Mais alguém" some.

---

### Task 1: Base do modelo, mesa e capa

**Files:**
- Create (sobrescreve): `js/modelos/confra.js`, `css/modelos/confra.css`
- Modify: `index.html` (link do Google Fonts: acrescentar `family=Outfit:wght@400;500;600;700`)

**Interfaces:**
- Produces: `DADOS` = `{ empresa, titulo, dias, hora, local, mapa, amigo:{ ativo, valor, sorteio }, itens:[[id, nome, dono|null]], lugares:[nome|null ×8], maxAcomp:3 }`; `montar(alvo)` → `{ destruir }`; dentro de montar: `estado = { tela, meu, acomp:[], nome, amigo, leva, ocupado }`, `irPara(tela)`, `desenharMesa()`, `posLugar(i) → {x,y}` (em % do palco, já com a projeção), `depois(ms, fn)`.
- Telas: `"capa" | "sentar" | "nome" | "acomp" | "amigo" | "leva" | "fim" | "naovou"`.

- [ ] **Step 1:** Escrever a marcação: `.cf` (raiz, `container-type:inline-size`), `.cf-topo` (etiqueta + título + linha de info), `.cf-palco > .cf-mesa` (rotateX 54deg, perspectiva no palco) com 8 `.cf-lugar` (botões) e `.cf-centro` (vela/presente), `.cf-nomes` fora da mesa, `.cf-base` (área dos botões). Capa com "Escolher meu lugar" e link "Não vou conseguir ir".
- [ ] **Step 2:** Abertura: mesa entra de cima e assenta, pratos de quem já está aparecem um a um, vela acende (GSAP; sem movimento quando `K.semMov()`).
- [ ] **Step 3:** Verificar com Playwright a 385×766 e 360×640: abrir pelo carrossel (`#abrir-modelo`), capa visível sem rolar, 6 nomes legíveis e nenhum fora da tela (`getBoundingClientRect` dentro de `.sobre-tela`), console sem erro; fechar e reabrir sem erro.
- [ ] **Step 4:** Commit `Recomeça a Confra: mesa redonda à luz de velas (capa)`.

### Task 2: Sentar, nome e acompanhantes

**Files:** Modify: `js/modelos/confra.js`, `css/modelos/confra.css`

**Interfaces:**
- Consumes: `irPara`, `posLugar`, `estado`.
- Produces: `sentar(i)`, `confirmarNome()`, `adicionarAcomp(nome)`, `lugarVizinhoLivre(i) → índice|-1`.

- [ ] **Step 1:** Tela "sentar": lugares livres brilham (pulso âmbar); tocar escolhe (`estado.meu`), prato pousa, mesa gira para trazer o lugar à frente; vai para "nome".
- [ ] **Step 2:** Tela "nome": campo (16px+) "Seu nome", botão "Sentar" desabilitado com campo vazio; nome aparece em âmbar junto ao prato.
- [ ] **Step 3:** Tela "acomp": "Vai com alguém?", campo + "+ Mais alguém" (até `maxAcomp`, some sem lugar livre) e "Pronto"; prato desliza do seu para `lugarVizinhoLivre`.
- [ ] **Step 4:** Verificar com Playwright: sentar no lugar 3, digitar "Maria Eduarda Souza", adicionar 2 acompanhantes; asserts: prato `.meu` no lugar 3, acompanhantes em lugares vizinhos livres, nome truncado não sai da tela, duplo toque rápido não cria prato extra.
- [ ] **Step 5:** Commit `Confra: sentar, nome e acompanhantes`.

### Task 3: Amigo secreto e quem leva o quê

**Files:** Modify: `js/modelos/confra.js`, `css/modelos/confra.css`

**Interfaces:**
- Consumes: `estado`, `irPara`, `posLugar`.
- Produces: `amigo(sim:boolean)`, `levar(id)`, `voar(origemEl, destinoXY, html) → Promise`.

- [ ] **Step 1:** Tela "amigo" (pula se `!DADOS.amigo.ativo`): vela dá lugar ao presente no centro; linha "Valor R$ 50 · sorteio dia 12"; "Quero entrar" / "Dessa vez não".
- [ ] **Step 2:** Tela "leva": três objetos redondos (46px+ de toque) com ícone de traço, só os itens sem dono; tocar acende e voa até o seu prato (essa é a resposta, sem confirmar); "Não precisa".
- [ ] **Step 3:** Verificar com Playwright: entrar no amigo, tocar "Gelo"; asserts: chega em "fim", `estado.leva === "gelo"` refletido em selo; itens com dono não aparecem.
- [ ] **Step 4:** Commit `Confra: amigo secreto e quem leva o quê`.

### Task 4: Final e "Não vou"

**Files:** Modify: `js/modelos/confra.js`, `css/modelos/confra.css`

**Interfaces:** Consumes: tudo acima.

- [ ] **Step 1:** Tela "fim": etiqueta + "Até dia N!", mesa cheia com nomes em onda, o seu em âmbar com selos (gelo/presente) só do que escolheu; três linhas com ícone (dia da semana e data, hora, local); link "Como chegar" → `https://www.google.com/maps/search/?api=1&query=` + `DADOS.mapa`.
- [ ] **Step 2:** Tela "naovou": "Que pena! Fica pra próxima.", mesa sem o seu lugar, link "Voltar" para a capa.
- [ ] **Step 3:** Verificar com Playwright: fluxo completo a 360×640 e 385×766 sem nada cortado; nenhum texto com dígito de contagem de confirmados; `emulateMedia({reducedMotion:'reduce'})` chega ao fim sem erro; fluxo "Não vou" → Voltar → capa.
- [ ] **Step 4:** Commit `Confra: final com a mesa cheia e tela de não vou`.

### Task 5: Capinha do carrossel e documentação

**Files:** Modify: `index.html` (slide `data-modelo="confra"`), `css/style.css` (bloco `.t-confra`), `DESIGN.md` (linha da Confra e tabela de letras)

- [ ] **Step 1:** Capinha nova: fundo do clima B, etiqueta "Confra 2026", mini mesa redonda com pratos, botão âmbar "Escolher meu lugar"; Outfit.
- [ ] **Step 2:** DESIGN.md: Confra = mesa redonda à luz de velas, 7 telas, paleta e Outfit; regras "sem números no final", "escolhas viram selos na mesa", "sem Pix".
- [ ] **Step 3:** Verificar com Playwright o carrossel a 385×766 (capinha legível) e no computador.
- [ ] **Step 4:** Commit `Confra: capinha nova no carrossel e guia atualizado`.
