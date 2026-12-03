/* =====================================================================
   MODELO CHURRASCO  (convite real da célula): O CARTAZ DA BRASA
   Jeito próprio, diferente de todos os outros: uma página ESCURA que se rola, como um cartaz de
   churrascaria. No topo, o nome em letras enormes e fogo aceso. Embaixo, "Quem vai": uma lista de
   espetos que CRESCE a cada confirmação (sem limite de vagas). A pessoa escreve o nome na própria
   linha de entrada, o espeto dela desliza para a lista e a página segue sozinha: bebida, Pix, pronto.
   Quem chega depois aparece na lista na hora (hoje simulado; depois, do banco de dados).
   Sem acompanhantes: cada pessoa, um espeto.

   Para ver o "pessoal chegando" sem banco, abra a página com ?demo no final do endereço.

   Mapa do arquivo
   0. CONTEÚDO .......... data, hora, local, valor, Pix (troque aqui)
   1. AJUSTES ........... tempos do movimento
   2. FONTE DE DADOS .... quem confirmou (local agora; Supabase depois)
   3. Desenhos .......... espeto, ícones de bebida, chamas
   4. Marcação .......... o HTML do convite
   5. Montar/desmontar .. o que a página chama (destruir)
   6. Etapas e lista .... trocar de bloco, desenhar linhas, ouvir quem chega
   7. Respostas ......... nome, bebida, Pix
   8. Fogo e efeitos .... chamas, brasas, faíscas
   ===================================================================== */
(() => {
  const K = window.Kit;
  if (!K) return;

  /* ---------- 0. CONTEÚDO (troque aqui) ---------- */
  const DADOS = {
    titulo: "Churrasco",
    subtitulo: "da célula",
    data: { ano: 2026, mes: 12, dia: 5 },     // 5 de dezembro de 2026
    hora: "12h00",
    local: "A definir",                       // quando decidir: "Chácara do João · Rua das Flores, 120"
    valor: "R$ 25",
    pix: "44999071031",                       // o que é copiado (só números)
    pixLegivel: "(44) 99907-1031",            // o que aparece escrito
    pixTipo: "celular",
    bebidas: ["Refrigerante", "Suco", "Água", "Outra"],
    // Pessoas de mentira, só para a lista não nascer vazia no teste. Com o banco, isto some.
    exemplo: [
      { nome: "Ana", bebida: "Suco" },
      { nome: "Davi", bebida: "Refrigerante" },
      { nome: "Bia", bebida: null },
      { nome: "Léo", bebida: "Água" },
    ],
    // Nomes que "chegam" no modo ?demo
    chegando: ["Caio", "Duda", "Gabi", "Nando", "Lara", "Téo", "Mari", "Rafa", "Pri", "Joel"],
  };
  const CARNES = ["#c0462d", "#e0a35f", "#8f3a28", "#7da24f"];   // cores dos pedaços (gira por espeto)

  /* ---------- 1. AJUSTES ---------- */
  const AJ = {
    pausa: 600,                // ms entre uma resposta e o próximo bloco
    demoCada: 3200,            // ms entre uma pessoa e outra no modo ?demo
    faiscaCada: [380, 900],    // ms entre uma faísca e outra no fogo
  };

  /* ---------- 2. FONTE DE DADOS ---------- */
  // Contrato (é o que o Supabase vai cumprir depois):
  //   listar()                       → Promise<[pessoa]>        (na ordem em que confirmaram)
  //   confirmar({nome}, quem)        → Promise<pessoa>
  //   atualizar(id, campos, quem)    → Promise<pessoa>          (bebida, pago)
  //   remover(id, quem)              → Promise
  //   assinar(fn)                    → função que cancela; fn({tipo: "entrou"|"mudou"|"saiu", pessoa, quem})
  // "quem" identifica quem fez a mudança, para a tela não reagir ao próprio gesto como se fosse de outro.
  // pessoa = { id, nome, bebida, pago }
  function criarFonteLocal() {
    let n = 0;
    let pessoas = DADOS.exemplo.map((p) => ({ id: "ex" + (++n), nome: p.nome, bebida: p.bebida, pago: false }));
    const ouvintes = new Set();
    const emitir = (tipo, pessoa, quem) => ouvintes.forEach((f) => f({ tipo, pessoa: { ...pessoa }, quem }));
    return {
      listar: async () => pessoas.map((p) => ({ ...p })),
      confirmar: async ({ nome }, quem) => {
        const p = { id: "p" + (++n), nome, bebida: null, pago: false };
        pessoas.push(p);
        emitir("entrou", p, quem);
        return { ...p };
      },
      atualizar: async (id, campos, quem) => {
        const p = pessoas.find((x) => x.id === id);
        if (!p) throw new Error("nao-achei");
        Object.assign(p, campos);
        emitir("mudou", p, quem);
        return { ...p };
      },
      remover: async (id, quem) => {
        const p = pessoas.find((x) => x.id === id);
        pessoas = pessoas.filter((x) => x.id !== id);
        if (p) emitir("saiu", p, quem);
      },
      assinar: (fn) => { ouvintes.add(fn); return () => ouvintes.delete(fn); },
    };
  }

  /* ---------- 3. Desenhos ---------- */
  // Um espeto deitado: cabo, palito e quatro pedaços.
  function desenhoEspeto(i) {
    const c = [0, 1, 2, 3].map((k) => CARNES[(i + k) % CARNES.length]);
    const pedacos = [24, 42, 60, 78].map((x, k) => `<rect x="${x}" y="4.5" width="15" height="15" rx="5.5" fill="${c[k]}"/>`).join("");
    return `<svg viewBox="0 0 100 24" aria-hidden="true" focusable="false">
      <rect x="6" y="10.9" width="92" height="2.3" rx="1.2" fill="#e3c99d"/>
      <rect x="1" y="9.4" width="15" height="5.2" rx="2.6" fill="#a97b4a"/>${pedacos}</svg>`;
  }
  const ICONES = {
    "Refrigerante": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="8.5" y="9" width="7" height="13" rx="2.2"/><rect x="10.3" y="2.5" width="3.4" height="7" rx="1.2"/></svg>',
    "Suco": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 8h12l-1.6 13H7.6z"/><path d="M14.5 8l2-5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    "Água": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5c3.2 4.2 6 7.4 6 11a6 6 0 0 1-12 0c0-3.6 2.8-6.8 6-11z"/></svg>',
    "Outra": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5l2.4 6.1 6.1 2.4-6.1 2.4L12 19.5l-2.4-6.1L3.5 11l6.1-2.4z"/></svg>',
  };
  const SETA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // O espeto mostra só o primeiro nome (cabe na lista); o nome inteiro fica guardado.
  const primeiroNome = (nome) => String(nome).trim().split(" ")[0].slice(0, 14);

  // Fogo: chamas em três camadas (vermelho, laranja, amarelo) sobre uma cama de brasas.
  // Cada chama é desenhada com a base em (0,0) e cresce para cima; o grupo de fora só posiciona.
  const CHAMAS = [[20, 0.74], [66, 1.04], [116, 0.84], [172, 1.3], [228, 1.0], [284, 1.2], [338, 0.8], [382, 0.64]];
  const BRASAS_PT = [12, 40, 66, 95, 122, 150, 178, 205, 232, 260, 288, 315, 342, 370, 392];
  const COR_BRASA = ["#5a2310", "#ff6a1a", "#c2410c", "#ffb02e", "#8a3314"];
  function desenhoFogo(id) {
    const chamas = CHAMAS.map(([x, s]) => `
      <g transform="translate(${x} 190) scale(${s})"><g class="ch-chama">
        <path fill="url(#${id}-g)" d="M0 -140C6 -112 38 -88 38 -48C38 -18 22 0 0 0C-22 0 -38 -18 -38 -50C-38 -74 -24 -88 -18 -108C-14 -96 -8 -90 -4 -92C-2 -110 -6 -126 0 -140Z"/>
        <path fill="#ff8a1f" d="M0 -92C4 -74 26 -60 26 -34C26 -14 15 0 0 0C-15 0 -26 -14 -26 -34C-26 -50 -17 -58 -12 -72C-9 -64 -5 -60 -2 -62C-1 -74 -4 -84 0 -92Z"/>
        <path fill="#ffd36b" d="M0 -52C3 -42 15 -34 15 -19C15 -8 8 0 0 0C-8 0 -15 -8 -15 -19C-15 -28 -10 -33 -7 -41C-5 -37 -3 -35 -1 -36C0 -43 -2 -47 0 -52Z"/>
      </g></g>`).join("");
    const brasas = BRASAS_PT.map((x, k) => `<circle class="ch-brasa-pt" cx="${x}" cy="${192 + (k % 3)}" r="${5 + (k * 7) % 5}" fill="${COR_BRASA[k % COR_BRASA.length]}"/>`).join("");
    return `<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a1f"/><stop offset="1" stop-color="#e23b2e"/></linearGradient>
        <linearGradient id="${id}-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a1a"/><stop offset="1" stop-color="#3a160a"/></linearGradient>
      </defs>
      <rect x="0" y="186" width="400" height="14" fill="url(#${id}-b)"/>
      ${chamas}${brasas}</svg><div class="ch-faiscas"></div>`;
  }

  /* ---------- 4. Marcação ---------- */
  function infoData() {
    const { ano, mes, dia } = DADOS.data;
    const d = new Date(ano, mes - 1, dia, 12);
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const alvo = new Date(ano, mes - 1, dia); alvo.setHours(0, 0, 0, 0);
    return {
      semana: d.toLocaleDateString("pt-BR", { weekday: "long" }),
      curta: d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" }),
      dias: Math.round((alvo - hoje) / 86400000),
    };
  }

  function marcacao(info) {
    const falta = info.dias > 1 ? `faltam <b data-dias>${info.dias}</b> dias`
      : info.dias === 1 ? "é <b>amanhã</b>" : info.dias === 0 ? "é <b>hoje</b>" : "já <b>foi</b>";
    const opcoes = DADOS.bebidas.map((b) => `<button type="button" class="ch-opc" data-bebida="${esc(b)}"><span class="ch-opc-ico">${ICONES[b] || ""}</span>${esc(b)}</button>`).join("");

    return `
<div class="ch" data-fase="nome">
  <header class="ch-hero">
    <div class="ch-hero-topo">
      <p class="ch-tag">Convite</p>
      <p class="ch-falta">${falta}</p>
    </div>
    <h1 class="ch-titulo"><span class="ch-t1">${esc(DADOS.titulo)}</span><span class="ch-t2">${esc(DADOS.subtitulo)}</span></h1>
    <dl class="ch-spec">
      <div><dt>Quando</dt><dd>${info.semana}, ${info.curta} · ${esc(DADOS.hora)}</dd></div>
      <div><dt>Onde</dt><dd>${esc(DADOS.local)}</dd></div>
      <div><dt>Cada um leva</dt><dd>${esc(DADOS.valor)} + uma bebida</dd></div>
    </dl>
    <div class="ch-fogo" data-fogo="hero" aria-hidden="true">${desenhoFogo("fh")}</div>
  </header>

  <section class="ch-lista" aria-label="Quem vai">
    <div class="ch-lista-topo">
      <h2 class="ch-h2">Quem vai</h2>
      <p class="ch-conta"><b data-n>0</b> no churrasco</p>
    </div>
    <ul class="ch-espetos" data-lista></ul>

    <div class="ch-entrar-bloco" data-passo="nome">
      <form class="ch-entrar" data-form>
        <span class="ch-mais" aria-hidden="true">+</span>
        <label class="ch-campo"><span class="sr-only">Seu nome</span>
          <input type="text" data-nome maxlength="14" autocomplete="given-name" placeholder="Seu nome">
        </label>
        <button type="submit" class="ch-ir" data-continuar disabled aria-label="Entrar na lista">${SETA}</button>
      </form>
      <button type="button" class="ch-link" data-nao>Não vou conseguir ir</button>
    </div>
  </section>

  <section class="ch-bloco" data-passo="bebida" hidden>
    <h2 class="ch-h2">O que você leva pra beber?</h2>
    <p class="ch-ajuda" data-ja-tem>Cada um leva uma bebida.</p>
    <div class="ch-opcoes">${opcoes}</div>
  </section>

  <section class="ch-bloco" data-passo="pix" hidden>
    <p class="ch-valor">${esc(DADOS.valor)}</p>
    <h2 class="ch-h2">Pix do churrasco</h2>
    <p class="ch-ajuda">Chave Pix (${esc(DADOS.pixTipo)}): <b>${esc(DADOS.pixLegivel)}</b></p>
    <div class="ch-acoes">
      <button type="button" class="ch-btn" data-pix="copiar">Copiar chave Pix</button>
      <button type="button" class="ch-link" data-pix="depois">Pago depois</button>
    </div>
  </section>

  <section class="ch-bloco ch-fim" data-passo="fim" hidden>
    <h2 class="ch-h2 ch-h2-grande" data-ok-titulo>Tudo certo.</h2>
    <ul class="ch-resumo" data-resumo></ul>
    <div class="ch-contagem">
      <div><b data-n-conf>0</b><span>confirmados</span></div>
      <div><b data-n-beb>0</b><span>bebidas garantidas</span></div>
    </div>
    <div class="ch-fogo ch-fogo-fim" data-fogo="fim" aria-hidden="true">${desenhoFogo("ff")}</div>
    <button type="button" class="ch-link ch-refazer" data-reiniciar>Refazer</button>
  </section>

  <p class="sr-only" aria-live="polite" data-aviso></p>
</div>`;
  }

  /* ---------- 5. Montar / desmontar ---------- */
  function montar(alvo) {
    let raiz = null;
    let estado = null;
    let fonte = null;
    let fogos = [];
    let limpezas = [];
    let timers = [];
    const quem = "tela-" + Math.random().toString(36).slice(2);
    const $ = (s) => raiz.querySelector(s);
    const $$ = (s) => [...raiz.querySelectorAll(s)];
    const depois = (ms, fn) => { timers.push(setTimeout(() => { if (raiz) fn(); }, K.semMov() ? 0 : ms)); };
    const linha = (id) => $(`.ch-linha[data-id="${id}"]`);
    const demo = new URLSearchParams(location.search).has("demo");
    const aviso = (t) => { const a = raiz && $("[data-aviso]"); if (a) a.textContent = t; };

    function iniciar() {
      estado = { fase: "nome", resp: null, nome: "", meuId: null, bebida: null, pix: null, pessoas: [], ocupado: false, contador: 0 };
      fonte = criarFonteLocal();
      alvo.innerHTML = marcacao(infoData());
      raiz = alvo.querySelector(".ch");
      raiz.addEventListener("click", aoClicar);
      raiz.addEventListener("input", aoDigitar);
      raiz.addEventListener("submit", aoEnviar);
      if (window.gsap) limpezas.push(K.toqueMola(raiz, ".ch-btn, .ch-link, .ch-opc, .ch-ir"));
      limpezas.push(fonte.assinar(aoMudar));
      fonte.listar().then((lista) => {
        if (!raiz) return;
        estado.pessoas = lista;
        lista.forEach((p) => adicionar(p, false));
        atualizarContagem(false);
        entrada();
        if (demo) agendarChegada(2400);
      });
    }

    function parar() {
      timers.forEach(clearTimeout);
      timers = [];
      fogos.forEach((f) => f.parar());
      fogos = [];
      limpezas.forEach((f) => f());
      limpezas = [];
      if (window.gsap && raiz) gsap.killTweensOf(raiz.querySelectorAll("*"));
      alvo.replaceChildren();
      raiz = null;
    }

    iniciar();
    return { destruir: parar };

    function aoClicar(e) {
      const b = e.target.closest("button, a");
      if (!b || !raiz.contains(b)) return;
      if (b.matches("[data-nao]")) naoVou();
      else if (b.matches("[data-bebida]")) escolherBebida(b.dataset.bebida);
      else if (b.matches("[data-pix]")) pix(b.dataset.pix);
      else if (b.matches("[data-reiniciar]")) { parar(); iniciar(); }
    }

    function aoDigitar(e) {
      if (!e.target.matches("[data-nome]")) return;
      $("[data-continuar]").disabled = e.target.value.trim().length === 0;
    }

    function aoEnviar(e) {
      e.preventDefault();
      entrar();
    }

    /* ---------- 6. Etapas e lista ---------- */
    // Troca de bloco: o anterior some, o novo aparece e a página rola até ele.
    function irFase(nome) {
      if (estado.fase === nome) return;
      const atual = $(`[data-passo="${estado.fase}"]`);
      const prox = $(`[data-passo="${nome}"]`);
      estado.fase = nome;
      raiz.dataset.fase = nome;
      prox.hidden = false;
      if (nome === "bebida") atualizarJaTem();
      if (K.semMov()) atual.hidden = true;
      else {
        gsap.to(atual, { autoAlpha: 0, y: -6, duration: 0.2, ease: "power2.in", onComplete: () => { atual.hidden = true; gsap.set(atual, { clearProps: "transform,opacity,visibility" }); } });
        gsap.fromTo(prox, { y: 18, autoAlpha: 0, filter: "blur(4px)" }, { y: 0, autoAlpha: 1, filter: "blur(0px)", duration: 0.45, delay: 0.15, ease: "power3.out", clearProps: "transform,opacity,visibility,filter" });
      }
      const t = prox.querySelector("h2");
      if (t) aviso(t.textContent);
      depois(120, () => { if (prox.scrollIntoView) prox.scrollIntoView({ behavior: K.semMov() ? "auto" : "smooth", block: "center" }); });
      if (nome === "fim") fim();
    }

    // Desenha uma pessoa na lista (e anima se acabou de chegar).
    function adicionar(p, animar) {
      const lista = $("[data-lista]");
      const bloco = $('.ch-entrar-bloco[data-passo="nome"]');
      const mover = animar && !K.semMov() && !bloco.hidden;
      const antes = mover ? bloco.getBoundingClientRect().top : 0;

      const li = document.createElement("li");
      li.className = "ch-linha" + (p.id === estado.meuId ? " meu" : "");
      li.dataset.id = p.id;
      const sk = document.createElement("span");
      sk.className = "ch-sk";
      sk.innerHTML = desenhoEspeto(estado.contador++);
      const nome = document.createElement("span");
      nome.className = "ch-nome";
      nome.textContent = primeiroNome(p.nome);
      const beb = document.createElement("span");
      beb.className = "ch-beb";
      beb.setAttribute("aria-hidden", "true");
      const fx = document.createElement("span");
      fx.className = "ch-fx";
      fx.setAttribute("aria-hidden", "true");
      li.append(sk, nome, beb, fx);
      lista.append(li);
      pintarBebida(li, p.bebida);

      if (!animar || K.semMov()) return;
      gsap.fromTo(li, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: "power2.out", clearProps: "opacity,visibility" });
      gsap.fromTo(sk, { xPercent: -40 }, { xPercent: 0, duration: 0.5, ease: "power3.out", clearProps: "transform" });
      gsap.from(nome, { x: -10, autoAlpha: 0, duration: 0.35, delay: 0.15, ease: "power3.out", clearProps: "transform,opacity,visibility" });
      faiscasLinha(li, 6);
      if (mover) {
        const agora = bloco.getBoundingClientRect().top;
        if (antes !== agora) gsap.fromTo(bloco, { y: antes - agora }, { y: 0, duration: 0.4, ease: "power3.out", clearProps: "transform" });
      }
    }

    function pintarBebida(li, bebida) {
      const beb = li.querySelector(".ch-beb");
      beb.innerHTML = bebida ? (ICONES[bebida] || "") : "";
      beb.title = bebida || "";
      beb.classList.toggle("tem", !!bebida);
    }

    // Alguém (de outro aparelho, ou o modo ?demo) entrou, mudou ou saiu.
    function aoMudar({ tipo, pessoa, quem: autor }) {
      if (!raiz || autor === quem) return;
      if (tipo === "entrou") {
        estado.pessoas.push(pessoa);
        adicionar(pessoa, true);
        aviso(`${pessoa.nome} confirmou presença`);
      } else if (tipo === "mudou") {
        const k = estado.pessoas.findIndex((x) => x.id === pessoa.id);
        if (k >= 0) estado.pessoas[k] = pessoa;
        const li = linha(pessoa.id);
        if (li) { pintarBebida(li, pessoa.bebida); if (pessoa.bebida) pop(li.querySelector(".ch-beb")); }
      } else if (tipo === "saiu") {
        estado.pessoas = estado.pessoas.filter((x) => x.id !== pessoa.id);
        const li = linha(pessoa.id);
        if (li) li.remove();
      }
      atualizarContagem(true);
      if (estado.fase === "bebida") atualizarJaTem();
    }

    function atualizarContagem(animar) {
      const n = estado.pessoas.length;
      const el = $("[data-n]");
      if (animar && !K.semMov()) {
        const o = { v: Number(el.textContent) || 0 };
        gsap.to(o, { v: n, duration: 0.4, ease: "power2.out", snap: { v: 1 }, overwrite: "auto", onUpdate: () => (el.textContent = o.v) });
      } else el.textContent = n;
    }

    // "Já vão: Refrigerante ×2, Suco ×1." (ajuda a não ter só refri).
    function atualizarJaTem() {
      const cont = {};
      estado.pessoas.forEach((p) => { if (p.bebida) cont[p.bebida] = (cont[p.bebida] || 0) + 1; });
      const lista = Object.entries(cont).map(([b, n]) => `${b} ×${n}`).join(", ");
      $("[data-ja-tem]").textContent = lista ? `Já vão: ${lista}.` : "Ninguém escolheu ainda. Cada um leva uma bebida.";
    }

    // Modo ?demo: o pessoal vai chegando, um de cada vez.
    function chegando() {
      const usados = new Set(estado.pessoas.map((p) => p.nome));
      const nome = DADOS.chegando.find((n) => !usados.has(n));
      if (!nome) return;
      fonte.confirmar({ nome }, "demo")
        .then((p) => fonte.atualizar(p.id, { bebida: DADOS.bebidas[Math.floor(Math.random() * DADOS.bebidas.length)] }, "demo"))
        .catch(() => {});
      agendarChegada(AJ.demoCada);
    }

    // Timer de verdade (não é zerado no movimento reduzido: o "pessoal chegando" é a demonstração).
    function agendarChegada(ms) {
      timers.push(setTimeout(() => { if (raiz) chegando(); }, ms));
    }

    /* ---------- 7. Respostas ---------- */
    function entrar() {
      if (estado.fase !== "nome" || estado.ocupado || estado.meuId) return;
      const campo = $("[data-nome]");
      const nome = campo.value.trim().replace(/\s+/g, " ").slice(0, 14);
      if (!nome) return;
      estado.ocupado = true;
      estado.nome = nome;
      campo.disabled = true;
      fonte.confirmar({ nome }, quem).then((p) => {
        if (!raiz) return;
        estado.ocupado = false;
        estado.meuId = p.id;
        estado.resp = "sim";
        estado.pessoas.push(p);
        adicionar(p, true);
        atualizarContagem(true);
        depois(AJ.pausa, () => irFase("bebida"));
      }).catch(() => {
        if (!raiz) return;
        estado.ocupado = false;
        campo.disabled = false;
        aviso("Não deu para confirmar agora. Tente de novo.");
      });
    }

    function naoVou() {
      if (estado.fase !== "nome" || estado.ocupado || estado.meuId) return;
      estado.resp = "nao";
      irFase("fim");
    }

    function escolherBebida(b) {
      if (estado.fase !== "bebida" || estado.bebida || !DADOS.bebidas.includes(b)) return;
      estado.bebida = b;
      const eu = estado.pessoas.find((p) => p.id === estado.meuId);
      if (eu) eu.bebida = b;
      const li = linha(estado.meuId);
      if (li) { pintarBebida(li, b); pop(li.querySelector(".ch-beb")); }
      fonte.atualizar(estado.meuId, { bebida: b }, quem).catch(() => {});
      depois(AJ.pausa, () => irFase("pix"));
    }

    async function pix(escolha) {
      if (estado.fase !== "pix" || estado.pix) return;
      if (escolha === "copiar") {
        estado.pix = "copiado";
        const ok = await K.copiar(DADOS.pix);
        if (!raiz) return;   // fechou enquanto copiava
        $('[data-pix="copiar"]').textContent = ok ? "Chave copiada" : "Copie a chave acima";
        fonte.atualizar(estado.meuId, { pago: true }, quem).catch(() => {});
        depois(900, () => irFase("fim"));
      } else {
        estado.pix = "depois";
        irFase("fim");
      }
    }

    /* ---------- 8. Fogo e efeitos ---------- */
    function fim() {
      const nao = estado.resp === "nao";
      $("[data-ok-titulo]").textContent = nao ? "Obrigado por avisar." : `Te vejo lá, ${primeiroNome(estado.nome)}.`;
      const li = (k, v) => `<li><span>${k}</span><b>${v}</b></li>`;
      const info = infoData();
      $("[data-resumo]").innerHTML = nao
        ? li("Presença", "Aviso recebido")
        : [
            li("Quando", `${esc(info.semana)}, ${esc(info.curta)} · ${esc(DADOS.hora)}`),
            li("Onde", esc(DADOS.local)),
            li("Você leva", esc(estado.bebida || "—")),
            li("Churrasco", estado.pix === "copiado" ? `${esc(DADOS.valor)} · Pix copiado` : `${esc(DADOS.valor)} · paga depois`),
          ].join("");
      const total = estado.pessoas.length;
      K.contar($("[data-n-conf]"), Math.max(0, total - (nao ? 0 : 1)), total, { atraso: 0.5 });
      K.contar($("[data-n-beb]"), 0, estado.pessoas.filter((p) => p.bebida).length, { atraso: 0.5 });
      // A churrasqueira do final só acende para quem vai.
      const fogoFim = $('[data-fogo="fim"]');
      fogoFim.hidden = nao;
      if (!nao) {
        const f = criarFogo(fogoFim);
        fogos.push(f);
        depois(250, () => { f.acender(); depois(500, () => f.rajada(10)); });
      }
    }

    function pop(el) {
      if (K.semMov() || !el) return;
      gsap.fromTo(el, { scale: 0.7, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.3, ease: "power3.out", overwrite: "auto", clearProps: "opacity,visibility" });
    }

    function entrada() {
      const falta = $("[data-dias]");
      if (falta) K.contar(falta, 0, Number(falta.textContent), { duracao: 1, atraso: 0.6 });
      const hero = criarFogo($('[data-fogo="hero"]'));
      fogos.push(hero);
      if (K.semMov()) return;
      gsap.timeline({ delay: 0.05 })
        .from($$(".ch-hero-topo > *"), { autoAlpha: 0, y: -8, duration: 0.5, stagger: 0.08, clearProps: "transform,opacity,visibility" }, 0)
        .from($(".ch-t1"), { y: 34, autoAlpha: 0, filter: "blur(8px)", duration: 0.8, ease: "power3.out", clearProps: "transform,opacity,visibility,filter" }, 0.1)
        .from($(".ch-t2"), { y: 18, autoAlpha: 0, duration: 0.6, ease: "power3.out", clearProps: "transform,opacity,visibility" }, 0.35)
        .from($$(".ch-spec > div"), { y: 12, autoAlpha: 0, duration: 0.5, stagger: 0.09, ease: "power3.out", clearProps: "transform,opacity,visibility" }, 0.55)
        .add(() => hero.acender(), 0.4)
        .from($$(".ch-lista-topo > *, .ch-linha, .ch-entrar-bloco"), { y: 10, autoAlpha: 0, duration: 0.45, stagger: 0.05, ease: "power3.out", clearProps: "transform,opacity,visibility" }, 0.9);
    }

    // Faíscas que saem de uma linha da lista quando alguém entra.
    function faiscasLinha(li, n) {
      if (K.semMov() || !raiz) return;
      const fx = li.querySelector(".ch-fx");
      const u = li.clientWidth / 100;
      for (let k = 0; k < n; k++) {
        const f = document.createElement("i");
        f.className = "ch-faisca";
        f.style.left = gsap.utils.random(4, 46) + "%";
        fx.append(f);
        gsap.fromTo(f,
          { x: 0, y: 0, scale: 1, autoAlpha: 1 },
          { x: gsap.utils.random(-5, 5) * u, y: -gsap.utils.random(6, 16) * u, scale: 0.2, autoAlpha: 0, duration: gsap.utils.random(0.6, 1.1), ease: "power2.out", onComplete: () => f.remove() });
      }
    }

    // Controla um fogo (as chamas, as brasas e as faíscas de uma caixa .ch-fogo).
    // Só transform e opacity. Pausa sozinho quando sai da tela e para ao fechar o convite.
    function criarFogo(caixa) {
      const chamas = [...caixa.querySelectorAll(".ch-chama")];
      const brasas = [...caixa.querySelectorAll(".ch-brasa-pt")];
      const camada = caixa.querySelector(".ch-faiscas");
      let tweens = [];
      let visivel = true;
      let ativo = false;
      let timer = null;
      let obs = null;

      if (!K.semMov()) {
        gsap.set(chamas, { transformBox: "fill-box", transformOrigin: "50% 100%", scaleY: 0.12, autoAlpha: 0 });
        if ("IntersectionObserver" in window) {
          obs = new IntersectionObserver((es) => {
            visivel = es[es.length - 1].isIntersecting;
            tweens.forEach((t) => t.paused(!visivel));
            if (visivel && ativo) proximaFaisca();
          });
          obs.observe(caixa);
        }
      }

      function acender() {
        if (K.semMov()) return;
        ativo = true;
        gsap.to(chamas, { scaleY: 1, autoAlpha: 1, duration: 0.9, ease: "power3.out", stagger: { each: 0.07, from: "center" }, onComplete: tremer });
        brasas.forEach((b) => {
          tweens.push(gsap.fromTo(b, { opacity: 0.55 }, { opacity: 1, duration: gsap.utils.random(0.7, 1.6), delay: gsap.utils.random(0, 1), ease: "sine.inOut", yoyo: true, repeat: -1 }));
        });
        proximaFaisca();
      }

      // As chamas balançam, cada uma no seu ritmo.
      function tremer() {
        chamas.forEach((c) => {
          tweens.push(gsap.to(c, {
            scaleY: gsap.utils.random(0.86, 1.1), scaleX: gsap.utils.random(0.94, 1.06), skewX: gsap.utils.random(-4, 4),
            duration: gsap.utils.random(0.45, 0.95), ease: "sine.inOut", yoyo: true, repeat: -1,
          }));
        });
      }

      function proximaFaisca() {
        clearTimeout(timer);
        if (!ativo || !visivel) return;
        faisca();
        timer = setTimeout(proximaFaisca, gsap.utils.random(AJ.faiscaCada[0], AJ.faiscaCada[1]));
        timers.push(timer);
      }

      function faisca() {
        if (!camada || K.semMov()) return;
        const h = caixa.clientHeight;
        const f = document.createElement("i");
        f.className = "ch-faisca";
        f.style.left = gsap.utils.random(8, 92) + "%";
        f.style.bottom = "10%";
        camada.append(f);
        gsap.fromTo(f,
          { x: 0, y: 0, scale: 1, autoAlpha: 1 },
          { x: gsap.utils.random(-30, 30), y: -h * gsap.utils.random(0.55, 1.1), scale: 0.2, autoAlpha: 0, duration: gsap.utils.random(1.2, 2.2), ease: "power1.out", onComplete: () => f.remove() });
      }

      // Uma chuva de faíscas de uma vez (comemoração).
      function rajada(n) {
        for (let k = 0; k < n; k++) faisca();
      }

      function parar() {
        ativo = false;
        clearTimeout(timer);
        if (obs) obs.disconnect();
        tweens.forEach((t) => t.kill());
        tweens = [];
      }

      return { acender, rajada, parar };
    }
  }

  window.Modelos.churrasco = { nome: "Churrasco", montar };
})();
