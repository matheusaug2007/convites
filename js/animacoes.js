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
   4. Painel ............ cartão sobe, números contam e a lista entra (uma vez só)
   5. Preço ............. o valor conta de 0 até o preço (uma vez só)
   6. Contato ........... balão "digita" a mensagem; botão do WhatsApp pulsa (só na tela)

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
        scale: 0.6, autoAlpha: 0, transformOrigin: "50% 50%", ease: "power3.out", duration: 0.5, stagger: 0.06,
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

  /* ---------- 4. Painel ---------- */
  function painel() {
    const gatilho = { trigger: ".painel", start: "top 70%", once: true };
    gsap.from(".painel-card", { y: 50, autoAlpha: 0, duration: 0.9, ease: AJ.curva, scrollTrigger: gatilho });
    gsap.from(".painel-lista li", {
      x: -16, autoAlpha: 0, duration: 0.5, ease: AJ.curva, stagger: 0.12, delay: 0.3,
      scrollTrigger: gatilho,
    });

    const numeros = gsap.utils.toArray(".painel-numeros [data-contar]");
    const finais = numeros.map((el) => parseInt(el.dataset.contar, 10));
    numeros.forEach((el, i) => {
      const o = { v: 0 };
      el.textContent = "0";
      gsap.to(o, {
        v: finais[i], duration: 1.2, ease: "power2.out", snap: { v: 1 }, delay: 0.3,
        onUpdate: () => (el.textContent = o.v),
        scrollTrigger: gatilho,
      });
    });
    return () => numeros.forEach((el, i) => (el.textContent = finais[i]));
  }

  /* ---------- 5. Preço ---------- */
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

  /* ---------- 6. Contato ---------- */
  // Ao aparecer: as festas entram, a mensagem chega, a resposta "digita" e o botão fecha a conversa.
  function contato() {
    const enviada = document.getElementById("bolha");
    const resposta = document.getElementById("resposta");
    const botao = document.querySelector(".btn-whats");
    const opcoes = gsap.utils.toArray(".festa-op");
    if (!enviada || !resposta || !botao) return () => {};

    const pontos = resposta.querySelectorAll(".bolha-digitando i");
    const halo = botao.querySelector(".btn-whats-halo");
    const icone = botao.querySelector("svg");

    // Um único efeito contínuo: a onda (halo) saindo do botão, só enquanto a seção está na tela.
    // O ícone dá uma sacudida curta (2x) cada vez que o botão aparece, em vez de repetir para sempre.
    const onda = gsap.fromTo(halo, { scale: 1, opacity: 0.45 },
      { scale: 1.35, opacity: 0, duration: 1.6, ease: "power1.out", repeat: -1, repeatDelay: 0.3, paused: true });
    gsap.set(icone, { transformOrigin: "50% 50%" });
    const toque = gsap.timeline({ paused: true, repeat: 1, repeatDelay: 1.4 })
      .to(icone, { rotation: -16, duration: 0.09 })
      .to(icone, { rotation: 14, duration: 0.09 })
      .to(icone, { rotation: -10, duration: 0.09 })
      .to(icone, { rotation: 8, duration: 0.09 })
      .to(icone, { rotation: 0, duration: 0.12 });

    gsap.set([enviada, resposta, botao], { autoAlpha: 0, y: 14 });
    gsap.set(opcoes, { autoAlpha: 0, y: 10 });

    const entrada = gsap.timeline({
      scrollTrigger: { trigger: ".fechamento", start: "top 70%", once: true },
      onComplete: () => { onda.play(); toque.play(0); },
    })
      .to(opcoes, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out", stagger: 0.06, clearProps: "transform" })
      .to(enviada, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power3.out" }, 0.3)
      .to(resposta, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power3.out" }, "+=0.5")
      .add(() => resposta.classList.add("digitando"))
      .to(pontos, { y: -4, duration: 0.2, stagger: 0.1, repeat: 5, yoyo: true, ease: "sine.inOut" })
      .add(() => resposta.classList.remove("digitando"))
      .to(botao, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power3.out" }, "+=0.1");

    // Depois da entrada, pausa tudo que repete quando a seção sai da tela.
    ScrollTrigger.create({
      trigger: ".fechamento", start: "top bottom", end: "bottom top",
      onToggle: (st) => {
        if (!entrada.progress() || entrada.progress() < 1) return;
        if (st.isActive) { onda.play(); toque.restart(); }
        else { onda.pause(); toque.pause(); }
      },
    });

    // Trocou a festa: o texto da mensagem de exemplo troca com um fade curto.
    const trocou = (e) => {
      gsap.fromTo(e.detail.texto, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out", overwrite: true, clearProps: "transform" });
    };
    document.addEventListener("festa-escolhida", trocou);

    // Se a animação for desligada, volta tudo ao normal.
    return () => {
      document.removeEventListener("festa-escolhida", trocou);
      resposta.classList.remove("digitando");
      gsap.set([enviada, resposta, botao, ...opcoes], { clearProps: "all" });
    };
  }

  /* ---------- Ligar ---------- */
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    // Conexão lenta: se o GSAP chegou depois da página já estar à mostra (3 s),
    // pula a entrada para nada sumir e reaparecer.
    if (raiz.classList.contains("anim-pendente")) abertura();
    baloesFlutuando();
    carrossel();
    const desfazerPainel = painel();
    const desfazerPreco = preco();
    const desfazerContato = contato();
    return () => { desfazerPainel(); desfazerPreco(); desfazerContato(); };
  });

  liberar();
})();
