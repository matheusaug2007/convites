/* =====================================================================
   MODELO CONFRA  (confraternização de fim de ano): A MESA POSTA
   Jeito próprio: uma mesa de confra vista de cima, calma e com muito espaço em volta.
   Cada resposta é um gesto na própria mesa:
   - Seu lugar: toque numa cadeira vazia para sentar (é a confirmação de presença).
   - Convidados: toque em mais cadeiras vazias; cada uma vira um prato (e dá para escrever o nome).
   - Amigo secreto: um presente aparece na cabeceira; você entra e ele vira um selo no seu prato.
   - Quem leva o quê: os pratos aparecem no centro; você toca num livre e ele voa para o seu lugar.
   - Vaquinha: o cofrinho aparece na ponta da mesa e a moeda cai quando você copia o Pix.
   Só UM elemento novo aparece por etapa, para a tela respirar. Embaixo fica sempre uma frase só.
   No fim a mesa encolhe e dá lugar ao resumo e ao painel do organizador.
   Não usa a chave Rolar | Passo a passo (por isso não tem mudarModo).

   Mapa do arquivo
   0. CONTEÚDO .......... textos de exemplo (troque aqui)
   1. AJUSTES ........... tempos do movimento
   2. Desenhos .......... ícones dos pratos, presente, cofrinho
   3. Marcação .......... o HTML do convite
   4. Montar/desmontar .. o que o carrossel chama (destruir)
   5. Etapas ............ troca da frase de baixo e o que aparece na mesa
   6. Lugar e convidados  sentar, chamar gente, nomes
   7. Amigo, prato, Pix .. as três etapas seguintes
   8. Fim e efeitos ..... resumo, painel, confete dourado, voo dos ícones
   ===================================================================== */
(() => {
  const K = window.Kit;
  if (!K) return;

  /* ---------- 0. CONTEÚDO (de mentira) ---------- */
  const DADOS = {
    grupo: "Confra 2026",
    hora: "20h",
    dias: 17,                         // a confra fica sempre 17 dias à frente de hoje
    local: "Sítio dos Pinheiros",
    endereco: "Estrada do Lago, km 4",
    traje: "Natalino, ou do seu jeito",
    amigoSecreto: { valor: "R$ 50", sorteio: "dia 12" },
    vaquinha: "R$ 40 por pessoa",
    pix: "pix@convite.exemplo",
    // As 10 cadeiras: 5 à esquerda e 5 à direita (de cima para baixo). Nome = já tem alguém; null = vazia.
    cadeiras: [null, "Clara", null, null, "Du", null, "Bia", null, "Teo", null],
    itens: [                          // [o que levar, quem já reservou (null = livre)]
      ["Bebidas", "Du"],
      ["Salgados", "Bia"],
      ["Sobremesa", null],
      ["Gelo", null],
      ["Pães", "Teo"],
      ["Playlist", null],
    ],
    mensagemWhatsApp: "Olá, Matheus! Quero o convite modelo Confra.",
  };
  const PAINEL = { confirmados: 14, pessoas: 29 };   // painel antes da sua resposta
  const MAX_CONVIDADOS = 3;
  const ETAPAS = ["lugar", "gente", "amigo", "leva", "pix", "fim"];
  const CORES_CONFETE = ["#c9a13b", "#e6cf85", "#1c3a30", "#faf6ee", "#7fa593"];

  // Posição das cadeiras e dos pratos, em % do tamanho da mesa.
  const LINHAS = [10.5, 30.5, 50.5, 70.5, 90.5];
  const PRATOS = [[38, 33], [62, 33], [38, 53], [62, 53], [38, 73], [62, 73]];

  /* ---------- 1. AJUSTES ---------- */
  const AJ = {
    voo: 0.8,                 // quanto demora o ícone para voar até o seu prato (s)
    pausa: 750,               // ms entre uma resposta e a próxima etapa
    confete: 34,
  };

  /* ---------- 2. Desenhos ---------- */
  const ICONES = {
    "Bebidas": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="9" y="9" width="6" height="13" rx="2"/><rect x="10.5" y="2.5" width="3" height="7" rx="1"/></svg>',
    "Salgados": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9.5" opacity=".25"/><circle cx="8.6" cy="10.4" r="2.6"/><circle cx="15.2" cy="9.6" r="2.6"/><circle cx="12" cy="15.6" r="2.6"/></svg>',
    "Sobremesa": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.5 13h11l-1.4 8H7.9z"/><path d="M5 13a4 4 0 0 1 3-4 4 4 0 0 1 8 0 4 4 0 0 1 3 4z"/><circle cx="12" cy="4.4" r="1.4"/></svg>',
    "Gelo": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5.5 5h13l-1.6 16H7.1z"/><rect x="8" y="9" width="3.6" height="3.6" rx=".8" fill="#faf6ee"/><rect x="12.6" y="12.4" width="3.6" height="3.6" rx=".8" fill="#faf6ee"/></svg>',
    "Pães": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.5 19v-6.5A5.5 5.5 0 0 1 9.5 5h5a5.5 5.5 0 0 1 5 7.5V19z"/></svg>',
    "Playlist": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 17.5V5.5l10-2v12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.6" cy="17.6" r="2.8"/><circle cx="16.6" cy="15.6" r="2.8"/></svg>',
  };
  const PRESENTE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4" y="10.5" width="16" height="10.5" rx="2" fill="#1c3a30"/><rect x="3" y="7.5" width="18" height="4" rx="1.5" fill="#1c3a30"/><rect x="11" y="7.5" width="2" height="13.5" fill="#c9a13b"/><path d="M12 7.5c-1-4.4-6-4-5 -1.2.6 1.5 3 1.3 5 1.2zm0 0c1-4.4 6-4 5-1.2-.6 1.5-3 1.3-5 1.2z" fill="#c9a13b"/></svg>';
  const COFRE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6" y="7.5" width="12" height="13.5" rx="3.2" fill="#1c3a30"/><rect x="7.4" y="4" width="9.2" height="3.6" rx="1.2" fill="#1c3a30"/><path d="M12 18.2s-3.6-2.1-3.6-4.6a1.9 1.9 0 0 1 3.6-.8 1.9 1.9 0 0 1 3.6.8c0 2.5-3.6 4.6-3.6 4.6z" fill="#c9a13b"/></svg>';

  /* ---------- 3. Marcação ---------- */
  function marcacao(data) {
    const cadeiras = DADOS.cadeiras.map((quem, i) => {
      const x = i < 5 ? 12.5 : 87.5;
      const y = LINHAS[i % 5];
      const outro = quem !== null;
      return `
    <div class="cm-pos" style="--x:${x};--y:${y}">
      <button type="button" class="cm-lugar ${outro ? "outro" : "livre"}" data-seat="${i}"${outro ? ` disabled aria-label="Lugar de ${quem}"` : ' aria-label="Cadeira vazia. Sentar aqui"'}>
        <span class="cm-prato"><i class="cm-ini" aria-hidden="true">${outro ? quem[0] : ""}</i></span>
        <span class="cm-etq" aria-hidden="true">${outro ? quem : ""}</span>
        <span class="cm-selos" aria-hidden="true"></span>
      </button>
    </div>`;
    }).join("");

    const pratos = DADOS.itens.map(([nome, quem], i) => `
    <div class="cm-pos" style="--x:${PRATOS[i][0]};--y:${PRATOS[i][1]}">
      <button type="button" class="cm-item ${quem ? "tomado" : "livre"}" data-item="${i}"${quem ? ` disabled aria-label="${nome}: ${quem} leva"` : ` aria-label="${nome}: livre. Tocar para levar"`}>
        <span class="cm-icone">${ICONES[nome]}</span><span class="cm-rot">${nome}</span>${quem ? `<i class="cm-dono" aria-hidden="true">${quem[0]}</i>` : ""}
      </button>
    </div>`).join("");

    const progresso = ETAPAS.map(() => "<i></i>").join("");

    return `
<div class="cm" data-fase="lugar">
  <header class="cm-topo">
    <div class="cm-linha1">
      <h2 class="cm-evento">${DADOS.grupo}</h2>
      <p class="cm-falta">faltam <b data-dias>${DADOS.dias}</b> dias</p>
    </div>
    <p class="cm-quando">${data.semana}, ${data.curta} · ${DADOS.hora}</p>
    <p class="cm-onde">${DADOS.local}</p>
    <div class="cm-progresso" aria-hidden="true">${progresso}</div>
  </header>

  <div class="cm-palco">
    <div class="cm-mesa" role="group" aria-label="Mesa da confra">
      <div class="cm-tampo" aria-hidden="true"></div>
      <div class="cm-pos cm-cabeceira" style="--x:50;--y:10.5" hidden>
        <span class="cm-presente" aria-hidden="true">${PRESENTE}</span>
      </div>
      ${cadeiras}
      <div class="cm-centro" hidden>${pratos}</div>
      <div class="cm-pos cm-pe" style="--x:50;--y:91" hidden>
        <span class="cm-cofre" aria-hidden="true">${COFRE}<i class="cm-moeda"></i></span>
      </div>
    </div>
  </div>

  <section class="cm-painel" aria-label="Seu convite">

    <div class="cm-passo" data-passo="lugar">
      <h3 class="cm-q">Escolha o seu lugar na mesa.</h3>
      <p class="cm-ajuda">Toque numa cadeira vazia.</p>
      <button type="button" class="cm-link" data-nao>Não posso ir</button>
    </div>

    <div class="cm-passo" data-passo="gente" hidden>
      <h3 class="cm-q">Vem mais gente com você?</h3>
      <p class="cm-ajuda">Toque em outras cadeiras para chamar. <span data-conta>Por enquanto, só você.</span></p>
      <div class="cm-nomes" hidden></div>
      <div class="cm-acoes">
        <button type="button" class="cm-btn" data-continuar>Continuar</button>
        <button type="button" class="cm-link" data-nomes-abrir hidden>Escrever os nomes</button>
      </div>
    </div>

    <div class="cm-passo" data-passo="amigo" hidden>
      <h3 class="cm-q">Amigo secreto?</h3>
      <p class="cm-ajuda">Limite de ${DADOS.amigoSecreto.valor}. O sorteio sai ${DADOS.amigoSecreto.sorteio}.</p>
      <div class="cm-acoes">
        <button type="button" class="cm-btn" data-amigo="sim">Quero entrar</button>
        <button type="button" class="cm-link" data-amigo="nao">Dessa vez não</button>
      </div>
    </div>

    <div class="cm-passo" data-passo="leva" hidden>
      <h3 class="cm-q">Quem leva o quê?</h3>
      <p class="cm-ajuda">Toque num prato livre para levar.</p>
      <button type="button" class="cm-link" data-nada>Não vou levar nada</button>
    </div>

    <div class="cm-passo" data-passo="pix" hidden>
      <h3 class="cm-q">Vaquinha da confra.</h3>
      <p class="cm-ajuda">${DADOS.vaquinha}. Chave Pix: <b>${DADOS.pix}</b></p>
      <div class="cm-acoes">
        <button type="button" class="cm-btn" data-pix="copiar">Copiar Pix</button>
        <button type="button" class="cm-link" data-pix="depois">Pago depois</button>
      </div>
    </div>

    <div class="cm-passo cm-fim" data-passo="fim" hidden>
      <h3 class="cm-q" data-ok-titulo>Sua mesa está pronta.</h3>
      <ul class="cm-resumo" data-resumo></ul>
      <div class="cm-contagem">
        <div><b data-n-conf>${PAINEL.confirmados}</b><span>confirmados</span></div>
        <div><b data-n-pess>${PAINEL.pessoas}</b><span>pessoas</span></div>
      </div>
      <a class="cm-btn" href="${K.linkWhatsApp(DADOS.mensagemWhatsApp)}" target="_blank" rel="noopener">Quero um convite assim</a>
      <button type="button" class="cm-link" data-reiniciar>Ver de novo</button>
    </div>

  </section>

  <div class="cm-fx" aria-hidden="true"></div>
  <p class="sr-only" aria-live="polite" data-aviso></p>
</div>`;
  }

  /* ---------- 4. Montar / desmontar ---------- */
  function montar(alvo) {
    let raiz = null;
    let estado = null;
    let limpezas = [];
    let timers = [];
    const $ = (s) => raiz.querySelector(s);
    const $$ = (s) => [...raiz.querySelectorAll(s)];
    const depois = (ms, fn) => { timers.push(setTimeout(() => { if (raiz) fn(); }, K.semMov() ? 0 : ms)); };
    const cadeira = (i) => $(`.cm-lugar[data-seat="${i}"]`);

    function iniciar() {
      estado = { fase: "lugar", resp: null, meu: null, convidados: [], nomes: {}, amigo: null, leva: null, pix: null, ocupado: false };
      alvo.innerHTML = marcacao(K.dataFutura(DADOS.dias));
      raiz = alvo.querySelector(".cm");
      raiz.addEventListener("click", aoClicar);
      raiz.addEventListener("input", aoDigitar);
      if (window.gsap) limpezas.push(K.toqueMola(raiz, ".cm-btn, .cm-link"));
      atualizarProgresso();
      entrada();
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
      if (b.matches(".cm-lugar")) clicouCadeira(Number(b.dataset.seat));
      else if (b.matches("[data-nao]")) naoVou();
      else if (b.matches("[data-continuar]")) irFase("amigo");
      else if (b.matches("[data-nomes-abrir]")) abrirNomes();
      else if (b.matches("[data-amigo]")) amigo(b.dataset.amigo);
      else if (b.matches(".cm-item")) levar(Number(b.dataset.item));
      else if (b.matches("[data-nada]")) nada();
      else if (b.matches("[data-pix]")) pix(b.dataset.pix);
      else if (b.matches("[data-reiniciar]")) { parar(); iniciar(); }
    }

    function aoDigitar(e) {
      if (!e.target.matches(".cm-nomes input")) return;
      estado.nomes[e.target.dataset.seat] = e.target.value.trim();
      etiquetarConvidados();
    }

    /* ---------- 5. Etapas ---------- */
    // Os traços do topo mostram em que etapa você está.
    function atualizarProgresso() {
      const n = ETAPAS.indexOf(estado.fase);
      $$(".cm-progresso i").forEach((t, k) => t.classList.toggle("feito", k <= n));
    }

    // Troca a frase de baixo e, se a etapa pede, faz aparecer o elemento novo na mesa.
    function irFase(nome) {
      if (estado.fase === nome) return;
      const atual = $(`[data-passo="${estado.fase}"]`);
      const prox = $(`[data-passo="${nome}"]`);
      // Onde a mesa está antes de encolher no final (a animação usa só transform, não o layout).
      const antes = nome === "fim" && !K.semMov() ? $(".cm-mesa").getBoundingClientRect() : null;
      estado.fase = nome;
      raiz.dataset.fase = nome;
      atualizarProgresso();
      prox.hidden = false;
      $(".cm-painel").scrollTop = 0;
      if (antes) encolherMesa(antes);
      if (K.semMov()) atual.hidden = true;
      else {
        gsap.timeline({ onComplete: () => { atual.hidden = true; gsap.set([atual, prox], { clearProps: "transform,opacity,visibility" }); } })
          .to(atual, { y: -8, autoAlpha: 0, duration: 0.2, ease: "power2.in" })
          .fromTo(prox, { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.35, ease: "power3.out" }, 0.15);
      }
      $("[data-aviso]").textContent = prox.querySelector(".cm-q").textContent;
      if (nome === "amigo") aparecer($(".cm-cabeceira"), { queda: true });
      if (nome === "leva") aparecer($(".cm-centro"), { filhos: true });
      if (nome === "pix") aparecer($(".cm-pe"), { queda: true });
      if (nome === "fim") fim();
    }

    // A mesa encolhe no final: o layout muda de uma vez e a mesa "voa" do tamanho antigo para o novo
    // (FLIP: só transform, sem animar largura/altura).
    function encolherMesa(antes) {
      const mesa = $(".cm-mesa");
      const depois = mesa.getBoundingClientRect();
      if (!antes.width || !depois.width) return;
      gsap.fromTo(mesa,
        { x: antes.left + antes.width / 2 - (depois.left + depois.width / 2), y: antes.top + antes.height / 2 - (depois.top + depois.height / 2), scale: antes.width / depois.width },
        { x: 0, y: 0, scale: 1, duration: 0.6, ease: "power3.inOut", clearProps: "transform" });
    }

    // Faz um elemento da mesa aparecer (pousa de cima ou entra aos poucos). Nada surge do nada: parte de ~85%.
    function aparecer(el, { queda = false, filhos = false } = {}) {
      el.hidden = false;
      if (K.semMov()) return;
      if (filhos) gsap.from(el.querySelectorAll(".cm-item"), { scale: 0.85, autoAlpha: 0, duration: 0.4, ease: "power3.out", stagger: 0.07, clearProps: "transform,opacity,visibility" });
      else if (queda) gsap.from(el.firstElementChild, { y: -24, scale: 0.85, autoAlpha: 0, duration: 0.5, ease: "power3.out", clearProps: "transform,opacity,visibility" });
    }

    function entrada() {
      K.contar($("[data-dias]"), 0, DADOS.dias, { duracao: 1, atraso: 0.8 });
      if (K.semMov()) return;
      gsap.timeline({ delay: 0.1 })
        .from($$(".cm-topo > *"), { y: -10, autoAlpha: 0, duration: 0.5, stagger: 0.08, clearProps: "transform,opacity,visibility" }, 0)
        .from($(".cm-tampo"), { scale: 0.94, autoAlpha: 0, duration: 0.8, ease: "power3.out" }, 0.1)
        .from($$(".cm-lugar"), { scale: 0.85, autoAlpha: 0, duration: 0.4, ease: "power3.out", stagger: { each: 0.05, from: "center" }, clearProps: "transform,opacity,visibility" }, 0.35)
        .from($$(".cm-passo[data-passo='lugar'] > *"), { y: 14, autoAlpha: 0, duration: 0.5, stagger: 0.08, clearProps: "transform,opacity,visibility" }, 0.7);
    }

    /* ---------- 6. Lugar e convidados ---------- */
    function clicouCadeira(i) {
      if (DADOS.cadeiras[i] !== null) return;   // já tem alguém sentado
      if (estado.fase === "lugar") sentar(i);
      else if (estado.fase === "gente" && i !== estado.meu) alternarConvidado(i);
    }

    // Você senta: a cadeira vira o seu prato.
    function sentar(i) {
      if (estado.resp || estado.ocupado) return;
      estado.resp = "sim";
      estado.meu = i;
      const c = cadeira(i);
      virarPrato(c, "meu", "Você", "Seu lugar");
      pop(c);
      depois(AJ.pausa, () => irFase("gente"));
    }

    function virarPrato(c, tipo, etiqueta, rotuloAria) {
      c.classList.remove("livre", "meu", "conv");
      c.classList.add(tipo);
      c.querySelector(".cm-etq").textContent = etiqueta;
      c.setAttribute("aria-label", rotuloAria);
      c.setAttribute("aria-pressed", "true");
    }

    function esvaziar(c) {
      c.classList.remove("meu", "conv");
      c.classList.add("livre");
      c.querySelector(".cm-etq").textContent = "";
      c.setAttribute("aria-label", "Cadeira vazia. Chamar convidado");
      c.setAttribute("aria-pressed", "false");
    }

    // Toque numa cadeira vazia chama um convidado; toque de novo tira.
    function alternarConvidado(i) {
      const k = estado.convidados.indexOf(i);
      const c = cadeira(i);
      if (k >= 0) {
        estado.convidados.splice(k, 1);
        delete estado.nomes[i];
        esvaziar(c);
      } else {
        if (estado.convidados.length >= MAX_CONVIDADOS) { balancar(c); return; }
        estado.convidados.push(i);
        virarPrato(c, "conv", "", "Convidado");
        pop(c);
      }
      etiquetarConvidados();
      atualizarGente();
    }

    // Cada convidado mostra o primeiro nome (ou +1, +2...).
    function etiquetarConvidados() {
      estado.convidados.forEach((i, k) => {
        const nome = (estado.nomes[i] || "").split(" ")[0].slice(0, 9);
        const c = cadeira(i);
        c.querySelector(".cm-etq").textContent = nome || `+${k + 1}`;
        c.setAttribute("aria-label", nome ? `Convidado ${nome}` : `Convidado ${k + 1}`);
      });
    }

    function atualizarGente() {
      const n = estado.convidados.length;
      $("[data-conta]").textContent = n === 0 ? "Por enquanto, só você." : n === 1 ? "Você e mais 1." : `Você e mais ${n}.`;
      const abrir = $("[data-nomes-abrir]");
      abrir.hidden = n === 0;
      const caixa = $(".cm-nomes");
      if (n === 0) mostrarNomes(false);
      if (!caixa.hidden) construirNomes();
    }

    function abrirNomes() {
      const caixa = $(".cm-nomes");
      const abrindo = caixa.hidden || estado.fechandoNomes;
      if (abrindo) { construirNomes(); mostrarNomes(true); const p = caixa.querySelector("input"); if (p) p.focus({ preventScroll: true }); }
      else mostrarNomes(false);
    }

    // A caixa de nomes aparece/some com um fade curto (150–200ms), em vez de piscar.
    function mostrarNomes(sim) {
      const caixa = $(".cm-nomes");
      if (K.semMov()) { caixa.hidden = !sim; return; }
      gsap.killTweensOf(caixa);
      estado.fechandoNomes = false;
      if (sim) {
        caixa.hidden = false;
        gsap.fromTo(caixa, { autoAlpha: 0, y: -6 }, { autoAlpha: 1, y: 0, duration: 0.2, ease: "power2.out", clearProps: "transform,opacity,visibility" });
      } else if (!caixa.hidden) {
        estado.fechandoNomes = true;
        gsap.to(caixa, { autoAlpha: 0, duration: 0.15, ease: "power2.in", onComplete: () => {
          estado.fechandoNomes = false;
          caixa.hidden = true;
          gsap.set(caixa, { clearProps: "opacity,visibility" });
        } });
      }
    }

    function construirNomes() {
      const caixa = $(".cm-nomes");
      caixa.replaceChildren(...estado.convidados.map((i, k) => {
        const rotulo = document.createElement("label");
        const campo = document.createElement("input");
        campo.type = "text";
        campo.autocomplete = "off";
        campo.dataset.seat = String(i);
        campo.value = estado.nomes[i] || "";
        campo.placeholder = `Nome do convidado ${k + 1}`;
        campo.setAttribute("aria-label", `Nome do convidado ${k + 1}`);
        rotulo.append(campo);
        return rotulo;
      }));
    }

    function naoVou() {
      if (estado.resp || estado.ocupado) return;
      estado.resp = "nao";
      irFase("fim");
    }

    /* ---------- 7. Amigo secreto, prato e Pix ---------- */
    function amigo(escolha) {
      if (estado.fase !== "amigo" || estado.amigo) return;
      estado.amigo = escolha;
      const presente = $(".cm-cabeceira");
      if (escolha === "sim") {
        voar(presente, cadeira(estado.meu), PRESENTE, () => selo(estado.meu, PRESENTE, "Amigo secreto"));
        presente.classList.add("usado");
      } else if (!K.semMov()) {
        gsap.to(presente.firstElementChild, { autoAlpha: 0.25, y: -6, duration: 0.3, ease: "power2.out" });
      }
      depois(escolha === "sim" ? 1100 : 600, () => irFase("leva"));
    }

    function levar(i) {
      if (estado.fase !== "leva" || estado.leva !== null) return;
      if (DADOS.itens[i][1] !== null) return;   // outra pessoa já reservou
      estado.leva = i;
      $$(".cm-item").forEach((b) => { b.disabled = true; });
      const botao = $(`.cm-item[data-item="${i}"]`);
      botao.classList.remove("livre");
      botao.classList.add("meu");
      botao.setAttribute("aria-label", `${DADOS.itens[i][0]}: você leva`);
      voar(botao.querySelector(".cm-icone"), cadeira(estado.meu), ICONES[DADOS.itens[i][0]], () => selo(estado.meu, ICONES[DADOS.itens[i][0]], DADOS.itens[i][0]));
      depois(1200, () => irFase("pix"));
    }

    function nada() {
      if (estado.fase !== "leva") return;
      estado.leva = null;
      irFase("pix");
    }

    async function pix(escolha) {
      if (estado.fase !== "pix" || estado.pix) return;
      if (escolha === "copiar") {
        estado.pix = "copiado";
        await K.copiar(DADOS.pix);
        if (!raiz) return; // fechou enquanto copiava
        moeda();
        depois(1000, () => irFase("fim"));
      } else {
        estado.pix = "depois";
        irFase("fim");
      }
    }

    /* ---------- 8. Fim e efeitos ---------- */
    // A mesa encolhe (o CSS cuida) e o resumo aparece com o painel.
    function fim() {
      const nao = estado.resp === "nao";
      $("[data-ok-titulo]").textContent = nao ? "Obrigado por avisar." : "Sua mesa está pronta.";
      const li = (k, v) => `<li><span>${k}</span><b>${v}</b></li>`;
      const nomes = estado.convidados.map((i, k) => estado.nomes[i] || `+${k + 1}`).join(", ");
      $("[data-resumo]").innerHTML = nao
        ? li("Presença", "Aviso recebido")
        : [
            li("Presença", "Confirmada"),
            li("Convidados", estado.convidados.length ? `${estado.convidados.length} (${nomes})` : "Só você"),
            li("Amigo secreto", estado.amigo === "sim" ? "Participa" : "Não participa"),
            li("Você leva", estado.leva !== null ? DADOS.itens[estado.leva][0] : "Nada"),
            li("Vaquinha", estado.pix === "copiado" ? "Pix copiado" : "Paga depois"),
            li("Traje", DADOS.traje),
          ].join("");
      K.contar($("[data-n-conf]"), PAINEL.confirmados, PAINEL.confirmados + (nao ? 0 : 1), { atraso: 0.6 });
      K.contar($("[data-n-pess]"), PAINEL.pessoas, PAINEL.pessoas + (nao ? 0 : 1 + estado.convidados.length), { atraso: 0.6 });
      if (!nao) depois(500, () => { ondaDePratos(); chuvaDourada(); });
    }

    // Um selo (presente, prato) fica pendurado no seu prato.
    function selo(i, icone, nome) {
      const caixa = cadeira(i).querySelector(".cm-selos");
      const s = document.createElement("i");
      s.className = "cm-selo";
      s.title = nome;
      s.innerHTML = icone;
      caixa.append(s);
      if (!K.semMov()) gsap.from(s, { scale: 0.6, autoAlpha: 0, duration: 0.3, ease: "power3.out" });
    }

    // Um ícone sai de um lugar e voa até outro.
    function voar(origem, destino, html, quando) {
      if (K.semMov() || !raiz || !origem || !destino) { quando(); return; }
      const fx = $(".cm-fx");
      const r = raiz.getBoundingClientRect();
      const o = origem.getBoundingClientRect();
      const d = destino.getBoundingClientRect();
      const el = document.createElement("i");
      el.className = "cm-voa";
      el.innerHTML = html;
      fx.append(el);
      gsap.set(el, { x: o.left - r.left + o.width / 2, y: o.top - r.top + o.height / 2, xPercent: -50, yPercent: -50 });
      gsap.to(el, {
        x: d.left - r.left + d.width * 0.5, y: d.top - r.top + d.height * 0.3, scale: 0.55, duration: AJ.voo, ease: "power2.inOut",
        onComplete: () => { el.remove(); if (raiz) quando(); },
      });
    }

    function pop(el) {
      if (K.semMov()) return;
      gsap.fromTo(el, { scale: 0.88 }, { scale: 1, duration: 0.25, ease: "power3.out", overwrite: "auto" });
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

    // A moeda cai no cofrinho e ele pula.
    function moeda() {
      if (K.semMov()) return;
      const cofre = $(".cm-cofre");
      const m = cofre.querySelector(".cm-moeda");
      gsap.timeline()
        .fromTo(m, { y: -26, autoAlpha: 1, scale: 1 }, { y: 4, autoAlpha: 0, duration: 0.55, ease: "power2.in" })
        .fromTo(cofre, { scale: 1 }, { scale: 1.12, duration: 0.2, yoyo: true, repeat: 1, ease: "power2.out" }, 0.5);
    }

    // No fim, os pratos dão uma "ola" de leve.
    function ondaDePratos() {
      if (K.semMov() || !raiz) return;
      gsap.fromTo($$(".cm-lugar:not(.livre)"), { scale: 1 }, { scale: 1.1, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out", stagger: 0.07, clearProps: "transform" });
    }

    // Confete dourado caindo.
    function chuvaDourada() {
      if (K.semMov() || !raiz) return;
      const fx = $(".cm-fx");
      const w = raiz.clientWidth, h = raiz.clientHeight;
      for (let k = 0; k < AJ.confete; k++) {
        const p = document.createElement("i");
        p.className = k % 3 === 0 ? "cm-papel bola" : "cm-papel";
        p.style.background = CORES_CONFETE[k % CORES_CONFETE.length];
        fx.append(p);
        const atraso = gsap.utils.random(0, 0.8);
        const dur = gsap.utils.random(1.8, 3);
        gsap.set(p, { x: gsap.utils.random(0, w), y: -20, rotation: gsap.utils.random(0, 360) });
        gsap.to(p, { y: h + 30, rotation: `+=${gsap.utils.random(-600, 600)}`, duration: dur, delay: atraso, ease: "none", force3D: true, onComplete: () => p.remove() });
        gsap.to(p, { x: `+=${gsap.utils.random(-28, 28)}`, duration: gsap.utils.random(0.35, 0.7), delay: atraso, ease: "sine.inOut", yoyo: true, repeat: Math.ceil(dur / 0.5) });
      }
    }
  }

  window.Modelos.confra = { nome: "Confra", montar };
})();
