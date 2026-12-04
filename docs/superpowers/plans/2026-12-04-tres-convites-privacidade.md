# Três convites sem nomes dos outros: plano de construção

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar o aniversário (Balões) por um bolo em que acender a vela é a confirmação, e tirar os nomes dos outros convidados da Confra e da Manta.

**Architecture:** Bolo é um modelo novo sobre o Kit (`window.Modelos.bolo = { nome, montar }`), no mesmo molde dos Balões: marcação fixa (topo, palco com o SVG do bolo, base) e uma função `conteudo(tela)` que devolve `[htmlTopo, htmlBase]`. Confra e Manta só mudam os dados de exemplo (sem nomes) e o desenho dos ocupados.

**Tech Stack:** HTML/CSS/JS puro, GSAP 3.12, `container-type:inline-size` + `cqw`. Sem framework de teste: verificação com Playwright contra `npx http-server -p 8123 -c-1 -s .`.

**Spec:** `docs/superpowers/specs/2026-12-04-tres-convites-privacidade-design.md`

## Global Constraints

- Nenhum nome de outro convidado em tela nenhuma (nem em `sr-only`); só o do convidado e dos acompanhantes dele.
- Sem número de confirmados, sem lista de respostas, sem pílulas, sem emojis, sem letra fina em título.
- Bolo: sem acompanhantes, sem presentes, sem Pix.
- Bolo, cores: fundo `#fffaf0` com brilho `#fff1cf`; tinta `#16153a`; cobertura `#ff8fa8`; faixa `#ff5a4d`; sombra do prato `#ffd84a`; velas `#2b3cff #ffd84a #ff5a4d #2fbf71`. Letra Outfit 700/800 nos títulos.
- Textos do Bolo: "Ana faz" / idade / "Seg, 21 dez · 19h · Casa da Ana" / "Vou!" / "Não vou conseguir ir" / "Qual o seu nome?" / "Acender minha vela" / "Te espero lá!" / "Sua vela já está acesa." / "Como chegar" / "Que pena!" "Fica pra próxima." / "Voltar, toquei sem querer".
- `cqw` para tamanhos; campos com 16px+; toques com 44px+; data sempre futura (`K.dataFutura`).
- `K.semMov()`: mesmos estados finais, sem animar.
- Commit só quando o dono pedir (regra da casa); os passos de commit abaixo ficam esperando esse pedido.

## Review Focus

- Abrir, fechar e reabrir o Bolo: nada duplicado, nenhum tween ou timer órfão (a chama e a fumaça param no `destruir`).
- Tocar "Acender minha vela" duas vezes rápido: a vela acende uma vez só (trava `estado.ocupado`).
- Celular baixo 360×640: título, bolo e botões cabem sem rolar em todas as telas do Bolo.
- Nome comprido ("Maria Eduarda Souza") não quebra nada (no Bolo o nome nem aparece no bolo; só serve à confirmação).
- Confra/Manta: depois das mudanças, os acompanhantes ainda aparecem com nome e o fluxo chega ao fim sem erro.

---

### Task 1: Modelo Bolo

**Files:**
- Create: `js/modelos/bolo.js`, `css/modelos/bolo.css` (prefixo `bo-`)

**Interfaces:**
- Produces: `window.Modelos.bolo = { nome: "Bolo", montar }`; `montar(alvo) → { destruir }`.
- `DADOS = { nome:"Ana", idade:30, dias:17, hora:"19h", local:"Casa da Ana", mapa:"Rua das Flores, 120", velas:8, acesas:[0,2,3,5,7], minha:4 }`.
- Telas: `"capa" | "nome" | "fim" | "naovou"`; ações `data-acao`: `vou`, `naovou`, `acender`, `voltar`.
- SVG do bolo igual ao rascunho A (`bolo-estilo.html`, função `bolo("a", …)`), com a vela do convidado em `<g data-minha>` contendo: anel pontilhado (`.bo-espera`), chama (`.bo-chama`, escondida até acender) e fumaça (`.bo-fumaca`).

- [ ] **Step 1:** Escrever marcação, dados, desenho do bolo e as 4 telas (`conteudo(tela)`), no molde de `baloes.js` (iniciar/parar no fim do `montar`, `depois()`, `aoClicar`, `aoDigitar`, Enter no campo acende).
- [ ] **Step 2:** Movimento: entrada (topo, bolo assenta, velas acesas acendem uma a uma, base); chamas tremulam devagar (CSS); `acender()` → chama da vela dele aparece com "puf" (escala 0→1) e brilho, bolo balança leve, vai para "fim"; `naovou` → fumaça sobe e some da vela dele; `voltar` → capa com a vela esperando de novo.
- [ ] **Step 3:** Verificar com Playwright (montando `Modelos.bolo` direto numa caixa 385×766 e 360×640): capa → Vou → nome vazio deixa botão desabilitado → "Maria Eduarda Souza" → Acender (duplo clique) → fim com exatamente 6 chamas visíveis; não vou → fumaça → voltar → capa; nenhum elemento fora da caixa; console sem erro; destruir e montar de novo sem erro.

### Task 2: Bolo no carrossel no lugar dos Balões

**Files:**
- Modify: `index.html` (links de CSS/JS e o slide `data-modelo="baloes"` → `data-modelo="bolo" data-nome="Bolo" data-festa="Aniversário"`, capinha `t-bolo`)
- Modify: `css/style.css` (bloco `.t-baloes` → `.t-bolo`)

- [ ] **Step 1:** Capinha: "Ana faz" / "30" / info / mini bolo (o mesmo SVG, estático, uma vela apagada) / botão "Vou!".
- [ ] **Step 2:** Verificar com Playwright a 385×766: carrossel mostra Confra, Bolo, Manta; abrir o Bolo pelo `#abrir-modelo` funciona; fechar (`.sobre-fechar`) e reabrir sem erro; `baloes.js` não é mais carregado.

### Task 3: Confra sem nomes dos outros

**Files:** Modify: `js/modelos/confra.js`

- [ ] **Step 1:** `DADOS.lugares` vira `[true, true, true, null, null, true, true, true]` (comentário: "ocupado/livre, nunca nomes"); `ocupante(i)` e `desenharNomes()` só produzem nome para o seu lugar e o dos acompanhantes.
- [ ] **Step 2:** Verificar com Playwright: capa e sentar sem nenhum `.mr-nome`; sentar no lugar 3, "Maria", 1 acompanhante "Rafa", fim → `.mr-nome` só com "Maria" e "Rafa"; pratos ocupados ainda visíveis (6 ocupados + 2 seus).

### Task 4: Manta sem nomes dos outros

**Files:** Modify: `js/modelos/manta.js`, `css/modelos/manta.css` (se a etiqueta vazia precisar de ajuste)

- [ ] **Step 1:** `DADOS.convidados` vira `[tecido, lugar]`; `retalhoSvg(tecido, nome, …)` sem etiqueta quando `nome` é vazio; quem já vai é colocado sem nome.
- [ ] **Step 2:** Verificar com Playwright: capa sem texto de nome nos retalhos; fluxo com "Maria" + acompanhante "Rafa" + fralda M → no fim só as etiquetas "Maria" e "Rafa".

### Task 5: Guia e checagem final

**Files:** Modify: `DESIGN.md`

- [ ] **Step 1:** Trocar a linha do aniversário (Balões) pelo Bolo (jeito, paleta, letra); acrescentar a regra "nunca mostrar nome de outros convidados; os outros aparecem só como objeto (prato, vela, retalho)".
- [ ] **Step 2:** Passar pelos 3 modelos no carrossel a 385×766 sem erro no console e mostrar ao dono.
- [ ] **Step 3 (quando o dono pedir):** commit `Aniversário vira bolo; convites sem nomes dos outros` junto com a faixa azul (`css/carrossel.css`).
