/* =====================================================================
   CARROSSEL DE MODELOS + CONVITE ABERTO

   Mapa do arquivo
   0. AJUSTES ........... tempos, curvas e quanto os laterais encolhem
   1. Peças ............. elementos da página
   2. Medidas ........... largura do slide e posição de cada um
   3. Movimento ......... ir para um slide, estilo dos laterais (tamanho, giro)
   4. Deslizar .......... arrastar com o dedo ou o mouse
   5. Controles ......... setas, bolinhas, teclado, toque no celular
   6. Convite aberto .... abre por cima da página; "voltar" do celular fecha

   Sem GSAP ou com "reduzir movimento": tudo funciona, só que sem animar.
   ===================================================================== */
(() => {
  const raiz = document.getElementById("carrossel");
  if (!raiz) return;

  /* ---------- 0. AJUSTES ---------- */
  const AJ = {
    troca: 0.6,                 // duração da troca de slide
    curva: "power3.out",
    encolher: 0.14,             // quanto o slide do lado diminui (0.14 = 14%)
    apagar: 0.45,               // quanto o slide do lado fica mais claro
    girar: 4,                   // graus de giro dos laterais
    descer: 18,                 // px que os laterais descem
    limiarArraste: 0.2,         // fração do slide para trocar ao soltar
    velocidadeRapida: 0.5,      // px/ms: "tapinha" rápido também troca
    resistenciaBorda: 0.3,
  };

  /* ---------- 1. Peças ---------- */
  const janela = raiz.querySelector(".carrossel-janela");
  const pista = raiz.querySelector(".carrossel-pista");
  const slides = [...pista.children];
  const setaAnterior = raiz.querySelector(".anterior");
  const setaProxima = raiz.querySelector(".proxima");
  const caixaPontos = document.querySelector(".carrossel-pontos");
  const infoNome = document.getElementById("info-nome");
  const dicaGesto = document.getElementById("dica-gesto");
  const dica = document.querySelector(".modelos-dica");
  const aviso = document.getElementById("aviso-carrossel");

  const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)");
  const temGsap = !!window.gsap;
  const semMov = () => !temGsap || reduzir.matches;
  const modeloPronto = (slide) => !!(window.Modelos && window.Modelos[slide.dataset.modelo]);

  let indice = 0;
  let passo = 0;        // largura do slide + espaço
  let centro = 0;       // deslocamento que centraliza o slide 0
  let xAtual = 0;

  /* ---------- 2. Medidas ---------- */
  function medir() {
    const largura = slides[0].offsetWidth;
    const espaco = parseFloat(getComputedStyle(pista).columnGap) || 0;
    passo = largura + espaco;
    centro = (janela.clientWidth - largura) / 2;
  }
  const xDo = (i) => centro - i * passo;

  /* ---------- 3. Movimento ---------- */
  function posicionar(x) {
    xAtual = x;
    if (temGsap) gsap.set(pista, { x });
    else pista.style.transform = `translate3d(${x}px,0,0)`;
    estilizar();
  }

  // Cada slide fica menor, mais claro e girado conforme se afasta do centro.
  function estilizar() {
    slides.forEach((slide, i) => {
      const distancia = (xAtual + i * passo - centro) / passo;   // 0 = no centro
      const d = Math.min(Math.abs(distancia), 1.6);
      const estilo = {
        scale: 1 - d * AJ.encolher,
        opacity: 1 - d * AJ.apagar,
        rotation: distancia * AJ.girar,
        y: d * AJ.descer,
      };
      if (temGsap) gsap.set(slide, estilo);
      else slide.style.cssText = `transform:translateY(${estilo.y}px) rotate(${estilo.rotation}deg) scale(${estilo.scale});opacity:${estilo.opacity}`;
    });
  }

  let troca = null;   // animação da troca em andamento
  function pararTroca() {
    if (troca) { troca.kill(); troca = null; }
  }

  function irPara(alvo, instantaneo = false) {
    indice = Math.max(0, Math.min(slides.length - 1, alvo));
    const x = xDo(indice);
    pararTroca();
    if (instantaneo || semMov()) {
      posicionar(x);
    } else {
      const obj = { x: xAtual };
      troca = gsap.to(obj, {
        x, duration: AJ.troca, ease: AJ.curva,
        onUpdate: () => posicionar(obj.x),
        onComplete: () => (troca = null),
      });
    }
    atualizarInfo(!instantaneo);
  }

  // Nome, festa e bolinhas do slide do centro. O convite abre tocando no celular do meio.
  function atualizarInfo(animar) {
    const slide = slides[indice];
    infoNome.textContent = slide.dataset.festa;   // um nome só: o tipo de festa
    const mudouGesto = dicaGesto && dicaGesto.textContent !== slide.dataset.gesto;
    if (dicaGesto) dicaGesto.textContent = slide.dataset.gesto;   // a dica fala o gesto deste convite
    if (dica && slide.dataset.cor) dica.style.setProperty("--dica-cor", slide.dataset.cor);   // ...na cor dele
    aviso.textContent = `Modelo ${indice + 1} de ${slides.length}: ${slide.dataset.festa}`;

    slides.forEach((s, i) => {
      const ativo = i === indice;
      s.setAttribute("aria-hidden", String(!ativo));
      s.classList.toggle("ativo", ativo);
      // o celular do meio é o "botão" de abrir (também pelo teclado)
      const podeAbrir = ativo && modeloPronto(s);
      if (podeAbrir) { s.tabIndex = 0; s.setAttribute("role", "button"); s.setAttribute("aria-label", `Abrir o convite de ${s.dataset.festa}`); }
      else { s.removeAttribute("tabindex"); s.removeAttribute("role"); s.removeAttribute("aria-label"); }
    });
    caixaPontos.querySelectorAll(".ponto").forEach((p, i) => p.setAttribute("aria-current", String(i === indice)));
    setaAnterior.disabled = indice === 0;
    setaProxima.disabled = indice === slides.length - 1;

    if (animar && !semMov()) {
      const alvos = mudouGesto ? [dicaGesto, infoNome] : [infoNome];
      gsap.fromTo(alvos, { y: 8, autoAlpha: 0, filter: "blur(4px)" }, { y: 0, autoAlpha: 1, filter: "blur(0px)", duration: 0.3, stagger: 0.04, ease: "power2.out", overwrite: true, clearProps: "filter" });
    }
  }

  /* ---------- 4. Deslizar ---------- */
  let toque = null;
  let acabouDeArrastar = false;

  janela.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    toque = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), x0: xAtual, arrastando: false };
  });

  janela.addEventListener("pointermove", (e) => {
    if (!toque || e.pointerId !== toque.id) return;
    const dx = e.clientX - toque.x;
    const dy = e.clientY - toque.y;
    if (!toque.arrastando) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { toque = null; return; } // era rolagem da página
      if (Math.abs(dx) < 10) return;
      toque.arrastando = true;
      janela.setPointerCapture(e.pointerId);
      janela.classList.add("arrastando");
      pararTroca();
    }
    const min = xDo(slides.length - 1);
    const max = xDo(0);
    let x = toque.x0 + dx;
    if (x > max) x = max + (x - max) * AJ.resistenciaBorda;
    if (x < min) x = min + (x - min) * AJ.resistenciaBorda;
    posicionar(x);
  });

  function soltar(e) {
    if (!toque || e.pointerId !== toque.id) return;
    const t = toque;
    toque = null;
    if (!t.arrastando) return;
    janela.classList.remove("arrastando");
    acabouDeArrastar = true;
    setTimeout(() => (acabouDeArrastar = false), 60);

    const dx = e.clientX - t.x;
    const velocidade = dx / Math.max(1, performance.now() - t.t);
    let alvo = Math.round((centro - xAtual) / passo);       // o mais perto do centro
    if (alvo === indice) {
      if (dx < -passo * AJ.limiarArraste || (dx < -30 && velocidade < -AJ.velocidadeRapida)) alvo++;
      else if (dx > passo * AJ.limiarArraste || (dx > 30 && velocidade > AJ.velocidadeRapida)) alvo--;
    }
    irPara(alvo);
  }
  janela.addEventListener("pointerup", soltar);
  janela.addEventListener("pointercancel", soltar);

  /* ---------- 5. Controles ---------- */
  // Toque num slide: se está no centro, abre; se está do lado, traz para o centro.
  janela.addEventListener("click", (e) => {
    if (acabouDeArrastar) return;
    const slide = e.target.closest(".slide");
    if (!slide) return;
    const i = slides.indexOf(slide);
    if (i === indice) abrir();
    else irPara(i);
  });

  setaAnterior.addEventListener("click", () => irPara(indice - 1));
  setaProxima.addEventListener("click", () => irPara(indice + 1));
  pista.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target === slides[indice] && modeloPronto(e.target)) { e.preventDefault(); abrir(); }
  });

  slides.forEach((slide, i) => {
    const ponto = document.createElement("button");
    ponto.type = "button";
    ponto.className = "ponto";
    ponto.setAttribute("aria-label", `${slide.dataset.nome}, ${slide.dataset.festa}`);
    ponto.innerHTML = "<i></i>";
    ponto.addEventListener("click", () => irPara(i));
    caixaPontos.append(ponto);
  });

  raiz.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); irPara(indice - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); irPara(indice + 1); }
  });

  new ResizeObserver(() => { medir(); irPara(indice, true); }).observe(janela);
  medir();
  irPara(0, true);

  /* ---------- 6. Convite aberto ---------- */
  const sobre = document.getElementById("sobreposicao");
  const tela = document.getElementById("sobre-tela");
  const fone = sobre.querySelector(".sobre-fone");
  const fundo = sobre.querySelector(".sobre-fundo");
  const fechar = sobre.querySelector(".sobre-fechar");
  const modoBox = document.getElementById("sobre-modo");   // chave Rolar | Passo a passo
  let aberto = null;              // { destruir, mudarModo? } do modelo montado
  let entrouNoHistorico = false;  // para o "voltar" do celular fechar o convite
  let focoAntes = null;

  function abrir() {
    const slide = slides[indice];
    if (aberto || !modeloPronto(slide)) return;
    focoAntes = document.activeElement;
    sobre.setAttribute("aria-label", `Convite de exemplo: ${slide.dataset.festa}`);
    sobre.hidden = false;
    document.documentElement.classList.add("travado");
    aberto = window.Modelos[slide.dataset.modelo].montar(tela);

    // A chave só aparece se o modelo sabe rolar e passar. Todo modelo abre em "rolar".
    const temModo = typeof aberto.mudarModo === "function";
    modoBox.hidden = !temModo;
    modoBox.querySelectorAll(".modo-opc").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.modo === "rolar")));

    try {
      history.pushState({ convite: slide.dataset.modelo }, "");
      entrouNoHistorico = true;
    } catch { entrouNoHistorico = false; }

    fechar.focus({ preventScroll: true });
    if (!semMov()) {
      gsap.fromTo(fundo, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
      gsap.fromTo(fone, { y: 60, scale: 0.9, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.55, ease: "back.out(1.5)" });
      gsap.fromTo(fechar, { scale: 0.85, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.3, delay: 0.3, ease: "power3.out" });
      if (temModo) gsap.fromTo(modoBox, { scale: 0.8, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4, delay: 0.25, ease: "back.out(1.8)" });
    }
  }

  modoBox.addEventListener("click", (e) => {
    const b = e.target.closest(".modo-opc");
    if (!b || !aberto || typeof aberto.mudarModo !== "function") return;
    modoBox.querySelectorAll(".modo-opc").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    aberto.mudarModo(b.dataset.modo);
  });

  function fecharAgora() {
    if (!aberto) return;
    const terminar = () => {
      if (!aberto) return;
      aberto.destruir();
      aberto = null;
      sobre.hidden = true;
      modoBox.hidden = true;
      document.documentElement.classList.remove("travado");
      if (temGsap) gsap.set([fundo, fone, fechar, modoBox], { clearProps: "all" });
      if (focoAntes && focoAntes.focus) focoAntes.focus({ preventScroll: true });
    };
    if (semMov()) { terminar(); return; }
    gsap.timeline({ onComplete: terminar })
      .to(fone, { y: 50, scale: 0.92, autoAlpha: 0, duration: 0.28, ease: "power2.in" })
      .to([fundo, fechar, modoBox], { autoAlpha: 0, duration: 0.22 }, "<0.06");
  }

  // Fechar pelo X, pelo fundo ou pelo Esc volta uma página no histórico;
  // o "popstate" abaixo é quem fecha de fato (assim o "voltar" do celular também fecha).
  function pedirFechar() {
    if (entrouNoHistorico) { entrouNoHistorico = false; history.back(); }
    else fecharAgora();
  }
  window.addEventListener("popstate", () => {
    if (!aberto) return;
    entrouNoHistorico = false;
    fecharAgora();
  });

  sobre.addEventListener("click", (e) => { if (e.target.closest("[data-fechar]")) pedirFechar(); });

  // Teclado: Esc fecha; Tab não sai do convite aberto.
  sobre.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); pedirFechar(); return; }
    if (e.key !== "Tab") return;
    const focaveis = [...sobre.querySelectorAll("button:not([disabled]), a[href], input, [tabindex]:not([tabindex='-1'])")]
      .filter((el) => el.offsetParent !== null);
    if (!focaveis.length) return;
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
  });
})();
