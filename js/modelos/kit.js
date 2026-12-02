/* =====================================================================
   KIT DOS MODELOS  (window.Kit)
   Ferramentas que todo modelo de convite usa. Cada modelo fica em
   js/modelos/<nome>.js e se registra assim:

     window.Modelos.<nome> = {
       montar(alvo) {
         ...monta o convite dentro de "alvo"...
         return { destruir() {}, mudarModo(modo) {} }
       }
     }

   O carrossel (js/carrossel.js) chama montar() ao abrir e destruir() ao fechar.
   mudarModo("rolar" | "passos") é opcional: se o modelo tiver, a chave "Rolar | Passo a passo"
   aparece no topo do convite aberto. Todo modelo deve abrir em "rolar".
   Ver js/modelos/confete.js para um exemplo completo dos dois modos.
   ===================================================================== */
window.Modelos = window.Modelos || {};

window.Kit = (() => {
  const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)");

  // true = sem animação (pessoa pediu menos movimento, ou o GSAP não carregou)
  const semMov = () => !window.gsap || reduzir.matches;

  // Data N dias à frente: o convite de exemplo nunca fica com data passada.
  function dataFutura(dias) {
    const d = new Date();
    d.setDate(d.getDate() + dias);
    const fmt = (opcoes) => d.toLocaleDateString("pt-BR", opcoes);
    return {
      dia: d.getDate(),
      mesCurto: fmt({ month: "short" }).replace(".", ""),
      semana: fmt({ weekday: "long" }),
      curta: fmt({ day: "numeric", month: "long" }),
      longa: fmt({ weekday: "long", day: "numeric", month: "long" }),
    };
  }

  // Número que conta de "de" até "para".
  function contar(el, de, para, { duracao = 0.9, atraso = 0 } = {}) {
    if (semMov() || de === para) { el.textContent = para; return; }
    const o = { v: de };
    el.textContent = de;
    gsap.to(o, {
      v: para, duration: duracao, delay: atraso, ease: "power2.out", snap: { v: 1 },
      onUpdate: () => (el.textContent = o.v),
    });
  }

  // Link do WhatsApp (a função urlWhatsApp vem do main.js).
  const linkWhatsApp = (msg) => (typeof urlWhatsApp === "function" ? urlWhatsApp(msg) : "#");

  // Botões afundam ao toque e voltam rápido, sem quicar (botão que se toca muitas vezes não deve balançar).
  // Devolve a função que desliga.
  function toqueMola(raiz, seletor) {
    let atual = null;
    const soltar = () => {
      if (!atual) return;
      gsap.to(atual, { scale: 1, duration: 0.2, ease: "power3.out", overwrite: "auto" });
      atual = null;
    };
    const apertar = (e) => {
      const el = e.target.closest(seletor);
      if (!el || el.disabled || semMov()) return;
      atual = el;
      gsap.to(el, { scale: 0.95, duration: 0.1, ease: "power2.out", overwrite: "auto" });
    };
    raiz.addEventListener("pointerdown", apertar);
    raiz.addEventListener("pointerup", soltar);
    raiz.addEventListener("pointercancel", soltar);
    raiz.addEventListener("pointerleave", soltar);
    return () => {
      raiz.removeEventListener("pointerdown", apertar);
      raiz.removeEventListener("pointerup", soltar);
      raiz.removeEventListener("pointercancel", soltar);
      raiz.removeEventListener("pointerleave", soltar);
    };
  }

  // Copia texto. Se o navegador não deixar (alguns apps), segue sem erro.
  async function copiar(texto) {
    try { await navigator.clipboard.writeText(texto); return true; } catch { return false; }
  }

  // Tira o último campo de uma lista (com animação). Se o último já está saindo, tira o anterior;
  // assim, tocar no "−" duas vezes rápido remove dois campos, não o mesmo duas vezes.
  function removerUltimo(caixa) {
    const ultima = [...caixa.children].filter((l) => !l.dataset.saindo).pop();
    if (!ultima) return;
    if (semMov()) { ultima.remove(); return; }
    ultima.dataset.saindo = "1";
    gsap.to(ultima, { height: 0, autoAlpha: 0, duration: 0.25, ease: "power2.in", onComplete: () => ultima.remove() });
  }

  // Bloco que abre e fecha (a altura anima).
  function abrirBloco(el) {
    el.hidden = false;
    if (semMov()) return;
    gsap.fromTo(el, { height: 0, autoAlpha: 0 }, { height: "auto", autoAlpha: 1, duration: 0.45, ease: "power3.out", clearProps: "height,opacity,visibility" });
  }
  function fecharBloco(el) {
    if (semMov()) { el.hidden = true; return; }
    gsap.to(el, {
      height: 0, autoAlpha: 0, duration: 0.3, ease: "power2.in",
      onComplete: () => { el.hidden = true; gsap.set(el, { clearProps: "height,opacity,visibility" }); },
    });
  }

  /* =====================================================================
     NAVEGAÇÃO EM DOIS MODOS  (Kit.navegacao)
     Faz o que todo modelo precisa: rolar (telas empilhadas) ou passo a passo (uma por vez).
     O modelo só decide COMO é a troca de tela no passo a passo (a função "trocar") e o que
     acontece quando uma tela vira a atual ("aoTela").

     O HTML do modelo nasce no formato passo a passo (só a primeira tela sem "hidden");
     se modoInicial for "rolar", a navegação converte logo ao ser criada.

       const nav = Kit.navegacao({
         raiz,                          // elemento do convite (recebe data-modo e data-tela)
         rolagem,                       // caixa que guarda as telas (vira a área de rolagem)
         telas: () => [...],            // as telas, na ordem
         itens: "[data-in]",            // o que aparece em sequência quando a tela chega
         modoInicial: "rolar",
         trocar(atual, prox, { voltando, itens }) { return gsap.timeline()... },  // passo a passo
         aoTela(i, tela, { primeira, origem }) {},   // a tela i virou a atual
         aoSincronizar({ modo, tela, total }) {},    // atualizar bolinhas, botão voltar...
       });
       nav.avancar(i) | nav.voltar() | nav.mudarModo("rolar"|"passos") | nav.destruir()
     ===================================================================== */
  function navegacao(cfg) {
    const {
      raiz, rolagem, telas, trocar = null, itens = "[data-in]", modoInicial = "rolar",
      aoTela = () => {}, aoSincronizar = () => {},
    } = cfg;
    const est = { modo: "passos", tela: 0, historico: [], reveladas: new Set([0]), transicao: null, ocupado: false };
    let desligarIO = null;
    const LIMPA = "transform,opacity,visibility,boxShadow,zIndex";

    function sincronizar() {
      raiz.dataset.modo = est.modo;
      raiz.dataset.tela = est.tela;
      aoSincronizar({ modo: est.modo, tela: est.tela, total: telas().length });
    }

    // Passo a passo: uma tela por vez.
    function irPara(i, { voltando = false } = {}) {
      if (est.modo !== "passos" || est.ocupado || i === est.tela) return;
      const lista = telas();
      const atual = lista[est.tela];
      const prox = lista[i];
      if (!prox) return;
      if (!voltando) est.historico.push(est.tela);
      est.tela = i;
      prox.hidden = false;
      prox.scrollTop = 0;
      sincronizar();
      const primeira = !est.reveladas.has(i);
      est.reveladas.add(i);
      aoTela(i, prox, { primeira, origem: "passo" });

      if (semMov() || !trocar) { atual.hidden = true; return; }
      est.ocupado = true;
      const tl = trocar(atual, prox, { voltando, itens: prox.querySelectorAll(itens) });
      est.transicao = tl;
      tl.eventCallback("onComplete", () => {
        est.ocupado = false;
        est.transicao = null;
        atual.hidden = true;
        gsap.set([atual, prox], { clearProps: LIMPA });
        gsap.set(prox.querySelectorAll(itens), { clearProps: "transform,opacity,visibility" });
      });
    }

    function voltar() {
      if (est.modo === "passos" && est.historico.length) irPara(est.historico.pop(), { voltando: true });
    }

    // Botões de avançar: no passo a passo trocam de tela; rolando, levam a rolagem até a tela.
    function avancar(i) {
      const lista = telas();
      const alvo = lista[Math.min(i, lista.length - 1)];
      if (est.modo === "rolar") rolagem.scrollTo({ top: alvo.offsetTop, behavior: semMov() ? "auto" : "smooth" });
      else irPara(i);
    }

    // Modo rolar: observa uma faixa fina no meio da janela; a tela que cruza essa faixa é a atual.
    function ligarRolagem() {
      const lista = telas();
      const obs = new IntersectionObserver((entradas) => {
        entradas.forEach((e) => { if (e.isIntersecting) atualizar(lista.indexOf(e.target)); });
      }, { root: rolagem, rootMargin: "-45% 0px -45% 0px", threshold: 0 });
      lista.forEach((t) => obs.observe(t));
      return () => obs.disconnect();
    }

    function atualizar(i) {
      if (i < 0 || (i === est.tela && est.reveladas.has(i))) return;
      const tela = telas()[i];
      est.tela = i;
      sincronizar();
      const primeira = !est.reveladas.has(i);
      est.reveladas.add(i);
      aoTela(i, tela, { primeira, origem: "rolagem" });
      if (primeira && !semMov()) {
        gsap.to(tela.querySelectorAll(itens), {
          autoAlpha: 1, y: 0, duration: 0.5, ease: "back.out(1.6)", stagger: 0.06,
          clearProps: "transform,opacity,visibility",
        });
      }
    }

    function mudarModo(novo) {
      if (novo === est.modo) return;
      est.modo = novo;
      if (desligarIO) { desligarIO(); desligarIO = null; }
      if (est.transicao) { est.transicao.kill(); est.transicao = null; }
      est.ocupado = false;

      const lista = telas();
      if (novo === "rolar") {
        lista.forEach((tela, i) => {
          tela.hidden = false;
          if (semMov()) return;
          gsap.set(tela, { clearProps: LIMPA });
          // O que ainda não foi visto espera escondido; o que já foi visto fica como está.
          const its = tela.querySelectorAll(itens);
          if (est.reveladas.has(i)) gsap.set(its, { clearProps: "transform,opacity,visibility" });
          else gsap.set(its, { autoAlpha: 0, y: 24 });
        });
        desligarIO = ligarRolagem();
        // Pula (sem animar) para a tela em que a pessoa estava.
        requestAnimationFrame(() => {
          const t = telas()[est.tela];
          if (t) rolagem.scrollTo({ top: t.offsetTop, behavior: "auto" });
        });
      } else {
        lista.forEach((tela, i) => {
          tela.hidden = i !== est.tela;
          if (semMov()) return;
          gsap.set(tela, { clearProps: LIMPA });
          gsap.set(tela.querySelectorAll(itens), { clearProps: "transform,opacity,visibility" });
        });
      }
      sincronizar();
    }

    function destruir() {
      if (desligarIO) { desligarIO(); desligarIO = null; }
      if (est.transicao) { est.transicao.kill(); est.transicao = null; }
    }

    sincronizar();
    if (modoInicial === "rolar") mudarModo("rolar");

    return {
      irPara, voltar, avancar, mudarModo, destruir,
      get modo() { return est.modo; },
      get tela() { return est.tela; },
      get ocupado() { return est.ocupado; },
    };
  }

  return { semMov, dataFutura, contar, linkWhatsApp, toqueMola, copiar, abrirBloco, fecharBloco, removerUltimo, navegacao };
})();
