/* =====================================================================
   MODELO NUVEM  (chá de bebê)
   Personalidade: uma viagem pelo céu. O fundo é o protagonista: o céu amanhece, vira tarde, pôr do
   sol e termina de noite (lua, estrelas e o bebê dormindo na nuvem). Três camadas de nuvens andam em
   velocidades diferentes. ROLANDO, o céu acompanha a rolagem; no PASSO A PASSO, a tela "voa" para
   cima e o céu muda junto. A confirmação sobe num balão; cada presente escolhido ganha o seu balão.

   A navegação (rolar / passo a passo) vem do Kit.navegacao; este arquivo cuida do que é do Nuvem.

   Mapa do arquivo
   0. CONTEÚDO .......... textos de exemplo (troque aqui)
   1. AJUSTES ........... céu (cores de cada hora), nuvens, tempos
   2. Desenhos .......... nuvem, bebê dormindo, balão, estrela
   3. Marcação .......... o HTML do convite
   4. Montar/desmontar .. o que o carrossel chama (destruir e mudarModo)
   5. O céu ............. cor, nuvens, sol, lua e estrelas ligados à rolagem ou à tela
   6. Telas ............. o que acontece em cada tela
   7. Respostas ......... presença, acompanhantes, presente, Pix, resumo
   8. Efeitos ........... balões, bebê respirando, nuvens à deriva
   ===================================================================== */
(() => {
  const K = window.Kit;
  if (!K || !K.navegacao) return;

  /* ---------- 0. CONTEÚDO (de mentira) ---------- */
  const DADOS = {
    pre: "Chá da",
    nome: "Alice",
    sub: "chegando em junho",
    hora: "15h",
    dias: 35,                         // a festa fica sempre 35 dias à frente de hoje
    local: "Espaço Algodão Doce",
    endereco: "Rua das Nuvens, 88",
    pix: "pix@convite.exemplo",
    presentes: [                      // [nome, já escolhido por outro convidado?, cor do balão]
      ["Kit de mamadeiras", false, "#f4a6c0"],
      ["Carrinho de passeio", true, "#8fbcf5"],
      ["Cesta de banho", false, "#ffd966"],
      ["Manta de algodão", false, "#b9a2e0"],
    ],
    mensagemWhatsApp: "Olá, Matheus! Quero o convite modelo Nuvem.",
  };
  const PAINEL = { confirmados: 17, pessoas: 41 };   // painel antes da resposta
  const MAX_ACOMPANHANTES = 3;
  const CORES_BALAO = ["#f4a6c0", "#8fbcf5", "#ffd966", "#b9a2e0", "#9ad6c2"];

  /* ---------- 1. AJUSTES ---------- */
  // Cor do céu em cada tela (de cima, de baixo). Entre duas telas a cor é misturada.
  // Se mudar aqui, mude também as cores de reserva em css/modelos/nuvem.css (usadas sem animação).
  const CEU = [
    ["#bcd4ff", "#f3f7ff"],   // 1 manhã
    ["#8fbcf5", "#dcebff"],   // 2 dia
    ["#9fb4ee", "#f8e4ee"],   // 3 tarde
    ["#b19ae0", "#ffd9c7"],   // 4 pôr do sol
    ["#25336f", "#5766b3"],   // 5 noite
  ];
  // Camadas de nuvens: quantas, largura (cqw), densidade e quanto andam por tela (em % da camada).
  const CAMADAS = [
    { nome: "longe", seed: 7, n: 14, larg: [20, 30], opac: 0.5, anda: 2.5 },
    { nome: "meio", seed: 19, n: 12, larg: [30, 42], opac: 0.7, anda: 5 },
    { nome: "perto", seed: 31, n: 9, larg: [48, 64], opac: 0.88, anda: 8.3 },
  ];
  const AJ = {
    voo: 0.8,                 // quanto demora a tela para "voar" no passo a passo
    ceuTroca: 1.1,            // quanto demora o céu para mudar no passo a passo
    nBaloes: 5,
    chuvaCelular: 7,
    chuvaGrande: 10,
  };

  /* ---------- 2. Desenhos ---------- */
  const SETA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg>';
  const NUVEM = '<svg viewBox="0 0 120 50" aria-hidden="true" focusable="false"><g fill="#fff"><circle cx="30" cy="31" r="16"/><circle cx="54" cy="22" r="20"/><circle cx="80" cy="30" r="17"/><rect x="14" y="30" width="88" height="18" rx="9"/></g></svg>';
  const NUVEM_DATA = '<svg viewBox="0 0 124 80" aria-hidden="true" focusable="false"><g fill="#c9daff" transform="translate(3 4)"><circle cx="34" cy="48" r="24"/><circle cx="62" cy="34" r="30"/><circle cx="92" cy="48" r="22"/><rect x="12" y="46" width="98" height="28" rx="14"/></g><g fill="#fff"><circle cx="34" cy="48" r="24"/><circle cx="62" cy="34" r="30"/><circle cx="92" cy="48" r="22"/><rect x="12" y="46" width="98" height="28" rx="14"/></g></svg>';

  // Bebê dormindo numa nuvem (capa e tela final). Partes animadas: n-nuvem-grande, n-bebe, n-z.
  const BEBE = `
<svg class="nu-bebe-svg" viewBox="0 0 140 100" aria-hidden="true" focusable="false">
  <g class="n-nuvem-grande">
    <g fill="#c9daff" transform="translate(3 4)"><circle cx="44" cy="68" r="22"/><circle cx="74" cy="56" r="28"/><circle cx="106" cy="68" r="21"/><rect x="24" y="66" width="100" height="26" rx="13"/></g>
    <g fill="#fff"><circle cx="44" cy="68" r="22"/><circle cx="74" cy="56" r="28"/><circle cx="106" cy="68" r="21"/><rect x="24" y="66" width="100" height="26" rx="13"/></g>
  </g>
  <g class="n-bebe">
    <rect x="52" y="40" width="48" height="30" rx="15" fill="#ffd2de"/>
    <path d="M60 51h34M62 59h30" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".75"/>
    <circle cx="62" cy="42" r="13" fill="#ffe4d2"/>
    <path d="M50 33q12-15 26 0z" fill="#9fc1f5"/><circle cx="63" cy="20" r="3" fill="#fff"/>
    <g fill="none" stroke="#7a5a4a" stroke-width="1.6" stroke-linecap="round"><path d="M55 42q3 3 6 0M64 42q3 3 6 0M60 48q2.5 2 5 0"/></g>
    <circle cx="55" cy="47" r="2.6" fill="#f4a6c0" opacity=".6"/><circle cx="70" cy="47" r="2.6" fill="#f4a6c0" opacity=".6"/>
  </g>
  <g class="n-zs" fill="#8aa6e6"><circle class="n-z" cx="92" cy="30" r="2.6"/><circle class="n-z" cx="100" cy="21" r="3.4"/><circle class="n-z" cx="110" cy="11" r="4.2"/></g>
</svg>`;

  const balaoSvg = (cor) => `<svg viewBox="0 0 40 72" aria-hidden="true" focusable="false"><path d="M20 2C9 2 3 11 3 21c0 11 8 20 17 22 9-2 17-11 17-22C37 11 31 2 20 2z" fill="${cor}"/><path d="M20 43l-3.4 5.2h6.8z" fill="${cor}"/><path d="M20 48c-3 7 3 11 0 22" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.2"/><ellipse cx="13" cy="14" rx="3.8" ry="6.2" fill="#fff" opacity=".35" transform="rotate(20 13 14)"/></svg>`;
  const estrelaSvg = (cor) => `<svg class="nu-estrelinha" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="${cor}" d="M12 2l2.6 6.4 6.4.8-5 4.4 1.6 7.4L12 17.3 6.4 21l1.6-7.4-5-4.4 6.4-.8z"/></svg>`;
  const SOL_ICONE = '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><g stroke="#f2b632" stroke-width="3" stroke-linecap="round"><path d="M20 3v5M20 32v5M3 20h5M32 20h5M8 8l3.5 3.5M28.5 28.5L32 32M32 8l-3.5 3.5M11.5 28.5L8 32"/></g><circle cx="20" cy="20" r="8.5" fill="#ffd966"/></svg>';
  const CHUVA_ICONE = '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><g fill="#9fb4ee"><circle cx="13" cy="17" r="8"/><circle cx="23" cy="13" r="10"/><circle cx="30" cy="19" r="7"/><rect x="6" y="17" width="31" height="9" rx="4.5"/></g><g stroke="#5f86d8" stroke-width="2.6" stroke-linecap="round"><path d="M14 31l-2 5M22 31l-2 5M30 31l-2 5"/></g></svg>';

  // Números "aleatórios" sempre iguais (o céu fica igual a cada abertura).
  function sorteio(seed) {
    let s = seed;
    return (min, max) => { s = (s * 16807) % 2147483647; return min + (s / 2147483647) * (max - min); };
  }

  /* ---------- 3. Marcação ---------- */
  function marcacao(data) {
    const pontos = [0, 1, 2, 3, 4].map(() => '<i class="nu-ponto"></i>').join("");
    const camadas = CAMADAS.map((c) => {
      const r = sorteio(c.seed);
      const nuvens = Array.from({ length: c.n }, () =>
        `<span class="nu-n" style="left:${r(-10, 88).toFixed(1)}%;top:${r(0, 72).toFixed(1)}%;width:${r(...c.larg).toFixed(1)}cqw;opacity:${c.opac}">${NUVEM}</span>`
      ).join("");
      return `<div class="nu-camada nu-${c.nome}" data-camada="${c.anda}">${nuvens}</div>`;
    }).join("");
    const r2 = sorteio(5);
    const estrelas = Array.from({ length: 22 }, () => {
      const t = r2(0.8, 2).toFixed(1);
      return `<i class="nu-st" style="left:${r2(3, 96).toFixed(1)}%;top:${r2(2, 60).toFixed(1)}%;width:${t}cqw;height:${t}cqw"></i>`;
    }).join("");
    const presentes = DADOS.presentes.map(([nome, tomado, cor], i) => `
      <li><button type="button" class="nu-presente" data-i="${i}" aria-pressed="false"${tomado ? " disabled" : ""}>
        ${estrelaSvg(cor)}<span class="nome">${nome}</span><span class="estado">${tomado ? "Já escolhido" : "Escolher"}</span>
        <span class="nu-amarra" aria-hidden="true">${balaoSvg(cor)}</span>
      </button></li>`).join("");

    return `
<div class="nu" data-modo="passos" data-tela="0">
  <div class="nu-ceu" aria-hidden="true">
    <div class="nu-sol"></div>
    <div class="nu-lua"></div>
    <div class="nu-estrelas">${estrelas}</div>
    ${camadas}
  </div>

  <div class="nu-topo">
    <button type="button" class="nu-voltar oculto" aria-label="Voltar">${SETA}</button>
    <div class="nu-pontos" aria-hidden="true">${pontos}</div>
  </div>

  <div class="nu-rolagem">

    <section class="nu-tela nu-capa" aria-label="Capa">
      <p class="nu-chamada">Você está convidado</p>
      <div class="nu-dorme">${BEBE}</div>
      <div class="nu-centro">
        <p class="nu-pre">${DADOS.pre}</p>
        <p class="nu-nome">${DADOS.nome}</p>
        <p class="nu-sub">${DADOS.sub}</p>
      </div>
      <div class="nu-pe">
        <p class="nu-data">${data.curta}, ${DADOS.hora}</p>
        <button type="button" class="nu-btn" data-avancar>Abrir convite</button>
      </div>
    </section>

    <section class="nu-tela" aria-label="Quando e onde" hidden>
      <h3 class="nu-titulo" data-in>Quando e onde</h3>
      <div class="nu-quando" data-in>
        <div class="nu-dia-nuvem" aria-hidden="true">
          ${NUVEM_DATA}
          <b data-contar-de="1" data-contar-ate="${data.dia}">${data.dia}</b>
          <span>${data.mesCurto}</span>
        </div>
        <div class="nu-quando-texto" aria-hidden="true">
          <p class="nu-sem">${data.semana}</p>
          <p class="nu-hora">às ${DADOS.hora}</p>
        </div>
        <p class="sr-only">${data.longa}, às ${DADOS.hora}</p>
      </div>
      <div class="nu-local nu-card" data-in>
        <span class="nu-rot">Local</span>
        <strong>${DADOS.local}</strong>
        <em>${DADOS.endereco}</em>
      </div>
      <p class="nu-falta" data-in>Faltam <b data-contar-de="0" data-contar-ate="${DADOS.dias}">${DADOS.dias}</b> dias</p>
      <button type="button" class="nu-btn" data-in data-avancar>Quero ir</button>
    </section>

    <section class="nu-tela" aria-label="Confirmar presença" hidden>
      <h3 class="nu-titulo" data-in>Você vem?</h3>
      <div class="nu-escolha" data-in role="group" aria-label="Resposta">
        <button type="button" class="nu-opc nu-sim" data-resp="sim" aria-pressed="false">${SOL_ICONE}<span>Vou!</span></button>
        <button type="button" class="nu-opc nu-nao" data-resp="nao" aria-pressed="false">${CHUVA_ICONE}<span>Não posso</span></button>
      </div>
      <div class="nu-extra" hidden>
        <p class="nu-rot">Quem vai com você?</p>
        <div class="nu-stepper">
          <button type="button" class="nu-step" data-acomp="-1" aria-label="Menos um acompanhante" disabled>−</button>
          <output class="nu-acomp-n" aria-live="polite">0</output>
          <button type="button" class="nu-step" data-acomp="1" aria-label="Mais um acompanhante">+</button>
        </div>
        <div class="nu-nomes"></div>
      </div>
      <button type="button" class="nu-btn nu-fim" data-in data-confirmar disabled>Confirmar presença</button>
    </section>

    <section class="nu-tela" aria-label="Presente" hidden>
      <h3 class="nu-titulo" data-in>Escolha um presente</h3>
      <ul class="nu-presentes" data-in>${presentes}</ul>
      <div class="nu-pix" data-in>
        <p class="nu-rot">Ou contribua com Pix</p>
        <button type="button" class="nu-pix-btn" data-pix><span>${DADOS.pix}</span><b>Copiar</b></button>
      </div>
      <button type="button" class="nu-btn nu-fim" data-in data-concluir disabled>Concluir</button>
    </section>

    <section class="nu-tela nu-pronto" aria-label="Pronto" hidden>
      <div class="nu-dorme pequeno" data-in>${BEBE}</div>
      <h3 class="nu-titulo" data-in data-ok-titulo>Até breve!</h3>
      <p class="nu-resumo" data-in data-resumo></p>
      <div class="nu-painel" data-in>
        <p class="nu-rot">Painel do organizador</p>
        <div><b data-n-conf>${PAINEL.confirmados}</b><span>confirmados</span></div>
        <div><b data-n-pess>${PAINEL.pessoas}</b><span>pessoas</span></div>
      </div>
      <a class="nu-btn nu-fim" data-in href="${K.linkWhatsApp(DADOS.mensagemWhatsApp)}" target="_blank" rel="noopener">Quero este modelo</a>
      <button type="button" class="nu-refazer" data-in data-reiniciar>Ver de novo</button>
    </section>

  </div>

  <div class="nu-chuva" aria-hidden="true"></div>
  <p class="sr-only" aria-live="polite" data-aviso></p>
</div>`;
  }

  /* ---------- 4. Montar / desmontar ---------- */
  function montar(alvo) {
    let raiz = null;
    let estado = null;      // respostas da pessoa
    let nav = null;         // navegação (Kit.navegacao)
    let ceu = null;         // peças do céu
    let limpezas = [];
    let continuas = [];     // animações que repetem para sempre
    let modoAtual = "rolar";      // lembra a escolha, mesmo depois de "Ver de novo"
    const prog = { p: 0 };        // posição no céu: 0 = manhã ... 4 = noite (decimal entre telas)
    const $ = (s) => raiz.querySelector(s);
    const $$ = (s) => [...raiz.querySelectorAll(s)];
    const telas = () => $$(".nu-tela");

    function iniciar() {
      estado = { resp: null, acomp: 0, presente: null, pix: false, festejou: false };
      prog.p = 0;
      alvo.innerHTML = marcacao(K.dataFutura(DADOS.dias));
      raiz = alvo.querySelector(".nu");
      raiz.addEventListener("click", aoClicar);
      if (window.gsap) {
        limpezas.push(K.toqueMola(raiz, ".nu-btn, .nu-opc, .nu-step, .nu-presente, .nu-pix-btn, .nu-voltar, .nu-refazer"));
      }
      prepararCeu();
      nav = K.navegacao({
        raiz, rolagem: $(".nu-rolagem"), telas, modoInicial: modoAtual,
        trocar: voar, aoTela, aoSincronizar,
      });
      entradaCapa();
    }

    function parar() {
      if (nav) { nav.destruir(); nav = null; }
      limpezas.forEach((f) => f());
      limpezas = [];
      continuas.forEach((a) => a.kill());
      continuas = [];
      if (window.gsap) { gsap.killTweensOf(prog); if (raiz) gsap.killTweensOf(raiz.querySelectorAll("*")); }
      alvo.replaceChildren();
      raiz = null;
      ceu = null;
    }

    function mudarModo(novo) {
      modoAtual = novo;
      if (nav) nav.mudarModo(novo);
    }

    iniciar();
    return { destruir: parar, mudarModo };

    /* ---------- 5. O céu ---------- */
    // Guarda as peças e liga a rolagem ao céu. Sem animação, o CSS pinta o céu de cada tela.
    function prepararCeu() {
      if (K.semMov()) return;
      ceu = {
        fundo: $(".nu-ceu"), sol: $(".nu-sol"), lua: $(".nu-lua"), estrelas: $(".nu-estrelas"),
        camadas: $$("[data-camada]").map((el) => ({ el, anda: Number(el.dataset.camada) })),
      };
      aplicarCeu(0);
      const rolagem = $(".nu-rolagem");
      rolagem.addEventListener("scroll", aoRolar, { passive: true });
      limpezas.push(() => rolagem.removeEventListener("scroll", aoRolar));
    }

    // p = 0..4. Mistura as cores e mexe nas nuvens, no sol, na lua e nas estrelas.
    function aplicarCeu(p) {
      if (!ceu) return;
      const i = Math.min(Math.floor(p), CEU.length - 2);
      const t = Math.min(1, Math.max(0, p - i));
      ceu.fundo.style.setProperty("--c1", gsap.utils.interpolate(CEU[i][0], CEU[i + 1][0], t));
      ceu.fundo.style.setProperty("--c2", gsap.utils.interpolate(CEU[i][1], CEU[i + 1][1], t));
      ceu.camadas.forEach((c) => gsap.set(c.el, { yPercent: -p * c.anda }));
      const rampa = (a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
      gsap.set(ceu.sol, { yPercent: rampa(0, 3.2) * 240, autoAlpha: 1 - rampa(2.3, 3.4) });
      gsap.set(ceu.lua, { yPercent: (1 - rampa(3, 4)) * 160, autoAlpha: rampa(3, 4) });
      gsap.set(ceu.estrelas, { autoAlpha: rampa(3.2, 4) });
    }

    // Rolando: o céu acompanha a rolagem (entre uma tela e a seguinte, mistura).
    function aoRolar() {
      if (!nav || nav.modo !== "rolar" || !ceu) return;
      const lista = telas();
      const y = $(".nu-rolagem").scrollTop;
      let i = 0;
      lista.forEach((t, k) => { if (y >= t.offsetTop - 1) i = k; });
      const d = lista[i + 1] ? lista[i + 1].offsetTop - lista[i].offsetTop : 0;
      const t = d > 0 ? Math.min(1, Math.max(0, (y - lista[i].offsetTop) / d)) : 0;
      gsap.killTweensOf(prog);
      prog.p = i + t;
      aplicarCeu(prog.p);
    }

    // Passo a passo: o céu muda com calma até a hora da nova tela.
    function irCeu(alvoP) {
      if (!ceu) return;
      gsap.to(prog, { p: alvoP, duration: AJ.ceuTroca, ease: "power2.inOut", overwrite: true, onUpdate: () => aplicarCeu(prog.p) });
    }

    /* ---------- 6. Telas ---------- */
    // Passo a passo: a tela atual sobe e some; a nova sobe de baixo (ou desce, ao voltar).
    function voar(atual, prox, { voltando, itens }) {
      const dir = voltando ? -1 : 1;
      const tl = gsap.timeline();
      gsap.set([atual, prox], { zIndex: 1 });
      tl.to(atual, { yPercent: -14 * dir, scale: 0.96, autoAlpha: 0, duration: AJ.voo * 0.7, ease: "power2.in" }, 0)
        .fromTo(prox, { yPercent: 16 * dir, scale: 0.96, autoAlpha: 0 },
          { yPercent: 0, scale: 1, autoAlpha: 1, duration: AJ.voo, ease: "power3.out", clearProps: "transform,opacity,visibility" }, AJ.voo * 0.3);
      if (!voltando) {
        tl.fromTo(itens, { y: 18, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.5, ease: "back.out(1.5)", stagger: 0.07, clearProps: "transform,opacity,visibility" }, AJ.voo * 0.55);
      }
      return tl;
    }

    function aoSincronizar({ modo, tela }) {
      $$(".nu-ponto").forEach((p, k) => {
        p.classList.toggle("feito", k < tela);
        p.classList.toggle("atual", k === tela);
      });
      // Voltar só existe no passo a passo (rolando, basta rolar para cima).
      $(".nu-voltar").classList.toggle("oculto", modo !== "passos" || tela === 0 || tela === 4);
      if (modo === "passos") irCeu(tela);
    }

    // Uma tela virou a atual (pelos botões ou rolando).
    function aoTela(i, tela, { primeira }) {
      $("[data-aviso]").textContent = tela.getAttribute("aria-label");
      if (i === 1 && primeira) {
        tela.querySelectorAll("[data-contar-ate]").forEach((el) =>
          K.contar(el, Number(el.dataset.contarDe), Number(el.dataset.contarAte), { atraso: 0.4, duracao: 1 })
        );
      }
      if (i === 4) resumo();
    }

    function aoClicar(e) {
      const b = e.target.closest("button");
      if (!b || !raiz.contains(b)) return;
      if (b.matches("[data-avancar]")) nav.avancar(nav.tela + 1);
      else if (b.matches(".nu-voltar")) nav.voltar();
      else if (b.matches("[data-resp]")) responder(b);
      else if (b.matches("[data-acomp]")) acompanhantes(Number(b.dataset.acomp));
      else if (b.matches("[data-confirmar]")) confirmar(b);
      else if (b.matches(".nu-presente")) escolherPresente(b);
      else if (b.matches("[data-pix]")) copiarPix(b);
      else if (b.matches("[data-concluir]")) nav.avancar(4);
      else if (b.matches("[data-reiniciar]")) { parar(); iniciar(); }
    }

    /* ---------- 7. Respostas ---------- */
    function responder(botao) {
      estado.resp = botao.dataset.resp;
      $$("[data-resp]").forEach((b) => b.setAttribute("aria-pressed", String(b === botao)));
      const extra = $(".nu-extra");
      if (estado.resp === "sim") {
        baloes(botao, 3);
        if (extra.hidden) K.abrirBloco(extra);
      } else if (!extra.hidden) {
        K.fecharBloco(extra);
      }
      const confirmarBtn = $("[data-confirmar]");
      confirmarBtn.disabled = false;
      confirmarBtn.textContent = estado.resp === "sim" ? "Confirmar presença" : "Enviar resposta";
    }

    function acompanhantes(delta) {
      const novo = Math.min(MAX_ACOMPANHANTES, Math.max(0, estado.acomp + delta));
      if (novo === estado.acomp) return;
      const caixa = $(".nu-nomes");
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
        const ultima = caixa.lastElementChild;
        if (K.semMov()) ultima.remove();
        else gsap.to(ultima, { height: 0, autoAlpha: 0, duration: 0.25, ease: "power2.in", onComplete: () => ultima.remove() });
      }
      estado.acomp = novo;
      const numero = $(".nu-acomp-n");
      numero.textContent = novo;
      if (!K.semMov()) gsap.fromTo(numero, { scale: 1.5 }, { scale: 1, duration: 0.45, ease: "back.out(3)" });
      $("[data-acomp='-1']").disabled = novo === 0;
      $("[data-acomp='1']").disabled = novo === MAX_ACOMPANHANTES;
    }

    // Confirmar: um cacho de balões sobe do botão.
    function confirmar(botao) {
      if (!estado.resp) return;
      if (estado.resp === "sim") { baloes(botao, AJ.nBaloes); nav.avancar(3); }
      else nav.avancar(4);
    }

    function habilitarConcluir() {
      $("[data-concluir]").disabled = estado.presente === null && !estado.pix;
    }

    // O balão do presente fica amarrado no cartão (o CSS cuida; aria-pressed liga e desliga).
    function escolherPresente(botao) {
      const i = Number(botao.dataset.i);
      const marcar = estado.presente !== i;
      $$(".nu-presente").forEach((b) => {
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
      baloes(botao, 2);
      setTimeout(() => { if (rotulo.isConnected) rotulo.textContent = "Copiar"; }, 1800);
    }

    function resumo() {
      const titulo = $("[data-ok-titulo]");
      const lista = $("[data-resumo]");
      const texto = (t) => Object.assign(document.createElement("span"), { textContent: t });

      if (estado.resp === null) {
        // Rolou até o fim sem responder: pede para voltar, sem comemorar.
        titulo.textContent = "Falta confirmar";
        lista.replaceChildren(texto("Volte e diga se você vem."));
        return;
      }
      const nao = estado.resp === "nao";
      titulo.textContent = nao ? "Obrigado por avisar" : "Até breve!";
      const linhas = [];
      if (nao) {
        linhas.push("Vamos sentir a sua falta.");
      } else {
        linhas.push(estado.acomp ? `Você e mais ${estado.acomp}` : "Só você");
        if (estado.presente !== null) linhas.push(`Presente: ${DADOS.presentes[estado.presente][0]}`);
        else if (estado.pix) linhas.push("Contribuição por Pix");
      }
      lista.replaceChildren(...linhas.map(texto));

      K.contar($("[data-n-conf]"), PAINEL.confirmados, PAINEL.confirmados + (nao ? 0 : 1), { atraso: 0.9 });
      K.contar($("[data-n-pess]"), PAINEL.pessoas, PAINEL.pessoas + (nao ? 0 : 1 + estado.acomp), { atraso: 0.9 });

      if (!nao && !estado.festejou) { estado.festejou = true; baloes(null, window.innerWidth <= 640 ? AJ.chuvaCelular : AJ.chuvaGrande); }
    }

    /* ---------- 8. Efeitos ---------- */
    function entradaCapa() {
      if (K.semMov()) return;
      const capa = $(".nu-capa");
      gsap.timeline({ delay: 0.2 })
        .from(capa.querySelector(".nu-chamada"), { y: -14, autoAlpha: 0, duration: 0.5 }, 0.1)
        // a nuvem com o bebê desce do céu e assenta
        .from(capa.querySelector(".nu-dorme"), { y: -80, scale: 0.8, autoAlpha: 0, duration: 1, ease: "back.out(1.5)" }, 0.15)
        .from(capa.querySelector(".nu-pre"), { y: 16, autoAlpha: 0, duration: 0.4 }, 0.7)
        .from(capa.querySelector(".nu-nome"), { scale: 0.5, autoAlpha: 0, duration: 1, ease: "elastic.out(1, 0.55)" }, 0.8)
        .from(capa.querySelector(".nu-sub"), { y: 14, autoAlpha: 0, duration: 0.4 }, 1.1)
        .from(capa.querySelectorAll(".nu-data, .nu-pe .nu-btn"), { y: 22, autoAlpha: 0, duration: 0.5, ease: "back.out(1.6)", stagger: 0.08 }, 1.2)
        .add(() => { if (raiz) movimentoContinuo(); }, 1.1);
    }

    // O bebê respira, as bolinhas de sono sobem, as nuvens vão à deriva e as estrelas piscam.
    function movimentoContinuo() {
      $$(".n-bebe").forEach((b) => {
        continuas.push(gsap.to(b, { scale: 1.035, svgOrigin: "76 56", duration: 1.8, ease: "sine.inOut", yoyo: true, repeat: -1 }));
      });
      $$(".n-nuvem-grande").forEach((n) => {
        continuas.push(gsap.to(n, { y: -2.5, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 }));
      });
      $$(".n-z").forEach((z, k) => {
        continuas.push(gsap.fromTo(z, { y: 0, opacity: 0 }, { y: -9, opacity: 0.9, duration: 1.6, ease: "sine.out", repeat: -1, delay: k * 0.4 }));
      });
      $$(".nu-n").forEach((n, k) => {
        continuas.push(gsap.to(n, { xPercent: k % 2 ? 8 : -8, duration: 7 + (k % 5) * 1.3, ease: "sine.inOut", yoyo: true, repeat: -1 }));
      });
      continuas.push(gsap.to($$(".nu-st"), { opacity: 0.25, duration: 1.3, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: { each: 0.15, from: "random" } }));
    }

    // Balões que sobem, saindo de um elemento (ou de baixo da tela, se origem for null).
    function baloes(origem, n) {
      if (K.semMov() || !raiz) return;
      const area = $(".nu-chuva");
      const w = raiz.clientWidth;
      const h = raiz.clientHeight;
      const r = raiz.getBoundingClientRect();
      let cx = w / 2;
      let cy = h + 30;
      if (origem) {
        const o = origem.getBoundingClientRect();
        cx = o.left + o.width / 2 - r.left;
        cy = o.top + o.height / 2 - r.top;
      }
      for (let k = 0; k < n; k++) {
        const b = document.createElement("i");
        b.className = "nu-balao";
        b.innerHTML = balaoSvg(CORES_BALAO[k % CORES_BALAO.length]);
        area.append(b);
        const x0 = origem ? cx + gsap.utils.random(-w * 0.1, w * 0.1) : gsap.utils.random(w * 0.05, w * 0.95);
        const sobe = gsap.utils.random(2.8, 4.4);
        gsap.set(b, { x: x0, y: cy, xPercent: -50, yPercent: -50, scale: 0.3, rotation: gsap.utils.random(-8, 8) });
        gsap.timeline({ delay: k * 0.14, onComplete: () => b.remove() })
          .to(b, { scale: gsap.utils.random(0.8, 1.25), duration: 0.45, ease: "back.out(2)" }, 0)
          .to(b, { y: -h * 0.2 - 60, duration: sobe, ease: "power1.in", force3D: true }, 0.1)
          .to(b, { x: `+=${gsap.utils.random(-26, 26)}`, duration: sobe / 3, ease: "sine.inOut", yoyo: true, repeat: 2 }, 0.1)
          .to(b, { autoAlpha: 0, duration: 0.4 }, sobe - 0.2);
      }
    }
  }

  window.Modelos.nuvem = { nome: "Nuvem", montar };
})();
