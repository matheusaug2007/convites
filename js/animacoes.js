/* =====================================================================
   ANIMAÇÕES DA PÁGINA
   Usa GSAP (gsap.com) com ScrollTrigger.
   O que acontece dentro dos convites fica em js/modelos/<modelo>.js;
   o movimento do carrossel fica em js/carrossel.js.

   Mapa do arquivo
   0. AJUSTES ........... tempos e curvas (mexa aqui primeiro)
   1. Abertura .......... título, traço coral, o cartão do convite pousando, o fio aparecendo
   2. (os balões da abertura saíram: agora é o cartão do convite)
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
      // título sobe por dentro da linha
      .from(".abertura h1 .linha > span", { yPercent: 110, duration: 1.1, ease: AJ.curvaForte, stagger: 0.12 }, 0.1)
      .from(".abertura-traco", { scaleX: 0, transformOrigin: "0 50%", duration: 0.7 }, 0.6)
      // o convite chega reto e pousa inclinado
      .from(".cartao", { y: 60, rotation: 4, autoAlpha: 0, duration: 1.1, ease: AJ.curvaForte }, 0.35)
      // o fio coral se desenha por trás
      .from(".abertura-fio", { autoAlpha: 0, duration: 1.4, ease: "power1.out" }, 0.6);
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
    gsap.from(".painel-fone", { y: 50, autoAlpha: 0, duration: 0.9, ease: AJ.curva, scrollTrigger: gatilho });
    gsap.from(".painel-lista li", {
      x: -16, autoAlpha: 0, duration: 0.5, ease: AJ.curva, stagger: 0.12, delay: 0.3,
      scrollTrigger: gatilho,
    });

    // "18 de 24": o número conta e a barra enche (só transform, sem mexer no layout)
    const el = document.querySelector(".painel-frase [data-contar]");
    const barra = document.querySelector(".painel-barra i");
    const final = el ? parseInt(el.dataset.contar, 10) : 0;
    if (el) {
      const o = { v: 0 };
      el.textContent = "0";
      gsap.to(o, {
        v: final, duration: 1.2, ease: "power2.out", snap: { v: 1 }, delay: 0.3,
        onUpdate: () => (el.textContent = o.v),
        scrollTrigger: gatilho,
      });
    }
    if (barra) gsap.from(barra, { scaleX: 0, duration: 1.2, ease: "power3.out", delay: 0.3, scrollTrigger: gatilho });

    // Depois de entrar, chegam 3 respostas novas: o aviso desce no topo do celular (como a notificação
    // do ntfy) e a resposta entra no topo da lista. Para em 3, para não parecer um contador sem fim.
    const aviso = document.querySelector(".pf-aviso");
    const textoAviso = aviso && aviso.querySelector("[data-aviso]");
    const lista = document.querySelector(".painel-lista");
    const CHEGAM = [["Caio", "vai com mais 1", "#f2a900"], ["Lia", "confirmou", "#8a5cf6"], ["Bruno", "confirmou", "#2b3cff"]];
    let total = final;
    let chegadas = null;
    function chegar([nome, oque, cor]) {
      textoAviso.textContent = `${nome} ${oque === "confirmou" ? "confirmou presença" : oque}`;
      gsap.timeline()
        .fromTo(aviso, { yPercent: -150, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.55, ease: AJ.curva })
        .to(aviso, { yPercent: -150, autoAlpha: 0, duration: 0.45, ease: "power2.in" }, 2.4);
      lista.querySelectorAll(".pf-h.nova").forEach((h) => { h.classList.remove("nova"); h.textContent = "há 1 min"; });
      lista.insertAdjacentHTML("afterbegin",
        `<li><i class="pf-av" style="--c:${cor}">${nome[0]}</i><p class="pf-q"><b>${nome}</b><span>${oque}</span></p><span class="pf-h nova">agora</span></li>`);
      gsap.from(lista.firstElementChild, { y: -12, autoAlpha: 0, duration: 0.5, ease: AJ.curva, delay: 0.25 });
      while (lista.children.length > 3) lista.lastElementChild.remove();
      total += 1;
      if (el) el.textContent = total;
      if (barra) barra.style.width = `${(total / 24) * 100}%`;
    }
    if (aviso && textoAviso && lista) {
      gsap.set(aviso, { yPercent: -150, autoAlpha: 0 });
      chegadas = gsap.timeline({ paused: true });
      CHEGAM.forEach((c, i) => chegadas.call(chegar, [c], 2.6 + i * 3.8));
      ScrollTrigger.create({ ...gatilho, onEnter: () => chegadas.play() });
    }

    return () => {
      if (chegadas) chegadas.kill();
      if (aviso) gsap.set(aviso, { clearProps: "all" });
      if (el) el.textContent = total;
    };
  }

  /* ---------- 6. Contato ---------- */
  // Ao aparecer: a mensagem chega, a resposta "digita" e o botão fecha a conversa.
  function contato() {
    const enviada = document.getElementById("bolha");
    const resposta = document.getElementById("resposta");
    const botao = document.querySelector(".btn-whats");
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

    const entrada = gsap.timeline({
      scrollTrigger: { trigger: ".chat", start: "top 85%", once: true },
      onComplete: () => { onda.play(); toque.play(0); },
    })
      .to(enviada, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power3.out" })
      .to(resposta, { autoAlpha: 1, y: 0, duration: 0.3, ease: "power3.out" }, "+=0.2")
      .add(() => resposta.classList.add("digitando"))
      .to(pontos, { y: -4, duration: 0.18, stagger: 0.08, repeat: 3, yoyo: true, ease: "sine.inOut" })
      .add(() => resposta.classList.remove("digitando"))
      .to(botao, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power3.out" }, "+=0.05");

    // Depois da entrada, pausa tudo que repete quando a seção sai da tela.
    ScrollTrigger.create({
      trigger: ".fechamento", start: "top bottom", end: "bottom top",
      onToggle: (st) => {
        if (!entrada.progress() || entrada.progress() < 1) return;
        if (st.isActive) { onda.play(); toque.restart(); }
        else { onda.pause(); toque.pause(); }
      },
    });

    // Se a animação for desligada, volta tudo ao normal.
    return () => {
      resposta.classList.remove("digitando");
      gsap.set([enviada, resposta, botao], { clearProps: "all" });
    };
  }

  /* ---------- Ligar ---------- */
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    // Conexão lenta: se o GSAP chegou depois da página já estar à mostra (3 s),
    // pula a entrada para nada sumir e reaparecer.
    if (raiz.classList.contains("anim-pendente")) abertura();
    carrossel();
    const desfazerPainel = painel();
    const desfazerContato = contato();
    return () => { desfazerPainel(); desfazerContato(); };
  });

  liberar();
})();
