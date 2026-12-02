/* Comportamento geral do site (sem animação).
   Carrossel e convite aberto: carrossel.js. Modelos: js/modelos/. Animações da página: animacoes.js. */

// ===== Troque aqui =====
const WHATSAPP = "5544999071031";           // 55 + DDD + número, só dígitos
const TELEFONE_VISIVEL = "(44) 99907-1031";
const MENSAGEM_PADRAO = "Olá, Matheus! Quero um convite digital para a minha festa.";

// 1. Todo link com data-wa abre o WhatsApp. data-msg troca a mensagem.
//    urlWhatsApp também é usada pelo carrossel e pelos modelos.
function urlWhatsApp(msg) {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg || MENSAGEM_PADRAO)}`;
}
document.querySelectorAll("[data-wa]").forEach((el) => {
  el.href = urlWhatsApp(el.dataset.msg);
  el.target = "_blank";
  el.rel = "noopener";
});

// 2. Botão "copiar número"
const copiar = document.getElementById("copiar");
if (copiar) {
  copiar.addEventListener("click", async () => {
    const original = copiar.textContent;
    try {
      await navigator.clipboard.writeText(TELEFONE_VISIVEL);
      copiar.textContent = "copiado";
    } catch {
      copiar.textContent = TELEFONE_VISIVEL;
    }
    setTimeout(() => (copiar.textContent = original), 1800);
  });
}

// 3. "Qual é a sua festa?": a escolha muda a conversa de exemplo e a mensagem que vai pronta no WhatsApp.
//    Avisa a animação pelo evento "festa-escolhida" (animacoes.js) para a troca de texto suave.
const festas = document.getElementById("festas");
if (festas) {
  const balao = document.getElementById("bolha-texto");
  const botaoWhats = document.querySelector(".btn-whats");
  const opcoes = [...festas.querySelectorAll(".festa-op")];
  const escolher = (op, { foco = false } = {}) => {
    opcoes.forEach((o) => {
      const ativa = o === op;
      o.setAttribute("aria-checked", String(ativa));
      o.tabIndex = ativa ? 0 : -1;
    });
    const de = op.dataset.de;
    balao.textContent = `Oi! Quero um convite ${de}.`;
    if (botaoWhats) botaoWhats.href = urlWhatsApp(`Olá, Matheus! Quero um convite digital ${de}.`);
    if (foco) op.focus();
    document.dispatchEvent(new CustomEvent("festa-escolhida", { detail: { texto: balao } }));
  };
  opcoes.forEach((o, i) => {
    o.tabIndex = i === 0 ? 0 : -1;
    o.addEventListener("click", () => { if (o.getAttribute("aria-checked") !== "true") escolher(o); });
    o.addEventListener("keydown", (e) => {
      const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!passo) return;
      e.preventDefault();
      escolher(opcoes[(i + passo + opcoes.length) % opcoes.length], { foco: true });
    });
  });
}

// 4. Ano do rodapé
const ano = document.getElementById("ano");
if (ano) ano.textContent = new Date().getFullYear();
