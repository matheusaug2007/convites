/* =====================================================================
   CONVITE DE EXEMPLO: regras e conteúdo
   O que cada botão faz, os textos de cada tema e o resumo final.
   Movimento fica em demo-animacoes.js (window.demoAnim).

   Para mudar textos de um tema (nome, local, presentes...), edite TEMAS.
   Tudo aqui é de mentira: nada é enviado ou guardado.
   ===================================================================== */
(() => {
  const cv = document.getElementById("cv");
  const anim = window.demoAnim;
  if (!cv || !anim) return;

  const $ = (seletor) => cv.querySelector(seletor);
  const $$ = (seletor) => [...cv.querySelectorAll(seletor)];
  const limitar = (min, max, v) => Math.min(max, Math.max(min, v));

  const BASE = { confirmados: 11, pessoas: 28 }; // números do painel antes da sua resposta
  const MAX_ACOMPANHANTES = 3;
  const CHAVE_PIX = "pix@convite.exemplo";
  const ULTIMA_TELA = 4;

  // Cada presente: [nome, jaEscolhido]. "dias" = quantos dias à frente fica a festa (a data é sempre futura).
  const TEMAS = {
    aniversario: {
      festa: "aniversário", pre: "Aniversário do", nome: "Theo", sub: "3 anos", hora: "15h", dias: 21,
      local: "Espaço Alegria", endereco: "Rua das Flores, 120", palpite: false,
      presentes: [["Blocos de montar"], ["Livro de histórias", 1], ["Bola de futebol"], ["Fantasia de dinossauro"]],
    },
    bebe: {
      festa: "chá de bebê", pre: "Chá da", nome: "Alice", sub: "chegando em junho", hora: "15h", dias: 28,
      local: "Casa da vovó Rosa", endereco: "Av. das Acácias, 45", palpite: false,
      presentes: [["Pacote de fraldas"], ["Banheira", 1], ["Móbile musical"], ["Cobertor de algodão"]],
    },
    revelacao: {
      festa: "chá revelação", pre: "Chá revelação", nome: "Ana e Léo", sub: "menino ou menina?", hora: "16h", dias: 35,
      local: "Salão Girassol", endereco: "Rua do Sol, 300", palpite: true,
      presentes: [["Pacote de fraldas"], ["Body do bebê", 1], ["Álbum do bebê"], ["Cesta de banho"]],
    },
  };

  const estado = {};
  function zerarEstado(tema) {
    Object.assign(estado, {
      tema, tela: 0, resp: null, acomp: 0, restr: new Set(), palpite: null,
      presente: null, pix: false, finalizado: false, festejou: false,
    });
  }
  zerarEstado("aniversario");

  const limite = () => (estado.finalizado ? ULTIMA_TELA : ULTIMA_TELA - 1);

  /* ---------- conteúdo do tema ---------- */
  function preencher() {
    const t = TEMAS[estado.tema];
    cv.dataset.tema = estado.tema;

    const dia = new Date();
    dia.setDate(dia.getDate() + t.dias);
    const textos = {
      pre: t.pre, nome: t.nome, sub: t.sub, hora: t.hora, local: t.local, endereco: t.endereco, falta: t.dias,
      dataLonga: dia.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }),
      dataCurta: `${dia.toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}, ${t.hora}`,
    };
    $$("[data-t]").forEach((el) => (el.textContent = textos[el.dataset.t] ?? ""));

    $("#lista-presentes").replaceChildren(
      ...t.presentes.map(([nome, tomado], i) => {
        const li = document.createElement("li");
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "cv-presente";
        botao.dataset.i = i;
        botao.disabled = !!tomado;
        botao.setAttribute("aria-pressed", "false");
        botao.innerHTML = '<span class="nome"></span><span class="estado"></span>';
        botao.querySelector(".nome").textContent = nome;
        botao.querySelector(".estado").textContent = tomado ? "Já escolhido" : "Escolher";
        li.append(botao);
        return li;
      })
    );

    // O botão final abre o WhatsApp já falando do tema que a pessoa viu.
    const msg = `Olá, Matheus! Vi o exemplo de convite de ${t.festa} e quero um para a minha festa.`;
    $$("[data-wa]").forEach((a) => (a.href = urlWhatsApp(msg)));
  }

  /* ---------- sincroniza passos (barrinhas) e telas ---------- */
  function sincronizar() {
    $$(".cv-passo").forEach((passo, k) => {
      passo.classList.toggle("feito", k < estado.tela);
      passo.disabled = k > limite();
      if (k === estado.tela) passo.setAttribute("aria-current", "step");
      else passo.removeAttribute("aria-current");
    });
    // telas fora de vista não recebem foco do teclado nem leitor de tela
    $$(".cv-tela").forEach((tela, k) => {
      const fora = k !== estado.tela;
      tela.toggleAttribute("inert", fora);
      tela.setAttribute("aria-hidden", String(fora));
    });
  }

  function aoMudarTela(i) {
    estado.tela = i;
    sincronizar();
    document.getElementById("demo-aviso").textContent = `Tela ${i + 1} de ${ULTIMA_TELA + 1}: ${$$(".cv-tela")[i].getAttribute("aria-label")}`;
    if (i === ULTIMA_TELA) montarFinal();
  }

  /* ---------- tela 3: presença ---------- */
  function responder(resp) {
    estado.resp = resp;
    $$("[data-resp]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.resp === resp)));
    const extra = $("#extra-sim");
    if (resp === "sim") {
      $("#palpite").hidden = !TEMAS[estado.tema].palpite;
      if (extra.hidden) anim.mostrar(extra);
    } else if (!extra.hidden) {
      anim.esconder(extra);
    }
    const confirmar = $("#confirmar");
    confirmar.disabled = false;
    confirmar.textContent = resp === "sim" ? "Confirmar presença" : "Enviar resposta";
  }

  function linhaAcompanhante(numero) {
    const rotulo = document.createElement("label");
    const campo = document.createElement("input");
    campo.type = "text";
    campo.autocomplete = "off";
    campo.placeholder = `Nome de quem vai junto (${numero})`;
    campo.setAttribute("aria-label", `Nome do acompanhante ${numero}`);
    rotulo.append(campo);
    return rotulo;
  }

  function ajustarAcompanhantes(delta) {
    const novo = limitar(0, MAX_ACOMPANHANTES, estado.acomp + delta);
    if (novo === estado.acomp) return;
    const caixa = $("#acomp-nomes");
    if (novo > estado.acomp) {
      const linha = linhaAcompanhante(novo);
      caixa.append(linha);
      anim.entrarLinha(linha);
    } else {
      const ultima = caixa.lastElementChild;
      anim.sairLinha(ultima, () => ultima.remove());
    }
    estado.acomp = novo;
    $("#acomp-n").textContent = novo;
    $("[data-acomp='-1']").disabled = novo === 0;
    $("[data-acomp='1']").disabled = novo === MAX_ACOMPANHANTES;
  }

  function alternarChip(botao) {
    const ligado = botao.getAttribute("aria-pressed") !== "true";
    if (botao.dataset.restr) {
      ligado ? estado.restr.add(botao.dataset.restr) : estado.restr.delete(botao.dataset.restr);
    } else {
      // palpite: só um por vez
      $$("[data-palpite]").forEach((b) => b.setAttribute("aria-pressed", "false"));
      estado.palpite = ligado ? botao.dataset.palpite : null;
    }
    botao.setAttribute("aria-pressed", String(ligado));
  }

  function confirmar() {
    if (!estado.resp) return;
    if (estado.resp === "nao") {
      estado.finalizado = true;
      sincronizar();
      anim.irPara(ULTIMA_TELA);
    } else {
      anim.irPara(3);
    }
  }

  /* ---------- tela 4: presente ---------- */
  function habilitarConcluir() {
    $("#concluir").disabled = estado.presente === null && !estado.pix;
  }

  function escolherPresente(botao) {
    const i = Number(botao.dataset.i);
    const marcar = estado.presente !== i;
    $$(".cv-presente").forEach((b) => {
      const ligado = b === botao && marcar;
      b.setAttribute("aria-pressed", String(ligado));
      b.querySelector(".estado").textContent = b.disabled ? "Já escolhido" : ligado ? "Escolhido" : "Escolher";
    });
    estado.presente = marcar ? i : null;
    if (marcar) anim.pop(botao);
    habilitarConcluir();
  }

  async function copiarPix(botao) {
    const rotulo = botao.querySelector("b");
    try { await navigator.clipboard.writeText(CHAVE_PIX); } catch { /* sem permissão: segue igual */ }
    rotulo.textContent = "Copiado";
    estado.pix = true;
    habilitarConcluir();
    anim.pop(botao);
    setTimeout(() => (rotulo.textContent = "Copiar"), 1800);
  }

  function concluir() {
    estado.finalizado = true;
    sincronizar();
    anim.irPara(ULTIMA_TELA);
  }

  /* ---------- tela 5: pronto ---------- */
  function montarFinal() {
    const t = TEMAS[estado.tema];
    const nao = estado.resp === "nao";

    $("#ok-titulo").textContent = nao ? "Obrigado por avisar" : "Presença confirmada!";
    const linhas = [];
    if (nao) {
      linhas.push("Vamos sentir a sua falta.");
    } else {
      linhas.push(estado.acomp ? `Você e mais ${estado.acomp}` : "Só você");
      if (estado.presente !== null) linhas.push(`Presente: ${t.presentes[estado.presente][0]}`);
      else if (estado.pix) linhas.push("Contribuição por Pix");
      if (estado.palpite) linhas.push(`Palpite: ${estado.palpite}`);
    }
    $("#ok-resumo").replaceChildren(...linhas.map((texto) => {
      const span = document.createElement("span");
      span.textContent = texto;
      return span;
    }));

    const maisConfirmados = nao ? 0 : 1;
    const maisPessoas = nao ? 0 : 1 + estado.acomp;
    anim.contar($("#n-conf"), BASE.confirmados, BASE.confirmados + maisConfirmados);
    anim.contar($("#n-pess"), BASE.pessoas, BASE.pessoas + maisPessoas);

    if (!nao) {
      anim.desenharCheck($("#ok-check"));
      if (!estado.festejou) { estado.festejou = true; anim.confete(); }
    }
  }

  /* ---------- reiniciar / trocar de tema ---------- */
  function reiniciar(tema = estado.tema, animado = false) {
    zerarEstado(tema);
    preencher();

    $$("[data-resp]").forEach((b) => b.setAttribute("aria-pressed", "false"));
    $$(".cv-chip").forEach((b) => b.setAttribute("aria-pressed", "false"));
    const extra = $("#extra-sim");
    extra.hidden = true;
    $("#palpite").hidden = true;
    $("#acomp-nomes").replaceChildren();
    $("#acomp-n").textContent = "0";
    $("[data-acomp='-1']").disabled = true;
    $("[data-acomp='1']").disabled = false;
    const confirmarBtn = $("#confirmar");
    confirmarBtn.disabled = true;
    confirmarBtn.textContent = "Confirmar presença";
    $("#copiar-pix b").textContent = "Copiar";
    $("#concluir").disabled = true;
    $("#n-conf").textContent = BASE.confirmados;
    $("#n-pess").textContent = BASE.pessoas;

    sincronizar();
    anim.irPara(0, !animado);
  }

  /* ---------- eventos ---------- */
  cv.addEventListener("click", (e) => {
    const alvo = e.target.closest("button, a");
    if (!alvo || !cv.contains(alvo)) return;
    anim.dicaOff();

    if (alvo.matches("[data-ir]")) anim.irPara(Number(alvo.dataset.ir));
    else if (alvo.matches("[data-avancar]")) anim.irPara(estado.tela + 1);
    else if (alvo.matches("[data-resp]")) responder(alvo.dataset.resp);
    else if (alvo.matches("[data-acomp]")) ajustarAcompanhantes(Number(alvo.dataset.acomp));
    else if (alvo.matches(".cv-chip")) alternarChip(alvo);
    else if (alvo.matches(".cv-presente")) escolherPresente(alvo);
    else if (alvo.id === "copiar-pix") copiarPix(alvo);
    else if (alvo.id === "confirmar") confirmar();
    else if (alvo.id === "concluir") concluir();
    else if (alvo.matches("[data-reiniciar]")) reiniciar(undefined, true);
  });

  // Na primeira vez que a pessoa mexe, traz o celular inteiro para a tela.
  document.getElementById("demo").addEventListener("pointerdown", () => anim.focarDemo(), { once: true });

  const botoesTema = [...document.querySelectorAll(".tema")];
  botoesTema.forEach((botao) => {
    botao.addEventListener("click", () => {
      const novo = botao.dataset.tema;
      if (novo === estado.tema) return;
      botoesTema.forEach((b) => b.setAttribute("aria-pressed", String(b === botao)));
      anim.dicaOff();
      anim.focarDemo();
      anim.virarTema(() => reiniciar(novo));
    });
  });

  /* ---------- começar ---------- */
  preencher();
  anim.iniciarPager({
    janela: $(".cv-janela"),
    trilho: $(".cv-trilho"),
    telas: $$(".cv-tela"),
    limite,
    aoMudar: aoMudarTela,
  });
  sincronizar();
  anim.dica();
})();
