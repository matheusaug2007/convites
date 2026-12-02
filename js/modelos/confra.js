/* =====================================================================
   MODELO CONFRA  (confraternização de fim de ano)
   Jeito próprio: o convite é o GRUPO DA CONFRA, uma conversa. A organizadora (Clara) vai mandando
   as mensagens, uma de cada vez ("digitando..."), e a pessoa responde tocando em respostas rápidas:
   - enquete "Você vai?" (a barra dos votos mexe quando você vota);
   - quantos vão junto (e os nomes);
   - amigo secreto: quer entrar?;
   - "quem leva o quê" (um cartão com itens para reservar);
   - Pix da vaquinha.
   No fim, a Clara manda o resumo da sua confirmação e o painel do organizador.
   Visual de fim de ano (verde-pinheiro e dourado) com um fio de luzinhas piscando no topo.
   Não usa a chave Rolar | Passo a passo (por isso não tem mudarModo).

   Mapa do arquivo
   0. CONTEÚDO .......... textos de exemplo (troque aqui)
   1. AJUSTES ........... tempos do movimento
   2. Desenhos .......... luzinhas, árvore
   3. Marcação .......... o HTML do convite e das mensagens
   4. Montar/desmontar .. o que o carrossel chama (destruir)
   5. A conversa ........ mensagens, "digitando...", respostas rápidas
   6. O roteiro ......... o que a Clara pergunta e o que acontece com cada resposta
   7. Efeitos ........... confete dourado, enquete, lista
   ===================================================================== */
(() => {
  const K = window.Kit;
  if (!K) return;

  /* ---------- 0. CONTEÚDO (de mentira) ---------- */
  const DADOS = {
    grupo: "Confra 2026",
    membros: "Clara, Du, Bia e +12",
    organizadora: "Clara",
    hora: "20h",
    dias: 17,                         // a confra fica sempre 17 dias à frente de hoje
    local: "Sítio dos Pinheiros",
    endereco: "Estrada do Lago, km 4",
    traje: "Natalino, ou do seu jeito",
    amigoSecreto: { valor: "R$ 50", sorteio: "dia 12" },
    vaquinha: "R$ 40 por pessoa",
    pix: "pix@convite.exemplo",
    itens: [                          // [o que levar, quem já reservou (null = livre)]
      ["Bebidas", "Du"],
      ["Salgados", "Bia"],
      ["Sobremesa", null],
      ["Gelo e copos", null],
      ["Pão e frios", "Teo"],
      ["Playlist da noite", null],
    ],
    votos: { sim: 14, nao: 3 },       // votos da enquete antes do seu
    mensagemWhatsApp: "Olá, Matheus! Quero o convite modelo Confra.",
  };
  const PAINEL = { confirmados: 14, pessoas: 29 };   // painel antes da sua resposta
  const MAX_ACOMPANHANTES = 3;
  const CORES_CONFETE = ["#e8c35b", "#f4dc8f", "#d6453d", "#fff6e3", "#3f9b7f"];

  /* ---------- 1. AJUSTES ---------- */
  const AJ = {
    digitando: 650,           // ms que a Clara "digita" antes de cada mensagem
    pausa: 200,               // ms entre uma mensagem e a seguinte do mesmo grupo
    entrada: 0.4,             // quanto demora a mensagem para aparecer (s)
    confete: 36,              // peças de confete dourado no fim
  };

  /* ---------- 2. Desenhos ---------- */
  const ARVORE = '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 3l-8 11h4l-6 9h7v5h6v-5h7l-6-9h4z" fill="#0f3b32"/><circle cx="16" cy="9" r="1.6" fill="#d6453d"/><circle cx="12" cy="19" r="1.4" fill="#d6453d"/><circle cx="20" cy="22" r="1.4" fill="#d6453d"/></svg>';

  // Fio de luzinhas: 8 curvas com uma lâmpada no meio de cada (as cores se alternam e piscam).
  function luzes() {
    const cores = ["#d6453d", "#e8c35b", "#3f9b7f", "#7fb8ff"];
    let fio = "M0 2";
    let lampadas = "";
    for (let k = 0; k < 8; k++) {
      fio += ` Q${(6.25 + 12.5 * k).toFixed(2)} 12 ${(12.5 * (k + 1)).toFixed(2)} 2`;
      lampadas += `<circle class="luz" style="--d:${(k * 0.37).toFixed(2)}s" cx="${(6.25 + 12.5 * k).toFixed(2)}" cy="7.6" r="1.7" fill="${cores[k % cores.length]}"/>`;
    }
    return `<svg class="cr-luzes" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="${fio}" fill="none" stroke="#071c18" stroke-width=".5"/>${lampadas}</svg>`;
  }

  /* ---------- 3. Marcação ---------- */
  function marcacao() {
    return `
<div class="cr">
  <header class="cr-topo">
    ${luzes()}
    <div class="cr-cab">
      <span class="cr-avatar">${ARVORE}</span>
      <div><strong>${DADOS.grupo}</strong><small data-status>${DADOS.membros}</small></div>
    </div>
  </header>

  <div class="cr-feed" role="log" aria-label="Conversa do grupo ${DADOS.grupo}" data-feed></div>

  <footer class="cr-compor" role="group" aria-label="Suas respostas" data-compor hidden></footer>

  <div class="cr-fx" aria-hidden="true"></div>
</div>`;
  }

  // Cartão com a data, o local e quantos dias faltam.
  function htmlData(data) {
    return `
<div class="cr-cartao-data">
  <div class="cr-dia"><b>${data.dia}</b><span>${data.mesCurto}</span></div>
  <div class="cr-onde">
    <p class="cr-sem">${data.semana}, às ${DADOS.hora}</p>
    <p class="cr-local"><strong>${DADOS.local}</strong><small>${DADOS.endereco}</small></p>
  </div>
</div>
<p class="cr-falta">Faltam <b data-dias>${DADOS.dias}</b> dias. Traje: ${DADOS.traje}.<span class="sr-only"> ${data.longa}.</span></p>`;
  }

  function htmlEnquete() {
    return `
<div class="cr-enquete">
  <p class="cr-pergunta">Você vai?</p>
  <button type="button" class="cr-voto" data-voto="sim" aria-pressed="false"><span class="cr-barra"></span><span class="cr-rot">Vou</span><b class="cr-n" data-n-sim></b></button>
  <button type="button" class="cr-voto" data-voto="nao" aria-pressed="false"><span class="cr-barra"></span><span class="cr-rot">Não posso</span><b class="cr-n" data-n-nao></b></button>
  <p class="cr-dica" data-dica-voto>Toque para votar.</p>
</div>`;
  }

  function htmlItens() {
    const linhas = DADOS.itens.map(([nome, quem], i) => `
      <li data-linha="${i}">
        <span class="cr-item-nome">${nome}</span>
        ${quem
          ? `<span class="cr-quem">${quem} leva</span>`
          : `<button type="button" class="cr-levo" data-item="${i}">Eu levo</button>`}
      </li>`).join("");
    return `<p class="cr-pergunta">Quem leva o quê?</p><ul class="cr-itens">${linhas}</ul>`;
  }

  function htmlPix() {
    return `
<p class="cr-pergunta">Vaquinha: ${DADOS.vaquinha}</p>
<p class="cr-chave"><span>Chave Pix</span><b>${DADOS.pix}</b></p>`;
  }

  /* ---------- 4. Montar / desmontar ---------- */
  function montar(alvo) {
    let raiz = null;
    let estado = null;
    let limpezas = [];
    let timers = [];
    let sessao = 0;           // cada "ver de novo" abre uma sessão nova; as antigas morrem
    let pendente = null;      // o que a conversa está esperando a pessoa tocar
    let ultimoAutor = null;   // para agrupar mensagens seguidas da mesma pessoa
    const $ = (s) => raiz.querySelector(s);
    const $$ = (s) => [...raiz.querySelectorAll(s)];
    const depois = (ms, fn) => { timers.push(setTimeout(() => { if (raiz) fn(); }, ms)); };

    function iniciar() {
      estado = { resp: null, acomp: 0, nomes: "", amigo: null, leva: null, pix: null };
      ultimoAutor = null;
      pendente = null;
      alvo.innerHTML = marcacao();
      raiz = alvo.querySelector(".cr");
      raiz.addEventListener("click", aoClicar);
      if (window.gsap) limpezas.push(K.toqueMola(raiz, ".cr-chip, .cr-voto, .cr-levo, .cr-cta, .cr-refazer"));
      fluxo(++sessao);
    }

    function parar() {
      sessao++;
      timers.forEach(clearTimeout);
      timers = [];
      limpezas.forEach((f) => f());
      limpezas = [];
      if (window.gsap && raiz) gsap.killTweensOf(raiz.querySelectorAll("*"));
      alvo.replaceChildren();
      raiz = null;
      pendente = null;
    }

    iniciar();
    return { destruir: parar };

    /* ---------- 5. A conversa ---------- */
    // Espera (ms) sem travar; sem animação, não espera nada.
    function espera(ms) {
      return new Promise((res) => {
        if (ms <= 0 || K.semMov()) { res(); return; }
        timers.push(setTimeout(res, ms));
      });
    }

    function rolar() {
      const feed = $("[data-feed]");
      feed.scrollTo({ top: feed.scrollHeight, behavior: K.semMov() ? "auto" : "smooth" });
    }

    function status(texto) {
      const el = $("[data-status]");
      if (el) el.textContent = texto;
    }

    // Coloca uma mensagem no feed. autor: "clara" ou "eu". Devolve o elemento da bolha.
    function adicionar(conteudo, { autor = "clara", larga = false } = {}) {
      const feed = $("[data-feed]");
      const msg = document.createElement("div");
      const primeiro = ultimoAutor !== autor;
      ultimoAutor = autor;
      msg.className = `cr-msg ${autor === "eu" ? "eu" : "outra"}${primeiro ? " primeira" : ""}`;
      const avatar = autor === "eu" ? "" : `<span class="cr-av${primeiro ? "" : " vazio"}" aria-hidden="true">${primeiro ? DADOS.organizadora[0] : ""}</span>`;
      const nome = autor !== "eu" && primeiro ? `<span class="cr-nome">${DADOS.organizadora}</span>` : "";
      msg.innerHTML = `${avatar}<div class="cr-bolha${larga ? " larga" : ""}">${nome}${conteudo}</div>`;
      feed.append(msg);
      if (!K.semMov()) {
        gsap.from(msg, {
          y: 16, scale: 0.92, autoAlpha: 0, duration: AJ.entrada, ease: "back.out(1.6)",
          transformOrigin: autor === "eu" ? "100% 100%" : "0% 100%", clearProps: "transform,opacity,visibility",
        });
      }
      rolar();
      return msg.querySelector(".cr-bolha");
    }

    // A Clara "digita" e depois a mensagem aparece.
    async function clara(conteudo, opcoes = {}) {
      if (!K.semMov()) {
        const feed = $("[data-feed]");
        const t = document.createElement("div");
        t.className = "cr-msg outra digitando";
        t.innerHTML = '<span class="cr-av vazio" aria-hidden="true"></span><div class="cr-bolha"><i></i><i></i><i></i></div>';
        feed.append(t);
        status("digitando...");
        rolar();
        await espera(opcoes.digitando ?? AJ.digitando);
        t.remove();
        status(DADOS.membros);
      }
      const bolha = adicionar(conteudo, { autor: "clara", larga: !!opcoes.larga });
      await espera(AJ.pausa);
      return bolha;
    }

    // A resposta da pessoa (bolha dourada à direita).
    function eu(texto) {
      const el = adicionar(texto, { autor: "eu" });
      return el;
    }

    // Fica esperando a pessoa tocar num elemento que combine com o seletor.
    function aguardar(seletor) {
      return new Promise((res) => { pendente = { seletor, res }; });
    }

    // Mostra respostas rápidas embaixo e espera a escolha. controles(caixa, responder).
    function perguntar(controles) {
      const caixa = $("[data-compor]");
      caixa.replaceChildren();
      return new Promise((res) => {
        controles(caixa, (valor) => { fecharCompor(); res(valor); });
        caixa.hidden = false;
        if (!K.semMov()) gsap.from(caixa.children, { y: 14, autoAlpha: 0, duration: 0.35, ease: "back.out(1.6)", stagger: 0.06, clearProps: "transform,opacity,visibility" });
        const primeiro = caixa.querySelector("button, input");
        if (primeiro) primeiro.focus({ preventScroll: true });
        rolar();
      });
    }

    function fecharCompor() {
      const caixa = $("[data-compor]");
      if (!caixa) return;
      caixa.hidden = true;
      caixa.replaceChildren();
    }

    function chips(opcoes) {
      return (caixa, responder) => {
        opcoes.forEach(([valor, rotulo]) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "cr-chip";
          b.textContent = rotulo;
          b.addEventListener("click", () => responder(valor));
          caixa.append(b);
        });
      };
    }

    function aoClicar(e) {
      const b = e.target.closest("button, a");
      if (!b || !raiz.contains(b)) return;
      if (pendente && b.matches(pendente.seletor)) {
        const p = pendente;
        pendente = null;
        p.res(b);
      } else if (b.matches("[data-reiniciar]")) {
        parar();
        iniciar();
      }
    }

    /* ---------- 6. O roteiro ---------- */
    async function fluxo(minha) {
      const vivo = () => raiz && minha === sessao;
      const data = K.dataFutura(DADOS.dias);

      await espera(350);
      await clara("Pessoal, a confra de fim de ano tá marcada!");
      if (!vivo()) return;
      await clara(htmlData(data), { larga: true });
      if (!vivo()) return;
      K.contar($("[data-dias]"), 0, DADOS.dias, { duracao: 1, atraso: 0.2 });

      // 1) enquete (já escuta o voto antes de a enquete aparecer, para nenhum toque se perder)
      const esperaVoto = aguardar("[data-voto]");
      await clara(htmlEnquete(), { larga: true });
      if (!vivo()) return;
      const voto = await esperaVoto;
      if (!vivo()) return;
      estado.resp = voto.dataset.voto;
      mostrarVotos(estado.resp);
      eu(estado.resp === "sim" ? "Vou!" : "Não posso");

      if (estado.resp === "nao") {
        await clara("Poxa, vamos sentir sua falta! Obrigado por avisar.");
        if (!vivo()) return;
        await final();
        return;
      }
      confeteDourado(voto, 14);

      // 2) quantos vão junto
      await clara("Show! Quantos vão com você?");
      if (!vivo()) return;
      const n = Number(await perguntar(chips([["0", "Só eu"], ["1", "Mais 1"], ["2", "Mais 2"], ["3", "Mais 3"]])));
      if (!vivo()) return;
      estado.acomp = Math.min(MAX_ACOMPANHANTES, n);
      eu(n === 0 ? "Só eu" : `Mais ${n}`);

      // 3) nomes (se tiver acompanhantes)
      if (n > 0) {
        await clara(n === 1 ? "Como ele ou ela se chama?" : "Como eles se chamam?");
        if (!vivo()) return;
        const nomes = await perguntar((caixa, responder) => {
          const campos = Array.from({ length: n }, (_, k) => {
            const c = document.createElement("input");
            c.type = "text";
            c.autocomplete = "off";
            c.className = "cr-campo";
            c.placeholder = `Nome ${k + 1}`;
            c.setAttribute("aria-label", `Nome do acompanhante ${k + 1}`);
            caixa.append(c);
            return c;
          });
          const enviar = document.createElement("button");
          enviar.type = "button";
          enviar.className = "cr-chip cheio";
          enviar.textContent = "Enviar";
          enviar.addEventListener("click", () => responder(campos.map((c) => c.value.trim()).filter(Boolean).join(", ")));
          caixa.append(enviar);
        });
        if (!vivo()) return;
        estado.nomes = nomes;
        eu(nomes || "Aviso os nomes depois");
      }

      // 4) amigo secreto
      await clara(`Vai ter amigo secreto, com limite de ${DADOS.amigoSecreto.valor}. Quer entrar?`);
      if (!vivo()) return;
      estado.amigo = await perguntar(chips([["sim", "Quero entrar"], ["nao", "Dessa vez não"]]));
      if (!vivo()) return;
      eu(estado.amigo === "sim" ? "Quero entrar!" : "Dessa vez não");
      if (estado.amigo === "sim") {
        await clara(`Tá dentro! O sorteio sai ${DADOS.amigoSecreto.sorteio} e eu aviso por aqui.`);
        if (!vivo()) return;
      }

      // 5) quem leva o quê
      await clara("Pra mesa ficar farta, quem leva o quê?");
      const esperaItem = aguardar("[data-item]");
      const lista = await clara(htmlItens(), { larga: true });
      if (!vivo()) return;
      const escolha = await Promise.race([
        esperaItem,
        perguntar(chips([["nada", "Não vou levar nada"]])).then((v) => ({ nada: true, v })),
      ]);
      if (!vivo()) return;
      if (escolha.nada) {
        pendente = null;
        estado.leva = null;
        eu("Não vou levar nada, só eu mesmo");
      } else {
        fecharCompor();
        const i = Number(escolha.dataset.item);
        reservarItem(lista, i);
        estado.leva = DADOS.itens[i][0];
        eu(`Levo: ${estado.leva}`);
      }

      // 6) vaquinha
      await clara(htmlPix(), { larga: true });
      if (!vivo()) return;
      const pix = await perguntar(chips([["copiar", "Copiar Pix"], ["depois", "Pago depois"]]));
      if (!vivo()) return;
      if (pix === "copiar") {
        await K.copiar(DADOS.pix);
        if (!vivo()) return;
        estado.pix = "copiado";
        eu("Copiei o Pix");
      } else {
        estado.pix = "depois";
        eu("Pago depois");
      }

      await clara("Fechou! Te espero lá.");
      if (!vivo()) return;
      await final();
    }

    // Resumo da confirmação, painel do organizador e a chamada final.
    async function final() {
      const nao = estado.resp === "nao";
      const linhas = nao
        ? [["Presença", "Aviso recebido"]]
        : [
            ["Presença", "Confirmada"],
            ["Acompanhantes", estado.acomp ? `${estado.acomp}${estado.nomes ? ` (${estado.nomes})` : ""}` : "Só você"],
            ["Amigo secreto", estado.amigo === "sim" ? "Participa" : "Não participa"],
            ["Você leva", estado.leva || "Nada"],
            ["Vaquinha", estado.pix === "copiado" ? "Pix copiado" : "Paga depois"],
          ];
      const resumo = linhas.map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`).join("");
      await clara(`<p class="cr-pergunta">${nao ? "Anotado" : "Sua confirmação"}</p><ul class="cr-resumo">${resumo}</ul>`, { larga: true });
      if (!raiz) return;
      const painel = await clara(`
        <p class="cr-pergunta">Painel do organizador</p>
        <div class="cr-painel"><div><b data-n-conf>${PAINEL.confirmados}</b><span>confirmados</span></div><div><b data-n-pess>${PAINEL.pessoas}</b><span>pessoas</span></div></div>`, { larga: true });
      if (!raiz) return;
      K.contar(painel.querySelector("[data-n-conf]"), PAINEL.confirmados, PAINEL.confirmados + (nao ? 0 : 1), { atraso: 0.3 });
      K.contar(painel.querySelector("[data-n-pess]"), PAINEL.pessoas, PAINEL.pessoas + (nao ? 0 : 1 + estado.acomp), { atraso: 0.3 });
      if (!nao) chuvaDourada();
      await clara(`
        <a class="cr-cta" href="${K.linkWhatsApp(DADOS.mensagemWhatsApp)}" target="_blank" rel="noopener">Quero um convite assim</a>
        <button type="button" class="cr-refazer" data-reiniciar>Ver de novo</button>`, { larga: true });
    }

    /* ---------- 7. Efeitos ---------- */
    // Depois do voto: as barras da enquete crescem com os números.
    function mostrarVotos(escolha) {
      const sim = DADOS.votos.sim + (escolha === "sim" ? 1 : 0);
      const nao = DADOS.votos.nao + (escolha === "nao" ? 1 : 0);
      const total = sim + nao;
      $$("[data-voto]").forEach((b) => {
        const v = b.dataset.voto === "sim" ? sim : nao;
        const pct = Math.round((v / total) * 100);
        b.disabled = true;
        b.setAttribute("aria-pressed", String(b.dataset.voto === escolha));
        b.classList.toggle("meu", b.dataset.voto === escolha);
        const barra = b.querySelector(".cr-barra");
        const n = b.querySelector(".cr-n");
        if (K.semMov()) { barra.style.width = pct + "%"; n.textContent = v; }
        else {
          gsap.fromTo(barra, { width: "0%" }, { width: pct + "%", duration: 0.9, ease: "power3.out" });
          K.contar(n, 0, v, { duracao: 0.9 });
        }
      });
      const dica = $("[data-dica-voto]");
      if (dica) dica.textContent = `${total} respostas`;
    }

    // O item escolhido na lista vira seu; os outros "Eu levo" são desligados.
    function reservarItem(lista, i) {
      lista.querySelectorAll("[data-item]").forEach((b) => { b.disabled = true; });
      const linha = lista.querySelector(`[data-linha="${i}"]`);
      linha.classList.add("meu");
      const botao = linha.querySelector("[data-item]");
      const quem = document.createElement("span");
      quem.className = "cr-quem meu";
      quem.textContent = "Você leva";
      botao.replaceWith(quem);
      if (!K.semMov()) gsap.fromTo(linha, { scale: 0.96 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)" });
      confeteDourado(linha, 10);
    }

    // Confete dourado que sai de um elemento.
    function confeteDourado(origem, n) {
      if (K.semMov() || !raiz || !origem) return;
      const fx = $(".cr-fx");
      const r = raiz.getBoundingClientRect();
      const o = origem.getBoundingClientRect();
      const cx = o.left + o.width / 2 - r.left;
      const cy = o.top + o.height / 2 - r.top;
      for (let k = 0; k < n; k++) {
        const p = document.createElement("i");
        p.className = k % 3 === 0 ? "cr-papel bola" : "cr-papel";
        p.style.background = CORES_CONFETE[k % CORES_CONFETE.length];
        fx.append(p);
        const ang = gsap.utils.random(-Math.PI * 0.95, -Math.PI * 0.05);
        const dist = gsap.utils.random(raiz.clientWidth * 0.1, raiz.clientWidth * 0.3);
        gsap.set(p, { x: cx, y: cy, rotation: gsap.utils.random(0, 360) });
        gsap.timeline({ onComplete: () => p.remove() })
          .to(p, { x: cx + Math.cos(ang) * dist, y: cy + Math.sin(ang) * dist, rotation: `+=${gsap.utils.random(-260, 260)}`, duration: 0.45, ease: "power2.out", force3D: true })
          .to(p, { y: `+=${raiz.clientHeight * 0.2}`, autoAlpha: 0, duration: 0.8, ease: "power1.in" });
      }
    }

    // Chuva de confete dourado no fim.
    function chuvaDourada() {
      if (K.semMov() || !raiz) return;
      const fx = $(".cr-fx");
      const w = raiz.clientWidth, h = raiz.clientHeight;
      for (let k = 0; k < AJ.confete; k++) {
        const p = document.createElement("i");
        p.className = k % 3 === 0 ? "cr-papel bola" : "cr-papel";
        p.style.background = CORES_CONFETE[k % CORES_CONFETE.length];
        fx.append(p);
        const atraso = gsap.utils.random(0, 0.8);
        const dur = gsap.utils.random(1.8, 3);
        gsap.set(p, { x: gsap.utils.random(0, w), y: -20, rotation: gsap.utils.random(0, 360) });
        gsap.to(p, { y: h + 30, rotation: `+=${gsap.utils.random(-600, 600)}`, duration: dur, delay: atraso, ease: "none", force3D: true, onComplete: () => p.remove() });
        gsap.to(p, { x: `+=${gsap.utils.random(-28, 28)}`, duration: gsap.utils.random(0.35, 0.7), delay: atraso, ease: "sine.inOut", yoyo: true, repeat: Math.ceil(dur / 0.5) });
      }
    }
  }

  window.Modelos.confra = { nome: "Confra", montar };
})();
