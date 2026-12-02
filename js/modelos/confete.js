/* =====================================================================
   MODELO CONFETE  (aniversário)
   Personalidade: festa de criança. Tudo "pula": papel picado cai quicando,
   as letras do nome saltam, botões soltam confete quando tocados e a
   confirmação termina com chuva de confete.

   Dois jeitos de navegar (o convidado troca na chave do topo do convite):
   - ROLAR (começa assim): as 5 telas ficam uma embaixo da outra; rola com o dedo
     e os itens de cada tela aparecem quando ela chega.
   - PASSO A PASSO: uma tela por vez, com os botões.
   O estado (resposta, acompanhantes, presente) é o mesmo nos dois.

   Mapa do arquivo
   0. CONTEÚDO .......... textos de exemplo (troque aqui)
   1. AJUSTES ........... tempos e curvas do movimento
   2. Marcação .......... o HTML do convite
   3. Montar/desmontar .. o que o carrossel chama (destruir e mudarModo)
   4. Navegação ......... passo a passo ("estouro") e rolagem (aparece ao chegar)
   5. Telas ............. presença, acompanhantes, presente, Pix, resumo
   6. Efeitos ........... entrada da capa, estouro de confete, chuva, mola
   ===================================================================== */
(() => {
  const K = window.Kit;
  if (!K) return;

  /* ---------- 0. CONTEÚDO (de mentira) ---------- */
  const DADOS = {
    pre: "Festa da",
    nome: "Bia",
    idade: 8,
    hora: "16h",
    dias: 21,                         // a festa fica sempre 21 dias à frente de hoje
    local: "Buffet Mundo Feliz",
    endereco: "Rua das Palmeiras, 210",
    pix: "pix@convite.exemplo",
    presentes: [                      // [nome, já escolhido por outro convidado?]
      ["Kit de massinha", false],
      ["Patins", true],
      ["Jogo de tabuleiro", false],
      ["Kit de pintura", false],
    ],
    mensagemWhatsApp: "Olá, Matheus! Quero o convite modelo Confete.",
  };
  const PAINEL = { confirmados: 14, pessoas: 37 };   // painel antes da resposta
  const MAX_ACOMPANHANTES = 3;
  const CORES = ["#ff5a4d", "#2b3cff", "#ffc400", "#2fbf71", "#ff8ab0"];

  /* ---------- 1. AJUSTES ---------- */
  const AJ = {
    entra: "back.out(1.7)",   // tela nova entra passando um pouco do ponto
    sai: "power2.in",
    salto: "back.out(3)",     // letras e números que pulam
    troca: 0.5,
    saida: 0.22,
    intervalo: 0.06,
    estouro: 12,              // papéis por toque em botão
    chuvaCelular: 50,
    chuvaGrande: 70,
  };

  /* ---------- 2. Marcação ---------- */
  // Papel picado fixo da capa: [x %, y %, rotação, bola?]. Fica longe do nome.
  const PECAS = [
    [8, 10, 20], [22, 5, 0, 1], [40, 12, -30], [63, 6, 0, 1], [82, 12, 50], [93, 25, 0, 1],
    [5, 30, 0, 1], [91, 44, -15], [4, 57, 70], [94, 63, 0, 1], [11, 73, 0, 1], [88, 76, 25],
    [28, 80, 0, 1], [72, 82, -45], [52, 3, 10], [17, 88, 35],
  ];
  const SETA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg>';

  function marcacao(data) {
    const pecas = PECAS.map(([x, y, rot, bola], k) =>
      `<i class="cf-peca${bola ? " bola" : ""}" style="left:${x}%;top:${y}%;transform:rotate(${rot}deg);background:${CORES[k % CORES.length]}"></i>`
    ).join("");
    const letras = [...DADOS.nome].map((l) => `<span aria-hidden="true">${l}</span>`).join("");
    const presentes = DADOS.presentes.map(([nome, tomado], i) => `
      <li><button type="button" class="cf-presente" data-i="${i}" aria-pressed="false"${tomado ? " disabled" : ""}>
        <i class="cor" style="--c:${CORES[(i + 1) % CORES.length]}" aria-hidden="true"></i>
        <span class="nome">${nome}</span>
        <span class="estado">${tomado ? "Já escolhido" : "Escolher"}</span>
      </button></li>`).join("");
    const pontos = [0, 1, 2, 3, 4].map((k) => `<i class="cf-ponto" style="--c:${CORES[k]}"></i>`).join("");

    return `
<div class="cf">
  <div class="cf-topo">
    <button type="button" class="cf-voltar oculto" aria-label="Voltar">${SETA}</button>
    <div class="cf-pontos" aria-hidden="true">${pontos}</div>
  </div>

  <div class="cf-rolagem">
  <section class="cf-tela cf-capa" aria-label="Capa">
    <div class="cf-pecas" aria-hidden="true">${pecas}</div>
    <p class="cf-chamada">Você foi convidado!</p>
    <div class="cf-centro">
      <p class="cf-pre">${DADOS.pre}</p>
      <p class="cf-nome" aria-label="${DADOS.nome}">${letras}</p>
      <p class="cf-selo"><span class="cf-selo-anel" aria-hidden="true"></span><b>${DADOS.idade}</b><small>anos</small></p>
    </div>
    <div class="cf-pe">
      <p class="cf-data">${data.curta}, ${DADOS.hora}</p>
      <button type="button" class="cf-btn" data-avancar>Abrir convite</button>
    </div>
  </section>

  <section class="cf-tela" aria-label="Quando e onde" hidden>
    <h3 class="cf-titulo" data-in>Quando e onde</h3>
    <div class="cf-quando" data-in>
      <div class="cf-cal" aria-hidden="true">
        <span class="cf-cal-mes">${data.mesCurto}</span>
        <b class="cf-cal-dia" data-contar-de="1" data-contar-ate="${data.dia}">${data.dia}</b>
      </div>
      <div>
        <p class="cf-semana">${data.semana}</p>
        <p class="cf-hora">às ${DADOS.hora}</p>
        <p class="sr-only">${data.longa}</p>
      </div>
    </div>
    <div class="cf-local" data-in>
      <span class="cf-rot">Local</span>
      <strong>${DADOS.local}</strong>
      <em>${DADOS.endereco}</em>
    </div>
    <p class="cf-falta" data-in>Faltam <b data-contar-de="0" data-contar-ate="${DADOS.dias}">${DADOS.dias}</b> dias</p>
    <button type="button" class="cf-btn" data-in data-avancar>Quero ir</button>
  </section>

  <section class="cf-tela" aria-label="Confirmar presença" hidden>
    <h3 class="cf-titulo" data-in>Você vai?</h3>
    <div class="cf-escolha" data-in role="group" aria-label="Resposta">
      <button type="button" class="cf-opc cf-sim" data-resp="sim" aria-pressed="false">Vou!</button>
      <button type="button" class="cf-opc cf-nao" data-resp="nao" aria-pressed="false">Não posso</button>
    </div>
    <div class="cf-extra" hidden>
      <p class="cf-rot">Quem vai com você?</p>
      <div class="cf-stepper">
        <button type="button" class="cf-step" data-acomp="-1" aria-label="Menos um acompanhante" disabled>−</button>
        <output class="cf-acomp-n" aria-live="polite">0</output>
        <button type="button" class="cf-step" data-acomp="1" aria-label="Mais um acompanhante">+</button>
      </div>
      <div class="cf-nomes"></div>
    </div>
    <button type="button" class="cf-btn cf-fim" data-in data-confirmar disabled>Confirmar presença</button>
  </section>

  <section class="cf-tela" aria-label="Presente" hidden>
    <h3 class="cf-titulo" data-in>Escolha um presente</h3>
    <ul class="cf-presentes" data-in>${presentes}</ul>
    <div class="cf-pix" data-in>
      <p class="cf-rot">Ou contribua com Pix</p>
      <button type="button" class="cf-pix-btn" data-pix><span>${DADOS.pix}</span><b>Copiar</b></button>
    </div>
    <button type="button" class="cf-btn cf-fim" data-in data-concluir disabled>Concluir</button>
  </section>

  <section class="cf-tela cf-pronto" aria-label="Pronto" hidden>
    <svg class="cf-ok" data-in viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <circle cx="24" cy="24" r="22"/><path pathLength="1" d="M14 25l7 7 14-15"/>
    </svg>
    <h3 class="cf-titulo" data-in data-ok-titulo>Presença confirmada!</h3>
    <p class="cf-resumo" data-in data-resumo></p>
    <div class="cf-painel" data-in>
      <p class="cf-rot">Painel do organizador</p>
      <div><b data-n-conf>${PAINEL.confirmados}</b><span>confirmados</span></div>
      <div><b data-n-pess>${PAINEL.pessoas}</b><span>pessoas</span></div>
    </div>
    <a class="cf-btn cf-fim" data-in href="${K.linkWhatsApp(DADOS.mensagemWhatsApp)}" target="_blank" rel="noopener">Quero este modelo</a>
    <button type="button" class="cf-refazer" data-in data-reiniciar>Ver de novo</button>
  </section>
  </div>

  <div class="cf-chuva" aria-hidden="true"></div>
  <p class="sr-only" aria-live="polite" data-aviso></p>
</div>`;
  }

  /* ---------- 3. Montar / desmontar ---------- */
  function montar(alvo) {
    let raiz = null;
    let estado = null;
    let limpezas = [];      // funções que desligam eventos
    let continuas = [];     // animações que repetem para sempre
    let modoAtual = "rolar";      // lembra a escolha, mesmo depois de "Ver de novo"
    let desligarRolagem = null;   // desliga o observador da rolagem
    const $ = (s) => raiz.querySelector(s);
    const $$ = (s) => [...raiz.querySelectorAll(s)];
    const telas = () => $$(".cf-tela");

    function iniciar() {
      // O HTML nasce no formato "passo a passo" (só a capa à vista); se o modo for rolar, converte logo abaixo.
      estado = {
        modo: "passos", tela: 0, historico: [], reveladas: new Set([0]), transicao: null,
        resp: null, acomp: 0, presente: null, pix: false, ocupado: false, festejou: false,
      };
      alvo.innerHTML = marcacao(K.dataFutura(DADOS.dias));
      raiz = alvo.querySelector(".cf");
      raiz.dataset.modo = "passos";
      raiz.addEventListener("click", aoClicar);
      if (window.gsap) {
        limpezas.push(K.toqueMola(raiz, ".cf-btn, .cf-opc, .cf-step, .cf-presente, .cf-pix-btn, .cf-voltar, .cf-refazer"));
      }
      sincronizarTopo();
      entradaCapa();
      if (modoAtual === "rolar") mudarModo("rolar");
    }

    function parar() {
      if (desligarRolagem) { desligarRolagem(); desligarRolagem = null; }
      if (estado && estado.transicao) estado.transicao.kill();
      limpezas.forEach((f) => f());
      limpezas = [];
      continuas.forEach((a) => a.kill());
      continuas = [];
      if (window.gsap && raiz) gsap.killTweensOf(raiz.querySelectorAll("*"));
      alvo.replaceChildren();
      raiz = null;
    }

    iniciar();
    return { destruir: parar, mudarModo };

    /* ---------- 4. Navegação ---------- */
    // Passo a passo: uma tela por vez.
    function irPara(i, { voltando = false } = {}) {
      if (estado.modo !== "passos" || estado.ocupado || i === estado.tela) return;
      const lista = telas();
      const atual = lista[estado.tela];
      const prox = lista[i];
      if (!voltando) estado.historico.push(estado.tela);
      estado.tela = i;
      sincronizarTopo();
      prox.hidden = false;
      prox.scrollTop = 0;
      $("[data-aviso]").textContent = prox.getAttribute("aria-label");
      aoEntrar(i, prox);

      if (K.semMov()) {
        atual.hidden = true;
        focarTitulo(prox);
        return;
      }

      // Estouro: a tela atual encolhe e some; a nova entra grande e assenta pulando.
      estado.ocupado = true;
      const lado = voltando ? -1 : 1;
      estado.transicao = gsap.timeline({ onComplete: () => { estado.ocupado = false; estado.transicao = null; focarTitulo(prox); } })
        .to(atual, { scale: lado > 0 ? 0.9 : 1.06, rotation: -2 * lado, autoAlpha: 0, duration: AJ.saida, ease: AJ.sai })
        .add(() => { atual.hidden = true; gsap.set(atual, { clearProps: "transform,opacity,visibility" }); })
        .fromTo(prox,
          { scale: lado > 0 ? 1.12 : 0.9, rotation: 2 * lado, autoAlpha: 0 },
          { scale: 1, rotation: 0, autoAlpha: 1, duration: AJ.troca, ease: AJ.entra, clearProps: "transform,opacity,visibility" },
          AJ.saida * 0.6)
        .fromTo(prox.querySelectorAll("[data-in]"),
          { y: 26, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.45, ease: "back.out(1.6)", stagger: AJ.intervalo, clearProps: "transform,opacity,visibility" },
          "<0.08");
    }

    function voltar() {
      if (estado.modo !== "passos") return;
      if (estado.historico.length) irPara(estado.historico.pop(), { voltando: true });
    }

    // Botões "Abrir convite", "Quero ir", "Confirmar", "Concluir": no passo a passo trocam de tela,
    // no modo rolar levam a rolagem até a tela de destino.
    function avancarPara(i) {
      const lista = telas();
      const alvoTela = lista[Math.min(i, lista.length - 1)];
      if (estado.modo === "rolar") {
        $(".cf-rolagem").scrollTo({ top: alvoTela.offsetTop, behavior: K.semMov() ? "auto" : "smooth" });
      } else {
        irPara(i);
      }
    }

    function sincronizarTopo() {
      $$(".cf-ponto").forEach((p, k) => {
        p.classList.toggle("feito", k < estado.tela);
        p.classList.toggle("atual", k === estado.tela);
      });
      // Voltar só existe no passo a passo (rolando, basta rolar para cima).
      $(".cf-voltar").classList.toggle("oculto", estado.modo !== "passos" || estado.tela === 0 || estado.tela === 4);
    }

    /* ----- modo rolar ----- */
    // Descobre qual tela está no meio da janela: ela vira a "atual" (bolinhas) e, na primeira vez,
    // seus itens aparecem. Observa uma faixa fina no meio, assim funciona mesmo se a tela for mais alta que a janela.
    function ligarRolagem() {
      const lista = telas();
      const obs = new IntersectionObserver((entradas) => {
        entradas.forEach((e) => {
          if (e.isIntersecting) atualizarTelaAtual(lista.indexOf(e.target));
        });
      }, { root: $(".cf-rolagem"), rootMargin: "-45% 0px -45% 0px", threshold: 0 });
      lista.forEach((t) => obs.observe(t));
      return () => obs.disconnect();
    }

    function atualizarTelaAtual(i) {
      if (i < 0 || !raiz) return;
      const tela = telas()[i];
      estado.tela = i;
      sincronizarTopo();
      $("[data-aviso]").textContent = tela.getAttribute("aria-label");
      // Contagens da tela de detalhes só na primeira vez; o resumo sempre (a resposta pode ter mudado).
      if (i === 4 || !estado.reveladas.has(i)) aoEntrar(i, tela);
      if (!estado.reveladas.has(i)) {
        estado.reveladas.add(i);
        if (!K.semMov()) {
          gsap.to(tela.querySelectorAll("[data-in]"), {
            autoAlpha: 1, y: 0, duration: 0.5, ease: "back.out(1.6)", stagger: AJ.intervalo,
            clearProps: "transform,opacity,visibility",
          });
        }
      }
    }

    // Chamada pela chave "Rolar | Passo a passo" do convite aberto.
    function mudarModo(novo) {
      if (!raiz || novo === estado.modo) return;
      modoAtual = novo;
      estado.modo = novo;
      raiz.dataset.modo = novo;
      if (desligarRolagem) { desligarRolagem(); desligarRolagem = null; }
      // Se estava no meio de uma troca de tela, cancela (o que sobrar de estilo é limpo abaixo).
      if (estado.transicao) { estado.transicao.kill(); estado.transicao = null; }
      estado.ocupado = false;

      const lista = telas();
      if (novo === "rolar") {
        lista.forEach((tela, i) => {
          tela.hidden = false;
          if (K.semMov()) return;
          gsap.set(tela, { clearProps: "transform,opacity,visibility" });
          // O que ainda não foi visto espera escondido; o que já foi visto fica como está.
          if (estado.reveladas.has(i)) gsap.set(tela.querySelectorAll("[data-in]"), { clearProps: "transform,opacity,visibility" });
          else gsap.set(tela.querySelectorAll("[data-in]"), { autoAlpha: 0, y: 24 });
        });
        desligarRolagem = ligarRolagem();
        // Pula (sem animar) para a tela em que a pessoa estava.
        requestAnimationFrame(() => {
          const atualTela = raiz && telas()[estado.tela];
          if (atualTela) $(".cf-rolagem").scrollTo({ top: atualTela.offsetTop, behavior: "auto" });
        });
      } else {
        lista.forEach((tela, i) => {
          tela.hidden = i !== estado.tela;
          if (K.semMov()) return;
          gsap.set(tela, { clearProps: "transform,opacity,visibility" });
          gsap.set(tela.querySelectorAll("[data-in]"), { clearProps: "transform,opacity,visibility" });
        });
      }
      sincronizarTopo();
    }

    function focarTitulo(tela) {
      const titulo = tela.querySelector(".cf-titulo");
      if (!titulo) return;
      titulo.tabIndex = -1;
      titulo.focus({ preventScroll: true });
    }

    function aoEntrar(i, tela) {
      if (i === 1) {
        tela.querySelectorAll("[data-contar-ate]").forEach((el) =>
          K.contar(el, Number(el.dataset.contarDe), Number(el.dataset.contarAte), { atraso: 0.35, duracao: 1 })
        );
      }
      if (i === 4) resumo();
    }

    function aoClicar(e) {
      const b = e.target.closest("button");
      if (!b || !raiz.contains(b)) return;
      if (b.matches("[data-avancar]")) { estourar(b); avancarPara(estado.tela + 1); }
      else if (b.matches(".cf-voltar")) voltar();
      else if (b.matches("[data-resp]")) responder(b);
      else if (b.matches("[data-acomp]")) acompanhantes(Number(b.dataset.acomp));
      else if (b.matches("[data-confirmar]")) confirmar(b);
      else if (b.matches(".cf-presente")) escolherPresente(b);
      else if (b.matches("[data-pix]")) copiarPix(b);
      else if (b.matches("[data-concluir]")) { estourar(b); avancarPara(4); }
      else if (b.matches("[data-reiniciar]")) { parar(); iniciar(); }
    }

    /* ---------- 5. Telas ---------- */
    function responder(botao) {
      estado.resp = botao.dataset.resp;
      $$("[data-resp]").forEach((b) => b.setAttribute("aria-pressed", String(b === botao)));
      const extra = $(".cf-extra");
      if (estado.resp === "sim") {
        estourar(botao, 16);
        if (extra.hidden) abrirBloco(extra);
      } else {
        balancar(botao);
        if (!extra.hidden) fecharBloco(extra);
      }
      const confirmarBtn = $("[data-confirmar]");
      confirmarBtn.disabled = false;
      confirmarBtn.textContent = estado.resp === "sim" ? "Confirmar presença" : "Enviar resposta";
    }

    function acompanhantes(delta) {
      const novo = Math.min(MAX_ACOMPANHANTES, Math.max(0, estado.acomp + delta));
      if (novo === estado.acomp) return;
      const caixa = $(".cf-nomes");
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
      } else {
        const ultima = caixa.lastElementChild;
        if (K.semMov()) ultima.remove();
        else gsap.to(ultima, { height: 0, autoAlpha: 0, duration: 0.25, ease: "power2.in", onComplete: () => ultima.remove() });
      }
      estado.acomp = novo;
      const numero = $(".cf-acomp-n");
      numero.textContent = novo;
      if (!K.semMov()) gsap.fromTo(numero, { scale: 1.6 }, { scale: 1, duration: 0.45, ease: AJ.salto });
      $("[data-acomp='-1']").disabled = novo === 0;
      $("[data-acomp='1']").disabled = novo === MAX_ACOMPANHANTES;
    }

    function confirmar(botao) {
      if (!estado.resp) return;
      if (estado.resp === "sim") { estourar(botao); avancarPara(3); }
      else avancarPara(4);
    }

    function habilitarConcluir() {
      $("[data-concluir]").disabled = estado.presente === null && !estado.pix;
    }

    function escolherPresente(botao) {
      const i = Number(botao.dataset.i);
      const marcar = estado.presente !== i;
      $$(".cf-presente").forEach((b) => {
        const ligado = b === botao && marcar;
        b.setAttribute("aria-pressed", String(ligado));
        b.querySelector(".estado").textContent = b.disabled ? "Já escolhido" : ligado ? "Escolhido" : "Escolher";
      });
      estado.presente = marcar ? i : null;
      if (marcar) { estourar(botao, 8); pular(botao); }
      habilitarConcluir();
    }

    async function copiarPix(botao) {
      await K.copiar(DADOS.pix);
      if (!raiz) return; // fechou enquanto copiava
      const rotulo = botao.querySelector("b");
      rotulo.textContent = "Copiado";
      estado.pix = true;
      habilitarConcluir();
      pular(botao);
      setTimeout(() => { if (rotulo.isConnected) rotulo.textContent = "Copiar"; }, 1800);
    }

    function resumo() {
      const ok = $(".cf-ok");
      if (estado.resp === null) {
        // Rolou até o fim sem responder: pede para voltar, sem comemorar.
        $("[data-ok-titulo]").textContent = "Falta confirmar";
        $("[data-resumo]").replaceChildren(Object.assign(document.createElement("span"), { textContent: "Volte e diga se você vai." }));
        ok.style.display = "none";
        return;
      }
      ok.style.display = "";
      const nao = estado.resp === "nao";
      $("[data-ok-titulo]").textContent = nao ? "Obrigado por avisar" : "Presença confirmada!";
      const linhas = [];
      if (nao) {
        linhas.push("Vamos sentir a sua falta.");
      } else {
        linhas.push(estado.acomp ? `Você e mais ${estado.acomp}` : "Só você");
        if (estado.presente !== null) linhas.push(`Presente: ${DADOS.presentes[estado.presente][0]}`);
        else if (estado.pix) linhas.push("Contribuição por Pix");
      }
      $("[data-resumo]").replaceChildren(...linhas.map((t) => Object.assign(document.createElement("span"), { textContent: t })));

      K.contar($("[data-n-conf]"), PAINEL.confirmados, PAINEL.confirmados + (nao ? 0 : 1), { atraso: 0.7 });
      K.contar($("[data-n-pess]"), PAINEL.pessoas, PAINEL.pessoas + (nao ? 0 : 1 + estado.acomp), { atraso: 0.7 });

      if (!K.semMov()) {
        gsap.fromTo(ok.querySelector("circle"), { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.55, delay: 0.25, ease: "back.out(2)" });
        gsap.fromTo(ok.querySelector("path"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45, delay: 0.6, ease: "power2.out" });
      }
      if (!nao && !estado.festejou) { estado.festejou = true; chuva(); }
    }

    /* ---------- 6. Efeitos ---------- */
    function entradaCapa() {
      if (K.semMov()) return;
      const capa = $(".cf-capa");
      const pecas = capa.querySelectorAll(".cf-peca");
      const letras = capa.querySelectorAll(".cf-nome span");
      const altura = raiz.clientHeight;

      gsap.timeline({ delay: 0.25 })
        // papel picado cai do alto e quica no lugar
        .from(pecas, {
          y: () => -gsap.utils.random(altura * 0.3, altura * 0.9),
          rotation: () => gsap.utils.random(-240, 240),
          duration: () => gsap.utils.random(0.9, 1.4),
          ease: "bounce.out", stagger: 0.03,
        }, 0)
        .from(capa.querySelectorAll(".cf-chamada, .cf-pre"), { y: 20, autoAlpha: 0, duration: 0.4, stagger: 0.08 }, 0.2)
        // letras do nome saltam uma a uma
        .from(letras, { scale: 0, y: 40, rotation: () => gsap.utils.random(-25, 25), duration: 0.7, ease: AJ.salto, stagger: 0.09 }, 0.35)
        // selo da idade chega girando
        .from(capa.querySelector(".cf-selo"), { scale: 0, rotation: -200, duration: 0.8, ease: "back.out(1.8)" }, 0.65)
        .from(capa.querySelectorAll(".cf-data, .cf-pe .cf-btn"), { y: 24, autoAlpha: 0, duration: 0.5, ease: "back.out(1.6)", stagger: 0.08 }, 0.75)
        .add(movimentoContinuo);
    }

    // Depois da entrada: papel balança, anel do selo gira, letras fazem "ola" de vez em quando.
    function movimentoContinuo() {
      if (!raiz) return;
      const capa = $(".cf-capa");
      capa.querySelectorAll(".cf-peca").forEach((p) => {
        continuas.push(gsap.to(p, {
          rotation: `+=${gsap.utils.random(-25, 25)}`, y: gsap.utils.random(-4, 4),
          duration: gsap.utils.random(1.6, 2.6), ease: "sine.inOut", yoyo: true, repeat: -1,
        }));
      });
      continuas.push(gsap.to(capa.querySelector(".cf-selo-anel"), { rotation: 360, duration: 14, ease: "none", repeat: -1 }));
      continuas.push(
        gsap.timeline({ repeat: -1, repeatDelay: 2.6 })
          .to(capa.querySelectorAll(".cf-nome span"), { y: -10, duration: 0.22, ease: "power2.out", yoyo: true, repeat: 1, stagger: 0.09 })
      );
    }

    function papeis(n) {
      const area = $(".cf-chuva");
      return Array.from({ length: n }, (_, k) => {
        const p = document.createElement("i");
        p.className = k % 3 === 0 ? "cf-papel bola" : "cf-papel";
        p.style.background = CORES[k % CORES.length];
        area.append(p);
        return p;
      });
    }

    // Papel picado sai do botão tocado, sobe e cai.
    function estourar(origem, n = AJ.estouro) {
      if (K.semMov() || !raiz) return;
      const r = raiz.getBoundingClientRect();
      const o = origem.getBoundingClientRect();
      const cx = o.left + o.width / 2 - r.left;
      const cy = o.top + o.height / 2 - r.top;
      papeis(n).forEach((p) => {
        const angulo = gsap.utils.random(-Math.PI * 0.92, -Math.PI * 0.08);
        const distancia = gsap.utils.random(r.width * 0.12, r.width * 0.32);
        gsap.set(p, { x: cx, y: cy, xPercent: -50, yPercent: -50, rotation: gsap.utils.random(0, 360) });
        gsap.timeline({ onComplete: () => p.remove() })
          .to(p, { x: cx + Math.cos(angulo) * distancia, y: cy + Math.sin(angulo) * distancia, rotation: `+=${gsap.utils.random(-300, 300)}`, duration: 0.45, ease: "power2.out", force3D: true })
          .to(p, { y: `+=${r.height * 0.25}`, autoAlpha: 0, rotation: `+=${gsap.utils.random(-200, 200)}`, duration: 0.7, ease: "power1.in" });
      });
    }

    // Chuva de confete na tela final.
    function chuva() {
      if (K.semMov() || !raiz) return;
      const w = raiz.clientWidth;
      const h = raiz.clientHeight;
      papeis(w < 500 ? AJ.chuvaCelular : AJ.chuvaGrande).forEach((p) => {
        const atraso = gsap.utils.random(0, 0.9);
        const duracao = gsap.utils.random(1.8, 3);
        gsap.set(p, { x: gsap.utils.random(0, w), y: -20, rotation: gsap.utils.random(0, 360) });
        gsap.to(p, { y: h + 30, rotation: `+=${gsap.utils.random(-600, 600)}`, duration: duracao, delay: atraso, ease: "none", force3D: true, onComplete: () => p.remove() });
        gsap.to(p, { x: `+=${gsap.utils.random(-28, 28)}`, duration: gsap.utils.random(0.35, 0.7), delay: atraso, ease: "sine.inOut", yoyo: true, repeat: Math.ceil(duracao / 0.5) });
      });
    }

    function pular(el) {
      if (K.semMov()) return;
      gsap.fromTo(el, { scale: 0.92 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)", overwrite: "auto" });
    }

    function balancar(el) {
      if (K.semMov()) return;
      gsap.fromTo(el, { rotation: -5 }, { rotation: 0, duration: 0.7, ease: "elastic.out(1, 0.3)" });
    }

    function abrirBloco(el) {
      el.hidden = false;
      if (K.semMov()) return;
      gsap.fromTo(el, { height: 0, autoAlpha: 0 }, { height: "auto", autoAlpha: 1, duration: 0.45, ease: "power3.out", clearProps: "height,opacity,visibility" });
    }

    function fecharBloco(el) {
      if (K.semMov()) { el.hidden = true; return; }
      gsap.to(el, {
        height: 0, autoAlpha: 0, duration: 0.3, ease: "power2.in",
        onComplete: () => { el.hidden = true; gsap.set(el, { clearProps: "height,opacity,visibility" }); },
      });
    }
  }

  window.Modelos.confete = { nome: "Confete", montar };
})();
