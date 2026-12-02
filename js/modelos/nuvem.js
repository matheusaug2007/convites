/* =====================================================================
   MODELO NUVEM  (chá de bebê)
   Jeito próprio: o convite é UMA PASSAGEM DE VOO (o bebê está a caminho). Não existem telas em
   sequência: tudo está na passagem, que a pessoa lê, ajusta e confirma.
   - Data, hora, portão (o local) e "embarque em N dias" já estão na passagem.
   - Acompanhantes são "passageiros".
   - Confirmar é DESLIZAR o avião no canhoto. O canhoto rasga, um avião decola e a "bagagem" abre:
     os presentes viram etiquetas de mala (ou Pix).
   - "Despachar" fecha tudo e mostra o resumo e o painel.
   Fundo liso e calmo de propósito: o que importa é a passagem.
   Não usa a chave Rolar | Passo a passo (por isso não tem mudarModo).

   Mapa do arquivo
   0. CONTEÚDO .......... textos de exemplo (troque aqui)
   1. AJUSTES ........... tempos do movimento
   2. Desenhos .......... avião, nuvem
   3. Marcação .......... o HTML do convite
   4. Montar/desmontar .. o que o carrossel chama (destruir)
   5. Entrada ........... a passagem chega voando
   6. Canhoto ........... deslizar para confirmar, rasgar, decolar
   7. Respostas ......... passageiros, bagagem, Pix, resumo
   ===================================================================== */
(() => {
  const K = window.Kit;
  if (!K) return;

  /* ---------- 0. CONTEÚDO (de mentira) ---------- */
  const DADOS = {
    nome: "Alice",
    voo: "NV 001",
    de: "Hoje",
    para: "Junho",                    // quando o bebê chega
    hora: "15h",
    dias: 35,                         // a festa fica sempre 35 dias à frente de hoje
    local: "Espaço Algodão Doce",
    endereco: "Rua das Nuvens, 88",
    pix: "pix@convite.exemplo",
    presentes: [                      // [nome, já escolhido por outro convidado?]
      ["Kit de mamadeiras", false],
      ["Carrinho de passeio", true],
      ["Cesta de banho", false],
      ["Manta de algodão", false],
    ],
    mensagemWhatsApp: "Olá, Matheus! Quero o convite modelo Nuvem.",
  };
  const PAINEL = { confirmados: 17, pessoas: 41 };   // painel antes da resposta
  const MAX_ACOMPANHANTES = 3;

  /* ---------- 1. AJUSTES ---------- */
  const AJ = {
    entrada: 0.9,             // a passagem chegando
    limiar: 0.85,             // quanto do trilho precisa ser percorrido para confirmar (0 a 1)
    voo: 1.5,                 // o avião que decola
    nPufes: 8,                // bolinhas de fumaça atrás do avião
  };

  /* ---------- 2. Desenhos ---------- */
  const AVIAO = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>';
  const NUVEM = '<svg viewBox="0 0 120 50" aria-hidden="true" focusable="false"><g fill="#fff"><circle cx="30" cy="31" r="16"/><circle cx="54" cy="22" r="20"/><circle cx="80" cy="30" r="17"/><rect x="14" y="30" width="88" height="18" rx="9"/></g></svg>';

  /* ---------- 3. Marcação ---------- */
  function marcacao(data) {
    const etiquetas = DADOS.presentes.map(([nome, tomado], i) => `
      <li><button type="button" class="nu-etiqueta" data-i="${i}" aria-pressed="false"${tomado ? " disabled" : ""}>
        <span class="nome">${nome}</span><span class="estado">${tomado ? "Já escolhido" : "Escolher"}</span>
      </button></li>`).join("");

    return `
<div class="nu">
  <div class="nu-fundo" aria-hidden="true"><span class="nu-nv a">${NUVEM}</span><span class="nu-nv b">${NUVEM}</span></div>

  <div class="nu-pagina">

    <article class="nu-bilhete" aria-label="Passagem do voo do chá da ${DADOS.nome}">
      <header class="nu-faixa">${AVIAO}<strong>Chá da ${DADOS.nome}</strong><span>${DADOS.voo}</span></header>

      <div class="nu-corpo">
        <div class="nu-rota" data-in>
          <div><span class="nu-rot">De</span><b>${DADOS.de}</b></div>
          <div class="nu-caminho" aria-hidden="true"><span class="nu-aviao-mini">${AVIAO}</span></div>
          <div class="dir"><span class="nu-rot">Para</span><b>${DADOS.para}</b></div>
        </div>

        <dl class="nu-dados" data-in>
          <div><dt class="nu-rot">Data</dt><dd>${data.dia} ${data.mesCurto}<span class="sr-only">, ${data.longa}</span></dd></div>
          <div><dt class="nu-rot">Hora</dt><dd>${DADOS.hora}</dd></div>
          <div class="largo"><dt class="nu-rot">Portão</dt><dd>${DADOS.local}<small>${DADOS.endereco}</small></dd></div>
          <div><dt class="nu-rot">Embarque em</dt><dd><b data-dias>${DADOS.dias}</b> dias</dd></div>
          <div><dt class="nu-rot">Status</dt><dd class="nu-status"><i class="nu-lampada" data-estado="espera" aria-hidden="true"></i><span data-status>Aguardando</span></dd></div>
        </dl>

        <div class="nu-pass" data-in>
          <div class="nu-pass-topo">
            <span class="nu-rot">Passageiros</span>
            <div class="nu-stepper">
              <button type="button" class="nu-step" data-acomp="-1" aria-label="Menos um passageiro" disabled>−</button>
              <output class="nu-pass-n" aria-live="polite">1</output>
              <button type="button" class="nu-step" data-acomp="1" aria-label="Mais um passageiro">+</button>
            </div>
          </div>
          <div class="nu-nomes"></div>
        </div>
      </div>

      <div class="nu-perfura" aria-hidden="true"></div>

      <div class="nu-canhoto">
        <div class="nu-trilho" data-in>
          <span class="nu-enche" aria-hidden="true"></span>
          <span class="nu-dica" aria-hidden="true">Deslize para confirmar</span>
          <button type="button" class="nu-alca" data-alca aria-label="Confirmar presença. Deslize para a direita ou aperte Enter">${AVIAO}</button>
        </div>
        <button type="button" class="nu-nao" data-in data-nao>Não poderei ir</button>
        <div class="nu-barras" aria-hidden="true"></div>
      </div>
    </article>

    <section class="nu-bagagem nu-cartao" aria-label="Bagagem" hidden>
      <h3 class="nu-titulo">Despache sua bagagem</h3>
      <p class="nu-dizer">Escolha um presente ou contribua com Pix.</p>
      <ul class="nu-etiquetas">${etiquetas}</ul>
      <button type="button" class="nu-pix-btn" data-pix><span>${DADOS.pix}</span><b>Copiar Pix</b></button>
      <button type="button" class="nu-btn" data-despachar disabled>Despachar</button>
    </section>

    <section class="nu-fim nu-cartao" aria-label="Embarque" hidden>
      <h3 class="nu-titulo" data-ok-titulo>Embarque confirmado!</h3>
      <p class="nu-resumo" data-resumo></p>
      <div class="nu-painel">
        <p class="nu-rot">Painel do organizador</p>
        <div><b data-n-conf>${PAINEL.confirmados}</b><span>confirmados</span></div>
        <div><b data-n-pess>${PAINEL.pessoas}</b><span>pessoas</span></div>
      </div>
      <a class="nu-btn" href="${K.linkWhatsApp(DADOS.mensagemWhatsApp)}" target="_blank" rel="noopener">Quero este modelo</a>
      <button type="button" class="nu-refazer" data-reiniciar>Ver de novo</button>
    </section>

  </div>

  <div class="nu-fx" aria-hidden="true"></div>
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
    let voltaTween = null;
    let foiArraste = false;
    const $ = (s) => raiz.querySelector(s);
    const $$ = (s) => [...raiz.querySelectorAll(s)];
    const depois = (ms, fn) => { timers.push(setTimeout(() => { if (raiz) fn(); }, ms)); };

    function iniciar() {
      estado = { resp: null, acomp: 0, presente: null, pix: false, festejou: false };
      alvo.innerHTML = marcacao(K.dataFutura(DADOS.dias));
      raiz = alvo.querySelector(".nu");
      raiz.addEventListener("click", aoClicar);
      if (window.gsap) {
        limpezas.push(K.toqueMola(raiz, ".nu-btn, .nu-step, .nu-etiqueta, .nu-pix-btn, .nu-nao, .nu-refazer"));
      }
      ligarTrilho();
      entrada();
    }

    function parar() {
      timers.forEach(clearTimeout);
      timers = [];
      limpezas.forEach((f) => f());
      limpezas = [];
      continuas.forEach((a) => a.kill());
      continuas = [];
      if (voltaTween) { voltaTween.kill(); voltaTween = null; }
      if (window.gsap && raiz) gsap.killTweensOf(raiz.querySelectorAll("*"));
      alvo.replaceChildren();
      raiz = null;
    }

    iniciar();
    return { destruir: parar };

    /* ---------- 5. Entrada ---------- */
    // A passagem chega voando de baixo e as linhas aparecem em sequência.
    function entrada() {
      const dias = $("[data-dias]");
      if (K.semMov()) return;
      gsap.timeline({ delay: 0.15 })
        .from($(".nu-bilhete"), { yPercent: 14, rotation: 3, autoAlpha: 0, duration: AJ.entrada, ease: "back.out(1.3)" }, 0)
        .from($$(".nu-bilhete [data-in]"), { y: 14, autoAlpha: 0, duration: 0.45, ease: "power2.out", stagger: 0.09, clearProps: "transform,opacity,visibility" }, 0.4)
        .add(() => { if (raiz) K.contar(dias, 0, DADOS.dias, { duracao: 1, atraso: 0 }); }, 0.6)
        .add(() => { if (raiz) movimentoContinuo(); }, 1);
    }

    // O aviãozinho da rota vai e volta; as duas nuvens do fundo andam bem devagar.
    function movimentoContinuo() {
      // só transform (x), nunca "left": o caminho tem a largura do trilho e o avião anda 88% dele
      const trilho = $(".nu-caminho");
      continuas.push(gsap.fromTo($(".nu-aviao-mini"), { x: 0 }, { x: () => trilho.clientWidth * 0.88, duration: 3.4, ease: "power1.inOut", repeat: -1, repeatDelay: 1.4, invalidateOnRefresh: true }));
      $$(".nu-nv").forEach((n, k) => {
        continuas.push(gsap.to(n, { xPercent: k ? -14 : 14, duration: 14 + k * 4, ease: "sine.inOut", yoyo: true, repeat: -1 }));
      });
    }

    /* ---------- 6. Canhoto ---------- */
    // O avião do canhoto é uma alça: arrasta até o fim para confirmar.
    // Teclado: Enter ou espaço confirma direto. Um toque comum só dá uma "cutucada" de dica.
    function medidasTrilho() {
      const trilho = $(".nu-trilho");
      const folga = parseFloat(getComputedStyle(trilho).paddingLeft) || 0;
      return Math.max(0, trilho.getBoundingClientRect().width - $("[data-alca]").getBoundingClientRect().width - folga * 2);
    }
    // Move a alça e o preenchimento (via --x) e apaga o texto de dica conforme avança.
    function posicionar(px) {
      $(".nu-trilho").style.setProperty("--x", px + "px");
      $(".nu-dica").style.opacity = String(Math.max(0, 1 - px / 90));
    }

    function ligarTrilho() {
      const alca = $("[data-alca]");
      let arr = null;
      alca.addEventListener("pointerdown", (e) => {
        if (estado.resp) return;
        if (voltaTween) { voltaTween.kill(); voltaTween = null; }
        arr = { id: e.pointerId, x0: e.clientX, max: medidasTrilho(), v: 0, moveu: false };
        try { alca.setPointerCapture(e.pointerId); } catch { /* sem captura: segue assim mesmo */ }
      });
      alca.addEventListener("pointermove", (e) => {
        if (!arr || e.pointerId !== arr.id) return;
        const dx = e.clientX - arr.x0;
        if (Math.abs(dx) > 4) arr.moveu = true;
        arr.v = Math.min(arr.max, Math.max(0, dx));
        posicionar(arr.v);
      });
      const soltar = (e) => {
        if (!arr || e.pointerId !== arr.id) return;
        const a = arr;
        arr = null;
        if (a.moveu) { foiArraste = true; timers.push(setTimeout(() => (foiArraste = false), 80)); }
        if (a.max > 10 && a.v / a.max >= AJ.limiar) { posicionar(a.max); confirmarEmbarque(); }
        else voltarTrilho(a.v);
      };
      alca.addEventListener("pointerup", soltar);
      alca.addEventListener("pointercancel", soltar);
    }

    // Anima o trilho de "de" até "para" (px).
    function moverTrilho(de, para, { duracao, ease, depoisFn } = {}) {
      if (voltaTween) { voltaTween.kill(); voltaTween = null; }
      if (K.semMov()) { posicionar(para); if (depoisFn) depoisFn(); return; }
      const o = { x: de };
      voltaTween = gsap.to(o, { x: para, duration: duracao, ease, onUpdate: () => posicionar(o.x), onComplete: () => { voltaTween = null; if (depoisFn) depoisFn(); } });
    }
    function voltarTrilho(de) {
      moverTrilho(de, 0, { duracao: 0.55, ease: "elastic.out(1, 0.6)" });
    }
    function dica() {
      moverTrilho(0, 26, { duracao: 0.25, ease: "power2.out", depoisFn: () => voltarTrilho(26) });
    }

    function lampada(situacao, texto) {
      $(".nu-lampada").dataset.estado = situacao;
      $("[data-status]").textContent = texto;
    }

    // Confirmar: o avião chega ao fim, o canhoto rasga, outro avião decola e a bagagem abre.
    function confirmarEmbarque() {
      if (estado.resp) return;
      estado.resp = "sim";
      moverTrilho(Number($(".nu-trilho").style.getPropertyValue("--x").replace("px", "")) || 0, medidasTrilho(), { duracao: 0.3, ease: "power2.out" });
      lampada("ok", "Confirmado");
      $(".nu-bilhete").classList.add("rasgado");
      rasgar();
      decolar();
      $("[data-aviso]").textContent = "Presença confirmada. Escolha a sua bagagem.";
      depois(K.semMov() ? 0 : 700, () => mostrar($(".nu-bagagem")));
    }

    function naoVou() {
      if (estado.resp) return;
      estado.resp = "nao";
      lampada("fora", "Aviso recebido");
      $(".nu-bilhete").classList.add("rasgado");
      K.fecharBloco($(".nu-canhoto"));
      $(".nu-pass").setAttribute("inert", "");
      resumo();
      mostrar($(".nu-fim"));
    }

    // O canhoto balança, rasga na ponta e cai.
    function rasgar() {
      const canhoto = $(".nu-canhoto");
      if (K.semMov()) { canhoto.hidden = true; return; }
      gsap.timeline()
        .to(canhoto, { rotation: 6, transformOrigin: "0% 0%", yPercent: 3, duration: 0.3, ease: "power2.in" }, 0.35)
        .to(canhoto, { rotation: 18, xPercent: 55, yPercent: 40, autoAlpha: 0, duration: 0.55, ease: "power2.in" })
        .add(() => { if (raiz) canhoto.hidden = true; });
    }

    // Um avião cruza a tela deixando bolinhas de fumaça.
    function decolar() {
      if (K.semMov() || !raiz) return;
      const fx = $(".nu-fx");
      const w = raiz.clientWidth;
      const h = raiz.clientHeight;
      const x0 = -w * 0.2, x1 = w * 1.15, y0 = h * 0.78, y1 = h * 0.08;
      const aviao = document.createElement("i");
      aviao.className = "nu-voa";
      aviao.innerHTML = AVIAO;
      fx.append(aviao);
      gsap.set(aviao, { x: x0, y: y0, rotation: 65 });
      gsap.to(aviao, { x: x1, y: y1, duration: AJ.voo, ease: "power2.in", onComplete: () => aviao.remove() });
      for (let k = 1; k <= AJ.nPufes; k++) {
        const t = k / (AJ.nPufes + 2);
        const p = document.createElement("i");
        p.className = "nu-puf";
        fx.append(p);
        gsap.set(p, { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, scale: 0, xPercent: -50, yPercent: -50 });
        // com "power2.in" o avião chega a t quando o tempo é voo * raiz(t)
        gsap.timeline({ delay: AJ.voo * Math.sqrt(t), onComplete: () => p.remove() })
          .to(p, { scale: gsap.utils.random(0.8, 1.5), duration: 0.35, ease: "power2.out" })
          .to(p, { autoAlpha: 0, y: "-=12", duration: 0.7, ease: "power1.in" }, 0.2);
      }
    }

    /* ---------- 7. Respostas ---------- */
    function mostrar(el) {
      K.abrirBloco(el);
      depois(K.semMov() ? 0 : 450, () => {
        $(".nu-pagina").scrollTo({ top: el.offsetTop - 12, behavior: K.semMov() ? "auto" : "smooth" });
      });
    }

    // Acompanhantes = passageiros. O número mostra você + acompanhantes.
    function passageiro(delta) {
      const novo = Math.min(MAX_ACOMPANHANTES, Math.max(0, estado.acomp + delta));
      if (novo === estado.acomp) return;
      const caixa = $(".nu-nomes");
      if (novo > estado.acomp) {
        const rotulo = document.createElement("label");
        const campo = document.createElement("input");
        campo.type = "text";
        campo.autocomplete = "off";
        campo.placeholder = `Nome do passageiro ${novo + 1}`;
        campo.setAttribute("aria-label", `Nome do acompanhante ${novo}`);
        rotulo.append(campo);
        caixa.append(rotulo);
        if (!K.semMov()) gsap.from(rotulo, { height: 0, autoAlpha: 0, duration: 0.35, ease: "power3.out", clearProps: "height,opacity,visibility" });
      } else {
        K.removerUltimo(caixa);
      }
      estado.acomp = novo;
      const numero = $(".nu-pass-n");
      numero.textContent = 1 + novo;
      if (!K.semMov()) gsap.fromTo(numero, { scale: 1.5 }, { scale: 1, duration: 0.45, ease: "back.out(3)" });
      $("[data-acomp='-1']").disabled = novo === 0;
      $("[data-acomp='1']").disabled = novo === MAX_ACOMPANHANTES;
    }

    function habilitarDespachar() {
      $("[data-despachar]").disabled = estado.presente === null && !estado.pix;
    }

    // Etiqueta de mala: escolher um presente (ou tirar a escolha).
    function etiqueta(botao) {
      const i = Number(botao.dataset.i);
      const marcar = estado.presente !== i;
      $$(".nu-etiqueta").forEach((b) => {
        const ligado = b === botao && marcar;
        b.setAttribute("aria-pressed", String(ligado));
        b.querySelector(".estado").textContent = b.disabled ? "Já escolhido" : ligado ? "Escolhido" : "Escolher";
      });
      estado.presente = marcar ? i : null;
      habilitarDespachar();
    }

    async function copiarPix(botao) {
      await K.copiar(DADOS.pix);
      if (!raiz) return; // fechou enquanto copiava
      const rotulo = botao.querySelector("b");
      rotulo.textContent = "Copiado";
      estado.pix = true;
      habilitarDespachar();
      depois(1800, () => { rotulo.textContent = "Copiar Pix"; });
    }

    // Despachar: tranca o que foi escolhido, mostra o resumo e o avião decola de novo.
    function despachar() {
      $(".nu-pass").setAttribute("inert", "");
      $(".nu-bagagem").setAttribute("inert", "");
      resumo();
      mostrar($(".nu-fim"));
      if (!estado.festejou) { estado.festejou = true; decolar(); }
    }

    function resumo() {
      const nao = estado.resp === "nao";
      $("[data-ok-titulo]").textContent = nao ? "Obrigado por avisar" : "Embarque confirmado!";
      const linhas = [];
      if (nao) {
        linhas.push("Vamos sentir a sua falta.");
      } else {
        linhas.push(estado.acomp ? `Você e mais ${estado.acomp}` : "Só você");
        if (estado.presente !== null) linhas.push(`Bagagem: ${DADOS.presentes[estado.presente][0]}`);
        else if (estado.pix) linhas.push("Contribuição por Pix");
      }
      $("[data-resumo]").replaceChildren(...linhas.map((t) => Object.assign(document.createElement("span"), { textContent: t })));
      K.contar($("[data-n-conf]"), PAINEL.confirmados, PAINEL.confirmados + (nao ? 0 : 1), { atraso: 0.8 });
      K.contar($("[data-n-pess]"), PAINEL.pessoas, PAINEL.pessoas + (nao ? 0 : 1 + estado.acomp), { atraso: 0.8 });
      $("[data-aviso]").textContent = nao ? "Aviso recebido." : "Embarque confirmado.";
    }

    function aoClicar(e) {
      const b = e.target.closest("button");
      if (!b || !raiz.contains(b)) return;
      if (b.matches("[data-acomp]")) passageiro(Number(b.dataset.acomp));
      else if (b.matches("[data-alca]")) {
        if (foiArraste) return;                       // o "clique" que vem depois de arrastar
        if (e.detail === 0) confirmarEmbarque();      // teclado
        else if (!estado.resp) dica();                // toque comum: só mostra como se faz
      }
      else if (b.matches("[data-nao]")) naoVou();
      else if (b.matches(".nu-etiqueta")) etiqueta(b);
      else if (b.matches("[data-pix]")) copiarPix(b);
      else if (b.matches("[data-despachar]")) despachar();
      else if (b.matches("[data-reiniciar]")) { parar(); iniciar(); }
    }
  }

  window.Modelos.nuvem = { nome: "Nuvem", montar };
})();
