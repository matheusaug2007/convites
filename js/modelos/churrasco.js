/* =====================================================================
   MODELO CHURRASCO  (convite real da célula): A CHURRASQUEIRA
   Jeito próprio: uma churrasqueira vista de cima, com brasa viva e fumaça subindo.
   Cada pessoa que confirma ganha um ESPETO na grelha, com o nome embaixo. Quem já confirmou
   fica à vista de todo mundo, e quem chega depois aparece sozinho (hoje simulado; depois, do banco).
   Passos (uma frase por vez, embaixo): nome → espeto → bebida → Pix → pronto.
   Sem acompanhantes (cada pessoa, um espeto).

   Onde ficam os dados de verdade:  FONTE (seção 2). Hoje é uma fonte local de mentira;
   depois ela é trocada por uma que fala com o Supabase, sem mexer no resto do arquivo.
   Para ver o "pessoal chegando" sem banco, abra a página com ?demo no final do endereço.

   Mapa do arquivo
   0. CONTEÚDO .......... data, hora, local, valor, Pix, vagas (troque aqui)
   1. AJUSTES ........... tempos do movimento
   2. FONTE DE DADOS .... quem confirmou (local agora; Supabase depois)
   3. Desenhos .......... espeto, ícones de bebida
   4. Marcação .......... o HTML do convite
   5. Montar/desmontar .. o que a página chama (destruir)
   6. Etapas e grelha ... trocar a frase, pintar espetos, ouvir quem chega
   7. Respostas ......... nome, espeto, bebida, Pix
   8. Efeitos ........... brasa, fumaça, faíscas, festa final
   ===================================================================== */
(() => {
  const K = window.Kit;
  if (!K) return;

  /* ---------- 0. CONTEÚDO (troque aqui) ---------- */
  const DADOS = {
    titulo: "Churrasco da célula",
    data: { ano: 2026, mes: 12, dia: 5 },     // 5 de dezembro de 2026
    hora: "12h00",
    local: "Local a definir",                 // quando decidir: "Chácara do João · Rua das Flores, 120"
    valor: "R$ 25",
    pix: "pix@exemplo.com",                   // TROQUE pela chave Pix de verdade
    vagas: 14,                                // quantos espetos cabem na grelha (número par)
    bebidas: ["Refrigerante", "Suco", "Água", "Outra"],
    // Pessoas de mentira, só para a grelha não nascer vazia no teste. Com o banco, isto some.
    exemplo: [
      { lugar: 1, nome: "Ana", bebida: "Suco" },
      { lugar: 4, nome: "Davi", bebida: "Refrigerante" },
      { lugar: 7, nome: "Bia", bebida: null },
      { lugar: 10, nome: "Léo", bebida: "Água" },
    ],
    // Nomes que "chegam" no modo ?demo
    chegando: ["Caio", "Duda", "Gabi", "Nando", "Lara", "Téo", "Mari", "Rafa", "Pri", "Joel"],
  };
  const ETAPAS = ["nome", "lugar", "bebida", "pix", "fim"];
  const CARNES = ["#b5472f", "#d99a5b", "#8f3a28", "#7da24f"];   // cores dos pedaços (gira por espeto)

  /* ---------- 1. AJUSTES ---------- */
  const AJ = {
    pausa: 650,                // ms entre uma resposta e a próxima etapa
    demoCada: 3200,            // ms entre uma pessoa e outra no modo ?demo
    pouso: 0.38,               // quanto demora o espeto para pousar na grelha (s)
  };

  /* ---------- 2. FONTE DE DADOS ---------- */
  // Contrato (é o que o Supabase vai cumprir depois):
  //   listar()                      → Promise<[pessoa]>
  //   confirmar({nome, lugar}, quem)→ Promise<pessoa>   (rejeita "lugar-tomado" se já tem alguém)
  //   atualizar(id, campos, quem)   → Promise<pessoa>   (bebida, pago)
  //   remover(id, quem)             → Promise
  //   assinar(fn)                   → função que cancela; fn({tipo: "entrou"|"mudou"|"saiu", pessoa})
  // "quem" identifica quem fez a mudança, para a tela não reagir ao próprio gesto como se fosse de outro.
  // pessoa = { id, nome, lugar, bebida, pago }
  function criarFonteLocal() {
    let n = 0;
    let pessoas = DADOS.exemplo.map((p) => ({ id: "ex" + (++n), nome: p.nome, lugar: p.lugar, bebida: p.bebida, pago: false }));
    const ouvintes = new Set();
    const emitir = (tipo, pessoa, quem) => ouvintes.forEach((f) => f({ tipo, pessoa: { ...pessoa }, quem }));
    return {
      listar: async () => pessoas.map((p) => ({ ...p })),
      confirmar: async ({ nome, lugar }, quem) => {
        if (pessoas.some((p) => p.lugar === lugar)) throw new Error("lugar-tomado");
        const p = { id: "p" + (++n), nome, lugar, bebida: null, pago: false };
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
    const pedacos = [22, 40, 58, 76].map((x, k) => `<rect x="${x}" y="5" width="15" height="14" rx="5" fill="${c[k]}"/>`).join("");
    return `<svg class="ch-espeto" viewBox="0 0 100 24" aria-hidden="true" focusable="false">
      <rect x="6" y="10.9" width="90" height="2.3" rx="1.2" fill="#dcc196"/>
      <rect x="1" y="9.4" width="14" height="5.2" rx="2.6" fill="#a97b4a"/>${pedacos}</svg>`;
  }
  const VAZIO = '<svg class="ch-vazio" viewBox="0 0 100 24" aria-hidden="true" focusable="false"><rect x="3" y="3.5" width="94" height="17" rx="8.5" fill="none" stroke="#f2e4d0" stroke-width="1.3" stroke-dasharray="3 3"/><path d="M50 8.2v7.6M46.2 12h7.6" stroke="#f2e4d0" stroke-width="1.6" stroke-linecap="round"/></svg>';
  const ICONES = {
    "Refrigerante": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="8.5" y="9" width="7" height="13" rx="2.2"/><rect x="10.3" y="2.5" width="3.4" height="7" rx="1.2"/></svg>',
    "Suco": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 8h12l-1.6 13H7.6z"/><path d="M14.5 8l2-5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    "Água": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5c3.2 4.2 6 7.4 6 11a6 6 0 0 1-12 0c0-3.6 2.8-6.8 6-11z"/></svg>',
    "Outra": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5l2.4 6.1 6.1 2.4-6.1 2.4L12 19.5l-2.4-6.1L3.5 11l6.1-2.4z"/></svg>',
  };
  // O espeto mostra só o primeiro nome (cabe na grelha); o nome inteiro fica guardado.
  const primeiroNome = (nome) => String(nome).trim().split(" ")[0].slice(0, 10);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- 4. Marcação ---------- */
  // Posição de cada espeto, em % da grelha: duas colunas, de cima para baixo.
  function posicao(i) {
    const linhas = DADOS.vagas / 2;
    const passo = linhas > 1 ? 81 / (linhas - 1) : 0;
    return { x: i % 2 === 0 ? 26 : 74, y: 9.5 + Math.floor(i / 2) * passo };
  }
  const BRASAS = [[22, 10], [72, 8], [42, 26], [82, 30], [18, 46], [60, 50], [32, 70], [78, 74], [50, 90]];
  const FUMACAS = [[28, 0], [50, 1.4], [70, 2.8]];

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
    const slots = Array.from({ length: DADOS.vagas }, (_, i) => {
      const p = posicao(i);
      return `
      <div class="ch-pos" style="--x:${p.x};--y:${p.y}">
        <button type="button" class="ch-lugar livre" data-seat="${i}" aria-label="Espeto vazio. Escolher este">
          ${VAZIO}${desenhoEspeto(i)}
          <span class="ch-etq" aria-hidden="true"></span>
          <span class="ch-selo" aria-hidden="true"></span>
        </button>
      </div>`;
    }).join("");
    const brasas = BRASAS.map(([x, y]) => `<i class="ch-brasa" style="--x:${x};--y:${y}"></i>`).join("");
    const fumacas = FUMACAS.map(([x]) => `<i style="--x:${x}"></i>`).join("");
    const progresso = ETAPAS.map(() => "<i></i>").join("");
    const falta = info.dias > 1 ? `faltam <b data-dias>${info.dias}</b> dias`
      : info.dias === 1 ? "é <b>amanhã</b>" : info.dias === 0 ? "é <b>hoje</b>" : "já <b>foi</b>";
    const opcoes = DADOS.bebidas.map((b) => `<button type="button" class="ch-opc" data-bebida="${esc(b)}"><span class="ch-opc-ico">${ICONES[b] || ""}</span>${esc(b)}</button>`).join("");

    return `
<div class="ch" data-fase="nome">
  <header class="ch-topo">
    <div class="ch-linha1">
      <h2 class="ch-evento">${esc(DADOS.titulo)}</h2>
      <p class="ch-falta">${falta}</p>
    </div>
    <p class="ch-quando">${info.semana}, ${info.curta} · ${esc(DADOS.hora)}</p>
    <p class="ch-onde">${esc(DADOS.local)}</p>
    <div class="ch-progresso" aria-hidden="true">${progresso}</div>
  </header>

  <div class="ch-palco">
    <p class="ch-conta"><b data-n>0</b> <span data-n-rot>confirmados</span></p>
    <div class="ch-grelha" role="group" aria-label="Churrasqueira com os espetos de quem vai">
      <div class="ch-fumaca" aria-hidden="true">${fumacas}</div>
      <div class="ch-corpo" aria-hidden="true">
        <div class="ch-brasas">${brasas}</div>
        <div class="ch-barras"></div>
        <div class="ch-halo"></div>
      </div>
      ${slots}
      <div class="ch-fx" aria-hidden="true"></div>
    </div>
  </div>

  <section class="ch-painel" aria-label="Seu convite">

    <div class="ch-passo" data-passo="nome">
      <h3 class="ch-q">Como você se chama?</h3>
      <p class="ch-ajuda">Só o primeiro nome já basta.</p>
      <label class="ch-campo"><span class="sr-only">Seu nome</span>
        <input type="text" data-nome maxlength="14" autocomplete="given-name" placeholder="Seu nome">
      </label>
      <div class="ch-acoes">
        <button type="button" class="ch-btn" data-continuar disabled>Quero ir</button>
        <button type="button" class="ch-link" data-nao>Não posso ir</button>
      </div>
    </div>

    <div class="ch-passo" data-passo="lugar" hidden>
      <h3 class="ch-q">Escolha o seu espeto na grelha.</h3>
      <p class="ch-ajuda">Toque num espeto vazio.</p>
    </div>

    <div class="ch-passo" data-passo="bebida" hidden>
      <h3 class="ch-q">O que você leva para beber?</h3>
      <p class="ch-ajuda" data-ja-tem>Cada um leva uma bebida.</p>
      <div class="ch-opcoes">${opcoes}</div>
    </div>

    <div class="ch-passo" data-passo="pix" hidden>
      <h3 class="ch-q">${esc(DADOS.valor)} do churrasco.</h3>
      <p class="ch-ajuda">Chave Pix: <b>${esc(DADOS.pix)}</b></p>
      <div class="ch-acoes">
        <button type="button" class="ch-btn" data-pix="copiar">Copiar Pix</button>
        <button type="button" class="ch-link" data-pix="depois">Pago depois</button>
      </div>
    </div>

    <div class="ch-passo ch-fim" data-passo="fim" hidden>
      <h3 class="ch-q" data-ok-titulo>Tudo certo.</h3>
      <ul class="ch-resumo" data-resumo></ul>
      <div class="ch-contagem">
        <div><b data-n-conf>0</b><span>confirmados</span></div>
        <div><b data-n-beb>0</b><span>bebidas garantidas</span></div>
      </div>
      <button type="button" class="ch-link" data-reiniciar>Refazer</button>
    </div>

  </section>

  <p class="sr-only" aria-live="polite" data-aviso></p>
</div>`;
  }

  /* ---------- 5. Montar / desmontar ---------- */
  function montar(alvo) {
    let raiz = null;
    let estado = null;
    let fonte = null;
    let limpezas = [];
    let timers = [];
    const quem = "tela-" + Math.random().toString(36).slice(2);
    const $ = (s) => raiz.querySelector(s);
    const $$ = (s) => [...raiz.querySelectorAll(s)];
    const depois = (ms, fn) => { timers.push(setTimeout(() => { if (raiz) fn(); }, K.semMov() ? 0 : ms)); };
    const lugar = (i) => $(`.ch-lugar[data-seat="${i}"]`);
    const demo = new URLSearchParams(location.search).has("demo");

    function iniciar() {
      estado = { fase: "nome", resp: null, nome: "", meuId: null, meuLugar: null, bebida: null, pix: null, pessoas: [], ocupado: false };
      fonte = criarFonteLocal();
      alvo.innerHTML = marcacao(infoData());
      raiz = alvo.querySelector(".ch");
      raiz.addEventListener("click", aoClicar);
      raiz.addEventListener("input", aoDigitar);
      raiz.addEventListener("keydown", aoTecla);
      if (window.gsap) limpezas.push(K.toqueMola(raiz, ".ch-btn, .ch-link, .ch-opc"));
      limpezas.push(fonte.assinar(aoMudar));
      atualizarProgresso();
      fonte.listar().then((lista) => {
        if (!raiz) return;
        estado.pessoas = lista;
        lista.forEach((p) => pintar(p, false));
        atualizarContagem(false);
        entrada();
        if (demo) agendarChegada(2200);
      });
    }

    function parar() {
      timers.forEach(clearTimeout);
      timers = [];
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
      if (b.matches(".ch-lugar")) clicouEspeto(Number(b.dataset.seat));
      else if (b.matches("[data-continuar]")) continuarNome();
      else if (b.matches("[data-nao]")) naoVou();
      else if (b.matches("[data-bebida]")) escolherBebida(b.dataset.bebida);
      else if (b.matches("[data-pix]")) pix(b.dataset.pix);
      else if (b.matches("[data-reiniciar]")) { parar(); iniciar(); }
    }

    function aoDigitar(e) {
      if (!e.target.matches("[data-nome]")) return;
      $("[data-continuar]").disabled = e.target.value.trim().length === 0;
    }

    function aoTecla(e) {
      if (e.key === "Enter" && e.target.matches("[data-nome]")) { e.preventDefault(); continuarNome(); }
    }

    /* ---------- 6. Etapas e grelha ---------- */
    function atualizarProgresso() {
      const n = ETAPAS.indexOf(estado.fase);
      $$(".ch-progresso i").forEach((t, k) => t.classList.toggle("feito", k <= n));
    }

    // Troca a frase de baixo. A grelha só encolhe no final (por transform, sem animar o layout).
    function irFase(nome) {
      if (estado.fase === nome) return;
      const atual = $(`[data-passo="${estado.fase}"]`);
      const prox = $(`[data-passo="${nome}"]`);
      const antes = nome === "fim" && !K.semMov() ? $(".ch-grelha").getBoundingClientRect() : null;
      estado.fase = nome;
      raiz.dataset.fase = nome;
      atualizarProgresso();
      prox.hidden = false;
      $(".ch-painel").scrollTop = 0;
      if (nome === "bebida") atualizarJaTem();
      if (antes) encolherGrelha(antes);
      if (K.semMov()) atual.hidden = true;
      else {
        gsap.timeline({ onComplete: () => { atual.hidden = true; gsap.set([atual, prox], { clearProps: "transform,opacity,visibility" }); } })
          .to(atual, { y: -8, autoAlpha: 0, duration: 0.2, ease: "power2.in" })
          .fromTo(prox, { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.35, ease: "power3.out" }, 0.15);
      }
      $("[data-aviso]").textContent = prox.querySelector(".ch-q").textContent;
      if (nome === "fim") fim();
    }

    function encolherGrelha(antes) {
      const g = $(".ch-grelha");
      const agora = g.getBoundingClientRect();
      if (!antes.width || !agora.width) return;
      gsap.fromTo(g,
        { x: antes.left + antes.width / 2 - (agora.left + agora.width / 2), y: antes.top + antes.height / 2 - (agora.top + agora.height / 2), scale: antes.width / agora.width },
        { x: 0, y: 0, scale: 1, duration: 0.6, ease: "power3.inOut", clearProps: "transform" });
    }

    // Mostra uma pessoa na grelha (idempotente: pintar de novo a mesma pessoa só atualiza).
    function pintar(p, animar) {
      const b = lugar(p.lugar);
      if (!b) return;
      const novo = b.classList.contains("livre");
      b.classList.remove("livre");
      b.classList.add(p.id === estado.meuId ? "meu" : "outro");
      b.disabled = true;
      b.dataset.id = p.id;
      b.setAttribute("aria-label", `Espeto de ${p.nome}${p.bebida ? `, leva ${p.bebida}` : ""}`);
      b.querySelector(".ch-etq").textContent = primeiroNome(p.nome);
      b.querySelector(".ch-selo").innerHTML = p.bebida ? (ICONES[p.bebida] || "") : "";
      b.querySelector(".ch-selo").classList.toggle("tem", !!p.bebida);
      if (novo && animar) pousar(p.lugar);
    }

    function limpar(i) {
      const b = lugar(i);
      if (!b) return;
      b.classList.remove("meu", "outro");
      b.classList.add("livre");
      b.disabled = false;
      delete b.dataset.id;
      b.setAttribute("aria-label", "Espeto vazio. Escolher este");
      b.querySelector(".ch-etq").textContent = "";
      b.querySelector(".ch-selo").innerHTML = "";
      b.querySelector(".ch-selo").classList.remove("tem");
    }

    // Alguém (de outro aparelho, ou o modo ?demo) entrou, mudou ou saiu.
    function aoMudar({ tipo, pessoa, quem: autor }) {
      if (!raiz || autor === quem) return;
      if (tipo === "entrou") {
        estado.pessoas.push(pessoa);
        pintar(pessoa, true);
        $("[data-aviso]").textContent = `${pessoa.nome} confirmou presença`;
      } else if (tipo === "mudou") {
        const k = estado.pessoas.findIndex((x) => x.id === pessoa.id);
        if (k >= 0) estado.pessoas[k] = pessoa;
        pintar(pessoa, false);
      } else if (tipo === "saiu") {
        estado.pessoas = estado.pessoas.filter((x) => x.id !== pessoa.id);
        limpar(pessoa.lugar);
      }
      atualizarContagem(true);
      if (estado.fase === "bebida") atualizarJaTem();
    }

    function atualizarContagem(animar) {
      const n = estado.pessoas.length;
      const el = $("[data-n]");
      $("[data-n-rot]").textContent = n === 1 ? "confirmado" : "confirmados";
      if (animar && !K.semMov()) {
        const o = { v: Number(el.textContent) || 0 };
        gsap.to(o, { v: n, duration: 0.4, ease: "power2.out", snap: { v: 1 }, overwrite: "auto", onUpdate: () => (el.textContent = o.v) });
      } else el.textContent = n;
    }

    // "Já tem: Refrigerante ×2, Suco ×1." (ajuda a não ter só refri).
    function atualizarJaTem() {
      const cont = {};
      estado.pessoas.forEach((p) => { if (p.bebida) cont[p.bebida] = (cont[p.bebida] || 0) + 1; });
      const lista = Object.entries(cont).map(([b, n]) => `${b} ×${n}`).join(", ");
      $("[data-ja-tem]").textContent = lista ? `Já vão: ${lista}.` : "Ninguém escolheu ainda. Cada um leva uma bebida.";
    }

    // Modo ?demo: o pessoal vai chegando, um de cada vez, até a grelha encher.
    function chegando() {
      const livres = $$(".ch-lugar.livre").map((b) => Number(b.dataset.seat)).filter((i) => i !== estado.meuLugar);
      const usados = new Set(estado.pessoas.map((p) => p.nome));
      const nome = DADOS.chegando.find((n) => !usados.has(n));
      if (!livres.length || !nome) return;
      const i = livres[Math.floor(Math.random() * livres.length)];
      fonte.confirmar({ nome, lugar: i }, "demo")
        .then((p) => fonte.atualizar(p.id, { bebida: DADOS.bebidas[Math.floor(Math.random() * DADOS.bebidas.length)] }, "demo"))
        .catch(() => {});
      agendarChegada(AJ.demoCada);
    }

    // Timer de verdade (não é zerado no movimento reduzido: o "pessoal chegando" é a demonstração).
    function agendarChegada(ms) {
      timers.push(setTimeout(() => { if (raiz) chegando(); }, ms));
    }

    /* ---------- 7. Respostas ---------- */
    function continuarNome() {
      if (estado.fase !== "nome" || estado.resp) return;
      const nome = $("[data-nome]").value.trim().replace(/\s+/g, " ");
      if (!nome) return;
      estado.nome = nome;
      estado.resp = "sim";
      irFase("lugar");
    }

    function naoVou() {
      if (estado.fase !== "nome" || estado.resp) return;
      estado.resp = "nao";
      irFase("fim");
    }

    // Toque num espeto vazio: ele é seu.
    function clicouEspeto(i) {
      if (estado.fase !== "lugar" || estado.ocupado || estado.meuLugar !== null) return;
      const b = lugar(i);
      if (!b || !b.classList.contains("livre")) return;
      estado.ocupado = true;
      fonte.confirmar({ nome: estado.nome, lugar: i }, quem).then((p) => {
        if (!raiz) return;
        estado.ocupado = false;
        estado.meuId = p.id;
        estado.meuLugar = i;
        estado.pessoas.push(p);
        pintar(p, true);
        atualizarContagem(true);
        depois(AJ.pausa, () => irFase("bebida"));
      }).catch(() => {
        if (!raiz) return;
        estado.ocupado = false;
        // Alguém pegou esse espeto no mesmo instante: balança e deixa escolher outro.
        balancar(b);
        $("[data-aviso]").textContent = "Esse espeto acabou de ser escolhido. Escolha outro.";
      });
    }

    function escolherBebida(b) {
      if (estado.fase !== "bebida" || estado.bebida || !DADOS.bebidas.includes(b)) return;
      estado.bebida = b;
      const eu = estado.pessoas.find((p) => p.id === estado.meuId);
      if (eu) eu.bebida = b;
      pintar(eu || { id: estado.meuId, nome: estado.nome, lugar: estado.meuLugar, bebida: b }, false);
      pop(lugar(estado.meuLugar).querySelector(".ch-selo"));
      fonte.atualizar(estado.meuId, { bebida: b }, quem).catch(() => {});
      depois(AJ.pausa, () => irFase("pix"));
    }

    async function pix(escolha) {
      if (estado.fase !== "pix" || estado.pix) return;
      if (escolha === "copiar") {
        estado.pix = "copiado";
        const ok = await K.copiar(DADOS.pix);
        if (!raiz) return;   // fechou enquanto copiava
        const bt = $('[data-pix="copiar"]');
        bt.textContent = ok ? "Pix copiado" : "Copie a chave acima";
        fonte.atualizar(estado.meuId, { pago: true }, quem).catch(() => {});
        depois(900, () => irFase("fim"));
      } else {
        estado.pix = "depois";
        irFase("fim");
      }
    }

    /* ---------- 8. Fim e efeitos ---------- */
    function fim() {
      const nao = estado.resp === "nao";
      $("[data-ok-titulo]").textContent = nao ? "Obrigado por avisar." : `Tudo certo, ${primeiroNome(estado.nome)}.`;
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
      if (!nao) depois(450, festaNaGrelha);
    }

    // Um espeto pousa na grelha: cai um pouquinho, assenta e solta faíscas.
    function pousar(i) {
      if (K.semMov()) return;
      const b = lugar(i);
      gsap.fromTo(b.querySelector(".ch-espeto"), { y: -14, rotation: -5, autoAlpha: 0, scale: 0.92 }, { y: 0, rotation: 0, autoAlpha: 1, scale: 1, duration: AJ.pouso, ease: "power3.out", clearProps: "transform,opacity,visibility" });
      gsap.from(b.querySelector(".ch-etq"), { autoAlpha: 0, y: 4, duration: 0.25, delay: 0.15, ease: "power2.out", clearProps: "transform,opacity,visibility" });
      const p = posicao(i);
      faiscas(p.x, p.y, 5);
    }

    function pop(el) {
      if (K.semMov() || !el) return;
      gsap.fromTo(el, { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.3, ease: "power3.out", overwrite: "auto", clearProps: "opacity,visibility" });
    }

    // "Não dá": um tremidinho curto de lado a lado (sem mola).
    function balancar(el) {
      if (K.semMov()) return;
      gsap.killTweensOf(el, "x");
      gsap.timeline()
        .fromTo(el, { x: 0 }, { x: -5, duration: 0.06, ease: "power2.out" })
        .to(el, { x: 4, duration: 0.08, ease: "power2.inOut" })
        .to(el, { x: 0, duration: 0.1, ease: "power2.out" });
    }

    function entrada() {
      const falta = $("[data-dias]");
      if (falta) K.contar(falta, 0, Number(falta.textContent), { duracao: 1, atraso: 0.6 });
      if (K.semMov()) return;
      const ocupados = $$(".ch-lugar:not(.livre) .ch-espeto");
      gsap.timeline({ delay: 0.1 })
        .from($$(".ch-topo > *"), { y: -10, autoAlpha: 0, duration: 0.5, stagger: 0.08, clearProps: "transform,opacity,visibility" }, 0)
        .from($(".ch-corpo"), { scale: 0.94, autoAlpha: 0, duration: 0.8, ease: "power3.out" }, 0.1)
        .from($$(".ch-vazio"), { autoAlpha: 0, duration: 0.4, stagger: { each: 0.03, from: "center" }, clearProps: "opacity,visibility" }, 0.45)
        .from(ocupados, { y: 8, autoAlpha: 0, duration: 0.4, ease: "power3.out", stagger: 0.06, clearProps: "transform,opacity,visibility" }, 0.6)
        .from($(".ch-conta"), { autoAlpha: 0, duration: 0.4, clearProps: "opacity,visibility" }, 0.7)
        .from($$(".ch-passo[data-passo='nome'] > *"), { y: 14, autoAlpha: 0, duration: 0.5, stagger: 0.08, clearProps: "transform,opacity,visibility" }, 0.8)
        .add(ambiente, 0.5);
    }

    // Brasa viva e fumaça: cena de fundo, só transform e opacity. Para sozinha ao fechar o convite.
    function ambiente() {
      if (!raiz || K.semMov()) return;
      $$(".ch-brasa").forEach((b) => {
        gsap.fromTo(b, { opacity: 0.55, scale: 0.9 }, { opacity: 1, scale: 1.12, duration: gsap.utils.random(0.9, 1.8), delay: gsap.utils.random(0, 1), ease: "sine.inOut", yoyo: true, repeat: -1 });
      });
      $$(".ch-fumaca i").forEach((f, k) => {
        gsap.timeline({ repeat: -1, delay: k * 1.4 })
          .fromTo(f, { yPercent: 0, scale: 0.6 }, { yPercent: -170, scale: 1.5, duration: 4.4, ease: "none" }, 0)
          .fromTo(f, { autoAlpha: 0 }, { autoAlpha: 0.5, duration: 1, ease: "power1.out" }, 0)
          .to(f, { autoAlpha: 0, duration: 1.8, ease: "power1.in" }, 2.6);
      });
      fagulhaAmbiente();
    }

    function fagulhaAmbiente() {
      if (!raiz || K.semMov()) return;
      const b = BRASAS[Math.floor(Math.random() * BRASAS.length)];
      faiscas(b[0], b[1], 1);
      timers.push(setTimeout(fagulhaAmbiente, gsap.utils.random(1800, 3200)));
    }

    // Faíscas subindo de um ponto da grelha (x e y em % da grelha).
    function faiscas(x, y, n) {
      if (K.semMov() || !raiz) return;
      const fx = $(".ch-fx");
      const u = fx.clientWidth / 100;
      for (let k = 0; k < n; k++) {
        const f = document.createElement("i");
        f.className = "ch-faisca";
        f.style.left = x + "%";
        f.style.top = y + "%";
        fx.append(f);
        gsap.fromTo(f,
          { x: gsap.utils.random(-3, 3) * u, y: 0, scale: 1, autoAlpha: 1 },
          { x: `+=${gsap.utils.random(-6, 6) * u}`, y: -gsap.utils.random(8, 22) * u, scale: 0.2, autoAlpha: 0, duration: gsap.utils.random(0.7, 1.3), ease: "power2.out", onComplete: () => f.remove() });
      }
    }

    // No fim: a brasa dá uma avivada, os espetos fazem uma "ola" e saem faíscas.
    function festaNaGrelha() {
      if (K.semMov() || !raiz) return;
      gsap.fromTo($(".ch-halo"), { autoAlpha: 0 }, { autoAlpha: 0.55, duration: 0.35, yoyo: true, repeat: 1, ease: "power2.out" });
      gsap.fromTo($$(".ch-lugar:not(.livre) .ch-espeto"), { y: 0 }, { y: -3, duration: 0.22, yoyo: true, repeat: 1, ease: "power2.out", stagger: 0.06, clearProps: "transform" });
      for (let k = 0; k < 6; k++) faiscas(gsap.utils.random(15, 85), gsap.utils.random(15, 85), 3);
    }
  }

  window.Modelos.churrasco = { nome: "Churrasco", montar };
})();
