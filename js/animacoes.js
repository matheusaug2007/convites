/* =====================================================================
   ANIMAÇÕES
   Usa GSAP (gsap.com) com os plugins ScrollTrigger e Flip.

   Mapa do arquivo
   0. AJUSTES ........... tempos e curvas usados em tudo (mexa aqui primeiro)
   1. Abertura .......... topo, título, celular com o convite subindo, balões subindo
                          (o que acontece DENTRO do convite está em demo-animacoes.js)
   2. Balões flutuando .. balanço lento e contínuo; pausa fora da tela
   3. Galeria ........... modelos aparecem ao chegar na seção (uma vez só)
   4. Filtro ............ troca de festa: cards deslizam para o novo lugar
   5. Preço ............. o valor conta de 0 até o preço (uma vez só)
   6. Toque/mouse ....... celular inclina com o mouse; emblema da festa pula

   Regras
   - Quem ativou "reduzir movimento" no aparelho não vê nada animado:
     a página aparece pronta e o filtro troca na hora.
   - Se o GSAP não carregar, o site funciona igual, só sem animação.
   - O main.js chama window.animacoes.trocarFiltro(); o resto é daqui.
   ===================================================================== */
(() => {
  const raiz = document.documentElement;
  const liberar = () => raiz.classList.remove("anim-pendente");

  if (!window.gsap || !window.ScrollTrigger || !window.Flip) { liberar(); return; }
  gsap.registerPlugin(ScrollTrigger, Flip);

  /* ---------- 0. AJUSTES ---------- */
  const AJUSTES = {
    curva: "power3.out",          // entrada suave
    curvaForte: "power4.out",     // entrada com mais impulso
    curvaTroca: "power3.inOut",   // movimento de um lugar a outro
    curvaMola: "back.out(1.6)",   // passa um pouco e volta
    duracao: 0.9,
    intervalo: 0.1,               // atraso entre itens em sequência
  };

  const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
  const estado = { gatilhosGaleria: [] };

  /* ---------- 1. Abertura ---------- */
  function abertura() {
    const tl = gsap.timeline({ defaults: { ease: AJUSTES.curva, duration: AJUSTES.duracao } });

    tl.from(".topo", { autoAlpha: 0, y: -16, duration: 0.6 }, 0)
      // título sobe por dentro da linha (efeito de "revelar")
      .from(".abertura h1 .linha > span", {
        yPercent: 110, duration: 1.1, ease: AJUSTES.curvaForte, stagger: 0.12,
      }, 0.1)
      .from(".sub, .temas", { autoAlpha: 0, y: 18, stagger: AJUSTES.intervalo }, 0.5)
      // o celular com o convite sobe e se acomoda
      .from(".fone-demo", {
        y: 150, autoAlpha: 0, rotation: 4, duration: 1.1, ease: AJUSTES.curvaForte,
      }, 0.3)
      .from(".acoes", { autoAlpha: 0, y: 18 }, 0.9)
      // balões sobem por trás do celular
      .from(".balao", { y: 340, duration: 2, ease: "power2.out", stagger: 0.18 }, 0.4)
      .from(".balao", { autoAlpha: 0, duration: 0.6, ease: "none", stagger: 0.18 }, 0.4)
      .from(".confete path", {
        scale: 0, transformOrigin: "50% 50%", ease: AJUSTES.curvaMola, duration: 0.5, stagger: 0.06,
      }, 1.5);

    return tl;
  }

  /* ---------- 2. Balões flutuando ---------- */
  function baloesFlutuando() {
    const balancos = gsap.utils.toArray(".balao-flutua").map((balao, i) =>
      gsap.to(balao, {
        y: gsap.utils.random(-16, -9),
        rotation: i % 2 ? 2.5 : -2.5,
        transformOrigin: "50% 100%",      // gira pela ponta do barbante
        duration: gsap.utils.random(2.6, 3.6),
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        delay: i * 0.3,
      })
    );

    // Economiza bateria: só balança enquanto a abertura está na tela.
    ScrollTrigger.create({
      trigger: ".abertura",
      start: "top bottom",
      end: "bottom top",
      onToggle: (st) => balancos.forEach((t) => (st.isActive ? t.resume() : t.pause())),
    });
  }

  /* ---------- 3. Galeria ---------- */
  function galeria() {
    const cards = gsap.utils.toArray(".modelo");
    gsap.set(cards, { autoAlpha: 0, y: 48 });

    const revelar = (lote) =>
      gsap.to(lote, {
        autoAlpha: 1, y: 0, duration: 0.8, ease: AJUSTES.curva, stagger: 0.08, overwrite: true,
      });

    estado.gatilhosGaleria = ScrollTrigger.batch(cards, {
      start: "top 88%",
      once: true,
      onEnter: revelar,
      onLeave: revelar,   // se a página abrir já rolada para baixo
    });
  }

  // Antes de filtrar, garante que todos os cards estão visíveis.
  function revelarGaleriaInteira() {
    estado.gatilhosGaleria.forEach((g) => g.kill());
    estado.gatilhosGaleria = [];
    gsap.set(".modelo", { autoAlpha: 1, y: 0 });
  }

  /* ---------- 4. Filtro ---------- */
  function filtrar(aplicar, botao) {
    revelarGaleriaInteira();
    const cards = gsap.utils.toArray(".modelo");
    const antes = Flip.getState(cards);

    aplicar(); // main.js mostra/esconde os modelos

    Flip.from(antes, {
      duration: 0.65,
      ease: AJUSTES.curvaTroca,
      absolute: true,
      onEnter: (entrando) =>
        gsap.fromTo(entrando,
          { autoAlpha: 0, scale: 0.85, y: 30 },
          { autoAlpha: 1, scale: 1, y: 0, duration: 0.55, delay: 0.15, ease: AJUSTES.curvaMola, stagger: 0.05 }),
      onLeave: (saindo) =>
        gsap.to(saindo, { autoAlpha: 0, scale: 0.85, duration: 0.3, ease: "power2.in" }),
    });

    pularEmblema(botao);
  }

  /* ---------- 5. Preço ---------- */
  function preco() {
    const el = document.querySelector(".preco-num");
    if (!el) return () => {};
    const final = parseInt(el.textContent, 10);
    const contador = { valor: 0 };
    el.textContent = "0";

    gsap.to(contador, {
      valor: final,
      duration: 1.4,
      ease: "power2.out",
      snap: { valor: 1 },
      onUpdate: () => (el.textContent = contador.valor),
      scrollTrigger: { trigger: ".valor", start: "top 70%", once: true },
    });

    return () => (el.textContent = final); // volta o número se a animação for desligada
  }

  /* ---------- 6. Toque/mouse ---------- */
  function inclinarCelulares() {
    const limpezas = [...document.querySelectorAll(".modelo .fone")].map((fone) => {
      gsap.set(fone, { transformPerspective: 900 });
      const girarX = gsap.quickTo(fone, "rotationX", { duration: 0.5, ease: "power3" });
      const girarY = gsap.quickTo(fone, "rotationY", { duration: 0.5, ease: "power3" });
      const subir = gsap.quickTo(fone, "y", { duration: 0.5, ease: "power3" });

      const mover = (e) => {
        const r = fone.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;   // -0.5 a 0.5
        const y = (e.clientY - r.top) / r.height - 0.5;
        girarY(x * 14);
        girarX(-y * 10);
        subir(-8);
      };
      const soltar = () => { girarX(0); girarY(0); subir(0); };

      fone.addEventListener("pointermove", mover);
      fone.addEventListener("pointerleave", soltar);
      return () => {
        fone.removeEventListener("pointermove", mover);
        fone.removeEventListener("pointerleave", soltar);
      };
    });
    return () => limpezas.forEach((f) => f());
  }

  function pularEmblema(botao) {
    const emblema = botao && botao.querySelector(".nicho-emblema");
    if (!emblema) return;
    gsap.fromTo(emblema,
      { scale: 0.7, rotation: -12 },
      { scale: 1, rotation: 0, duration: 0.8, ease: "elastic.out(1, 0.45)", transformOrigin: "50% 60%" });
  }

  /* ---------- Ligar tudo ---------- */
  window.animacoes = {
    trocarFiltro(aplicar, botao) {
      if (semMovimento.matches) return aplicar();
      filtrar(aplicar, botao);
    },
  };

  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    // Conexão lenta: se o GSAP chegou depois da página já estar à mostra (3 s),
    // pula a entrada para nada sumir e reaparecer.
    if (raiz.classList.contains("anim-pendente")) abertura();
    baloesFlutuando();
    galeria();
    const desfazerPreco = preco();
    return () => desfazerPreco();
  });

  // Inclinação só onde existe mouse de verdade.
  mm.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () =>
    inclinarCelulares()
  );

  // Os estados iniciais já foram aplicados: pode mostrar a página.
  liberar();
})();
