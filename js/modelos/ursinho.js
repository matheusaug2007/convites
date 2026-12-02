/* =====================================================================
   MODELO URSINHO  (chá de bebê)
   Personalidade: livro de histórias. No PASSO A PASSO as páginas viram em 3D, como um livro;
   ROLANDO, as páginas ficam uma embaixo da outra. Nos dois, um ursinho fica no topo, fala frases
   curtas e REAGE a cada resposta: acena, segura o presente escolhido, fica triste se a pessoa
   não puder ir e comemora com corações quando confirma.

   A navegação (rolar / passo a passo) vem do Kit.navegacao; este arquivo cuida do que é do Ursinho.

   Mapa do arquivo
   0. CONTEÚDO .......... textos de exemplo (troque aqui)
   1. AJUSTES ........... tempos do movimento
   2. Desenhos .......... ursinho, rostinhos, caixinha de presente, corações
   3. Marcação .......... o HTML do convite
   4. Montar/desmontar .. o que o carrossel chama (destruir e mudarModo)
   5. Páginas ........... virar página, o que acontece em cada tela
   6. Respostas ......... presença, acompanhantes, presente, Pix, resumo
   7. O ursinho ......... fala, acena, segura presente, humor, corações
   ===================================================================== */
(() => {
  const K = window.Kit;
  if (!K || !K.navegacao) return;

  /* ---------- 0. CONTEÚDO (de mentira) ---------- */
  const DADOS = {
    pre: "Chá do",
    nome: "Bento",
    hora: "14h",
    dias: 28,                         // a festa fica sempre 28 dias à frente de hoje
    local: "Casa da vovó Rosa",
    endereco: "Av. das Acácias, 45",
    pix: "pix@convite.exemplo",
    presentes: [                      // [nome, já escolhido por outro convidado?, cor do laço]
      ["Pacote de fraldas", false, "#7fa8d8"],
      ["Banheira", true, "#e58f8f"],
      ["Móbile musical", false, "#9bb59a"],
      ["Cobertor de algodão", false, "#e8b863"],
    ],
    mensagemWhatsApp: "Olá, Matheus! Quero o convite modelo Ursinho.",
  };
  const PAINEL = { confirmados: 22, pessoas: 51 };   // painel antes da resposta
  const MAX_ACOMPANHANTES = 3;
  const CORES_CORACAO = ["#e58f8f", "#f2a9a9", "#7fa8d8", "#e8b863"];

  // O que o ursinho diz ao chegar em cada tela.
  const FALAS = { 1: "Anota na agenda!", 2: "Você vem?", 3: "Que tal um presente?", 4: "Obrigado por vir!" };

  // Estrelinhas da capa: [x %, y %, largura em cqw]
  const ESTRELAS = [[8, 12, 7], [86, 9, 9], [12, 52, 5], [88, 47, 6], [46, 4, 4]];

  /* ---------- 1. AJUSTES ---------- */
  const AJ = {
    virada: 0.75,             // quanto demora a página para virar
    perspectiva: 1600,        // profundidade do 3D da virada (menor = mais dramático)
    sombra: "-28px 0px 46px rgba(60,35,15,.5)",
    nCoracoes: 8,             // corações por reação
    chuvaCelular: 22,
    chuvaGrande: 34,
  };

  /* ---------- 2. Desenhos ---------- */
  const SETA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg>';

  // O ursinho. As partes têm classes para a animação: u-braco-d (acena), u-cabeca, u-olhos, u-presente...
  const ursoSvg = (classe) => `
<svg class="urso ${classe}" viewBox="0 0 120 134" data-humor="feliz" aria-hidden="true" focusable="false">
  <ellipse cx="40" cy="127" rx="16" ry="8" fill="#8f5f38"/><ellipse cx="80" cy="127" rx="16" ry="8" fill="#8f5f38"/>
  <ellipse cx="40" cy="128" rx="7" ry="4" fill="#e8c9a3"/><ellipse cx="80" cy="128" rx="7" ry="4" fill="#e8c9a3"/>
  <ellipse cx="60" cy="102" rx="35" ry="30" fill="#a8754a"/>
  <ellipse cx="60" cy="107" rx="21" ry="21" fill="#e8c9a3"/>
  <g class="u-braco-e"><ellipse cx="28" cy="98" rx="9" ry="18" transform="rotate(16 28 98)" fill="#9a6a40"/></g>
  <g class="u-braco-d"><ellipse cx="92" cy="98" rx="9" ry="18" transform="rotate(-16 92 98)" fill="#9a6a40"/></g>
  <g class="u-cabeca">
    <circle cx="28" cy="32" r="13" fill="#a8754a"/><circle cx="28" cy="32" r="6.5" fill="#e8c9a3"/>
    <circle cx="92" cy="32" r="13" fill="#a8754a"/><circle cx="92" cy="32" r="6.5" fill="#e8c9a3"/>
    <circle cx="60" cy="56" r="36" fill="#a8754a"/>
    <ellipse cx="60" cy="70" rx="15" ry="12" fill="#e8c9a3"/>
    <ellipse cx="60" cy="64" rx="5.5" ry="4" fill="#3b2414"/>
    <g fill="none" stroke="#3b2414" stroke-width="2" stroke-linecap="round">
      <path class="u-boca-feliz" d="M60 68.5v3.5M60 72q-5.5 5-9.5.8M60 72q5.5 5 9.5.8"/>
      <path class="u-boca-triste" d="M60 68.5v3M60 78q-5.5-5-9.5-.8M60 78q5.5-5 9.5-.8"/>
    </g>
    <g class="u-olhos"><circle cx="46" cy="52" r="3.6" fill="#3b2414"/><circle cx="74" cy="52" r="3.6" fill="#3b2414"/><circle cx="47.2" cy="50.8" r="1.2" fill="#fff"/><circle cx="75.2" cy="50.8" r="1.2" fill="#fff"/></g>
    <circle cx="36" cy="64" r="5" fill="#e58f8f" opacity=".45"/><circle cx="84" cy="64" r="5" fill="#e58f8f" opacity=".45"/>
  </g>
  <g class="u-laco"><path d="M60 96l-13-7v14zM60 96l13-7v14z" fill="#7fa8d8"/><circle cx="60" cy="96" r="4" fill="#5f8cc0"/></g>
  <g class="u-presente">
    <rect class="u-caixa" x="40" y="100" width="40" height="26" rx="4"/>
    <rect x="57" y="100" width="6" height="26" fill="#fff" opacity=".9"/><rect x="40" y="110" width="40" height="6" fill="#fff" opacity=".9"/>
    <path d="M60 100c-9-13-20-6-13 0zM60 100c9-13 20-6 13 0z" fill="#fff"/>
    <circle cx="38" cy="112" r="6.5" fill="#9a6a40"/><circle cx="82" cy="112" r="6.5" fill="#9a6a40"/>
  </g>
</svg>`;

  // Rostinho de convidado (a mesa da tela de presença).
  const ROSTO = '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><circle cx="9" cy="10" r="6" fill="#a8754a"/><circle cx="31" cy="10" r="6" fill="#a8754a"/><circle cx="20" cy="22" r="15" fill="#a8754a"/><ellipse cx="20" cy="27" rx="6.5" ry="5" fill="#e8c9a3"/><circle cx="14.5" cy="19" r="1.9" fill="#3b2414"/><circle cx="25.5" cy="19" r="1.9" fill="#3b2414"/><ellipse cx="20" cy="24.3" rx="2.2" ry="1.6" fill="#3b2414"/></svg>';

  const caixinha = (cor) => `<svg class="ur-caixinha" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="10" width="18" height="11" rx="2" fill="${cor}"/><rect x="11" y="10" width="2" height="11" fill="#fff" opacity=".9"/><path d="M12 10c-1-4.5-6.5-4-5.4-1 .7 1.8 3.4 1.3 5.4 1zm0 0c1-4.5 6.5-4 5.4-1-.7 1.8-3.4 1.3-5.4 1z" fill="${cor}"/></svg>`;
  const estrela = ([x, y, t]) => `<svg class="ur-estrela" style="left:${x}%;top:${y}%;width:${t}cqw" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2l2.6 6.4 6.4.8-5 4.4 1.6 7.4L12 17.3 6.4 21l1.6-7.4-5-4.4 6.4-.8z"/></svg>`;
  const coracaoSvg = (cor) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="${cor}" d="M12 21s-7-4.6-9.5-9C.8 8.4 3 5 6.3 5c2 0 3.4 1.1 4.2 2.4h3C14.3 6.1 15.7 5 17.7 5 21 5 23.2 8.4 21.5 12 19 16.4 12 21 12 21z"/></svg>`;

  /* ---------- 3. Marcação ---------- */
  function marcacao(data) {
    const pontos = [0, 1, 2, 3, 4].map(() => '<i class="ur-ponto"></i>').join("");
    const presentes = DADOS.presentes.map(([nome, tomado, cor], i) => `
      <li><button type="button" class="ur-presente" data-i="${i}" aria-pressed="false"${tomado ? " disabled" : ""}>
        ${caixinha(cor)}<span class="nome">${nome}</span><span class="estado">${tomado ? "Já escolhido" : "Escolher"}</span>
      </button></li>`).join("");

    return `
<div class="ur">
  <div class="ur-topo">
    <button type="button" class="ur-voltar oculto" aria-label="Voltar">${SETA}</button>
    <div class="ur-pontos" aria-hidden="true">${pontos}</div>
  </div>

  <div class="ur-cabeca" aria-hidden="true">
    <div class="ur-mini">${ursoSvg("mini")}</div>
    <p class="ur-fala" data-fala></p>
  </div>

  <div class="ur-livro"><div class="ur-rolagem">

    <section class="ur-tela ur-capa" aria-label="Capa">
      ${ESTRELAS.map(estrela).join("")}
      <p class="ur-chamada">Você está convidado</p>
      <div class="ur-grande">${ursoSvg("grande")}</div>
      <div class="ur-centro">
        <p class="ur-pre">${DADOS.pre}</p>
        <p class="ur-nome">${DADOS.nome}</p>
      </div>
      <div class="ur-pe">
        <p class="ur-data">${data.curta}, ${DADOS.hora}</p>
        <button type="button" class="ur-btn" data-avancar>Abrir convite</button>
      </div>
    </section>

    <section class="ur-tela" aria-label="Quando e onde" hidden>
      <h3 class="ur-titulo" data-in>Quando e onde</h3>
      <div class="ur-placa" data-in>
        <i class="ur-prego" aria-hidden="true"></i><i class="ur-prego d" aria-hidden="true"></i>
        <b class="ur-placa-dia" aria-hidden="true" data-contar-de="1" data-contar-ate="${data.dia}">${data.dia}</b>
        <div class="ur-placa-texto" aria-hidden="true">
          <p class="ur-placa-mes">${data.mesCurto}</p>
          <p class="ur-placa-sem">${data.semana}</p>
          <p class="ur-placa-hora">às ${DADOS.hora}</p>
        </div>
        <p class="sr-only">${data.longa}, às ${DADOS.hora}</p>
      </div>
      <div class="ur-local" data-in>
        <span class="ur-rot">Local</span>
        <strong>${DADOS.local}</strong>
        <em>${DADOS.endereco}</em>
      </div>
      <p class="ur-falta" data-in>Faltam <b data-contar-de="0" data-contar-ate="${DADOS.dias}">${DADOS.dias}</b> dias</p>
      <button type="button" class="ur-btn" data-in data-avancar>Quero ir</button>
    </section>

    <section class="ur-tela" aria-label="Confirmar presença" hidden>
      <h3 class="ur-titulo" data-in>Você vem?</h3>
      <div class="ur-escolha" data-in role="group" aria-label="Resposta">
        <button type="button" class="ur-opc ur-sim" data-resp="sim" aria-pressed="false">Vou!</button>
        <button type="button" class="ur-opc ur-nao" data-resp="nao" aria-pressed="false">Não posso</button>
      </div>
      <div class="ur-extra" hidden>
        <p class="ur-rot">Quem vai com você?</p>
        <div class="ur-mesa" data-mesa aria-hidden="true"></div>
        <div class="ur-stepper">
          <button type="button" class="ur-step" data-acomp="-1" aria-label="Menos um acompanhante" disabled>−</button>
          <output class="ur-acomp-n" aria-live="polite">0</output>
          <button type="button" class="ur-step" data-acomp="1" aria-label="Mais um acompanhante">+</button>
        </div>
        <div class="ur-nomes"></div>
      </div>
      <button type="button" class="ur-btn ur-fim" data-in data-confirmar disabled>Confirmar presença</button>
    </section>

    <section class="ur-tela" aria-label="Presente" hidden>
      <h3 class="ur-titulo" data-in>Escolha um presente</h3>
      <ul class="ur-presentes" data-in>${presentes}</ul>
      <div class="ur-pix" data-in>
        <p class="ur-rot">Ou contribua com Pix</p>
        <button type="button" class="ur-pix-btn" data-pix><span>${DADOS.pix}</span><b>Copiar</b></button>
      </div>
      <button type="button" class="ur-btn ur-fim" data-in data-concluir disabled>Concluir</button>
    </section>

    <section class="ur-tela ur-pronto" aria-label="Pronto" hidden>
      <div class="ur-carimbo" aria-hidden="true" data-carimbo>Confirmado</div>
      <h3 class="ur-titulo" data-in data-ok-titulo>Tudo certo!</h3>
      <p class="ur-resumo" data-in data-resumo></p>
      <div class="ur-painel" data-in>
        <p class="ur-rot">Painel do organizador</p>
        <div><b data-n-conf>${PAINEL.confirmados}</b><span>confirmados</span></div>
        <div><b data-n-pess>${PAINEL.pessoas}</b><span>pessoas</span></div>
      </div>
      <a class="ur-btn ur-fim" data-in href="${K.linkWhatsApp(DADOS.mensagemWhatsApp)}" target="_blank" rel="noopener">Quero este modelo</a>
      <button type="button" class="ur-refazer" data-in data-reiniciar>Ver de novo</button>
    </section>

  </div></div>

  <div class="ur-chuva" aria-hidden="true"></div>
  <p class="sr-only" aria-live="polite" data-aviso></p>
</div>`;
  }

  /* ---------- 4. Montar / desmontar ---------- */
  function montar(alvo) {
    let raiz = null;
    let estado = null;      // respostas da pessoa
    let nav = null;         // navegação (Kit.navegacao)
    let limpezas = [];
    let continuas = [];     // animações que repetem para sempre
    let modoAtual = "rolar";      // lembra a escolha, mesmo depois de "Ver de novo"
    const $ = (s) => raiz.querySelector(s);
    const $$ = (s) => [...raiz.querySelectorAll(s)];
    const telas = () => $$(".ur-tela");
    const mini = () => $(".ur-mini .urso");

    function iniciar() {
      estado = { resp: null, acomp: 0, presente: null, pix: false, festejou: false };
      alvo.innerHTML = marcacao(K.dataFutura(DADOS.dias));
      raiz = alvo.querySelector(".ur");
      raiz.addEventListener("click", aoClicar);
      if (window.gsap) {
        limpezas.push(K.toqueMola(raiz, ".ur-btn, .ur-opc, .ur-step, .ur-presente, .ur-pix-btn, .ur-voltar, .ur-refazer"));
      }
      nav = K.navegacao({
        raiz, rolagem: $(".ur-rolagem"), telas, modoInicial: modoAtual,
        trocar: virarPagina, aoTela, aoSincronizar,
      });
      entradaCapa();
    }

    function parar() {
      if (nav) { nav.destruir(); nav = null; }
      limpezas.forEach((f) => f());
      limpezas = [];
      continuas.forEach((a) => a.kill());
      continuas = [];
      if (window.gsap && raiz) gsap.killTweensOf(raiz.querySelectorAll("*"));
      alvo.replaceChildren();
      raiz = null;
    }

    function mudarModo(novo) {
      modoAtual = novo;
      if (nav) nav.mudarModo(novo);
    }

    iniciar();
    return { destruir: parar, mudarModo };

    /* ---------- 5. Páginas ---------- */
    // Passo a passo: a página atual vira (como num livro) e mostra a próxima por baixo.
    // Voltando, a página anterior vira de volta por cima.
    function virarPagina(atual, prox, { voltando, itens }) {
      const tl = gsap.timeline();
      const sombraOff = "0px 0px 0px rgba(60,35,15,0)";
      if (!voltando) {
        gsap.set(atual, { zIndex: 3, transformPerspective: AJ.perspectiva, transformOrigin: "0% 50%" });
        gsap.set(prox, { zIndex: 1 });
        tl.to(atual, { rotationY: -102, duration: AJ.virada, ease: "power2.inOut" }, 0)
          .fromTo(atual, { boxShadow: sombraOff }, { boxShadow: AJ.sombra, duration: AJ.virada / 2, ease: "power1.out", yoyo: true, repeat: 1 }, 0)
          .fromTo(itens, { y: 22, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.5, ease: "back.out(1.5)", stagger: 0.07, clearProps: "transform,opacity,visibility" },
            AJ.virada * 0.45);
      } else {
        gsap.set(prox, { zIndex: 3, transformPerspective: AJ.perspectiva, transformOrigin: "0% 50%", rotationY: -102 });
        gsap.set(atual, { zIndex: 1 });
        tl.to(prox, { rotationY: 0, duration: AJ.virada, ease: "power2.inOut" }, 0)
          .fromTo(prox, { boxShadow: AJ.sombra }, { boxShadow: sombraOff, duration: AJ.virada, ease: "power1.in" }, 0);
      }
      return tl;
    }

    function aoSincronizar({ modo, tela }) {
      $$(".ur-ponto").forEach((p, k) => {
        p.classList.toggle("feito", k < tela);
        p.classList.toggle("atual", k === tela);
      });
      // Voltar só existe no passo a passo (rolando, basta rolar para cima).
      $(".ur-voltar").classList.toggle("oculto", modo !== "passos" || tela === 0 || tela === 4);
    }

    // Uma tela virou a atual (pelos botões ou rolando).
    function aoTela(i, tela, { primeira }) {
      $("[data-aviso]").textContent = tela.getAttribute("aria-label");
      if (i === 1) {
        if (primeira) {
          tela.querySelectorAll("[data-contar-ate]").forEach((el) =>
            K.contar(el, Number(el.dataset.contarDe), Number(el.dataset.contarAte), { atraso: 0.4, duracao: 1 })
          );
        }
        balancarPlaca(tela);
      }
      if (i === 4) { resumo(); return; }     // o resumo escolhe a fala
      if (FALAS[i]) { falar(FALAS[i]); pulinho(); }
    }

    function aoClicar(e) {
      const b = e.target.closest("button");
      if (!b || !raiz.contains(b)) return;
      if (b.matches("[data-avancar]")) nav.avancar(nav.tela + 1);
      else if (b.matches(".ur-voltar")) nav.voltar();
      else if (b.matches("[data-resp]")) responder(b);
      else if (b.matches("[data-acomp]")) acompanhantes(Number(b.dataset.acomp));
      else if (b.matches("[data-confirmar]")) confirmar(b);
      else if (b.matches(".ur-presente")) escolherPresente(b);
      else if (b.matches("[data-pix]")) copiarPix(b);
      else if (b.matches("[data-concluir]")) nav.avancar(4);
      else if (b.matches("[data-reiniciar]")) { parar(); iniciar(); }
    }

    /* ---------- 6. Respostas ---------- */
    function responder(botao) {
      estado.resp = botao.dataset.resp;
      $$("[data-resp]").forEach((b) => b.setAttribute("aria-pressed", String(b === botao)));
      const extra = $(".ur-extra");
      if (estado.resp === "sim") {
        humor("feliz");
        inclinar(0);
        falar("Eba! Que bom!");
        pulinho();
        coracoes(mini(), AJ.nCoracoes);
        if (extra.hidden) K.abrirBloco(extra);
      } else {
        humor("triste");
        inclinar(9);
        falar("Que pena... vamos sentir saudade.");
        largar();
        if (!extra.hidden) K.fecharBloco(extra);
      }
      mesa();
      const confirmarBtn = $("[data-confirmar]");
      confirmarBtn.disabled = false;
      confirmarBtn.textContent = estado.resp === "sim" ? "Confirmar presença" : "Enviar resposta";
    }

    // Os rostinhos da mesa: um para você e um para cada acompanhante.
    function mesa() {
      const caixa = $("[data-mesa]");
      const n = estado.resp === "sim" ? 1 + estado.acomp : 0;
      while (caixa.children.length > n) caixa.lastElementChild.remove();
      while (caixa.children.length < n) {
        const rosto = document.createElement("span");
        rosto.className = "ur-conv";
        rosto.innerHTML = ROSTO;
        caixa.append(rosto);
        if (!K.semMov()) gsap.from(rosto, { scale: 0, y: 10, duration: 0.45, ease: "back.out(2.4)" });
      }
    }

    function acompanhantes(delta) {
      const novo = Math.min(MAX_ACOMPANHANTES, Math.max(0, estado.acomp + delta));
      if (novo === estado.acomp) return;
      const caixa = $(".ur-nomes");
      if (novo > estado.acomp) {
        const rotulo = document.createElement("label");
        const campo = document.createElement("input");
        campo.type = "text";
        campo.autocomplete = "off";
        campo.placeholder = `Nome de quem vai junto (${novo})`;
        campo.setAttribute("aria-label", `Nome do acompanhante ${novo}`);
        rotulo.append(campo);
        caixa.append(rotulo);
        if (!K.semMov()) gsap.from(rotulo, { height: 0, autoAlpha: 0, duration: 0.35, ease: "power3.out", clearProps: "height,opacity,visibility" });
        falar("Quanto mais, melhor!");
      } else {
        const ultima = caixa.lastElementChild;
        if (K.semMov()) ultima.remove();
        else gsap.to(ultima, { height: 0, autoAlpha: 0, duration: 0.25, ease: "power2.in", onComplete: () => ultima.remove() });
        falar("Tudo bem!");
      }
      estado.acomp = novo;
      const numero = $(".ur-acomp-n");
      numero.textContent = novo;
      if (!K.semMov()) gsap.fromTo(numero, { scale: 1.5 }, { scale: 1, duration: 0.45, ease: "back.out(3)" });
      $("[data-acomp='-1']").disabled = novo === 0;
      $("[data-acomp='1']").disabled = novo === MAX_ACOMPANHANTES;
      pulinho();
      mesa();
    }

    function confirmar(botao) {
      if (!estado.resp) return;
      if (estado.resp === "sim") { coracoes(botao, 10); nav.avancar(3); }
      else nav.avancar(4);
    }

    function habilitarConcluir() {
      $("[data-concluir]").disabled = estado.presente === null && !estado.pix;
    }

    function escolherPresente(botao) {
      const i = Number(botao.dataset.i);
      const marcar = estado.presente !== i;
      $$(".ur-presente").forEach((b) => {
        const ligado = b === botao && marcar;
        b.setAttribute("aria-pressed", String(ligado));
        b.querySelector(".estado").textContent = b.disabled ? "Já escolhido" : ligado ? "Escolhido" : "Escolher";
      });
      estado.presente = marcar ? i : null;
      if (marcar) { segurar(DADOS.presentes[i][2]); falar("Ele vai adorar!"); }
      else { largar(); falar(FALAS[3]); }
      habilitarConcluir();
    }

    async function copiarPix(botao) {
      await K.copiar(DADOS.pix);
      if (!raiz) return; // fechou enquanto copiava
      const rotulo = botao.querySelector("b");
      rotulo.textContent = "Copiado";
      estado.pix = true;
      habilitarConcluir();
      falar("Obrigado pelo carinho!");
      pulinho();
      coracoes(botao, 6);
      setTimeout(() => { if (rotulo.isConnected) rotulo.textContent = "Copiar"; }, 1800);
    }

    function resumo() {
      const titulo = $("[data-ok-titulo]");
      const carimbo = $("[data-carimbo]");
      const lista = $("[data-resumo]");
      const texto = (t) => Object.assign(document.createElement("span"), { textContent: t });

      if (estado.resp === null) {
        // Rolou até o fim sem responder: pede para voltar, sem comemorar.
        titulo.textContent = "Falta confirmar";
        lista.replaceChildren(texto("Volte e diga se você vem."));
        carimbo.style.display = "none";
        falar("Você vem?");
        return;
      }
      carimbo.style.display = "";
      const nao = estado.resp === "nao";
      titulo.textContent = nao ? "Obrigado por avisar" : "Tudo certo!";
      carimbo.textContent = nao ? "Recebido" : "Confirmado";
      const linhas = [];
      if (nao) {
        linhas.push("Vamos sentir a sua falta.");
      } else {
        linhas.push(estado.acomp ? `Você e mais ${estado.acomp}` : "Só você");
        if (estado.presente !== null) linhas.push(`Presente: ${DADOS.presentes[estado.presente][0]}`);
        else if (estado.pix) linhas.push("Contribuição por Pix");
      }
      lista.replaceChildren(...linhas.map(texto));

      K.contar($("[data-n-conf]"), PAINEL.confirmados, PAINEL.confirmados + (nao ? 0 : 1), { atraso: 0.9 });
      K.contar($("[data-n-pess]"), PAINEL.pessoas, PAINEL.pessoas + (nao ? 0 : 1 + estado.acomp), { atraso: 0.9 });

      falar(nao ? "Até a próxima!" : FALAS[4]);
      if (nao) { acenar(mini()); carimbar(carimbo); return; }
      carimbar(carimbo);
      if (!estado.festejou) { estado.festejou = true; chuvaDeCoracoes(); }
      pulinho();
    }

    /* ---------- 7. O ursinho e os efeitos ---------- */
    function entradaCapa() {
      if (K.semMov()) return;
      const capa = $(".ur-capa");
      gsap.timeline({ delay: 0.2 })
        .from(capa.querySelectorAll(".ur-estrela"), { scale: 0, rotation: -90, duration: 0.5, ease: "back.out(2.4)", stagger: 0.1 }, 0)
        .from(capa.querySelector(".ur-chamada"), { y: -14, autoAlpha: 0, duration: 0.5 }, 0.1)
        // o ursinho sobe de baixo, como se espiasse
        .from(capa.querySelector(".ur-grande"), { y: 90, scale: 0.8, autoAlpha: 0, duration: 0.9, ease: "back.out(1.6)" }, 0.15)
        .from(capa.querySelector(".ur-pre"), { y: 16, autoAlpha: 0, duration: 0.4 }, 0.6)
        .from(capa.querySelector(".ur-nome"), { scale: 0.4, autoAlpha: 0, duration: 0.9, ease: "elastic.out(1, 0.55)" }, 0.7)
        .from(capa.querySelectorAll(".ur-data, .ur-pe .ur-btn"), { y: 22, autoAlpha: 0, duration: 0.5, ease: "back.out(1.6)", stagger: 0.08 }, 1)
        .add(() => { if (raiz) { acenar(capa.querySelector(".urso")); movimentoContinuo(); } }, 1.05);
    }

    // Depois da entrada: o ursinho acena de tempos em tempos, pisca e balança a cabeça; as estrelas piscam.
    function movimentoContinuo() {
      const grande = $(".ur-capa .urso");
      continuas.push(gsap.to(grande.querySelector(".u-cabeca"), { rotation: 3, svgOrigin: "60 92", duration: 1.8, ease: "sine.inOut", yoyo: true, repeat: -1 }));
      continuas.push(gsap.timeline({ repeat: -1, repeatDelay: 4 }).add(() => acenar(grande)).to({}, { duration: 1.8 }));
      $$(".urso").forEach((u, k) => {
        continuas.push(
          gsap.timeline({ repeat: -1, repeatDelay: 2.4 + k * 0.7 })
            .to(u.querySelector(".u-olhos"), { scaleY: 0.1, svgOrigin: "60 52", duration: 0.08, yoyo: true, repeat: 1 })
        );
      });
      continuas.push(gsap.to($$(".ur-estrela"), { opacity: 0.35, scale: 0.8, transformOrigin: "50% 50%", duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.3 }));
    }

    // A frase do balão de fala.
    function falar(texto) {
      const el = $("[data-fala]");
      if (!el || el.textContent === texto) return;
      el.textContent = texto;
      if (!K.semMov()) {
        gsap.fromTo(el, { scale: 0.85, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.35, ease: "back.out(2)", transformOrigin: "0% 80%", overwrite: "auto" });
      }
    }

    function pulinho() {
      if (K.semMov() || !raiz) return;
      gsap.fromTo(mini(), { y: 0 }, { y: -8, duration: 0.16, yoyo: true, repeat: 1, ease: "power2.out", overwrite: "auto" });
    }

    function acenar(svg) {
      if (K.semMov() || !svg) return;
      const braco = svg.querySelector(".u-braco-d");
      gsap.timeline()
        .to(braco, { rotation: -125, svgOrigin: "88 82", duration: 0.35, ease: "back.out(1.7)" })
        .to(braco, { rotation: -100, duration: 0.18, yoyo: true, repeat: 5, ease: "sine.inOut" })
        .to(braco, { rotation: 0, duration: 0.4, ease: "power2.inOut" });
    }

    function humor(h) {
      mini().dataset.humor = h;
    }

    function inclinar(graus) {
      if (K.semMov()) return;
      gsap.to(mini().querySelector(".u-cabeca"), { rotation: graus, svgOrigin: "60 92", duration: 0.5, ease: "back.out(2)" });
    }

    // Segura uma caixinha com o laço da cor do presente escolhido.
    function segurar(cor) {
      const g = mini().querySelector(".u-presente");
      mini().style.setProperty("--presente", cor);
      if (K.semMov()) { g.style.opacity = "1"; return; }
      gsap.fromTo(g, { autoAlpha: 0, scale: 0.2, svgOrigin: "60 114" }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(2.2)" });
      pulinho();
    }

    function largar() {
      const g = mini().querySelector(".u-presente");
      if (K.semMov()) { g.style.opacity = "0"; return; }
      gsap.to(g, { autoAlpha: 0, scale: 0.2, svgOrigin: "60 114", duration: 0.25, ease: "power2.in" });
    }

    // O carimbo cai com força e a página dá uma sacudida.
    function carimbar(el) {
      if (K.semMov()) { el.classList.add("ligado"); return; }
      gsap.timeline({ delay: 0.5 })
        .fromTo(el, { scale: 2.6, rotation: -32, autoAlpha: 0 }, { scale: 1, rotation: -8, autoAlpha: 1, duration: 0.32, ease: "power3.in" })
        .fromTo($(".ur-livro"), { x: -4 }, { x: 0, duration: 0.3, ease: "elastic.out(1.2, 0.2)" }, 0.3)
        .fromTo(el, { scale: 1.12 }, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" }, 0.32);
    }

    // Balança a placa de madeira ao chegar na tela de detalhes.
    function balancarPlaca(tela) {
      if (K.semMov()) return;
      gsap.fromTo(tela.querySelector(".ur-placa"), { rotation: -6 }, { rotation: 0, transformOrigin: "50% 0%", duration: 1.2, ease: "elastic.out(1, 0.3)", delay: 0.35 });
    }

    function coracao(k) {
      const i = document.createElement("i");
      i.className = "ur-coracao";
      i.innerHTML = coracaoSvg(CORES_CORACAO[k % CORES_CORACAO.length]);
      return i;
    }

    // Corações que saem de um elemento e sobem.
    function coracoes(origem, n) {
      if (K.semMov() || !raiz || !origem) return;
      const area = $(".ur-chuva");
      const r = raiz.getBoundingClientRect();
      const o = origem.getBoundingClientRect();
      const cx = o.left + o.width / 2 - r.left;
      const cy = o.top + o.height / 2 - r.top;
      for (let k = 0; k < n; k++) {
        const c = coracao(k);
        area.append(c);
        gsap.set(c, { x: cx, y: cy, xPercent: -50, yPercent: -50, scale: gsap.utils.random(0.6, 1.2), rotation: gsap.utils.random(-25, 25) });
        gsap.timeline({ onComplete: () => c.remove() })
          .to(c, { x: cx + gsap.utils.random(-60, 60), y: cy - gsap.utils.random(70, 150), duration: 1.1, ease: "power2.out", force3D: true })
          .to(c, { autoAlpha: 0, y: "-=30", duration: 0.5, ease: "power1.in" }, 0.7);
      }
    }

    // Chuva de corações subindo na tela final.
    function chuvaDeCoracoes() {
      if (K.semMov() || !raiz) return;
      const area = $(".ur-chuva");
      const w = raiz.clientWidth;
      const h = raiz.clientHeight;
      const n = w < 500 ? AJ.chuvaCelular : AJ.chuvaGrande;
      for (let k = 0; k < n; k++) {
        const c = coracao(k);
        area.append(c);
        const atraso = gsap.utils.random(0.4, 1.4);
        const duracao = gsap.utils.random(2, 3.4);
        gsap.set(c, { x: gsap.utils.random(0, w), y: h + 30, scale: gsap.utils.random(0.6, 1.3), rotation: gsap.utils.random(-20, 20) });
        gsap.to(c, { y: -40, duration: duracao, delay: atraso, ease: "power1.out", force3D: true, onComplete: () => c.remove() });
        gsap.to(c, { x: `+=${gsap.utils.random(-30, 30)}`, duration: gsap.utils.random(0.5, 0.9), delay: atraso, ease: "sine.inOut", yoyo: true, repeat: Math.ceil(duracao / 0.7) });
      }
    }
  }

  window.Modelos.ursinho = { nome: "Ursinho", montar };
})();
