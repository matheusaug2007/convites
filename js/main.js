/* Comportamento do site (sem animação; animação fica em animacoes.js). */

// ===== Troque aqui =====
const WHATSAPP = "5544999071031";           // 55 + DDD + número, só dígitos
const TELEFONE_VISIVEL = "(44) 99907-1031";
const MENSAGEM_PADRAO = "Olá, Matheus! Quero um convite digital para a minha festa.";

const NOMES_FESTA = { aniversario: "aniversário", bebe: "chá de bebê", revelacao: "chá revelação" };

// 1. Todo link com data-wa abre o WhatsApp. data-msg troca a mensagem.
document.querySelectorAll("[data-wa]").forEach((el) => {
  const msg = el.dataset.msg || MENSAGEM_PADRAO;
  el.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  el.target = "_blank";
  el.rel = "noopener";
});

// 2. Celulares da abertura: copiam a tela do modelo indicado em data-copia.
document.querySelectorAll("[data-copia]").forEach((fone) => {
  const tela = document.querySelector(`#m-${fone.dataset.copia} .tela`);
  if (tela) fone.appendChild(tela.cloneNode(true));
});

// 3. Filtro por festa
(() => {
  const botoes = [...document.querySelectorAll("[data-filtro]")];
  const modelos = [...document.querySelectorAll(".modelo")];
  const grupo = document.querySelector(".nichos");
  const aviso = document.getElementById("aviso-filtro");

  // Quantidade de modelos em cada festa, contada da galeria.
  botoes.forEach((botao) => {
    const qtd = botao.querySelector(".nicho-qtd");
    if (!qtd) return;
    const n = modelos.filter((m) => m.dataset.nicho === botao.dataset.filtro).length;
    qtd.textContent = n === 1 ? "1 modelo" : `${n} modelos`;
  });

  function aplicar(filtro) {
    modelos.forEach((m) => { m.hidden = filtro !== "todos" && m.dataset.nicho !== filtro; });
    botoes.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filtro === filtro)));
    grupo.classList.toggle("filtrando", filtro !== "todos");
    const visiveis = modelos.filter((m) => !m.hidden).length;
    aviso.textContent = filtro === "todos"
      ? `Mostrando todos os ${visiveis} modelos`
      : `Mostrando ${visiveis} modelos de ${NOMES_FESTA[filtro]}`;
  }

  botoes.forEach((botao) => {
    botao.addEventListener("click", () => {
      // Clicar de novo na festa escolhida volta a mostrar todos.
      const jaEscolhido = botao.getAttribute("aria-pressed") === "true";
      const filtro = jaEscolhido ? "todos" : botao.dataset.filtro;
      if (window.animacoes) window.animacoes.trocarFiltro(() => aplicar(filtro), botao);
      else aplicar(filtro);
    });
  });
})();

// 4. Botão "copiar número"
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

// 5. Ano do rodapé
const ano = document.getElementById("ano");
if (ano) ano.textContent = new Date().getFullYear();
