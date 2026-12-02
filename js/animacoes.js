/* =====================================================================
   ANIMAÇÕES DA PÁGINA
   Usa GSAP (gsap.com) com ScrollTrigger.
   O que acontece dentro dos convites fica em js/modelos/<modelo>.js;
   o movimento do carrossel fica em js/carrossel.js.

   Mapa do arquivo
   0. AJUSTES ........... tempos e curvas (mexa aqui primeiro)
   1. Abertura .......... topo, título, botões, balões subindo
   2. Balões flutuando .. balanço lento; pausa fora da tela
   3. Carrossel ......... celulares sobem ao chegar na seção (uma vez só)
   4. Preço ............. o valor conta de 0 até o preço (uma vez só)

   Quem ativou "reduzir movimento" no aparelho vê a página pronta, sem animar.
   Se o GSAP não carregar, o site funciona igual.
   ===================================================================== */
(() => {
  const raiz = document.documentElement;
  const liberar = () => raiz.classList.remove("anim-pendente");

  if (!window.gsap || !window.ScrollTrigger) { liberar(); return; }
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- 0. AJUSTES ---------- */
  const AJ = {
    curva: "power3.out",
    curvaForte: "power4.out",
    mola: "back.out(1.6)",
    duracao: 0.9,
    intervalo: 0.1,
  };

  /* ---------- 1. Abertura ---------- */
  function abertura() {
    gsap.timeline({ defaults: { ease: AJ.curva, duration: AJ.duracao } })
      .from(".topo", { autoAlpha: 0, y: -16, duration: 0.6 }, 0)
      // título sobe por dentro da linha
      .from(".abertura h1 .linha > span", { yPercent: 110, duration: 1.1, ease: AJ.curvaForte, stagger: 0.12 }, 0.1)
      .from(".sub, .acoes", { autoAlpha: 0, y: 18, stagger: AJ.intervalo }, 0.55)
      // balões sobem
      .from(".balao", { y: 340, duration: 2, ease: "power2.out", stagger: 0.18 }, 0.3)
      .from(".balao", { autoAlpha: 0, duration: 0.6, ease: "none", stagger: 0.18 }, 0.3)
      .from(".abertura-arte .confete path", {
        scale: 0, transformOrigin: "50% 50%", ease: AJ.mola, duration: 0.5, stagger: 0.06,
      }, 1.4);
  }

  /* ---------- 2. Balões flutuando ---------- */
  function baloesFlutuando() {
    const balancos = gsap.utils.toArray(".balao-flutua").map((balao, i) =>
      gsap.to(balao, {
        y: gsap.utils.random(-16, -9),
        rotation: i % 2 ? 2.5 : -2.5,
        transformOrigin: "50% 100%",      // gira pela ponta do barbante
        duration: gsap.utils.random(2.6, 3.6),
        ease: "sine.inOut", yoyo: true, repeat: -1, delay: i * 0.3,
      })
    );
    ScrollTrigger.create({
      trigger: ".abertura", start: "top bottom", end: "bottom top",
      onToggle: (st) => balancos.forEach((t) => (st.isActive ? t.resume() : t.pause())),
    });
  }

  /* ---------- 3. Carrossel ---------- */
  // Anima .slide-fone (dentro do slide) para não brigar com o carrossel, que move o .slide.
  function carrossel() {
    gsap.from(".slide-fone", {
      y: 90, autoAlpha: 0, duration: 0.9, ease: AJ.mola, stagger: 0.08,
      scrollTrigger: { trigger: ".carrossel", start: "top 85%", once: true },
    });
    gsap.from(".carrossel-info, .carrossel-pontos", {
      y: 20, autoAlpha: 0, duration: 0.6, ease: AJ.curva, delay: 0.25,
      scrollTrigger: { trigger: ".carrossel", start: "top 85%", once: true },
    });
  }

  /* ---------- 4. Preço ---------- */
  function preco() {
    const el = document.querySelector(".preco-num");
    if (!el) return () => {};
    const final = parseInt(el.textContent, 10);
    const contador = { valor: 0 };
    el.textContent = "0";
    gsap.to(contador, {
      valor: final, duration: 1.4, ease: "power2.out", snap: { valor: 1 },
      onUpdate: () => (el.textContent = contador.valor),
      scrollTrigger: { trigger: ".valor", start: "top 70%", once: true },
    });
    return () => (el.textContent = final);
  }

  /* ---------- Ligar ---------- */
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    // Conexão lenta: se o GSAP chegou depois da página já estar à mostra (3 s),
    // pula a entrada para nada sumir e reaparecer.
    if (raiz.classList.contains("anim-pendente")) abertura();
    baloesFlutuando();
    carrossel();
    const desfazerPreco = preco();
    return () => desfazerPreco();
  });

  liberar();
})();
