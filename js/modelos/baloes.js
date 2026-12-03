/* =====================================================================
   MODELO BALÕES  (aniversário): O BUQUÊ DE BALÕES
   Um dia claro e alegre. O convidado FAZ o próprio balão (escolhe a cor e escreve o nome) e o SOLTA:
   ele sobe e se junta ao buquê de quem já vai. Cada resposta é um gesto no próprio buquê:
   - Seu balão: cor + nome, e "Soltar meu balão" (é a confirmação de presença).
   - Quem vai junto: cada acompanhante vira outro balão, ao lado do seu.
   - Presente (opcional): escolhe um de três; ele vira um selo pendurado no seu balão.
   No final, o buquê de todos, com o seu em destaque. Nada de números, nada de lista de respostas.
   Uma coisa por tela, quase nada escrito. Os balões têm o contorno em tinta e o preenchimento levemente
   deslocado (como a marca do site: parece impressão desalinhada).
   Desenho: docs/superpowers/specs/2026-12-03-aniversario-baloes-design.md

   Mapa do arquivo
   0. CONTEÚDO .......... dados de exemplo (troque aqui para cada cliente)
   1. AJUSTES ........... lugares do buquê, cores, tempos
   2. Desenhos .......... balão, nó do buquê, ícones
   3. Marcação .......... o HTML fixo (topo, palco, base)
   4. Montar/desmontar .. o que o carrossel chama
   5. Buquê ............. adicionar balões, flutuar
   6. Telas ............. o texto e os botões de cada tela
   7. Respostas ......... balão, acompanhantes, presente
   8. Efeitos ........... entrada, subida do balão, onda final
   ===================================================================== */
(() => {
  const K = window.Kit;
  if (!K) return;

  /* ---------- 0. CONTEÚDO (de mentira) ---------- */
  const DADOS = {
    nome: "Ana",                                // quem faz aniversário
    idade: 30,
    dias: 17,                                   // a festa fica sempre 17 dias à frente de hoje
    hora: "19h",
    local: "Casa da Ana",
    mapa: "Rua das Flores, 120",                // o que vai na busca do mapa
    // Quem já vai: [nome, cor, lugar no buquê]. Os lugares livres ficam para você e seus acompanhantes.
    convidados: [["Clara", "azul", 1], ["Du", "amarelo", 3], ["Bia", "coral", 4], ["Teo", "verde", 6], ["Lu", "rosa", 7], ["Rafa", "azul", 9]],
    // Presentes: [id do ícone, nome, quem já escolheu (null = livre)]. Só aparecem os livres (até 3).
    presentes: [["livro", "Livro", null], ["vinho", "Vinho", null], ["vale", "Vale-presente", null]],
    maxAcomp: 3,
  };

  /* ---------- 1. AJUSTES ---------- */
  // Cores dos balões: [id, cor, cor do nome sobre ela]. Texto escuro nas claras, branco no azul.
  const CORES = [
    ["coral", "#ff5a4d", "#16153a"],
    ["azul", "#2b3cff", "#ffffff"],
    ["amarelo", "#ffd84a", "#16153a"],
    ["verde", "#2fbf71", "#16153a"],
    ["rosa", "#ff8fb1", "#16153a"],
  ];
  const COR = Object.fromEntries(CORES.map(([id, cor, texto]) => [id, { cor, texto }]));
  // Os 10 lugares do buquê, em unidades de um palco de 100 x 80: [x, y, giro em graus].
  const LUGARES = [
    [32, 15, -4], [50, 13, 3], [68, 15, 5],
    [18, 33, -6], [39, 32, 2], [61, 32, -3], [82, 33, 6],
    [28, 51, -5], [50, 50, 1], [72, 51, 4],
  ];
  const NO = { x: 50, y: 67 };                   // onde todos os fios se encontram
  const PREFERENCIA = [8, 5, 2, 0, 4, 1, 3, 6, 7, 9];   // por qual lugar livre começar (o do meio, na frente)
  const AJ = {
    sobe: 0.9,           // s para o balão subir até o buquê
    troca: 0.35,         // s da troca de texto entre telas
    flutua: [2.2, 3.6],  // s de cada balão subindo e descendo devagar
  };

  /* ---------- 2. Desenhos ---------- */
  const CORPO = "M0 -12C7 -12 10 -6 10 0C10 7 4 11.5 1 12.5L2 14.5L-2 14.5L-1 12.5C-4 11.5 -10 7 -10 0C-10 -6 -7 -12 0 -12Z";
  const S = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
  const ICO = {
    cal: S('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'),
    rel: S('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'),
    pin: S('<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>'),
    livro: S('<path d="M4 5h6.5A1.5 1.5 0 0 1 12 6.5V19a2 2 0 0 0-2-2H4zM20 5h-6.5A1.5 1.5 0 0 0 12 6.5V19a2 2 0 0 1 2-2h6z"/>'),
    vinho: S('<path d="M8 3h8l-.6 6a3.4 3.4 0 0 1-6.8 0zM12 12.4V20M9 20h6"/>'),
    vale: S('<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10.5h17M7 15h4"/>'),
  };
  // Os mesmos desenhos, para dentro do balão (viewBox do palco), em tamanho pequeno.
  const ICO_MINI = {
    livro: '<path d="M4 5h6.5A1.5 1.5 0 0 1 12 6.5V19a2 2 0 0 0-2-2H4zM20 5h-6.5A1.5 1.5 0 0 0 12 6.5V19a2 2 0 0 1 2-2h6z"/>',
    vinho: '<path d="M8 3h8l-.6 6a3.4 3.4 0 0 1-6.8 0zM12 12.4V20M9 20h6"/>',
    vale: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10.5h17M7 15h4"/>',
  };

  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  // Só o primeiro nome, curto o bastante para caber no balão.
  const curto = (nome, max = 8) => { const p = String(nome).trim().split(" ")[0]; return p.length > max ? p.slice(0, max - 1) + "…" : p; };

  // Um balão com fio. O fio nasce no nó do balão e vai até o nó do buquê.
  function balaoSvg(lugar, nome, corId, { meu = false } = {}) {
    const [x, y, g] = LUGARES[lugar];
    const rad = (g * Math.PI) / 180;
    // o ponto do nó do buquê, visto de dentro do balão (desfaz o giro)
    const wx = NO.x - x, wy = NO.y - y;
    const lx = wx * Math.cos(rad) + wy * Math.sin(rad);
    const ly = -wx * Math.sin(rad) + wy * Math.cos(rad);
    const fio = `M0 14.5Q${(lx * 0.12).toFixed(1)} ${(14.5 + (ly - 14.5) * 0.55).toFixed(1)} ${lx.toFixed(1)} ${ly.toFixed(1)}`;
    const c = COR[corId] || COR.coral;
    return `<g class="bl-pos" data-lugar="${lugar}" transform="translate(${x} ${y}) rotate(${g})">
      <g class="bl-balao${meu ? " meu" : ""}" style="--c:${c.cor};--t:${c.texto}">
        <g class="bl-flutua">
          <path class="bl-fio" d="${fio}"/>
          <path class="bl-cor" d="${CORPO}" transform="translate(1.3 1.1)"/>
          <path class="bl-brilho" d="M-6.2 -5.5C-6.2 -8 -4.2 -9.7 -2.4 -10.2"/>
          <path class="bl-traco" d="${CORPO}"/>
          <text class="bl-nome" y="0.6">${esc(curto(nome))}</text>
        </g>
      </g></g>`;
  }

  // O nó do buquê: um laço pequeno e duas pontas de fita.
  const NO_SVG = `<g class="bl-no" aria-hidden="true">
      <path d="M${NO.x} ${NO.y}q-5 -3.4 -6.4 0.4q1.6 3.2 6.4 -0.4zM${NO.x} ${NO.y}q5 -3.4 6.4 0.4q-1.6 3.2 -6.4 -0.4z"/>
      <path class="fita" d="M${NO.x} ${NO.y}q-2 5 -5 11M${NO.x} ${NO.y}q2 5 5 11"/>
      <circle cx="${NO.x}" cy="${NO.y}" r="1.1"/></g>`;

  /* ---------- 3. Marcação ---------- */
  function marcacao() {
    return `
<div class="bl" data-tela="capa">
  <header class="bl-topo" data-topo></header>
  <div class="bl-palco">
    <svg class="bl-svg" viewBox="0 0 100 80" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <g class="bl-cacho"><g data-halos></g><g data-balaoes></g>${NO_SVG}</g>
      <g class="bl-grande" transform="translate(50 33) scale(2.5)">
        <g class="bl-sobe">
          <path class="bl-fio" d="M0 14.5Q3 20 -1 27"/>
          <g class="bl-balao" data-previa style="--c:${COR.coral.cor};--t:${COR.coral.texto}">
            <path class="bl-cor" d="${CORPO}" transform="translate(1.3 1.1)"/>
            <path class="bl-brilho" d="M-6.2 -5.5C-6.2 -8 -4.2 -9.7 -2.4 -10.2"/>
            <path class="bl-traco" d="${CORPO}"/>
            <text class="bl-nome" y="0.6" data-previa-nome></text>
          </g>
        </g>
      </g>
    </svg>
  </div>
  <div class="bl-base" data-base></div>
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
      estado = {
        tela: "capa",
        nome: "",
        cor: "coral",
        meu: -1,                  // lugar do seu balão no buquê
        acomp: [],                // [{ lugar, nome, cor }]
        presente: null,           // id do presente escolhido
        ocupado: false,           // trava durante animações (evita toque duplo)
      };
      alvo.innerHTML = marcacao();
      raiz = alvo.querySelector(".bl");
      DADOS.convidados.forEach(([nome, cor, lugar]) => inserir(lugar, nome, cor));
      raiz.addEventListener("click", aoClicar);
      raiz.addEventListener("input", aoDigitar);
      raiz.addEventListener("keydown", aoTeclar);
      if (window.gsap) limpezas.push(K.toqueMola(raiz, ".bl-btn, .bl-obj"));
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
      if (acao === "confirmar") irPara("balao");
      else if (acao === "naovou") irPara("naovou");
      else if (acao === "voltar") irPara("capa");
      else if (acao === "cor") escolherCor(b.dataset.cor);
      else if (acao === "soltar") soltar();
      else if (acao === "mais") adicionarAcomp();
      else if (acao === "pronto") { adicionarAcomp(); irPara(proximaDepoisAcomp()); }
      else if (acao === "presente") presentear(b.dataset.item, b);
      else if (acao === "nada") irPara("fim");
    }

    function aoDigitar(e) {
      const campo = e.target;
      if (campo.matches("[data-campo='nome']")) {
        estado.nome = campo.value.trim();
        $("[data-acao='soltar']").disabled = !estado.nome;
        $("[data-previa-nome]").textContent = estado.nome ? curto(estado.nome, 9) : "";
      } else if (campo.matches("[data-campo='acomp']")) {
        atualizarBotoesAcomp();
      }
    }

    function aoTeclar(e) {
      if (e.key !== "Enter" || !e.target.matches("input")) return;
      e.preventDefault();
      if (e.target.dataset.campo === "nome" && estado.nome) soltar();
      if (e.target.dataset.campo === "acomp") adicionarAcomp();
    }

    /* ---------- 5. Buquê ---------- */
    // Quais lugares do buquê já têm balão.
    const ocupados = () => new Set([...DADOS.convidados.map((c) => c[2]), ...(estado.meu >= 0 ? [estado.meu] : []), ...estado.acomp.map((a) => a.lugar)]);
    function lugarLivre() {
      const usados = ocupados();
      return PREFERENCIA.find((l) => !usados.has(l)) ?? -1;
    }

    // Põe um balão no buquê, na ordem certa (os de baixo ficam na frente). Devolve o elemento.
    function inserir(lugar, nome, cor, opcoes = {}) {
      const caixa = $("[data-balaoes]");
      const molde = document.createElementNS("http://www.w3.org/2000/svg", "g");
      molde.innerHTML = balaoSvg(lugar, nome, cor, opcoes);
      const el = molde.firstElementChild;
      const depoisDele = [...caixa.children].find((c) => Number(c.dataset.lugar) > lugar);
      caixa.insertBefore(el, depoisDele || null);
      if (opcoes.meu) {
        // o brilho amarelo do seu balão fica ATRÁS de todos (senão suja a cor dos vizinhos)
        const halo = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        halo.setAttribute("class", "bl-halo");
        halo.setAttribute("cx", LUGARES[lugar][0]);
        halo.setAttribute("cy", LUGARES[lugar][1]);
        halo.setAttribute("r", "15");
        $("[data-halos]").appendChild(halo);
        if (!K.semMov()) gsap.from(halo, { autoAlpha: 0, duration: 0.6, delay: 0.5, transformOrigin: "50% 50%" });
      }
      return el;
    }

    // Cada balão sobe e desce devagar, no seu ritmo (só transform; para ao fechar o convite).
    function flutuar(el) {
      if (K.semMov()) return;
      gsap.to(el.querySelector(".bl-flutua"), {
        y: -gsap.utils.random(0.8, 1.6), duration: gsap.utils.random(AJ.flutua[0], AJ.flutua[1]),
        ease: "sine.inOut", yoyo: true, repeat: -1, delay: gsap.utils.random(0, 1.5),
      });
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
        if (tela === "balao") prepararBalao();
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
      const pergunta = (t) => `<h2 class="bl-perg">${t}</h2>`;
      const link = (acao, t) => `<button type="button" class="bl-link" data-acao="${acao}">${t}</button>`;
      const botao = (acao, t, extra = "") => `<button type="button" class="bl-btn" data-acao="${acao}" ${extra}>${t}</button>`;

      if (tela === "capa") return [
        `<p class="bl-faz">${esc(DADOS.nome)} faz</p><h1 class="bl-idade${String(DADOS.idade).length > 2 ? " longa" : ""}">${esc(DADOS.idade)}</h1>`
        + `<p class="bl-info">${semana.slice(0, 3)}, ${data.dia} ${data.mesCurto} · ${esc(DADOS.hora)} · ${esc(DADOS.local)}</p>`,
        botao("confirmar", "Confirmar presença") + link("naovou", "Não vou conseguir ir"),
      ];
      if (tela === "balao") return [
        pergunta("Faça o seu balão"),
        `<div class="bl-cores" role="radiogroup" aria-label="Cor do balão">${CORES.map(([id, cor]) =>
          `<button type="button" class="bl-cor-op${id === estado.cor ? " on" : ""}" data-acao="cor" data-cor="${id}" role="radio" aria-checked="${id === estado.cor}" aria-label="${id}" style="--c:${cor}"></button>`).join("")}</div>`
        + `<label class="sr-only" for="bl-nome">Seu nome</label>
           <input class="bl-campo" id="bl-nome" data-campo="nome" type="text" placeholder="Seu nome" autocomplete="given-name" maxlength="30" value="${esc(estado.nome)}">`
        + botao("soltar", "Soltar meu balão", estado.nome ? "" : "disabled"),
      ];
      if (tela === "acomp") return [
        pergunta("Vai com alguém?"),
        `<label class="sr-only" for="bl-acomp">Nome de quem vai com você</label>
         <input class="bl-campo" id="bl-acomp" data-campo="acomp" type="text" placeholder="Nome de quem vai com você" maxlength="30">`
        + `<button type="button" class="bl-btn bl-sec" data-acao="mais" disabled>+ Mais alguém</button>`
        + botao("pronto", "Só eu"),
      ];
      if (tela === "presente") return [
        pergunta("Quer dar um presente?"),
        `<div class="bl-objetos">${presentesLivres().map(([id, nome]) =>
          `<button type="button" class="bl-obj" data-acao="presente" data-item="${id}"><i>${ICO[id]}</i><span>${esc(nome)}</span></button>`).join("")}</div>`
        + link("nada", "Não precisa"),
      ];
      if (tela === "fim") return [
        `<h1 class="bl-tit">Até dia ${data.dia}!</h1>`,
        `<ul class="bl-quando">
           <li>${ICO.cal}${semana}, ${data.curta}</li>
           <li>${ICO.rel}${esc(DADOS.hora)}</li>
           <li>${ICO.pin}${esc(DADOS.local)}</li>
         </ul>
         <a class="bl-link" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(DADOS.mapa)}" target="_blank" rel="noopener">Como chegar</a>`,
      ];
      if (tela === "naovou") return [
        `<h1 class="bl-tit">Que pena!</h1><p class="bl-info">Fica pra próxima.</p>`,
        link("voltar", "Voltar, toquei sem querer"),
      ];
      return ["", ""];
    }

    const presentesLivres = () => DADOS.presentes.filter(([, , dono]) => !dono).slice(0, 3);
    const proximaDepoisAcomp = () => (presentesLivres().length ? "presente" : "fim");

    /* ---------- 7. Respostas ---------- */
    // Tela do balão: o balão grande mostra a cor e o nome conforme a pessoa escolhe e escreve.
    function prepararBalao() {
      aplicarCor();
      $("[data-previa-nome]").textContent = estado.nome ? curto(estado.nome, 9) : "";
    }

    function aplicarCor() {
      const c = COR[estado.cor];
      const previa = $("[data-previa]");
      previa.style.setProperty("--c", c.cor);
      previa.style.setProperty("--t", c.texto);
    }

    function escolherCor(id) {
      if (!COR[id]) return;
      estado.cor = id;
      aplicarCor();
      $$(".bl-cor-op").forEach((b) => {
        const on = b.dataset.cor === id;
        b.classList.toggle("on", on);
        b.setAttribute("aria-checked", String(on));
      });
    }

    // Solta o balão: o grande sobe e some; o seu aparece no buquê, subindo ao seu lugar.
    async function soltar() {
      if (!estado.nome || estado.ocupado) return;
      const lugar = lugarLivre();
      if (lugar < 0) return;
      estado.ocupado = true;
      estado.meu = lugar;
      const el = inserir(lugar, estado.nome, estado.cor, { meu: true });
      if (!K.semMov()) {
        gsap.set(el.querySelector(".bl-balao"), { autoAlpha: 0 });   // o seu balão só aparece depois que o grande sobe
        await new Promise((ok) => gsap.to($(".bl-sobe"), { y: -70, autoAlpha: 0, duration: 0.75, ease: "power2.in", onComplete: ok }));
        if (!raiz) return;   // o convite foi fechado durante a subida
        gsap.set($(".bl-sobe"), { clearProps: "transform,opacity,visibility" });
      }
      estado.ocupado = false;
      irPara("acomp");
      subir(el);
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
      if (cheio) campo.placeholder = "O buquê está completo";
      pronto.textContent = estado.acomp.length || texto ? "Pronto" : "Só eu";
    }

    // Quem vai com você ganha outro balão, de outra cor, ao lado do seu.
    function adicionarAcomp() {
      const campo = $("[data-campo='acomp']");
      const nome = campo ? campo.value.trim() : "";
      if (!nome || estado.acomp.length >= DADOS.maxAcomp) return;
      const lugar = lugarLivre();
      if (lugar < 0) return;
      const usadas = [estado.cor, ...estado.acomp.map((a) => a.cor)];
      const cor = (CORES.find(([id]) => !usadas.includes(id)) || CORES[estado.acomp.length % CORES.length])[0];
      estado.acomp.push({ lugar, nome, cor });
      const el = inserir(lugar, nome, cor);
      subir(el);
      campo.value = "";
      atualizarBotoesAcomp();
      $("[data-aviso]").textContent = `${nome} vai junto.`;
      campo.focus({ preventScroll: true });
    }

    async function presentear(id, botao) {
      estado.ocupado = true;
      estado.presente = id;
      botao.classList.add("on");
      $$(".bl-obj").forEach((b) => { if (b !== botao) b.classList.add("apagado"); });
      await new Promise((ok) => depois(K.semMov() ? 0 : 520, ok));
      if (!raiz) return;
      estado.ocupado = false;
      irPara("fim");
    }

    /* ---------- 8. Efeitos ---------- */
    function entrada() {
      const baloes = $$(".bl-balao:not([data-previa])");
      if (K.semMov()) return;
      gsap.timeline()
        .from($(".bl-topo"), { autoAlpha: 0, y: 14, duration: 0.6, ease: "power3.out" })
        .from(baloes, { y: 26, autoAlpha: 0, duration: 0.95, ease: "power3.out", stagger: { each: 0.09, from: "random" } }, 0.2)
        .from($(".bl-no"), { autoAlpha: 0, duration: 0.5 }, 0.9)
        .from($(".bl-base"), { autoAlpha: 0, y: 14, duration: 0.5, ease: "power3.out" }, 1)
        .add(() => $$(".bl-pos").forEach(flutuar), 1.1);
    }

    // O balão sobe de baixo até o lugar dele (o fio vem junto) e depois passa a flutuar.
    function subir(el) {
      const balao = el.querySelector(".bl-balao");
      if (K.semMov()) { return; }
      gsap.fromTo(balao, { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: AJ.sobe, ease: "power3.out", delay: 0.15, onComplete: () => flutuar(el) });
    }

    // No final, o buquê dá uma subidinha em onda e o selo do presente aparece pendurado no seu balão.
    function ondaFinal() {
      if (estado.presente && estado.meu >= 0) pendurarSelo();
      if (K.semMov()) return;
      gsap.fromTo($$(".bl-balao:not([data-previa]) .bl-flutua"), { scale: 1 }, { scale: 1.06, duration: 0.3, ease: "power2.out", yoyo: true, repeat: 1, stagger: 0.07, transformOrigin: "50% 100%" });
    }

    function pendurarSelo() {
      const meu = $(".bl-balao.meu .bl-flutua");
      if (!meu || meu.querySelector(".bl-selo")) return;
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("class", "bl-selo");
      g.innerHTML = `<circle cx="9" cy="11" r="4.2"/><g transform="translate(6.4 8.4) scale(.22)" fill="none" stroke="#16153a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ICO_MINI[estado.presente]}</g>`;
      meu.appendChild(g);
      if (!K.semMov()) gsap.from(g, { scale: 0.6, autoAlpha: 0, duration: 0.45, delay: 0.5, ease: "power3.out", transformOrigin: "9px 11px" });
    }

    // Começa depois de tudo definido.
    iniciar();
    return { destruir: parar };
  }

  window.Modelos.baloes = { nome: "Balões", montar };
})();
