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

  // Botões afundam ao toque e voltam com mola. Devolve a função que desliga.
  function toqueMola(raiz, seletor) {
    let atual = null;
    const soltar = () => {
      if (!atual) return;
      gsap.to(atual, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.5)", overwrite: "auto" });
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

  return { semMov, dataFutura, contar, linkWhatsApp, toqueMola, copiar };
})();
