/* =====================================================================
   MODELO BOLO  (aniversário): ACENDA A SUA VELA
   Um bolo com velas. As velas acesas são de quem já confirmou (sem nome, sem número).
   O convidado confirma acendendo a vela dele; se não puder ir, a vela solta só uma fumacinha.
   Telas: capa (informações + "Vou!") → nome ("Acender minha vela") → fim ("Te espero lá!").
   Sem acompanhantes, sem presentes, sem Pix. Traço da marca: contorno em tinta e
   preenchimento levemente deslocado.
   Desenho: docs/superpowers/specs/2026-12-04-tres-convites-privacidade-design.md

   Mapa do arquivo
   0. CONTEÚDO .......... dados de exemplo (troque aqui para cada cliente)
   1. AJUSTES ........... cores das velas, tempos
   2. Desenho ........... o bolo em SVG
   3. Marcação .......... o HTML fixo (topo, palco, base)
   4. Montar/desmontar .. o que o carrossel chama
   5. Telas ............. o texto e os botões de cada tela
   6. Respostas ......... acender a vela, não vou, voltar
   7. Efeitos ........... entrada, chama, fumaça
   ===================================================================== */
(() => {
  const K = window.Kit;
  if (!K) return;

  /* ---------- 0. CONTEÚDO (de mentira) ---------- */
  const DADOS = {
    nome: "Ana",                   // quem faz aniversário
    idade: 30,
    dias: 17,                      // a festa fica sempre 17 dias à frente de hoje
    hora: "19h",
    local: "Casa da Ana",
    mapa: "Rua das Flores, 120",   // o que vai na busca do mapa
    velas: 8,                      // quantas velas no bolo
    acesas: [0, 2, 3, 5, 7],       // velas de quem já confirmou (só a vela; nunca o nome)
    minha: 4,                      // a vela do convidado
  };

  /* ---------- 1. AJUSTES ---------- */
  const TINTA = "#16153a";
  const CORES_VELA = ["#2b3cff", "#ffd84a", "#ff5a4d", "#2fbf71"];
  const AJ = { troca: 0.35 };

  /* ---------- 2. Desenho ---------- */
  const S = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
  const ICO = {
    pin: S('<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>'),
  };
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  // As velas ficam ao longo da borda da frente do bolo (x de 46 a 158), seguindo a curva da cobertura.
  function posVela(i, total) {
    const x = total === 1 ? 100 : 46 + (112 * i) / (total - 1);
    const t = (x - 100) / 66;
    return { x, y: 104 + 10 * Math.sqrt(Math.max(0, 1 - t * t)) };
  }
  const chamaPath = (x, y) => `M${x} ${y - 42}c4 6 5 9 0 13c-5-4-4-7 0-13z`;

  function velaSvg(i) {
    const { x, y } = posVela(i, DADOS.velas);
    const minha = i === DADOS.minha;
    const acesa = DADOS.acesas.includes(i) && !minha;
    let s = `<g class="bo-vela${minha ? " minha" : ""}"${minha ? " data-minha" : ""}>`;
    if (minha) s += `<circle class="bo-luz" cx="${x}" cy="${y - 35}" r="20" fill="url(#bo-gl)"/>`;   // a luz fica atrás da vela
    s += `<rect x="${x - 3}" y="${y - 26}" width="6" height="26" rx="2" fill="${CORES_VELA[i % 4]}" stroke="${TINTA}" stroke-width="1.6"/>`;
    s += `<path d="M${x - 3} ${y - 20}l6-4M${x - 3} ${y - 12}l6-4" stroke="${TINTA}" stroke-width="1" opacity=".5"/>`;
    if (minha) {
      s += `<circle class="bo-espera" cx="${x}" cy="${y - 33}" r="9"/>`;
      s += `<g class="bo-fumaca">${[0, 1, 2].map((k) => `<circle cx="${x}" cy="${y - 30}" r="${2.2 + k * 0.6}"/>`).join("")}</g>`;
    }
    if (acesa || minha) s += `<g class="bo-chama"><path class="bo-fogo" d="${chamaPath(x, y)}"/></g>`;
    return s + "</g>";
  }

  function boloSvg() {
    const corpo = "M34 104v56c0 9 30 15 66 15s66-6 66-15v-56";
    const cobertura = "M34 104c0-9 30-15 66-15s66 6 66 15v6c-4 6-8 10-10 3-2 10-9 12-11 2-3 8-10 9-12 0-3 11-11 12-13 2-3 7-10 8-12 0-3 10-11 11-13 1-3 7-10 6-12-1-3 9-10 9-12 0-2 6-6 4-8-2z";
    let velas = "";
    for (let i = 0; i < DADOS.velas; i++) velas += velaSvg(i);
    return `<svg class="bo-svg" viewBox="0 52 200 136" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <defs><radialGradient id="bo-gl"><stop offset="0" stop-color="#ffd84a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd84a" stop-opacity="0"/></radialGradient></defs>
      <g class="bo-bolo">
        <ellipse cx="103" cy="174" rx="82" ry="11" fill="#ffd84a"/>
        <ellipse cx="100" cy="171" rx="82" ry="11" fill="#fff" stroke="${TINTA}" stroke-width="2.2"/>
        <path d="${corpo}" fill="#ff8fa8" transform="translate(4 3)"/>
        <path d="${corpo}" fill="#fff" stroke="${TINTA}" stroke-width="2.2"/>
        <path d="M34 128c0 9 30 15 66 15s66-6 66-15" fill="none" stroke="#ff5a4d" stroke-width="5"/>
        <path d="${cobertura}" fill="#ff8fa8" stroke="${TINTA}" stroke-width="2.2" stroke-linejoin="round"/>
        ${velas}
      </g>
    </svg>`;
  }

  /* ---------- 3. Marcação ---------- */
  function marcacao() {
    return `
<div class="bo" data-tela="capa" data-vela="espera">
  <header class="bo-topo" data-topo></header>
  <div class="bo-palco">${boloSvg()}</div>
  <div class="bo-base" data-base></div>
  <p class="sr-only" aria-live="polite" data-aviso></p>
</div>`;
  }

  /* ---------- 4. Montar / desmontar ---------- */
  function montar(alvo) {
    let raiz = null;
    let estado = null;
    let timers = [];
    let limpezas = [];
    const $ = (s) => raiz.querySelector(s);
    const $$ = (s) => [...raiz.querySelectorAll(s)];
    const depois = (ms, fn) => { timers.push(setTimeout(() => { if (raiz) fn(); }, K.semMov() ? 0 : ms)); };
    const data = K.dataFutura(DADOS.dias);

    function iniciar() {
      estado = { tela: "capa", nome: "", ocupado: false };
      alvo.innerHTML = marcacao();
      raiz = alvo.querySelector(".bo");
      raiz.addEventListener("click", aoClicar);
      raiz.addEventListener("input", aoDigitar);
      raiz.addEventListener("keydown", aoTeclar);
      if (window.gsap) limpezas.push(K.toqueMola(raiz, ".bo-btn"));
      irPara("capa", { primeira: true });
      entrada();
    }

    function parar() {
      timers.forEach(clearTimeout);
      timers = [];
      limpezas.forEach((f) => f());
      limpezas = [];
      if (window.gsap && raiz) gsap.killTweensOf([raiz, ...raiz.querySelectorAll("*")]);
      alvo.replaceChildren();
      raiz = null;
    }

    function aoClicar(e) {
      const b = e.target.closest("button, a");
      if (!b || !raiz.contains(b) || b.disabled) return;
      if (b.tagName === "A" && !b.dataset.acao) return;   // link de verdade (mapa)
      e.preventDefault();
      if (estado.ocupado) return;
      const acao = b.dataset.acao;
      if (acao === "vou") irPara("nome");
      else if (acao === "naovou") naoVou();
      else if (acao === "voltar") voltar();
      else if (acao === "acender") acender();
    }

    function aoDigitar(e) {
      if (!e.target.matches("[data-campo='nome']")) return;
      estado.nome = e.target.value.trim();
      $("[data-acao='acender']").disabled = !estado.nome;
    }

    function aoTeclar(e) {
      if (e.key !== "Enter" || !e.target.matches("input")) return;
      e.preventDefault();
      if (estado.nome) acender();
    }

    /* ---------- 5. Telas ---------- */
    function irPara(tela, { primeira = false } = {}) {
      estado.tela = tela;
      raiz.dataset.tela = tela;
      const topo = $("[data-topo]");
      const base = $("[data-base]");
      const [htmlTopo, htmlBase] = conteudo(tela);
      const trocar = () => {
        topo.innerHTML = htmlTopo;
        base.innerHTML = htmlBase;
        const campo = base.querySelector("input");
        if (campo && !primeira) campo.focus({ preventScroll: true });
        $("[data-aviso]").textContent = topo.textContent.trim();
      };
      if (primeira || K.semMov()) { trocar(); return; }
      gsap.to([topo, base], {
        autoAlpha: 0, y: -8, duration: AJ.troca * 0.6, ease: "power2.in",
        onComplete: () => {
          trocar();
          gsap.fromTo([topo, base], { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: AJ.troca, ease: "power3.out", stagger: 0.06 });
        },
      });
    }

    function conteudo(tela) {
      const semana = maiuscula(data.semana.split("-")[0]);
      const info = `${semana.slice(0, 3)}, ${data.dia} ${data.mesCurto} · ${esc(DADOS.hora)} · ${esc(DADOS.local)}`;
      const link = (acao, t) => `<button type="button" class="bo-link" data-acao="${acao}">${t}</button>`;
      const botao = (acao, t, extra = "") => `<button type="button" class="bo-btn" data-acao="${acao}" ${extra}>${t}</button>`;

      if (tela === "capa") return [
        `<p class="bo-faz">${esc(DADOS.nome)} faz</p><h1 class="bo-idade${String(DADOS.idade).length > 2 ? " longa" : ""}">${esc(DADOS.idade)}</h1>`
        + `<p class="bo-info">${info}</p>`,
        botao("vou", "Vou!") + link("naovou", "Não vou conseguir ir"),
      ];
      if (tela === "nome") return [
        `<h2 class="bo-perg">Qual o seu nome?</h2>`,
        `<label class="sr-only" for="bo-nome">Seu nome</label>
         <input class="bo-campo" id="bo-nome" data-campo="nome" type="text" placeholder="Seu nome" autocomplete="given-name" maxlength="30" value="${esc(estado.nome)}">`
        + botao("acender", "Acender minha vela", estado.nome ? "" : "disabled"),
      ];
      if (tela === "fim") return [
        `<h1 class="bo-tit">Te espero lá!</h1><p class="bo-sub">Sua vela já está acesa.</p>`,
        `<p class="bo-info bo-info-base">${info}</p>
         <a class="bo-link" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(DADOS.mapa)}" target="_blank" rel="noopener">${ICO.pin}Como chegar</a>`,
      ];
      if (tela === "naovou") return [
        `<h1 class="bo-tit">Que pena!</h1><p class="bo-sub">Fica pra próxima.</p>`,
        link("voltar", "Voltar, toquei sem querer"),
      ];
      return ["", ""];
    }

    /* ---------- 6. Respostas ---------- */
    // Acende a vela do convidado: a chama nasce com um "puf", a luz se espalha e o bolo balança de leve.
    function acender() {
      if (!estado.nome || estado.ocupado) return;
      estado.ocupado = true;
      raiz.dataset.vela = "acesa";
      const minha = $("[data-minha]");
      const { x, y } = posVela(DADOS.minha, DADOS.velas);   // origem fixa (em unidades do SVG): a ponta do pavio
      const fim = () => { if (!raiz) return; estado.ocupado = false; irPara("fim"); };
      if (K.semMov()) { fim(); return; }
      gsap.timeline({ onComplete: fim })
        .fromTo(minha.querySelector(".bo-chama"), { scale: 0.05, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.55, ease: "back.out(3)", svgOrigin: `${x} ${y - 29}`, clearProps: "transform" })
        .fromTo(minha.querySelector(".bo-luz"), { scale: 0.3, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.7, ease: "power2.out", svgOrigin: `${x} ${y - 35}`, clearProps: "transform" }, 0.1)
        .to($(".bo-bolo"), { rotation: -1.4, duration: 0.14, ease: "power1.inOut", yoyo: true, repeat: 3, transformOrigin: "50% 100%" }, 0.15)
        .set($(".bo-bolo"), { rotation: 0 });
    }

    // Não vai: a vela dele solta uma fumacinha, como vela que acabou de apagar.
    function naoVou() {
      raiz.dataset.vela = "fumaca";
      irPara("naovou");
      fumacinha();
    }

    function voltar() {
      raiz.dataset.vela = "espera";
      irPara("capa");
    }

    /* ---------- 7. Efeitos ---------- */
    function entrada() {
      if (K.semMov()) return;
      const chamas = $$(".bo-vela:not(.minha) .bo-chama");
      gsap.timeline()
        .from($(".bo-topo"), { autoAlpha: 0, y: 14, duration: 0.6, ease: "power3.out" })
        .from($(".bo-bolo"), { autoAlpha: 0, y: -18, duration: 0.8, ease: "power3.out" }, 0.15)
        .from(chamas, { scale: 0.05, autoAlpha: 0, clearProps: "transform", duration: 0.45, ease: "back.out(2.6)", transformOrigin: "50% 100%", stagger: 0.12 }, 0.75)
        .from($(".bo-base"), { autoAlpha: 0, y: 14, duration: 0.5, ease: "power3.out" }, 0.9);
    }

    function fumacinha() {
      const bolas = $$(".bo-fumaca circle");
      if (K.semMov()) return;   // sem movimento: a fumaça fica parada, fraquinha (CSS)
      gsap.killTweensOf(bolas);
      bolas.forEach((b, k) => {
        gsap.fromTo(b, { y: 0, x: 0, autoAlpha: 0.55 }, {
          y: -26 - k * 6, x: (k % 2 ? 4 : -4), autoAlpha: 0, duration: 1.6, ease: "sine.out", delay: 0.15 + k * 0.28,
          repeat: 2, repeatDelay: 0.4,
        });
      });
      depois(5200, () => { if (raiz.dataset.vela === "fumaca") gsap.set(bolas, { autoAlpha: 0 }); });
    }

    // Começa depois de tudo definido.
    iniciar();
    return { destruir: parar };
  }

  window.Modelos.bolo = { nome: "Bolo", montar };
})();
