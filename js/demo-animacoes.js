/* =====================================================================
   ANIMAÇÕES DO CONVITE DE EXEMPLO  (window.demoAnim)
   Só movimento. As regras do convite (o que cada botão faz) ficam em demo.js,
   que chama as funções daqui.

   Mapa
   0. AJUSTES ........... tempos e curvas (mexa aqui primeiro)
   1. Base .............. detecção de GSAP e de "reduzir movimento"
   2. Trilho ............ troca de tela por botão, barrinha ou deslize do dedo
   3. Entrada dos itens . itens de cada tela aparecem em sequência
   4. Parallax .......... títulos andam um pouco mais devagar que a tela
   5. Pequenos gestos ... toque nos botões, abrir/fechar blocos, "pop"
   6. Final ............. check desenhado, contadores, confete
   7. Tema .............. celular vira ao trocar a festa
   8. Dicas ............. anel no botão, rolagem até o celular, itens flutuando

   Regras
   - Com "reduzir movimento" ligado (ou sem GSAP), tudo acontece na hora.
   - Feito para celular: só transform e opacity, duração curta, pouco confete.
   ===================================================================== */
(() => {
  /* ---------- 0. AJUSTES ---------- */
  const AJ = {
    curva: "power3.out",
    curvaTroca: "power3.inOut",
    mola: "back.out(1.7)",
    troca: 0.55,            // duração da troca de tela
    entrada: 0.55,          // duração da entrada de cada item
    intervalo: 0.07,        // atraso entre itens
    limiarArraste: 0.18,    // fração da largura que o dedo precisa andar para trocar
    velocidadeRapida: 0.5,  // px/ms: um "tapinha" rápido também troca
    resistenciaBorda: 0.3,  // quanto a tela "estica" no começo e no fim (0 a 1)
    confete: { celular: 34, desktop: 56 },
    cores: ["#ff5a4d", "#2b3cff", "#ffd84a", "#ffffff", "#2f5d34", "#ff8ab0"],
  };

  /* ---------- 1. Base ---------- */
  const temGsap = !!window.gsap;
  const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
  const semMov = () => !temGsap || reduzirMovimento.matches;
  const limitar = (min, max, v) => Math.min(max, Math.max(min, v));
  const A = {};
  let P = null;           // estado do trilho
  let parallaxItens = []; // [{ i, definir, fator }]

  /* ---------- 2. Trilho ---------- */
  A.iniciarPager = (cfg) => {
    P = { ...cfg, indice: 0, largura: cfg.janela.offsetWidth };
    P.telas.forEach((tela, k) => {
      tela.dataset.itens = "visiveis";
      if (k > 0) esconder(tela);
    });

    if (!temGsap) return;
    gsap.set(P.trilho, { x: 0, force3D: true });

    parallaxItens = P.telas.flatMap((tela, i) =>
      [...tela.querySelectorAll("[data-px]")].map((el) => ({
        i,
        fator: parseFloat(el.dataset.px) || 0,
        definir: gsap.quickSetter(el, "x", "px"),
      }))
    );

    ligarDeslize();
    new ResizeObserver(() => {
      P.largura = P.janela.offsetWidth;
      gsap.set(P.trilho, { x: -P.indice * P.largura });
      parallax();
    }).observe(P.janela);
  };

  A.irPara = (alvo, instantaneo = false) => {
    if (!P) return;
    const i = limitar(0, P.limite(), alvo);
    const anterior = P.indice;
    P.indice = i;
    const x = -i * P.largura;
    const tela = P.telas[i];

    if (!temGsap) {
      P.trilho.style.transform = `translate3d(${x}px,0,0)`;
    } else if (instantaneo || semMov()) {
      gsap.killTweensOf(P.trilho);
      gsap.set(P.trilho, { x });
      parallax();
      revelar(tela);
      P.telas.forEach((t, k) => k !== i && esconder(t));
    } else {
      gsap.to(P.trilho, {
        x, duration: AJ.troca, ease: AJ.curvaTroca, overwrite: true, force3D: true,
        onUpdate: parallax,
        onComplete: () => P.telas.forEach((t, k) => k !== i && esconder(t)),
      });
      entrar(tela);
    }
    P.aoMudar(i, anterior);
  };

  // Chame quando o limite de telas liberadas mudar (ex.: depois de concluir).
  A.atualizarLimite = () => {};

  function ligarDeslize() {
    const { janela, trilho } = P;
    let toque = null;
    let acabouDeArrastar = false;

    janela.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (e.target.closest("input, textarea, select")) return;
      toque = {
        id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(),
        x0: gsap.getProperty(trilho, "x"), arrastando: false,
      };
    });

    janela.addEventListener("pointermove", (e) => {
      if (!toque || e.pointerId !== toque.id) return;
      const dx = e.clientX - toque.x;
      const dy = e.clientY - toque.y;

      if (!toque.arrastando) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { toque = null; return; } // era rolagem
        if (Math.abs(dx) < 10) return;
        toque.arrastando = true;
        janela.setPointerCapture(e.pointerId);
        janela.classList.add("arrastando");
        gsap.killTweensOf(trilho);
        A.dicaOff();
        // vizinhas já aparecem inteiras, sem esperar a animação de entrada
        [P.indice - 1, P.indice + 1].forEach((k) => P.telas[k] && revelar(P.telas[k]));
      }

      const min = -P.limite() * P.largura;
      let x = toque.x0 + dx;
      if (x > 0) x *= AJ.resistenciaBorda;
      if (x < min) x = min + (x - min) * AJ.resistenciaBorda;
      gsap.set(trilho, { x });
      parallax();
    });

    const soltar = (e) => {
      if (!toque || e.pointerId !== toque.id) return;
      const t = toque;
      toque = null;
      if (!t.arrastando) return;
      janela.classList.remove("arrastando");
      acabouDeArrastar = true;
      setTimeout(() => (acabouDeArrastar = false), 60);

      const dx = e.clientX - t.x;
      const velocidade = dx / Math.max(1, performance.now() - t.t);
      let alvo = P.indice;
      if (dx < -P.largura * AJ.limiarArraste || (dx < -30 && velocidade < -AJ.velocidadeRapida)) alvo++;
      else if (dx > P.largura * AJ.limiarArraste || (dx > 30 && velocidade > AJ.velocidadeRapida)) alvo--;
      A.irPara(alvo);
    };
    janela.addEventListener("pointerup", soltar);
    janela.addEventListener("pointercancel", soltar);

    // depois de arrastar, o "clique" que o navegador gera não deve acionar botões
    janela.addEventListener("click", (e) => {
      if (acabouDeArrastar) { e.stopPropagation(); e.preventDefault(); }
    }, true);
  }

  /* ---------- 3. Entrada dos itens ---------- */
  const itensDe = (tela) => tela.querySelectorAll("[data-in]");

  function esconder(tela) {
    if (semMov() || tela.dataset.itens === "ocultos") return;
    tela.dataset.itens = "ocultos";
    gsap.killTweensOf(itensDe(tela));
    gsap.set(itensDe(tela), { autoAlpha: 0, y: 20 });
  }
  function revelar(tela) {
    if (tela.dataset.itens !== "ocultos") return;
    tela.dataset.itens = "visiveis";
    gsap.killTweensOf(itensDe(tela));
    gsap.set(itensDe(tela), { autoAlpha: 1, y: 0 });
  }
  function entrar(tela, atraso = 0.14) {
    if (tela.dataset.itens !== "ocultos") return;
    tela.dataset.itens = "visiveis";
    gsap.to(itensDe(tela), {
      autoAlpha: 1, y: 0, duration: AJ.entrada, ease: AJ.curva,
      stagger: AJ.intervalo, delay: atraso, overwrite: "auto",
    });
  }

  /* ---------- 4. Parallax ---------- */
  function parallax() {
    if (!P) return;
    const x = gsap.getProperty(P.trilho, "x");
    parallaxItens.forEach((o) => o.definir((o.i * P.largura + x) * o.fator));
  }

  /* ---------- 5. Pequenos gestos ---------- */
  // Botões afundam ao toque e voltam com mola.
  function ligarToque(raiz) {
    const alvo = (e) => e.target.closest(".cv-btn, .cv-opc, .cv-chip, .cv-presente, .cv-pix-btn, .cv-step, .cv-refazer");
    let atual = null;
    const soltar = () => {
      if (!atual) return;
      gsap.to(atual, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.5)", overwrite: "auto" });
      atual = null;
    };
    raiz.addEventListener("pointerdown", (e) => {
      const el = alvo(e);
      if (!el || el.disabled || semMov()) return;
      atual = el;
      gsap.to(el, { scale: 0.95, duration: 0.12, ease: "power2.out", overwrite: "auto" });
    });
    raiz.addEventListener("pointerup", soltar);
    raiz.addEventListener("pointercancel", soltar);
    raiz.addEventListener("pointerleave", soltar);
  }

  // Bloco que abre e fecha (altura animada).
  A.mostrar = (el) => {
    el.hidden = false;
    if (semMov()) return;
    gsap.fromTo(el, { height: 0, autoAlpha: 0 },
      { height: "auto", autoAlpha: 1, duration: 0.45, ease: AJ.curva, clearProps: "height,visibility,opacity" });
  };
  A.esconder = (el) => {
    if (semMov()) { el.hidden = true; return; }
    gsap.to(el, {
      height: 0, autoAlpha: 0, duration: 0.3, ease: "power2.in",
      onComplete: () => { el.hidden = true; gsap.set(el, { clearProps: "all" }); },
    });
  };
  A.entrarLinha = (el) => {
    if (semMov()) return;
    gsap.from(el, { height: 0, autoAlpha: 0, duration: 0.35, ease: AJ.curva, clearProps: "height,visibility,opacity" });
  };
  A.sairLinha = (el, depois) => {
    if (semMov()) { depois(); return; }
    gsap.to(el, { height: 0, autoAlpha: 0, duration: 0.25, ease: "power2.in", onComplete: depois });
  };
  A.pop = (el) => {
    if (semMov()) return;
    gsap.fromTo(el, { scale: 0.94 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)", overwrite: "auto" });
  };

  /* ---------- 6. Final ---------- */
  A.desenharCheck = (svg) => {
    if (semMov()) return;
    gsap.fromTo(svg.querySelector("circle"), { scale: 0, transformOrigin: "50% 50%" },
      { scale: 1, duration: 0.5, delay: 0.2, ease: AJ.mola });
    gsap.fromTo(svg.querySelector("path"), { strokeDashoffset: 1 },
      { strokeDashoffset: 0, duration: 0.5, delay: 0.55, ease: "power2.out" });
  };

  A.contar = (el, de, para, atraso = 0.5) => {
    if (semMov() || de === para) { el.textContent = para; return; }
    const o = { v: de };
    el.textContent = de;
    gsap.to(o, {
      v: para, duration: 0.9, delay: atraso, ease: "power2.out", snap: { v: 1 },
      onUpdate: () => (el.textContent = o.v),
    });
  };

  A.confete = () => {
    if (semMov()) return;
    const area = document.querySelector(".cv-confete");
    const n = window.innerWidth <= 640 ? AJ.confete.celular : AJ.confete.desktop;
    const pecas = Array.from({ length: n }, (_, k) => {
      const p = document.createElement("i");
      p.className = "peca";
      p.style.background = AJ.cores[k % AJ.cores.length];
      area.append(p);
      return p;
    });
    gsap.set(pecas, {
      xPercent: -50, yPercent: -50,
      rotation: () => gsap.utils.random(0, 360),
      scale: () => gsap.utils.random(0.7, 1.25),
    });
    pecas.forEach((p, k) => {
      gsap.timeline({ delay: 0.25 + k * 0.006 })
        .to(p, { // sobe e abre
          x: gsap.utils.random(-150, 150), y: gsap.utils.random(-220, -70),
          rotation: "+=random(-400,400)", duration: 0.65, ease: "power2.out", force3D: true,
        })
        .to(p, { // cai e some
          y: "+=480", x: "+=random(-50,50)", rotation: "+=random(-300,300)", autoAlpha: 0,
          duration: gsap.utils.random(1.1, 1.7), ease: "power1.in",
        });
    });
    gsap.delayedCall(4, () => pecas.forEach((p) => p.remove())); // limpa o que sobrou
  };

  /* ---------- 7. Tema ---------- */
  // O celular vira de lado; no meio da virada o conteúdo troca.
  A.virarTema = (trocar) => {
    if (semMov()) { trocar(); return; }
    const fone = document.querySelector(".fone-demo");
    gsap.timeline()
      .to(fone, { rotationY: 90, transformPerspective: 1100, duration: 0.28, ease: "power2.in", overwrite: "auto" })
      .add(trocar)
      .fromTo(fone, { rotationY: -90 }, { rotationY: 0, duration: 0.55, ease: "back.out(1.3)" })
      .set(fone, { clearProps: "transform" });
  };

  /* ---------- 8. Dicas ---------- */
  let anel = null;
  A.dica = () => {
    if (semMov()) return;
    const el = document.querySelector(".cv-capa .cv-toque");
    if (!el) return;
    anel = gsap.timeline({ repeat: -1, repeatDelay: 0.6 })
      .fromTo(el, { scale: 0.5, autoAlpha: 0.9 }, { scale: 1.7, autoAlpha: 0, duration: 1, ease: "power1.out" });
    gsap.fromTo("#demo-dica", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, delay: 1.4 });
  };
  A.dicaOff = () => {
    if (!anel) return;
    anel.kill();
    anel = null;
    gsap.to(".cv-toque", { autoAlpha: 0, duration: 0.2 });
    gsap.to("#demo-dica", { autoAlpha: 0, duration: 0.3 });
  };

  // Traz o celular inteiro para a tela na primeira vez que a pessoa mexe.
  A.focarDemo = () => {
    const alvo = document.querySelector(".demo");
    if (!alvo) return;
    const r = alvo.getBoundingClientRect();
    if (r.top >= 8 && r.bottom <= window.innerHeight - 8) return;
    const topo = window.scrollY + r.top - Math.max(8, (window.innerHeight - r.height) / 2);
    window.scrollTo({ top: Math.max(0, topo), behavior: semMov() ? "auto" : "smooth" });
  };

  // Folhas, nuvens e balões da capa balançam devagar, só enquanto aparecem.
  function flutuar() {
    if (semMov()) return;
    const balancos = [...document.querySelectorAll(".cv-flutua")].map((el, k) =>
      gsap.to(el, {
        y: "random(-2.4,-1)", rotation: "random(-3,3)", transformOrigin: "50% 50%",
        duration: "random(2.4,3.6)", ease: "sine.inOut", yoyo: true, repeat: -1, delay: k * 0.25,
      })
    );
    if (window.ScrollTrigger) {
      ScrollTrigger.create({
        trigger: ".demo", start: "top bottom", end: "bottom top",
        onToggle: (st) => balancos.forEach((t) => (st.isActive ? t.resume() : t.pause())),
      });
    }
  }

  /* ---------- Ligar ---------- */
  if (temGsap) {
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    const cv = document.getElementById("cv");
    if (cv) { ligarToque(cv); flutuar(); }
  }

  window.demoAnim = A;
})();
