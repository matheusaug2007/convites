/* =====================================================================
   MODELO CONFRA (confraternização): A MESA REDONDA À LUZ DE VELAS
   Uma mesa redonda de madeira vista de cima, um pouco inclinada, à noite.
   O convidado SENTA nela: escolhe o lugar, põe o nome, chama quem vai junto,
   entra (ou não) no amigo secreto e escolhe o que leva. No fim vê a mesa cheia,
   com o nome dele no meio. Os outros convidados aparecem só como prato, SEM nome (privacidade:
   ninguém vê quem mais vai). Nada de números, nada de lista de respostas:
   o que ele escolheu vira selo ao lado do nome.
   Uma coisa por tela, quase nada escrito. Desenho: docs/superpowers/specs/2026-12-03-confra-mesa-redonda-design.md

   Mapa do arquivo
   0. CONTEÚDO .......... dados de exemplo (troque aqui para cada cliente)
   1. AJUSTES ........... tempos e medidas da mesa
   2. Ícones ............ traço fino, cor da vela
   3. Marcação .......... o HTML fixo (topo, mesa, base)
   4. Montar/desmontar .. o que o carrossel chama
   5. Mesa .............. posição dos lugares, nomes, giro
   6. Telas ............. o texto e os botões de cada tela
   7. Respostas ......... sentar, nome, acompanhantes, amigo, levar
   8. Efeitos ........... entrada, voo do objeto, onda de nomes
   ===================================================================== */
(() => {
  const K = window.Kit;
  if (!K) return;

  /* ---------- 0. CONTEÚDO (de mentira) ---------- */
  const DADOS = {
    empresa: "Empresa Exemplo",
    titulo: "Confra 2026",
    dias: 17,                                   // a confra fica sempre 17 dias à frente de hoje
    hora: "20h",
    local: "Sítio dos Pinheiros",
    mapa: "Estrada do Lago, km 4",              // o que vai na busca do mapa
    amigo: { ativo: true, valor: "R$ 50", sorteio: "dia 12" },
    // O que dá para levar: [id do ícone, nome, já pegou (true) ou livre (null)]. Só aparecem os livres (até 3).
    itens: [["bebida", "Bebidas", true], ["bolo", "Sobremesa", null], ["gelo", "Gelo", null], ["som", "Playlist", null]],
    // 8 lugares em volta da mesa, começando no de cima e indo no sentido do relógio.
    // true = ocupado, null = livre. Nunca nomes: o convidado não vê quem mais vai (privacidade).
    lugares: [true, true, true, null, null, true, true, true],
    maxAcomp: 3,
  };

  /* ---------- 1. AJUSTES ---------- */
  const AJ = {
    inclinacao: 54,      // graus que a mesa deita (0 = vista de frente)
    raioPrato: 0.74,     // distância do prato ao centro, em fração do raio da mesa
    nomeX: 1.5,          // quanto o nome se afasta do centro, comparado ao prato (horizontal)
    nomeY: 1.85,         // idem na vertical
    giro: 0.9,           // s para a mesa girar até o seu lugar
    troca: 0.35,         // s da troca de texto entre telas
  };
  const N = DADOS.lugares.length;
  const COS = Math.cos((AJ.inclinacao * Math.PI) / 180);

  /* ---------- 2. Ícones ---------- */
  const S = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
  const ICO = {
    cal: S('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'),
    rel: S('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'),
    pin: S('<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>'),
    gelo: S('<rect x="6" y="6" width="12" height="12" rx="2.5"/><path d="M9 9l2 2"/>'),
    bolo: S('<path d="M5 20h14v-7H5zM5 15c2 1.5 4-1 7 0s5-1.5 7 0M12 13V9"/><path d="M12 9c-1-1 0-3 0-3s1 2 0 3z"/>'),
    som: S('<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>'),
    bebida: S('<path d="M7 4h10l-1.5 16h-7zM7.5 9h9"/>'),
    pres: S('<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-3-5-1s5 1 5 1zM12 9c2-4 6-3 5-1s-5 1-5 1z"/>'),
  };

  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

  /* ---------- 3. Marcação ---------- */
  function marcacao() {
    const lugares = DADOS.lugares.map((_, i) =>
      `<i class="mr-prato" data-i="${i}"></i>`).join("");
    const toques = DADOS.lugares.map((_, i) =>
      `<button type="button" class="mr-toque" data-lugar="${i}" aria-label="Sentar neste lugar" tabindex="-1"></button>`).join("");
    return `
<div class="mr" data-tela="capa">
  <div class="mr-luz" aria-hidden="true"></div>
  <header class="mr-topo" data-topo></header>
  <div class="mr-palco">
    <div class="mr-mesa" aria-hidden="true"><div class="mr-brilho"></div>${lugares}</div>
    <div class="mr-chama" aria-hidden="true"><i></i></div>
    <div class="mr-presente" aria-hidden="true">${ICO.pres}</div>
    <div class="mr-nomes" aria-hidden="true"></div>
    ${toques}
  </div>
  <div class="mr-base" data-base></div>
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
        meu: -1,                 // índice do seu lugar
        nome: "",
        acomp: [],               // [{ i, nome }]
        amigo: false,
        leva: null,              // id do item
        giro: 0,                 // radianos (a mesa gira para trazer o seu lugar à frente)
        ocupado: false,          // trava durante animações (evita toque duplo)
      };
      alvo.innerHTML = marcacao();
      raiz = alvo.querySelector(".mr");
      raiz.addEventListener("click", aoClicar);
      raiz.addEventListener("input", aoDigitar);
      raiz.addEventListener("keydown", aoTeclar);
      if (window.gsap) limpezas.push(K.toqueMola(raiz, ".mr-btn, .mr-obj"));
      const aoRedimensionar = () => desenharMesa();
      window.addEventListener("resize", aoRedimensionar);
      limpezas.push(() => window.removeEventListener("resize", aoRedimensionar));
      irPara("capa", { primeira: true });
      entrada();
    }

    function parar() {
      timers.forEach(clearTimeout);
      timers = [];
      limpezas.forEach((f) => f());
      limpezas = [];
      if (window.gsap && raiz) gsap.killTweensOf([raiz, ...raiz.querySelectorAll("*"), estado]);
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
      if (b.matches(".mr-toque")) return sentar(Number(b.dataset.lugar));
      const acao = b.dataset.acao;
      if (acao === "escolher") irPara("sentar");
      else if (acao === "naovou") irPara("naovou");
      else if (acao === "voltar") irPara("capa");
      else if (acao === "nome") confirmarNome();
      else if (acao === "mais") adicionarAcomp();
      else if (acao === "pronto") { adicionarAcomp(); irPara(DADOS.amigo.ativo ? "amigo" : proximaDepoisAmigo()); }
      else if (acao === "amigo-sim") amigo(true);
      else if (acao === "amigo-nao") amigo(false);
      else if (acao === "levar") levar(b.dataset.item, b);
      else if (acao === "nada") irPara("fim");
    }

    function aoDigitar(e) {
      const campo = e.target;
      if (campo.matches("[data-campo='nome']")) {
        estado.nome = campo.value.trim();
        $("[data-acao='nome']").disabled = !estado.nome;
        desenharNomes();
      } else if (campo.matches("[data-campo='acomp']")) {
        atualizarBotoesAcomp();
      }
    }

    function aoTeclar(e) {
      if (e.key !== "Enter" || !e.target.matches("input")) return;
      e.preventDefault();
      if (e.target.dataset.campo === "nome" && estado.nome) confirmarNome();
      if (e.target.dataset.campo === "acomp") adicionarAcomp();
    }

    /* ---------- 5. Mesa ---------- */
    // Ângulo do lugar i (0 = em cima), já com o giro da mesa.
    const angulo = (i) => (i / N) * Math.PI * 2 - Math.PI / 2 + estado.giro;

    // Posição na tela (px, relativa ao palco) do centro do prato i, medida de verdade:
    // a perspectiva encolhe o fundo da mesa, então a conta 'no papel' erra; o navegador sabe onde ele está.
    // Se o convite estiver encolhido (celular menor no vídeo de divulgação), desfaz a escala.
    const escalaPalco = () => { const palco = $(".mr-palco"); return palco.getBoundingClientRect().width / palco.offsetWidth || 1; };
    function posPrato(i) {
      const p = $(".mr-palco").getBoundingClientRect();
      const r = $(`.mr-prato[data-i="${i}"]`).getBoundingClientRect();
      const k = escalaPalco();
      return { x: (r.left + r.width / 2 - p.left) / k, y: (r.top + r.height / 2 - p.top) / k };
    }
    // O nome fica para fora do prato, na mesma direção a partir do centro da mesa.
    function posNome(i) {
      const palco = $('.mr-palco');
      const cx = palco.offsetWidth / 2, cy = palco.offsetHeight / 2;
      const { x, y } = posPrato(i);
      return { x: cx + (x - cx) * AJ.nomeX, y: cy + (y - cy) * AJ.nomeY };
    }

    // Quem está em cada lugar agora: o nome (seu ou de quem vai com você), true (outro convidado, sem nome) ou null (livre).
    function ocupante(i) {
      if (i === estado.meu && estado.tela !== "naovou") return estado.nome || "Você";
      const a = estado.acomp.find((p) => p.i === i);
      if (a) return a.nome;
      return DADOS.lugares[i];
    }

    function desenharMesa() {
      if (!raiz) return;
      const mesa = $(".mr-mesa");
      mesa.style.setProperty("--giro", `${estado.giro}rad`);
      const sentando = estado.tela === "sentar";
      $$(".mr-prato").forEach((p) => {
        const i = Number(p.dataset.i);
        const livre = !ocupante(i);
        p.className = "mr-prato"
          + (livre ? (sentando ? " brilha" : " vazio") : "")
          + (i === estado.meu && estado.tela !== "naovou" ? " meu" : "")
          + (estado.acomp.some((a) => a.i === i) ? " acomp" : "");
        // o prato fica na posição dele dentro da mesa (a mesa toda gira)
        const a = (i / N) * Math.PI * 2 - Math.PI / 2;
        p.style.left = `${50 + Math.cos(a) * AJ.raioPrato * 50}%`;
        p.style.top = `${50 + Math.sin(a) * AJ.raioPrato * 50}%`;
      });
      $$(".mr-toque").forEach((t) => {
        const i = Number(t.dataset.lugar);
        const pode = sentando && !ocupante(i);
        const { x, y } = posPrato(i);
        t.style.left = `${x}px`;
        t.style.top = `${y}px`;
        t.hidden = !pode;
        t.tabIndex = pode ? 0 : -1;
      });
      desenharNomes();
    }

    function desenharNomes() {
      if (!raiz) return;
      const caixa = $(".mr-nomes");
      const html = DADOS.lugares.map((_, i) => {
        const n = ocupante(i);
        if (typeof n !== "string") return "";   // lugar livre ou de outro convidado: sem nome
        const { x, y } = posNome(i);
        const eu = i === estado.meu && estado.tela !== "naovou";
        const selos = eu && estado.tela === "fim"
          ? `<span class="mr-selos">${estado.leva ? `<i>${ICO[estado.leva]}</i>` : ""}${estado.amigo ? `<i>${ICO.pres}</i>` : ""}</span>`
          : "";
        return `<span class="mr-nome${eu ? " eu" : ""}" data-i="${i}" style="left:${x}px;top:${y}px"><b>${esc(n)}</b>${selos}</span>`;
      }).join("");
      caixa.innerHTML = html;
    }

    // Gira a mesa para o lugar i ficar na frente (embaixo), pelo caminho mais curto.
    function girarPara(i) {
      const base = (i / N) * Math.PI * 2 - Math.PI / 2;
      let alvoGiro = Math.PI / 2 - base;
      const volta = Math.PI * 2;
      while (alvoGiro - estado.giro > Math.PI) alvoGiro -= volta;
      while (alvoGiro - estado.giro < -Math.PI) alvoGiro += volta;
      if (K.semMov()) { estado.giro = alvoGiro; desenharMesa(); return Promise.resolve(); }
      return new Promise((ok) => {
        gsap.to(estado, { giro: alvoGiro, duration: AJ.giro, ease: "power2.inOut", onUpdate: desenharMesa, onComplete: ok });
      });
    }

    // Lugar livre mais perto de i (alternando os dois lados). -1 se a mesa estiver cheia.
    function lugarVizinhoLivre(i) {
      for (let d = 1; d < N; d++) {
        for (const lado of [1, -1]) {
          const j = (i + lado * d + N) % N;
          if (!ocupante(j)) return j;
        }
      }
      return -1;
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
        desenharMesa();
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
          if (tela === "fim") ondaDeNomes();
        },
      });
    }

    function conteudo(tela) {
      const semana = maiuscula(data.semana.split("-")[0]);
      const pergunta = (t) => `<h2 class="mr-perg">${t}</h2>`;
      const link = (acao, t) => `<button type="button" class="mr-link" data-acao="${acao}">${t}</button>`;
      const botao = (acao, t, extra = "") => `<button type="button" class="mr-btn" data-acao="${acao}" ${extra}>${t}</button>`;

      if (tela === "capa") return [
        `<p class="mr-etq">${esc(DADOS.empresa)}</p><h1 class="mr-tit">${esc(DADOS.titulo)}</h1>`
        + `<p class="mr-info">${semana.slice(0, 3)}, ${data.dia} ${data.mesCurto} · ${esc(DADOS.hora)} · ${esc(DADOS.local)}</p>`,
        botao("escolher", "Escolher meu lugar") + link("naovou", "Não vou conseguir ir"),
      ];
      if (tela === "sentar") return [pergunta("Onde você quer sentar?"), `<p class="mr-dica">Toque num lugar livre</p>`];
      if (tela === "nome") return [
        pergunta("Qual o seu nome?"),
        `<label class="sr-only" for="mr-nome">Seu nome</label>
         <input class="mr-campo" id="mr-nome" data-campo="nome" type="text" placeholder="Seu nome" autocomplete="given-name" maxlength="30" value="${esc(estado.nome)}">`
        + botao("nome", "Sentar", estado.nome ? "" : "disabled"),
      ];
      if (tela === "acomp") return [
        pergunta("Vai com alguém?"),
        `<label class="sr-only" for="mr-acomp">Nome de quem vai com você</label>
         <input class="mr-campo" id="mr-acomp" data-campo="acomp" type="text" placeholder="Nome de quem vai com você" maxlength="30">`
        + `<button type="button" class="mr-btn mr-sec" data-acao="mais" disabled>+ Mais alguém</button>`
        + botao("pronto", "Só eu"),
      ];
      if (tela === "amigo") return [
        pergunta("Entra no amigo secreto?"),
        `<p class="mr-info mr-info-base">Valor ${esc(DADOS.amigo.valor)} · sorteio ${esc(DADOS.amigo.sorteio)}</p>`
        + botao("amigo-sim", "Quero entrar") + link("amigo-nao", "Dessa vez não"),
      ];
      if (tela === "leva") return [
        pergunta("Quer levar algo?"),
        `<div class="mr-objetos">${itensLivres().map(([id, nome]) =>
          `<button type="button" class="mr-obj" data-acao="levar" data-item="${id}"><i>${ICO[id]}</i><span>${esc(nome)}</span></button>`).join("")}</div>`
        + link("nada", "Não precisa"),
      ];
      if (tela === "fim") return [
        `<p class="mr-etq">${esc(DADOS.titulo)}</p><h1 class="mr-tit">Até dia ${data.dia}!</h1>`,
        `<ul class="mr-quando">
           <li>${ICO.cal}${semana}, ${data.curta}</li>
           <li>${ICO.rel}${esc(DADOS.hora)}</li>
           <li>${ICO.pin}${esc(DADOS.local)}</li>
         </ul>
         <a class="mr-link" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(DADOS.mapa)}" target="_blank" rel="noopener">Como chegar</a>`,
      ];
      if (tela === "naovou") return [
        `<h1 class="mr-tit">Que pena!</h1><p class="mr-info">Fica pra próxima.</p>`,
        link("voltar", "Voltar, toquei sem querer"),
      ];
      return ["", ""];
    }

    const itensLivres = () => DADOS.itens.filter(([, , dono]) => !dono).slice(0, 3);
    const proximaDepoisAmigo = () => (itensLivres().length ? "leva" : "fim");

    /* ---------- 7. Respostas ---------- */
    async function sentar(i) {
      if (ocupante(i)) return;
      estado.ocupado = true;
      estado.meu = i;
      desenharMesa();
      pousar($(`.mr-prato[data-i="${i}"]`));
      await girarPara(i);
      if (!raiz) return;   // o convite foi fechado enquanto a mesa girava
      estado.ocupado = false;
      irPara("nome");
    }

    function confirmarNome() {
      if (!estado.nome) return;
      irPara("acomp");
    }

    function atualizarBotoesAcomp() {
      const campo = $("[data-campo='acomp']");
      const mais = $("[data-acao='mais']");
      const pronto = $("[data-acao='pronto']");
      if (!campo) return;
      const cheio = estado.acomp.length >= DADOS.maxAcomp || lugarVizinhoLivre(estado.meu) < 0;
      const texto = campo.value.trim();
      mais.disabled = !texto || cheio;
      mais.hidden = cheio && !texto;
      campo.disabled = cheio;
      if (cheio) campo.placeholder = "Mesa completa por aqui";
      pronto.textContent = estado.acomp.length || texto ? "Pronto" : "Só eu";
    }

    // Põe quem está no campo ao lado do seu lugar (se tiver alguém escrito).
    function adicionarAcomp() {
      const campo = $("[data-campo='acomp']");
      const nome = campo ? campo.value.trim() : "";
      if (!nome || estado.acomp.length >= DADOS.maxAcomp) return;
      const j = lugarVizinhoLivre(estado.meu);
      if (j < 0) return;
      estado.acomp.push({ i: j, nome });
      campo.value = "";
      desenharMesa();
      deslizar(estado.meu, j);
      atualizarBotoesAcomp();
      $("[data-aviso]").textContent = `${nome} vai sentar ao seu lado.`;
      campo.focus({ preventScroll: true });
    }

    function amigo(sim) {
      estado.amigo = sim;
      if (sim && !K.semMov()) gsap.fromTo($(".mr-presente"), { scale: 1 }, { scale: 1.25, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" });
      depois(sim ? 380 : 0, () => irPara(proximaDepoisAmigo()));
    }

    async function levar(id, botao) {
      estado.ocupado = true;
      estado.leva = id;
      botao.classList.add("on");
      $$(".mr-obj").forEach((b) => { if (b !== botao) b.classList.add("apagado"); });
      await voar(botao.querySelector("i"), posPrato(estado.meu), ICO[id]);
      if (!raiz) return;   // o convite foi fechado durante o voo
      estado.ocupado = false;
      irPara("fim");
    }

    /* ---------- 8. Efeitos ---------- */
    function entrada() {
      if (K.semMov()) return;
      const pratos = $$(".mr-prato:not(.vazio)");
      gsap.timeline()
        .from($(".mr-topo"), { autoAlpha: 0, y: 14, duration: 0.6, ease: "power3.out" })
        .from($(".mr-mesa"), { y: -60, autoAlpha: 0, duration: 1, ease: "power3.out" }, 0.1)
        .from(pratos, { scale: 0.85, autoAlpha: 0, duration: 0.45, ease: "power3.out", stagger: 0.07 }, 0.55)
        .from($(".mr-nomes"), { autoAlpha: 0, duration: 0.5 }, 0.9)
        .from($(".mr-chama"), { scale: 0.6, autoAlpha: 0, duration: 0.6, ease: "power3.out" }, 0.8)
        .from($(".mr-base"), { autoAlpha: 0, y: 14, duration: 0.5, ease: "power3.out" }, 1);
    }

    // O prato "pousa" no lugar: cai de leve e assenta.
    function pousar(el) {
      if (!el || K.semMov()) return;
      gsap.fromTo(el, { scale: 1.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.5, ease: "back.out(1.4)" });
    }

    // Um prato sai do seu lugar e desliza até o lugar do acompanhante.
    function deslizar(de, para) {
      const el = $(`.mr-prato[data-i="${para}"]`);
      if (!el || K.semMov()) return;
      const a = $(`.mr-prato[data-i="${de}"]`);
      const dx = a.offsetLeft - el.offsetLeft;
      const dy = a.offsetTop - el.offsetTop;
      gsap.fromTo(el, { x: dx, y: dy, autoAlpha: 0.4 }, { x: 0, y: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out" });
    }

    // O ícone escolhido voa de onde está até o seu prato.
    function voar(origemEl, destino, html) {
      if (K.semMov()) return Promise.resolve();
      const palco = $(".mr-palco");
      const rp = palco.getBoundingClientRect();
      const ro = origemEl.getBoundingClientRect();
      const voo = document.createElement("i");
      voo.className = "mr-voo";
      voo.innerHTML = html;
      palco.appendChild(voo);
      const k = escalaPalco();
      const x0 = (ro.left + ro.width / 2 - rp.left) / k;
      const y0 = (ro.top + ro.height / 2 - rp.top) / k;
      gsap.set(voo, { x: x0, y: y0, xPercent: -50, yPercent: -50 });
      return new Promise((ok) => {
        gsap.timeline({ onComplete: () => { voo.remove(); ok(); } })
          .to(voo, { x: destino.x, duration: 0.75, ease: "power1.inOut" }, 0)
          .to(voo, { y: Math.min(y0, destino.y) - 40, duration: 0.35, ease: "power2.out" }, 0)
          .to(voo, { y: destino.y, duration: 0.4, ease: "power2.in" }, 0.35)
          .to(voo, { scale: 0.5, autoAlpha: 0, duration: 0.2 }, 0.7);
      });
    }

    // No final, os nomes aparecem em onda e a mesa respira.
    function ondaDeNomes() {
      if (K.semMov()) return;
      gsap.from($$(".mr-nome"), { autoAlpha: 0, y: 6, duration: 0.45, ease: "power2.out", stagger: 0.06 });
      gsap.from($$(".mr-selos i"), { scale: 0.6, autoAlpha: 0, duration: 0.45, ease: "power3.out", stagger: 0.12, delay: 0.6 });
    }

    // Começa depois de tudo definido (as funções de seta acima não existem antes desta linha).
    iniciar();
    return { destruir: parar };
  }

  window.Modelos.confra = { nome: "Confra", montar };
})();
