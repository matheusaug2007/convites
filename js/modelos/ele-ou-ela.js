/* =====================================================================
   MODELO ELE OU ELA  (chá revelação)
   Jeito próprio: uma ARENA DE JOGO. Em cima fica o palco, sempre à vista: dois balões (azul = ele,
   rosa = ela) e um placar de cabo de guerra entre os dois times. Embaixo fica uma "gaveta" que troca
   de conteúdo (palpite e detalhes → seu time → resumo).
   - O palpite é ESTOURAR o balão. O balão vira confete da cor do time, o outro sobe e some,
     a barra do placar puxa para o seu lado e uma bolinha sua entra na torcida.
   - Cada acompanhante é mais uma bolinha no seu time: o placar reage na hora.
   - Presentes e Pix ficam na gaveta do seu time; o resumo fecha tudo e chove confete dos dois times.
   Não usa a chave Rolar | Passo a passo (por isso não tem mudarModo).

   Mapa do arquivo
   0. CONTEÚDO .......... textos de exemplo e cores dos times (troque aqui)
   1. AJUSTES ........... tempos do movimento
   2. Desenhos .......... balão
   3. Marcação .......... o HTML do convite
   4. Montar/desmontar .. o que o carrossel chama (destruir)
   5. Palco ............. entrada, balões flutuando, placar e torcida
   6. Palpite ........... estourar o balão, confete
   7. Gaveta ............ fases, acompanhantes, presente, Pix, resumo
   ===================================================================== */
(() => {
  const K = window.Kit;
  if (!K) return;

  /* ---------- 0. CONTEÚDO (de mentira) ---------- */
  const DADOS = {
    titulo: "Chá revelação da Ana e do Léo",
    hora: "17h",
    dias: 42,                         // a festa fica sempre 42 dias à frente de hoje
    local: "Salão Girassol",
    endereco: "Rua do Sol, 300",
    pix: "pix@convite.exemplo",
    presentes: [                      // [nome, já escolhido por outro convidado?]
      ["Pacote de fraldas", false],
      ["Body do bebê", true],
      ["Álbum do bebê", false],
      ["Cesta de banho", false],
    ],
    mensagemWhatsApp: "Olá, Matheus! Quero o convite modelo Ele ou ela.",
  };
  const BASE = { ele: 11, ela: 9 };                    // palpites antes do seu
  const PAINEL = { confirmados: 20, pessoas: 34 };     // painel antes da sua resposta
  const MAX_ACOMPANHANTES = 3;
  const TIMES = {
    ele: { nome: "Ele", cor: "#4a8cf0", escuro: "#2f66c4", confete: ["#4a8cf0", "#8fbaff", "#ffffff", "#2f66c4"] },
    ela: { nome: "Ela", cor: "#f0629a", escuro: "#c43f78", confete: ["#f0629a", "#ffa3c4", "#ffffff", "#c43f78"] },
  };

  /* ---------- 1. AJUSTES ---------- */
  const AJ = {
    placar: 0.9,              // quanto demora a barra para puxar para um lado
    pedacos: 18,              // pedaços de confete ao estourar o balão
    chuvaCelular: 34,
    chuvaGrande: 60,
  };

  /* ---------- 2. Desenhos ---------- */
  const balaoSvg = (cor) => `<svg viewBox="0 0 60 96" aria-hidden="true" focusable="false"><path d="M30 3C14 3 4 16 4 32c0 17 12 30 26 33 14-3 26-16 26-33C56 16 46 3 30 3z" fill="${cor}"/><path d="M30 65l-4.5 7h9z" fill="${cor}"/><path d="M30 72c-4 10 4 14 0 24" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.6"/><ellipse cx="19" cy="21" rx="5.4" ry="9" fill="#fff" opacity=".35" transform="rotate(20 19 21)"/></svg>`;

  /* ---------- 3. Marcação ---------- */
  function marcacao(data) {
    const presentes = DADOS.presentes.map(([nome, tomado], i) => `
      <li><button type="button" class="ee-presente" data-i="${i}" aria-pressed="false"${tomado ? " disabled" : ""}>
        <span class="nome">${nome}</span><span class="estado">${tomado ? "Já escolhido" : "Escolher"}</span>
      </button></li>`).join("");

    return `
<div class="ee" data-fase="palpite" data-time="">

  <div class="ee-palco">
    <header class="ee-topo">
      <p class="ee-sub">${DADOS.titulo}</p>
      <h3 class="ee-titulo" aria-label="Ele ou ela?"><span aria-hidden="true">Ele</span> <i aria-hidden="true">ou</i> <span aria-hidden="true">ela?</span></h3>
    </header>

    <div class="ee-arena">
      <div class="ee-baloes" aria-hidden="true">
        <button type="button" class="ee-balao ele" data-time="ele" tabindex="-1">${balaoSvg(TIMES.ele.cor)}<span>Ele</span></button>
        <button type="button" class="ee-balao ela" data-time="ela" tabindex="-1">${balaoSvg(TIMES.ela.cor)}<span>Ela</span></button>
      </div>

      <div class="ee-placar" style="--p:.55">
        <div class="ee-lados">
          <div class="ee-lado ele"><b data-n-ele>${BASE.ele}</b><span>Time Ele</span></div>
          <div class="ee-lado ela"><b data-n-ela>${BASE.ela}</b><span>Time Ela</span></div>
        </div>
        <div class="ee-barra" role="img" aria-label="Placar dos palpites: ele contra ela">
          <i class="ee-parte ele"></i><i class="ee-parte ela"></i><i class="ee-no"></i>
        </div>
        <div class="ee-torcida" aria-hidden="true"><div class="ele" data-torcida="ele"></div><div class="ela" data-torcida="ela"></div></div>
      </div>
    </div>
  </div>

  <section class="ee-gaveta" aria-label="Seu palpite">

    <div class="ee-fase" data-fase-nome="palpite">
      <h3 class="ee-gt">Qual é o seu palpite?</h3>
      <p class="ee-dica">Estoure um balão ou toque num botão.</p>
      <div class="ee-botoes">
        <button type="button" class="ee-btn ele" data-time="ele">Ele</button>
        <button type="button" class="ee-btn ela" data-time="ela">Ela</button>
      </div>
      <dl class="ee-info">
        <div><dt class="ee-rot">Data</dt><dd>${data.dia} ${data.mesCurto}<span class="sr-only">, ${data.longa}</span></dd></div>
        <div><dt class="ee-rot">Hora</dt><dd>${DADOS.hora}</dd></div>
        <div class="largo"><dt class="ee-rot">Local</dt><dd>${DADOS.local}<small>${DADOS.endereco}</small></dd></div>
        <div class="largo"><dt class="ee-rot">Revelação em</dt><dd><b data-dias>${DADOS.dias}</b> dias</dd></div>
      </dl>
      <button type="button" class="ee-nao" data-nao>Não poderei ir</button>
    </div>

    <div class="ee-fase" data-fase-nome="time" hidden>
      <h3 class="ee-gt" data-time-titulo>Você entrou no time!</h3>
      <div class="ee-linha">
        <span class="ee-rot">Quem vem no seu time?</span>
        <div class="ee-stepper">
          <button type="button" class="ee-step" data-acomp="-1" aria-label="Menos um acompanhante" disabled>−</button>
          <output class="ee-acomp-n" aria-live="polite">0</output>
          <button type="button" class="ee-step" data-acomp="1" aria-label="Mais um acompanhante">+</button>
        </div>
      </div>
      <div class="ee-nomes"></div>
      <p class="ee-rot">Presente</p>
      <ul class="ee-presentes">${presentes}</ul>
      <button type="button" class="ee-pix-btn" data-pix><span>${DADOS.pix}</span><b>Copiar Pix</b></button>
      <button type="button" class="ee-btn principal" data-concluir disabled>Concluir</button>
    </div>

    <div class="ee-fase" data-fase-nome="fim" hidden>
      <h3 class="ee-gt" data-ok-titulo>Palpite registrado!</h3>
      <p class="ee-resumo" data-resumo></p>
      <div class="ee-painel">
        <p class="ee-rot">Painel do organizador</p>
        <div><b data-n-conf>${PAINEL.confirmados}</b><span>confirmados</span></div>
        <div><b data-n-pess>${PAINEL.pessoas}</b><span>pessoas</span></div>
      </div>
      <a class="ee-btn principal" href="${K.linkWhatsApp(DADOS.mensagemWhatsApp)}" target="_blank" rel="noopener">Quero este modelo</a>
      <button type="button" class="ee-refazer" data-reiniciar>Ver de novo</button>
    </div>

  </section>

  <div class="ee-fx" aria-hidden="true"></div>
  <p class="sr-only" aria-live="polite" data-aviso></p>
</div>`;
  }

  /* ---------- 4. Montar / desmontar ---------- */
  function montar(alvo) {
    let raiz = null;
    let estado = null;
    let limpezas = [];
    let continuas = [];     // animações que repetem para sempre
    let timers = [];
    const placar = { p: 0.55 };     // 0..1: parte do placar que é do time "ele"
    const $ = (s) => raiz.querySelector(s);
    const $$ = (s) => [...raiz.querySelectorAll(s)];
    const depois = (ms, fn) => { timers.push(setTimeout(() => { if (raiz) fn(); }, ms)); };

    function iniciar() {
      estado = { resp: null, time: null, acomp: 0, presente: null, pix: false, fase: "palpite", ocupado: false, festejou: false };
      placar.p = 0.55;
      alvo.innerHTML = marcacao(K.dataFutura(DADOS.dias));
      raiz = alvo.querySelector(".ee");
      raiz.addEventListener("click", aoClicar);
      if (window.gsap) {
        limpezas.push(K.toqueMola(raiz, ".ee-btn, .ee-step, .ee-presente, .ee-pix-btn, .ee-nao, .ee-refazer"));
      }
      desenharTorcida();
      atualizarPlacar(false);
      entrada();
    }

    function parar() {
      timers.forEach(clearTimeout);
      timers = [];
      limpezas.forEach((f) => f());
      limpezas = [];
      continuas.forEach((a) => a.kill());
      continuas = [];
      if (window.gsap) { gsap.killTweensOf(placar); if (raiz) gsap.killTweensOf(raiz.querySelectorAll("*")); }
      alvo.replaceChildren();
      raiz = null;
    }

    iniciar();
    return { destruir: parar };

    /* ---------- 5. Palco ---------- */
    // Entrada: as palavras do título batem na tela, os balões sobem, o placar se abre e a gaveta sobe.
    function entrada() {
      K.contar($("[data-dias]"), 0, DADOS.dias, { duracao: 1.1, atraso: 0.9 });
      if (K.semMov()) return;
      gsap.timeline({ delay: 0.15 })
        .from($$(".ee-titulo span, .ee-titulo i"), { scale: 2.2, autoAlpha: 0, duration: 0.45, ease: "power4.in", stagger: 0.18 }, 0)
        .from($(".ee-sub"), { y: -12, autoAlpha: 0, duration: 0.4 }, 0.1)
        .from($$(".ee-balao"), { yPercent: 70, autoAlpha: 0, duration: 0.9, ease: "back.out(1.5)", stagger: 0.15 }, 0.5)
        .from($(".ee-placar"), { y: 24, autoAlpha: 0, duration: 0.55, ease: "power3.out" }, 0.8)
        .from($(".ee-gaveta"), { yPercent: 40, autoAlpha: 0, duration: 0.7, ease: "power3.out" }, 0.6)
        .add(() => { if (raiz) flutuar(); }, 1.3);
    }

    // Os balões balançam de leve, cada um no seu ritmo.
    function flutuar() {
      $$(".ee-balao").forEach((b, k) => {
        continuas.push(gsap.to(b, { y: -9, rotation: k ? -3 : 3, transformOrigin: "50% 100%", duration: 2 + k * 0.5, ease: "sine.inOut", yoyo: true, repeat: -1 }));
      });
    }

    // Quantos palpites cada time tem agora (a base + você e seus acompanhantes).
    function contagens() {
      const meus = estado.resp === "sim" ? 1 + estado.acomp : 0;
      return {
        ele: BASE.ele + (estado.time === "ele" ? meus : 0),
        ela: BASE.ela + (estado.time === "ela" ? meus : 0),
        meus,
      };
    }

    // Placar: números, barra de cabo de guerra e bolinhas da torcida.
    function atualizarPlacar(animar) {
      const c = contagens();
      const alvoP = Math.min(0.88, Math.max(0.12, c.ele / (c.ele + c.ela)));
      const nEle = $("[data-n-ele]"), nEla = $("[data-n-ela]");
      const de = { ele: Number(nEle.textContent) || 0, ela: Number(nEla.textContent) || 0 };
      K.contar(nEle, de.ele, c.ele, { duracao: 0.6 });
      K.contar(nEla, de.ela, c.ela, { duracao: 0.6 });
      const aplicarP = (p) => $(".ee-placar").style.setProperty("--p", String(p));
      if (!animar || K.semMov()) { aplicarP(alvoP); placar.p = alvoP; }
      else {
        gsap.killTweensOf(placar);
        gsap.to(placar, { p: alvoP, duration: AJ.placar, ease: "elastic.out(1, 0.55)", onUpdate: () => aplicarP(placar.p) });
      }
      sincronizarTorcida(c);
      $(".ee-barra").setAttribute("aria-label", `Placar dos palpites: ele ${c.ele}, ela ${c.ela}`);
    }

    function desenharTorcida() {
      ["ele", "ela"].forEach((t) => {
        const caixa = $(`[data-torcida="${t}"]`);
        for (let k = 0; k < BASE[t]; k++) caixa.append(Object.assign(document.createElement("i"), { className: "ee-bolinha" }));
      });
    }

    // Bolinhas do seu time = base + você + acompanhantes (as suas ganham um anel).
    function sincronizarTorcida(c) {
      ["ele", "ela"].forEach((t) => {
        const caixa = $(`[data-torcida="${t}"]`);
        const alvoN = c[t];
        while (caixa.children.length > alvoN) caixa.lastElementChild.remove();
        while (caixa.children.length < alvoN) {
          const b = document.createElement("i");
          b.className = "ee-bolinha meu";
          caixa.append(b);
          if (!K.semMov()) gsap.from(b, { scale: 0.6, autoAlpha: 0, duration: 0.3, ease: "power3.out" });
        }
      });
    }

    /* ---------- 6. Palpite ---------- */
    // Estoura o balão do time escolhido; o outro balão sobe e some.
    function escolher(time) {
      if (estado.resp || estado.ocupado) return;
      estado.resp = "sim";
      estado.time = time;
      raiz.dataset.time = time;
      const balao = $(`.ee-balao[data-time="${time}"]`);
      const outro = $(`.ee-balao[data-time="${time === "ele" ? "ela" : "ele"}"]`);
      estourar(balao, time);
      sumir(outro);
      $("[data-time-titulo]").textContent = `Você entrou no time ${TIMES[time].nome}!`;
      $("[data-aviso]").textContent = `Palpite registrado: ${TIMES[time].nome}.`;
      atualizarPlacar(true);
      depois(K.semMov() ? 0 : 650, () => irFase("time"));
    }

    function naoVou() {
      if (estado.resp || estado.ocupado) return;
      estado.resp = "nao";
      $$(".ee-balao").forEach(sumir);
      $("[data-aviso]").textContent = "Aviso recebido.";
      resumo();
      irFase("fim");
    }

    // O balão estica, estoura e vira confete da cor do time.
    function estourar(balao, time) {
      if (K.semMov()) { balao.hidden = true; return; }
      const r = raiz.getBoundingClientRect();
      const o = balao.getBoundingClientRect();
      const cx = o.left + o.width / 2 - r.left;
      const cy = o.top + o.height * 0.38 - r.top;
      gsap.killTweensOf(balao);
      gsap.timeline()
        .to(balao, { scaleX: 1.16, scaleY: 0.92, duration: 0.09, ease: "power1.out" })
        .to(balao, { scale: 1.3, autoAlpha: 0, duration: 0.1, ease: "power2.in" })
        .add(() => { if (raiz) { confete(cx, cy, TIMES[time].confete, AJ.pedacos); balao.hidden = true; } });
    }

    // O balão que não foi escolhido sobe e some.
    function sumir(balao) {
      if (balao.hidden) return;
      if (K.semMov()) { balao.hidden = true; return; }
      gsap.killTweensOf(balao);
      gsap.to(balao, { y: -raiz.clientHeight * 0.7, rotation: 10, autoAlpha: 0, duration: 1.4, ease: "power1.in", onComplete: () => { balao.hidden = true; } });
    }

    // Confete que sai de um ponto em todas as direções e cai.
    function confete(cx, cy, cores, n) {
      if (K.semMov() || !raiz) return;
      const fx = $(".ee-fx");
      for (let k = 0; k < n; k++) {
        const p = document.createElement("i");
        p.className = k % 3 === 0 ? "ee-papel bola" : "ee-papel";
        p.style.background = cores[k % cores.length];
        fx.append(p);
        const ang = gsap.utils.random(0, Math.PI * 2);
        const dist = gsap.utils.random(raiz.clientWidth * 0.1, raiz.clientWidth * 0.34);
        gsap.set(p, { x: cx, y: cy, rotation: gsap.utils.random(0, 360), scale: gsap.utils.random(0.8, 1.3) });
        gsap.timeline({ onComplete: () => p.remove() })
          .to(p, { x: cx + Math.cos(ang) * dist, y: cy + Math.sin(ang) * dist, rotation: `+=${gsap.utils.random(-280, 280)}`, duration: 0.45, ease: "power2.out", force3D: true })
          .to(p, { y: `+=${raiz.clientHeight * 0.22}`, autoAlpha: 0, rotation: `+=${gsap.utils.random(-200, 200)}`, duration: 0.8, ease: "power1.in" });
      }
    }

    // Chuva dos dois times caindo do alto (no resumo).
    function chuva() {
      if (K.semMov() || !raiz) return;
      const fx = $(".ee-fx");
      const w = raiz.clientWidth, h = raiz.clientHeight;
      const n = w < 500 ? AJ.chuvaCelular : AJ.chuvaGrande;
      const cores = [...TIMES.ele.confete, ...TIMES.ela.confete];
      for (let k = 0; k < n; k++) {
        const p = document.createElement("i");
        p.className = k % 3 === 0 ? "ee-papel bola" : "ee-papel";
        p.style.background = cores[k % cores.length];
        fx.append(p);
        const atraso = gsap.utils.random(0, 0.9);
        const dur = gsap.utils.random(1.8, 3);
        gsap.set(p, { x: gsap.utils.random(0, w), y: -20, rotation: gsap.utils.random(0, 360) });
        gsap.to(p, { y: h + 30, rotation: `+=${gsap.utils.random(-600, 600)}`, duration: dur, delay: atraso, ease: "none", force3D: true, onComplete: () => p.remove() });
        gsap.to(p, { x: `+=${gsap.utils.random(-28, 28)}`, duration: gsap.utils.random(0.35, 0.7), delay: atraso, ease: "sine.inOut", yoyo: true, repeat: Math.ceil(dur / 0.5) });
      }
    }

    /* ---------- 7. Gaveta ---------- */
    // Troca o conteúdo da gaveta: o atual desce e some, o novo sobe.
    function irFase(nome) {
      if (estado.fase === nome) return;
      const atual = $(`[data-fase-nome="${estado.fase}"]`);
      const prox = $(`[data-fase-nome="${nome}"]`);
      estado.fase = nome;
      raiz.dataset.fase = nome;
      prox.hidden = false;
      $(".ee-gaveta").scrollTop = 0;
      if (K.semMov()) { atual.hidden = true; return; }
      estado.ocupado = true;
      gsap.timeline({ onComplete: () => { estado.ocupado = false; atual.hidden = true; gsap.set([atual, prox], { clearProps: "transform,opacity,visibility" }); } })
        .to(atual, { yPercent: 8, autoAlpha: 0, duration: 0.25, ease: "power2.in" })
        .fromTo(prox, { yPercent: 10, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: "back.out(1.4)" }, 0.18);
    }

    // Cada acompanhante é mais uma bolinha no seu time.
    function acompanhantes(delta) {
      const novo = Math.min(MAX_ACOMPANHANTES, Math.max(0, estado.acomp + delta));
      if (novo === estado.acomp) return;
      const caixa = $(".ee-nomes");
      if (novo > estado.acomp) {
        const rotulo = document.createElement("label");
        const campo = document.createElement("input");
        campo.type = "text";
        campo.autocomplete = "off";
        campo.placeholder = `Nome de quem vai junto (${novo})`;
        campo.setAttribute("aria-label", `Nome do acompanhante ${novo}`);
        rotulo.append(campo);
        caixa.append(rotulo);
        if (!K.semMov()) gsap.from(rotulo, { height: 0, autoAlpha: 0, duration: 0.35, ease: "power3.out", clearProps: "height,opacity,visibility" });
      } else {
        K.removerUltimo(caixa);
      }
      estado.acomp = novo;
      const numero = $(".ee-acomp-n");
      numero.textContent = novo;
      if (!K.semMov()) gsap.fromTo(numero, { scale: 1.5 }, { scale: 1, duration: 0.45, ease: "back.out(3)" });
      $("[data-acomp='-1']").disabled = novo === 0;
      $("[data-acomp='1']").disabled = novo === MAX_ACOMPANHANTES;
      atualizarPlacar(true);
    }

    function habilitarConcluir() {
      $("[data-concluir]").disabled = estado.presente === null && !estado.pix;
    }

    function escolherPresente(botao) {
      const i = Number(botao.dataset.i);
      const marcar = estado.presente !== i;
      $$(".ee-presente").forEach((b) => {
        const ligado = b === botao && marcar;
        b.setAttribute("aria-pressed", String(ligado));
        b.querySelector(".estado").textContent = b.disabled ? "Já escolhido" : ligado ? "Escolhido" : "Escolher";
      });
      estado.presente = marcar ? i : null;
      habilitarConcluir();
    }

    async function copiarPix(botao) {
      await K.copiar(DADOS.pix);
      if (!raiz) return; // fechou enquanto copiava
      const rotulo = botao.querySelector("b");
      rotulo.textContent = "Copiado";
      estado.pix = true;
      habilitarConcluir();
      depois(1800, () => { rotulo.textContent = "Copiar Pix"; });
    }

    function concluir() {
      $(".ee-nomes").setAttribute("inert", "");
      resumo();
      irFase("fim");
      if (!estado.festejou) { estado.festejou = true; depois(K.semMov() ? 0 : 300, chuva); }
    }

    function resumo() {
      const nao = estado.resp === "nao";
      const t = estado.time && TIMES[estado.time];
      $("[data-ok-titulo]").textContent = nao ? "Obrigado por avisar" : "Palpite registrado!";
      const linhas = [];
      if (nao) {
        linhas.push("Vamos sentir a sua falta.");
      } else {
        linhas.push(`Seu palpite: ${t.nome}`);
        linhas.push(estado.acomp ? `Você e mais ${estado.acomp} no time` : "Só você no time");
        if (estado.presente !== null) linhas.push(`Presente: ${DADOS.presentes[estado.presente][0]}`);
        else if (estado.pix) linhas.push("Contribuição por Pix");
        linhas.push(`A revelação é dia ${K.dataFutura(DADOS.dias).curta}, às ${DADOS.hora}.`);
      }
      $("[data-resumo]").replaceChildren(...linhas.map((x) => Object.assign(document.createElement("span"), { textContent: x })));
      K.contar($("[data-n-conf]"), PAINEL.confirmados, PAINEL.confirmados + (nao ? 0 : 1), { atraso: 0.7 });
      K.contar($("[data-n-pess]"), PAINEL.pessoas, PAINEL.pessoas + (nao ? 0 : 1 + estado.acomp), { atraso: 0.7 });
    }

    function aoClicar(e) {
      const b = e.target.closest("button");
      if (!b || !raiz.contains(b)) return;
      if (b.matches("[data-time]")) escolher(b.dataset.time);
      else if (b.matches("[data-nao]")) naoVou();
      else if (b.matches("[data-acomp]")) acompanhantes(Number(b.dataset.acomp));
      else if (b.matches(".ee-presente")) escolherPresente(b);
      else if (b.matches("[data-pix]")) copiarPix(b);
      else if (b.matches("[data-concluir]")) concluir();
      else if (b.matches("[data-reiniciar]")) { parar(); iniciar(); }
    }
  }

  window.Modelos["ele-ou-ela"] = { nome: "Ele ou ela", montar };
})();
