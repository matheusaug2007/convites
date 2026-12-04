/* =====================================================================
   MODELO MANTA  (chá de bebê): A MANTA DE RETALHOS
   Calmo e delicado. O convidado COSTURA um retalho na manta que o bebê vai usar: escolhe o tecido,
   escreve o nome (bordado numa etiqueta) e costura. O retalho entra na manta, ao lado dos de quem já vai.
   - Seu retalho: tecido + nome, e "Costurar meu retalho" (é a confirmação de presença).
   - Quem vai junto: cada acompanhante vira outro retalho, ao lado do seu.
   - Fralda: o tamanho que você leva (P, M, G ou outro presente) vira um selinho no seu retalho.
   No final, a manta completa, com o seu retalho em destaque. Os retalhos de quem já vai NÃO têm nome
   (privacidade: ninguém vê quem mais vai); só o seu e os dos seus acompanhantes têm etiqueta.
   Nada de números, nada de lista de respostas.
   Uma coisa por tela, quase nada escrito.
   Desenho: docs/superpowers/specs/2026-12-03-cha-manta-design.md

   Mapa do arquivo
   0. CONTEÚDO .......... dados de exemplo (troque aqui para cada cliente)
   1. AJUSTES ........... tecidos, lugares da manta, tempos
   2. Desenhos .......... tecidos, retalho, ícones
   3. Marcação .......... o HTML fixo (topo, palco, base)
   4. Montar/desmontar .. o que o carrossel chama
   5. Manta ............. pôr retalhos nos lugares
   6. Telas ............. o texto e os botões de cada tela
   7. Respostas ......... retalho, acompanhantes, fralda
   8. Efeitos ........... entrada, retalho voando para a manta, costura, onda final
   ===================================================================== */
(() => {
  const K = window.Kit;
  if (!K) return;

  /* ---------- 0. CONTEÚDO (de mentira) ---------- */
  const DADOS = {
    bebe: "Maya",                               // de quem é o chá
    dias: 17,                                   // o chá fica sempre 17 dias à frente de hoje
    hora: "15h",
    local: "Casa da Vovó Rosa",
    mapa: "Rua das Flores, 120",                // o que vai na busca do mapa
    // Quem já vai: [tecido (0 a 5), lugar na manta (0 a 11)]. Nunca nomes: os retalhos dos outros não têm etiqueta.
    // Os lugares livres ficam para você e seus acompanhantes.
    convidados: [[0, 0], [1, 2], [2, 3], [3, 5], [4, 6], [5, 8], [0, 10]],
    fraldas: ["P", "M", "G"],                   // tamanhos de fralda; mais "Outro presente"
    maxAcomp: 3,
  };

  /* ---------- 1. AJUSTES ---------- */
  // Os 6 tecidos: o número é o do desenho em TECIDOS (e do <pattern> mt-p0 a mt-p5).
  const NOMES_TECIDO = ["sálvia", "areia", "argila", "azul", "rosa", "creme"];
  // A manta tem 4 colunas x 3 linhas de retalhos de 20 x 20 (palco de 100 x 76).
  const RET = 20, FOLGA = 1.6, X0 = 7.6, Y0 = 6;
  const LUGARES = Array.from({ length: 12 }, (_, i) => [X0 + RET / 2 + (i % 4) * (RET + FOLGA), Y0 + RET / 2 + Math.floor(i / 4) * (RET + FOLGA)]);
  const PREFERENCIA = [4, 7, 9, 1, 11, 0, 2, 3, 5, 6, 8, 10];   // por qual lugar livre começar (o do meio)
  const ESCALA_GRANDE = 2.6;                      // quantas vezes o retalho grande é maior que o da manta
  const AJ = {
    voo: 0.85,           // s do retalho grande até a manta
    costura: 0.9,        // s da linha correndo em volta do retalho
    troca: 0.35,         // s da troca de texto entre telas
  };

  /* ---------- 2. Desenhos ---------- */
  const S = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
  const ICO = {
    cal: S('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'),
    rel: S('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'),
    pin: S('<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>'),
    pres: S('<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-3-5-1s5 1 5 1zM12 9c2-4 6-3 5-1s-5 1-5 1z"/>'),
  };
  const ICO_MINI_PRES = '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-3-5-1s5 1 5 1zM12 9c2-4 6-3 5-1s-5 1-5 1z"/>';

  // Os tecidos (um <pattern> cada, com a cor de fundo e o motivo): bolinhas, listras, ondas, estrelas, xadrez, ponto cruz.
  const TECIDOS = `
    <pattern id="mt-p0" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#a8bf9f"/><circle cx="2.5" cy="2.5" r=".85" fill="#7f9c84"/></pattern>
    <pattern id="mt-p1" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="#ecdcc0"/><rect width="4" height="1.5" fill="#d3bf9b"/></pattern>
    <pattern id="mt-p2" width="8" height="5" patternUnits="userSpaceOnUse"><rect width="8" height="5" fill="#dcb8a0"/><path d="M0 2.5Q2 .5 4 2.5T8 2.5" fill="none" stroke="#c3957b" stroke-width=".7"/></pattern>
    <pattern id="mt-p3" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#b7c8d6"/><path d="M3 1L3.7 2.3 5 3 3.7 3.7 3 5 2.3 3.7 1 3 2.3 2.3Z" fill="#8ea6ba"/></pattern>
    <pattern id="mt-p4" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#e8cdc6"/><path d="M0 .25H5M.25 0V5" fill="none" stroke="#d3aaa1" stroke-width=".5"/></pattern>
    <pattern id="mt-p5" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#f2e7c1"/><path d="M2.5 1.6V3.4M1.6 2.5H3.4" fill="none" stroke="#d6c283" stroke-width=".6" stroke-linecap="round"/></pattern>`;

  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  // Só o primeiro nome, curto o bastante para caber na etiqueta.
  const curto = (nome, max = 7) => { const p = String(nome).trim().split(" ")[0]; return p.length > max ? p.slice(0, max - 1) + "…" : p; };

  // A etiqueta bordada: um retângulo claro com o nome, centrado no retalho.
  function etiquetaSvg(nome) {
    const n = curto(nome);
    const larg = Math.max(7, n.length * 2.25 + 3.6);
    return `<g class="mt-etiqueta"><rect x="${(-larg / 2).toFixed(2)}" y="-3" width="${larg.toFixed(2)}" height="6" rx="1.2"/><text y=".35">${esc(n)}</text></g>`;
  }

  // Um retalho (centrado em 0,0, 20 x 20): tecido, borda, linha da costura e etiqueta com o nome (sem nome = sem etiqueta).
  function retalhoSvg(tecido, nome, { meu = false } = {}) {
    return `<g class="mt-retalho${meu ? " meu" : ""}">
        <rect class="mt-tecido" x="-10" y="-10" width="20" height="20" rx="1.2" fill="url(#mt-p${tecido})"/>
        <rect class="mt-borda" x="-10" y="-10" width="20" height="20" rx="1.2"/>
        <rect class="mt-ponto" x="-8.5" y="-8.5" width="17" height="17" rx=".7"/>
        ${nome ? etiquetaSvg(nome) : ""}
      </g>`;
  }

  // Um lugar ainda vazio na manta.
  function vazioSvg() {
    return `<g class="mt-vazio"><rect x="-10" y="-10" width="20" height="20" rx="1.2"/><path d="M-2.2 0H2.2M0 -2.2V2.2"/></g>`;
  }

  /* ---------- 3. Marcação ---------- */
  function marcacao() {
    return `
<div class="mt" data-tela="capa">
  <header class="mt-topo" data-topo></header>
  <div class="mt-palco">
    <svg class="mt-svg" viewBox="0 0 100 76" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <defs>${TECIDOS}</defs>
      <g class="mt-manta">
        <rect class="mt-sombra" x="5" y="3.4" width="92.4" height="69.6" rx="2.6"/>
        <rect class="mt-bainha" x="3.8" y="2.2" width="92.4" height="69.6" rx="2.6"/>
        <rect class="mt-bainha-ponto" x="5.2" y="3.6" width="89.6" height="66.8" rx="1.8"/>
        <g data-lugares></g>
      </g>
      <g class="mt-grande" transform="translate(50 34)">
        <g class="mt-voa" data-grande>
          <g transform="scale(${ESCALA_GRANDE})" data-grande-retalho></g>
        </g>
      </g>
    </svg>
  </div>
  <div class="mt-base" data-base></div>
  <p class="sr-only" aria-live="polite" data-aviso></p>
</div>`;
  }

  /* ---------- 4. Montar/desmontar ---------- */
  function montar(alvo) {
    let raiz = null;
    let estado = null;
    let timers = [];
    let limpezas = [];
    const $ = (s) => raiz.querySelector(s);
    const $$ = (s) => [...raiz.querySelectorAll(s)];
    const depois = (ms, fn) => { timers.push(setTimeout(() => { if (raiz) fn(); }, K.semMov() ? 0 : ms)); };
    const data = K.dataFutura(DADOS.dias);
    const NS = "http://www.w3.org/2000/svg";

    function iniciar() {
      estado = {
        tela: "capa",
        nome: "",
        tecido: 0,
        meu: -1,                  // lugar do seu retalho na manta
        acomp: [],                // [{ lugar, nome, tecido }]
        fralda: null,             // "P" | "M" | "G" | "outro"
        ocupado: false,           // trava durante animações (evita toque duplo)
      };
      alvo.innerHTML = marcacao();
      raiz = alvo.querySelector(".mt");
      // a manta: os lugares ocupados ganham o retalho de quem já vai; os outros ficam vazios
      const ocup = new Map(DADOS.convidados.map(([tecido, lugar]) => [lugar, tecido]));
      LUGARES.forEach((_, i) => {
        if (ocup.has(i)) colocar(i, "", ocup.get(i));
        else colocarVazio(i);
      });
      raiz.addEventListener("click", aoClicar);
      raiz.addEventListener("input", aoDigitar);
      raiz.addEventListener("keydown", aoTeclar);
      if (window.gsap) limpezas.push(K.toqueMola(raiz, ".mt-btn, .mt-obj"));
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

    /* ---------- cliques e teclas ---------- */
    function aoClicar(e) {
      const b = e.target.closest("button, a");
      if (!b || !raiz.contains(b) || b.disabled) return;
      if (b.tagName === "A" && !b.dataset.acao) return;   // link de verdade (mapa)
      e.preventDefault();
      if (estado.ocupado) return;
      const acao = b.dataset.acao;
      if (acao === "confirmar") irPara("retalho");
      else if (acao === "naovou") irPara("naovou");
      else if (acao === "voltar") irPara("capa");
      else if (acao === "tecido") escolherTecido(Number(b.dataset.tecido));
      else if (acao === "costurar") costurar();
      else if (acao === "mais") adicionarAcomp();
      else if (acao === "pronto") { adicionarAcomp(); irPara("fralda"); }
      else if (acao === "fralda") escolherFralda(b.dataset.item, b);
      else if (acao === "nada") irPara("fim");
    }

    function aoDigitar(e) {
      const campo = e.target;
      if (campo.matches("[data-campo='nome']")) {
        estado.nome = campo.value.trim();
        $("[data-acao='costurar']").disabled = !estado.nome;
        desenharGrande();
      } else if (campo.matches("[data-campo='acomp']")) {
        atualizarBotoesAcomp();
      }
    }

    function aoTeclar(e) {
      if (e.key !== "Enter" || !e.target.matches("input")) return;
      e.preventDefault();
      if (e.target.dataset.campo === "nome" && estado.nome) costurar();
      if (e.target.dataset.campo === "acomp") adicionarAcomp();
    }

    /* ---------- 5. Manta ---------- */
    const ocupados = () => new Set([...DADOS.convidados.map((c) => c[1]), ...(estado.meu >= 0 ? [estado.meu] : []), ...estado.acomp.map((a) => a.lugar)]);
    function lugarLivre() {
      const usados = ocupados();
      const l = PREFERENCIA.find((x) => !usados.has(x));
      return l === undefined ? -1 : l;
    }

    // O elemento do lugar i (retalho ou vazio).
    const doLugar = (i) => $(`[data-lugares] > [data-lugar="${i}"]`);

    function criarLugar(i, html) {
      const g = document.createElementNS(NS, "g");
      g.setAttribute("data-lugar", i);
      g.setAttribute("transform", `translate(${LUGARES[i][0]} ${LUGARES[i][1]})`);
      g.innerHTML = html;
      return g;
    }
    function colocarVazio(i) {
      $("[data-lugares]").appendChild(criarLugar(i, vazioSvg()));
    }
    // Põe um retalho no lugar i (no lugar do vazio, se houver). Devolve o elemento.
    function colocar(i, nome, tecido, opcoes = {}) {
      const caixa = $("[data-lugares]");
      const novo = criarLugar(i, retalhoSvg(tecido, nome, opcoes));
      const antigo = doLugar(i);
      if (antigo) caixa.replaceChild(novo, antigo);
      else caixa.appendChild(novo);
      return novo;
    }

    // O retalho grande da tela de escolha (centrado, maior).
    function desenharGrande() {
      const caixa = $("[data-grande-retalho]");
      caixa.innerHTML = retalhoSvg(estado.tecido, estado.nome || "Seu nome", {});
      // sem nome ainda: a etiqueta fica fraquinha, só como dica
      caixa.classList.toggle("sem-nome", !estado.nome);
    }

    /* ---------- 6. Telas ---------- */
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
        if (tela === "retalho") desenharGrande();
        if (tela === "acomp") atualizarBotoesAcomp();
      };
      if (primeira || K.semMov()) { trocar(); if (tela === "fim") ondaFinal(); return; }
      gsap.to([topo, base], {
        autoAlpha: 0, y: -8, duration: AJ.troca * 0.6, ease: "power2.in",
        onComplete: () => {
          trocar();
          gsap.fromTo([topo, base], { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: AJ.troca, ease: "power3.out", stagger: 0.06 });
          if (tela === "fim") ondaFinal();
        },
      });
    }

    function conteudo(tela) {
      const semana = maiuscula(data.semana.split("-")[0]);
      const pergunta = (t) => `<h2 class="mt-perg">${t}</h2>`;
      const link = (acao, t) => `<button type="button" class="mt-link" data-acao="${acao}">${t}</button>`;
      const botao = (acao, t, extra = "") => `<button type="button" class="mt-btn" data-acao="${acao}" ${extra}>${t}</button>`;

      if (tela === "capa") return [
        `<p class="mt-etq">Chá de bebê</p><h1 class="mt-tit">da ${esc(DADOS.bebe)}</h1>`
        + `<p class="mt-info">${semana.slice(0, 3)}, ${data.dia} ${data.mesCurto} · ${esc(DADOS.hora)} · ${esc(DADOS.local)}</p>`,
        botao("confirmar", "Costurar meu retalho") + link("naovou", "Não vou conseguir ir"),
      ];
      if (tela === "retalho") return [
        pergunta("Escolha o seu retalho"),
        `<div class="mt-tecidos" role="radiogroup" aria-label="Tecido do retalho">${NOMES_TECIDO.map((n, i) =>
          `<button type="button" class="mt-tec${i === estado.tecido ? " on" : ""}" data-acao="tecido" data-tecido="${i}" role="radio" aria-checked="${i === estado.tecido}" aria-label="Tecido ${n}"><svg viewBox="0 0 10 10" aria-hidden="true" focusable="false"><rect width="10" height="10" rx="1.6" fill="url(#mt-p${i})"/></svg></button>`).join("")}</div>`
        + `<label class="sr-only" for="mt-nome">Seu nome</label>
           <input class="mt-campo" id="mt-nome" data-campo="nome" type="text" placeholder="Seu nome" autocomplete="given-name" maxlength="30" value="${esc(estado.nome)}">`
        + botao("costurar", "Costurar", estado.nome ? "" : "disabled"),
      ];
      if (tela === "acomp") return [
        pergunta("Vai com alguém?"),
        `<label class="sr-only" for="mt-acomp">Nome de quem vai com você</label>
         <input class="mt-campo" id="mt-acomp" data-campo="acomp" type="text" placeholder="Nome de quem vai com você" maxlength="30">`
        + `<button type="button" class="mt-btn mt-sec" data-acao="mais" disabled>+ Mais alguém</button>`
        + botao("pronto", "Só eu"),
      ];
      if (tela === "fralda") return [
        pergunta("Qual fralda você leva?"),
        `<div class="mt-objetos">${DADOS.fraldas.map((t) =>
          `<button type="button" class="mt-obj" data-acao="fralda" data-item="${esc(t)}"><i>${esc(t)}</i><span>Fralda ${esc(t)}</span></button>`).join("")}`
        + `<button type="button" class="mt-obj" data-acao="fralda" data-item="outro"><i>${ICO.pres}</i><span>Outro</span></button></div>`
        + link("nada", "Não precisa"),
      ];
      if (tela === "fim") return [
        `<h1 class="mt-tit mt-tit-fim">Até dia ${data.dia}!</h1>`,
        `<ul class="mt-quando">
           <li>${ICO.cal}${semana}, ${data.curta}</li>
           <li>${ICO.rel}${esc(DADOS.hora)}</li>
           <li>${ICO.pin}${esc(DADOS.local)}</li>
         </ul>
         <a class="mt-link" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(DADOS.mapa)}" target="_blank" rel="noopener">Como chegar</a>`,
      ];
      if (tela === "naovou") return [
        `<h1 class="mt-tit mt-tit-fim">Que pena!</h1><p class="mt-info">Fica pra próxima.</p>`,
        link("voltar", "Voltar, toquei sem querer"),
      ];
      return ["", ""];
    }

    /* ---------- 7. Respostas ---------- */
    function escolherTecido(i) {
      if (i < 0 || i >= NOMES_TECIDO.length) return;
      estado.tecido = i;
      desenharGrande();
      $$(".mt-tec").forEach((b) => {
        const on = Number(b.dataset.tecido) === i;
        b.classList.toggle("on", on);
        b.setAttribute("aria-checked", String(on));
      });
    }

    // Costura: o retalho grande voa até o seu lugar na manta e a linha corre em volta dele.
    async function costurar() {
      if (!estado.nome || estado.ocupado) return;
      const lugar = lugarLivre();
      if (lugar < 0) return;
      estado.ocupado = true;
      estado.meu = lugar;
      const el = colocar(lugar, estado.nome, estado.tecido, { meu: true });
      if (K.semMov()) {
        estado.ocupado = false;
        irPara("acomp");
        return;
      }
      gsap.set(el, { autoAlpha: 0 });
      raiz.classList.add("mostra");                         // a manta aparece enquanto o retalho voa
      const [cx, cy] = LUGARES[lugar];
      const voa = $("[data-grande]");
      // o retalho grande é simétrico em volta do 0,0: escala a partir do centro, senão pousa fora do lugar
      await new Promise((ok) => gsap.to(voa, { x: cx - 50, y: cy - 34, scale: 1 / ESCALA_GRANDE, transformOrigin: "50% 50%", duration: AJ.voo, ease: "power2.inOut", onComplete: ok }));
      if (!raiz) return;                                     // o convite foi fechado durante o voo
      gsap.set(el, { autoAlpha: 1 });
      gsap.set(voa, { autoAlpha: 0 });
      estado.ocupado = false;
      irPara("acomp");
      costura(el);
    }

    function atualizarBotoesAcomp() {
      const campo = $("[data-campo='acomp']");
      const mais = $("[data-acao='mais']");
      const pronto = $("[data-acao='pronto']");
      if (!campo) return;
      const cheio = estado.acomp.length >= DADOS.maxAcomp || lugarLivre() < 0;
      const texto = campo.value.trim();
      mais.disabled = !texto || cheio;
      mais.hidden = cheio && !texto;
      campo.disabled = cheio;
      if (cheio) campo.placeholder = "A manta está completa";
      pronto.textContent = estado.acomp.length || texto ? "Pronto" : "Só eu";
    }

    // Quem vai com você ganha outro retalho, de outro tecido, ao lado do seu.
    function adicionarAcomp() {
      const campo = $("[data-campo='acomp']");
      const nome = campo ? campo.value.trim() : "";
      if (!nome || estado.acomp.length >= DADOS.maxAcomp) return;
      const lugar = lugarLivre();
      if (lugar < 0) return;
      const usados = [estado.tecido, ...estado.acomp.map((a) => a.tecido)];
      let tecido = NOMES_TECIDO.findIndex((_, i) => !usados.includes(i));
      if (tecido < 0) tecido = estado.acomp.length % NOMES_TECIDO.length;
      estado.acomp.push({ lugar, nome, tecido });
      const el = colocar(lugar, nome, tecido);
      entrarNaManta(el);
      campo.value = "";
      atualizarBotoesAcomp();
      $("[data-aviso]").textContent = `${nome} vai junto.`;
      campo.focus({ preventScroll: true });
    }

    async function escolherFralda(item, botao) {
      estado.ocupado = true;
      estado.fralda = item;
      botao.classList.add("on");
      $$(".mt-obj").forEach((b) => { if (b !== botao) b.classList.add("apagado"); });
      await new Promise((ok) => depois(K.semMov() ? 0 : 520, ok));
      if (!raiz) return;
      estado.ocupado = false;
      irPara("fim");
    }

    /* ---------- 8. Efeitos ---------- */
    function entrada() {
      if (K.semMov()) return;
      const retalhos = $$("[data-lugares] .mt-retalho");
      gsap.timeline()
        .from($(".mt-topo"), { autoAlpha: 0, y: 14, duration: 0.6, ease: "power3.out" })
        .from($$(".mt-bainha, .mt-sombra, .mt-bainha-ponto"), { autoAlpha: 0, duration: 0.5 }, 0.1)
        .from(retalhos, { autoAlpha: 0, scale: 0.9, duration: 0.55, ease: "power3.out", stagger: { each: 0.07, from: "random" }, transformOrigin: "50% 50%" }, 0.3)
        .from($$(".mt-vazio"), { autoAlpha: 0, duration: 0.5, stagger: 0.05 }, 0.5)
        .from($(".mt-base"), { autoAlpha: 0, y: 14, duration: 0.5, ease: "power3.out" }, 0.9);
    }

    // Um retalho novo (de acompanhante) aparece no lugar dele, de levinho.
    function entrarNaManta(el) {
      if (K.semMov()) return;
      gsap.from(el.querySelector(".mt-retalho"), { autoAlpha: 0, scale: 0.88, duration: 0.5, ease: "power3.out", transformOrigin: "50% 50%" });
      costura(el);
    }

    // A linha da costura "corre" em volta do retalho uma vez (a linha pontilhada anda).
    function costura(el) {
      if (K.semMov()) return;
      const ponto = el.querySelector(".mt-ponto");
      if (!ponto) return;
      gsap.fromTo(ponto, { strokeDashoffset: 0 }, { strokeDashoffset: -9, duration: AJ.costura, ease: "none" });
    }

    // No final, a manta dá uma respirada em onda e o selo da fralda aparece no seu retalho.
    function ondaFinal() {
      if (estado.fralda && estado.meu >= 0) pendurarSelo();
      if (K.semMov()) return;
      gsap.fromTo($$("[data-lugares] .mt-retalho"), { scale: 1 }, { scale: 1.045, duration: 0.3, ease: "power2.out", yoyo: true, repeat: 1, stagger: 0.05, transformOrigin: "50% 50%" });
    }

    function pendurarSelo() {
      const meu = $(".mt-retalho.meu");
      if (!meu || meu.querySelector(".mt-selo")) return;
      const g = document.createElementNS(NS, "g");
      g.setAttribute("class", "mt-selo");
      const conteudo = estado.fralda === "outro"
        ? `<g transform="translate(5.1 5.2) scale(.2)" fill="none" stroke="#2f3e34" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ICO_MINI_PRES}</g>`
        : `<text x="7.4" y="7.8">${esc(estado.fralda)}</text>`;
      g.innerHTML = `<circle cx="7.4" cy="7.4" r="3.6"/>${conteudo}`;
      meu.appendChild(g);
      if (!K.semMov()) gsap.from(g, { scale: 0.6, autoAlpha: 0, duration: 0.45, delay: 0.5, ease: "power3.out", transformOrigin: "7.4px 7.4px" });
    }

    // Começa depois de tudo definido.
    iniciar();
    return { destruir: parar };
  }

  window.Modelos.manta = { nome: "Manta", montar };
})();
