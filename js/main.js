/* Comportamento geral do site (sem animação).
   Carrossel e convite aberto: carrossel.js. Modelos: js/modelos/. Animações da página: animacoes.js. */

// ===== Troque aqui =====
const WHATSAPP = "5544999071031";           // 55 + DDD + número, só dígitos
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

// 2. Ano do rodapé
const ano = document.getElementById("ano");
if (ano) ano.textContent = new Date().getFullYear();
