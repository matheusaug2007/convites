/* =====================================================================
   MODELO CHURRASCO  (convite real da célula): A CHURRASQUEIRA ACESA
   Jeito próprio: TELAS GRANDES, uma coisa por vez, num fundo escuro de brasa.
   1. Abertura ..... "Churrasco da célula do Mat", uma churrasqueira de verdade (chamas, espetos que
                     giram, fumaça) e a pergunta: "Confirma aqui se você consegue vir".
   2. Nome ......... como a pessoa se chama.
   3. Bebida ....... o que ela leva para beber.
   4. Pix .......... o valor e a chave.
   5. Final ........ "Te vejo lá" + o resumo + os NOMES de quem vai (sem número, de propósito:
                     o convite nunca mostra quantas pessoas vão). Quem chega depois aparece na hora.
   Sem acompanhantes: cada pessoa, um nome.

   Para ver o "pessoal chegando" sem banco, abra a página com ?demo no final do endereço.

   Mapa do arquivo
   0. CONTEÚDO .......... data, hora, local, valor, Pix (troque aqui)
   1. AJUSTES ........... tempos do movimento
   2. FONTE DE DADOS .... quem confirmou (local agora; Supabase depois)
   3. Desenhos .......... churrasqueira, chamas, espeto, ícones de bebida
   4. Marcação .......... o HTML do convite
   5. Montar/desmontar .. o que a página chama (destruir)
   6. Telas ............. trocar de tela, nomes de quem vai, ouvir quem chega
   7. Respostas ......... vou, nome, bebida, Pix
   8. Fogo e efeitos .... chamas, fumaça, espetos girando, faíscas
   ===================================================================== */
(() => {
  const K = window.Kit;
  if (!K) return;

  /* ---------- 0. CONTEÚDO (troque aqui) ---------- */
  const DADOS = {
    titulo: "Churrasco",
    subtitulo: "da célula do Mat",
    data: { ano: 2026, mes: 12, dia: 5 },     // 5 de dezembro de 2026
    hora: "12h00",
    local: "Local a definir",                 // quando decidir: "Chácara do João · Rua das Flores, 120"
    valor: "R$ 25",
    pix: "44999071031",                       // o que é copiado (só números)
    pixLegivel: "(44) 99907-1031",            // o que aparece escrito
    pixTipo: "celular",
    bebidas: ["Refrigerante", "Suco"],
    // Pessoas de mentira, só para a lista do final não nascer vazia no teste. Com o banco, isto some.
    exemplo: [
      { nome: "Ana", bebida: "Suco" },
      { nome: "Davi", bebida: "Refrigerante" },
      { nome: "Bia", bebida: null },
      { nome: "Léo", bebida: "Suco" },
    ],
    // Nomes que "chegam" no modo ?demo
    chegando: ["Caio", "Duda", "Gabi", "Nando", "Lara", "Téo", "Mari", "Rafa", "Pri", "Joel"],
  };
  const CENAS = ["abertura", "nome", "bebida", "pix", "fim"];
  const CARNES = ["#c0462d", "#e0a35f", "#8f3a28", "#7da24f"];   // cores dos pedaços (gira por espeto)

  /* ---------- 1. AJUSTES ---------- */
  const AJ = {
    pausa: 450,                // ms entre uma resposta e a tela seguinte
    demoCada: 3200,            // ms entre uma pessoa e outra no modo ?demo
    faiscaCada: [380, 900],    // ms entre uma faísca e outra no fogo
    fundoCada: [900, 1700],    // ms entre uma brasa e outra voando no fundo
  };

  /* ---------- 2. FONTE DE DADOS ---------- */
  // Contrato (é o que o Supabase vai cumprir depois):
  //   listar()                       → Promise<[pessoa]>        (na ordem em que confirmaram)
  //   confirmar({nome}, quem)        → Promise<pessoa>
  //   atualizar(id, campos, quem)    → Promise<pessoa>          (bebida, pago)
  //   remover(id, quem)              → Promise
  //   assinar(fn)                    → função que cancela; fn({tipo: "entrou"|"mudou"|"saiu", pessoa, quem})
  // "quem" identifica quem fez a mudança, para a tela não reagir ao próprio gesto como se fosse de outro.
  // pessoa = { id, nome, bebida, pago }
  function criarFonteLocal() {
    let n = 0;
    let pessoas = DADOS.exemplo.map((p) => ({ id: "ex" + (++n), nome: p.nome, bebida: p.bebida, pago: false }));
    const ouvintes = new Set();
    const emitir = (tipo, pessoa, quem) => ouvintes.forEach((f) => f({ tipo, pessoa: { ...pessoa }, quem }));
    return {
      listar: async () => pessoas.map((p) => ({ ...p })),
      confirmar: async ({ nome }, quem) => {
        const p = { id: "p" + (++n), nome, bebida: null, pago: false };
        pessoas.push(p);
        emitir("entrou", p, quem);
        return { ...p };
      },
      atualizar: async (id, campos, quem) => {
        const p = pessoas.find((x) => x.id === id);
        if (!p) throw new Error("nao-achei");
        Object.assign(p, campos);
        emitir("mudou", p, quem);
        return { ...p };
      },
      remover: async (id, quem) => {
        const p = pessoas.find((x) => x.id === id);
        pessoas = pessoas.filter((x) => x.id !== id);
        if (p) emitir("saiu", p, quem);
      },
      assinar: (fn) => { ouvintes.add(fn); return () => ouvintes.delete(fn); },
    };
  }

  // Fonte de verdade: Supabase (projeto "Convite Aniversário", tabela churrasco_confirmacoes).
  // A chave abaixo é a PÚBLICA (pode ficar no site). A tabela só deixa ler; gravar é pelas funções
  // churrasco_confirmar / churrasco_atualizar / churrasco_remover, e só quem tem a "chave" da própria
  // confirmação consegue mexer nela.
  const SUPABASE = {
    url: "https://jucknpepmuxieldppuwl.supabase.co",
    chave: "sb_publishable_av1Qb8FvZXPiqGojYmtroA_JFXzYtjG",
  };
  function criarFonteSupabase() {
    const sb = window.supabase.createClient(SUPABASE.url, SUPABASE.chave);
    // id → chave das confirmações feitas neste aparelho. Fica guardado no aparelho para a pessoa
    // conseguir mexer na própria confirmação depois de fechar e abrir o convite de novo.
    const GUARDA_CHAVES = "churrasco:chaves";
    const minhas = new Map(Object.entries((() => { try { return JSON.parse(localStorage.getItem(GUARDA_CHAVES)) || {}; } catch { return {}; } })()));
    const guardar = () => { try { localStorage.setItem(GUARDA_CHAVES, JSON.stringify(Object.fromEntries(minhas))); } catch {} };
    const pago = new Map();     // id → pago (só se sabe das minhas; a lista pública não mostra)
    const pessoa = (r) => ({ id: r.id, nome: r.nome, bebida: r.bebida ?? null, pago: pago.get(r.id) ?? false });
    const uma = ({ data, error }) => { if (error) throw error; return Array.isArray(data) ? data[0] : data; };
    return {
      real: true,
      // Valor, Pix, bebidas, data, hora e local editados no painel (/churrasco/painel/).
      config: async () => {
        const { data, error } = await sb.from("churrasco_config")
          .select("data, hora, local, valor, pix, pix_legivel, pix_tipo, bebidas").eq("id", 1).maybeSingle();
        if (error) throw error;
        return data;
      },
      listar: async () => {
        const { data, error } = await sb.from("churrasco_confirmacoes").select("id, nome, bebida").order("created_at");
        if (error) throw error;
        return data.map(pessoa);
      },
      confirmar: async ({ nome }) => {
        const r = uma(await sb.rpc("churrasco_confirmar", { p_nome: nome }));
        minhas.set(r.id, r.chave);
        guardar();
        pago.set(r.id, r.pago);
        return pessoa(r);
      },
      atualizar: async (id, campos) => {
        const r = uma(await sb.rpc("churrasco_atualizar", {
          p_id: id, p_chave: minhas.get(id), p_bebida: campos.bebida ?? null, p_pago: campos.pago ?? null,
        }));
        pago.set(r.id, r.pago);
        return pessoa(r);
      },
      remover: async (id) => {
        const { error } = await sb.rpc("churrasco_remover", { p_id: id, p_chave: minhas.get(id) });
        if (error) throw error;
        minhas.delete(id);
        guardar();
      },
      // Tempo real. Eventos das minhas confirmações saem com quem = "eu" (a tela ignora o próprio gesto).
      assinar: (fn) => {
        const tipos = { INSERT: "entrou", UPDATE: "mudou", DELETE: "saiu" };
        const canal = sb.channel("churrasco")
          .on("postgres_changes", { event: "*", schema: "public", table: "churrasco_confirmacoes" }, (m) => {
            const r = m.eventType === "DELETE" ? m.old : m.new;
            if (!r || !r.id) return;
            fn({ tipo: tipos[m.eventType], pessoa: pessoa(r), quem: minhas.has(r.id) ? "eu" : "outro" });
          })
          .subscribe();
        return () => sb.removeChannel(canal);
      },
    };
  }

  // Troca o conteúdo fixo (DADOS) pelo que está salvo no painel. Sem config (offline, ?demo), fica o fixo.
  function aplicarConfig(c) {
    if (!c) return;
    const [ano, mes, dia] = String(c.data || "").split("-").map(Number);
    if (ano && mes && dia) DADOS.data = { ano, mes, dia };
    if (c.hora) DADOS.hora = c.hora;
    if (c.local) DADOS.local = c.local;
    if (c.valor) DADOS.valor = c.valor;
    if (c.pix) DADOS.pix = String(c.pix).trim();
    if (c.pix_legivel) DADOS.pixLegivel = c.pix_legivel;
    if (c.pix_tipo) DADOS.pixTipo = c.pix_tipo;
    if (Array.isArray(c.bebidas) && c.bebidas.length) DADOS.bebidas = c.bebidas;
  }

  // Links "como chegar" a partir do local (somem enquanto o local estiver "a definir").
  function linksMapa(extra = "") {
    const local = String(DADOS.local || "").trim();
    if (!local || /a definir/i.test(local)) return "";
    // O que estiver entre parênteses é referência para gente ("rua do colégio"), não entra na busca do mapa.
    const q = encodeURIComponent(local.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim());
    return `<span class="ch-mapas ${extra}">`
      + `<a href="https://waze.com/ul?q=${q}&navigate=yes" target="_blank" rel="noopener">Waze</a>`
      + `<a href="https://www.google.com/maps/search/?api=1&query=${q}" target="_blank" rel="noopener">Google Maps</a>`
      + `</span>`;
  }

  /* ---------- 3. Desenhos ---------- */
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const primeiroNome = (nome) => String(nome).trim().split(" ")[0].slice(0, 14);

  const ICONES = {
    "Refrigerante": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="8.5" y="9" width="7" height="13" rx="2.2"/><rect x="10.3" y="2.5" width="3.4" height="7" rx="1.2"/></svg>',
    "Suco": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 8h12l-1.6 13H7.6z"/><path d="M14.5 8l2-5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    "Água": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5c3.2 4.2 6 7.4 6 11a6 6 0 0 1-12 0c0-3.6 2.8-6.8 6-11z"/></svg>',
    "Outra": '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5l2.4 6.1 6.1 2.4-6.1 2.4L12 19.5l-2.4-6.1L3.5 11l6.1-2.4z"/></svg>',
  };
  const SETA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const MINI_ESPETO = '<svg viewBox="0 0 40 12" aria-hidden="true" focusable="false"><rect x="3" y="5.2" width="36" height="1.6" rx=".8" fill="#e3c99d"/><rect x="0" y="4.4" width="7" height="3.2" rx="1.6" fill="#a97b4a"/><rect x="11" y="2" width="7" height="8" rx="3" fill="#c0462d"/><rect x="19.5" y="2" width="7" height="8" rx="3" fill="#e0a35f"/><rect x="28" y="2" width="7" height="8" rx="3" fill="#8f3a28"/></svg>';

  // Uma chama: três camadas (vermelho, laranja, amarelo), base em (0,0), cresce para cima.
  function desenhoChama(id) {
    return `<g class="ch-chama">
        <path fill="url(#${id}-g)" d="M0 -140C6 -112 38 -88 38 -48C38 -18 22 0 0 0C-22 0 -38 -18 -38 -50C-38 -74 -24 -88 -18 -108C-14 -96 -8 -90 -4 -92C-2 -110 -6 -126 0 -140Z"/>
        <path fill="#ff8a1f" d="M0 -92C4 -74 26 -60 26 -34C26 -14 15 0 0 0C-15 0 -26 -14 -26 -34C-26 -50 -17 -58 -12 -72C-9 -64 -5 -60 -2 -62C-1 -74 -4 -84 0 -92Z"/>
        <path fill="#ffd36b" d="M0 -52C3 -42 15 -34 15 -19C15 -8 8 0 0 0C-8 0 -15 -8 -15 -19C-15 -28 -10 -33 -7 -41C-5 -37 -3 -35 -1 -36C0 -43 -2 -47 0 -52Z"/>
      </g>`;
  }
  const defsFogo = (id) => `<defs>
        <linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a1f"/><stop offset="1" stop-color="#e23b2e"/></linearGradient>
        <linearGradient id="${id}-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a1a"/><stop offset="1" stop-color="#3a160a"/></linearGradient>
        <linearGradient id="${id}-p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a20"/><stop offset="1" stop-color="#1f140e"/></linearGradient>
        <radialGradient id="${id}-s"><stop offset="0" stop-color="#e8ddd0" stop-opacity=".7"/><stop offset="1" stop-color="#e8ddd0" stop-opacity="0"/></radialGradient>
      </defs>`;

  // Faixa de fogo do rodapé (chamas baixas e brasas, tela toda): fica acesa depois da abertura.
  const BASE = [[16, 0.5], [52, 0.62], [90, 0.46], [128, 0.6], [166, 0.5], [204, 0.64], [242, 0.48], [280, 0.6], [318, 0.46], [356, 0.62], [390, 0.44]];
  const BRASAS_PT = [12, 40, 66, 95, 122, 150, 178, 205, 232, 260, 288, 315, 342, 370, 392];
  const COR_BRASA = ["#5a2310", "#ff6a1a", "#c2410c", "#ffb02e", "#8a3314"];
  function desenhoBase(id) {
    const chamas = BASE.map(([x, s]) => `<g transform="translate(${x} 100) scale(${s})">${desenhoChama(id)}</g>`).join("");
    const brasas = BRASAS_PT.map((x, k) => `<circle class="ch-brasa-pt" cx="${x}" cy="${103 + (k % 3)}" r="${4 + (k * 7) % 4}" fill="${COR_BRASA[k % COR_BRASA.length]}"/>`).join("");
    return `<svg viewBox="0 0 400 110" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">${defsFogo(id)}
      <rect x="0" y="98" width="400" height="12" fill="url(#${id}-b)"/>${chamas}${brasas}</svg><div class="ch-faiscas"></div>`;
  }

  // Um espeto grande (tela do nome): cabo, palito e pedaços.
  function espetoGrande() {
    const cores = [CARNES[0], CARNES[1], CARNES[2], CARNES[3], CARNES[0]];
    const pedacos = cores.map((c, k) => `<rect x="${27 + k * 14}" y="3.6" width="12.5" height="16.8" rx="5" fill="${c}"/><ellipse cx="${31 + k * 14}" cy="8" rx="2.6" ry="1.5" fill="#fff" opacity=".2"/>`).join("");
    return `<svg viewBox="0 0 100 24" aria-hidden="true" focusable="false">
      <rect x="6" y="10.8" width="92" height="2.4" rx="1.2" fill="#e3c99d"/>
      <rect x="0" y="9" width="24" height="6" rx="3" fill="#a97b4a"/>${pedacos}</svg>`;
  }

  // A churrasqueira da abertura: caixa de tijolos, fogo por dentro, três espetos na grelha, fumaça.
  function desenhoChurrasqueira() {
    const id = "cq";
    const chamas = [[70, 0.36], [96, 0.5], [132, 0.74], [168, 0.9], [204, 0.72], [238, 0.5], [266, 0.38]].map(([x, s]) => `<g transform="translate(${x} 150) scale(${s})">${desenhoChama(id)}</g>`).join("");
    const brasas = [58, 82, 108, 134, 160, 186, 212, 238, 262].map((x, k) => `<circle class="ch-brasa-pt" cx="${x}" cy="${142 + (k % 2) * 3}" r="${6 + (k * 5) % 4}" fill="${COR_BRASA[k % COR_BRASA.length]}"/>`).join("");
    // Um espeto deitado, visto de frente. y = altura; e = escala (o de trás é menor).
    const espeto = (y, k) => {
      const xs = [68, 92, 116, 140, 164, 188, 212, 236];
      const pedacos = xs.map((x, j) => {
        const cor = CARNES[(k + j) % CARNES.length];
        return `<rect x="${x}" y="${-10}" width="21" height="19" rx="7" fill="${cor}"/><ellipse cx="${x + 7}" cy="-5" rx="5" ry="2.6" fill="#fff" opacity=".18"/>`;
      }).join("");
      return `<g transform="translate(0 ${y})"><g class="ch-giro">
        <rect x="14" y="-1.4" width="276" height="2.8" rx="1.4" fill="#e3c99d"/>
        <rect x="2" y="-3.6" width="52" height="7.2" rx="3.6" fill="#a97b4a"/>${pedacos}</g></g>`;
    };
    const fumo = [112, 160, 208].map((x, k) => `<circle class="ch-fumo" cx="${x}" cy="66" r="${19 + k * 3}" fill="url(#${id}-s)" opacity="0"/>`).join("");
    const tijolos = [166, 180, 194].map((y) => `<path d="M34 ${y}H286" stroke="#17100b" stroke-width="1.4"/>`).join("")
      + [[166, [78, 150, 222]], [180, [114, 186, 258]], [194, [78, 150, 222]]].map(([y, xs]) => xs.map((x) => `<path d="M${x} ${y}V${y + 14}" stroke="#17100b" stroke-width="1.4"/>`).join("")).join("");
    return `<svg viewBox="0 0 320 240" aria-hidden="true" focusable="false">${defsFogo(id)}
      <ellipse cx="160" cy="231" rx="128" ry="7" fill="#000" opacity=".45"/>
      <rect x="52" y="200" width="13" height="30" rx="3" fill="#24180f"/><rect x="255" y="200" width="13" height="30" rx="3" fill="#24180f"/>
      <rect x="36" y="92" width="248" height="68" rx="6" fill="#150d09"/>
      <rect x="44" y="136" width="232" height="18" rx="7" fill="url(#${id}-b)"/>
      ${chamas}${brasas}
      <g transform="translate(-7 0)">${espeto(104, 2)}</g><g transform="translate(5 0)">${espeto(116, 1)}</g><g transform="translate(-2 0)">${espeto(128, 0)}</g>
      <rect x="28" y="152" width="264" height="52" rx="9" fill="url(#${id}-p)"/>
      <rect x="28" y="148" width="264" height="9" rx="4.5" fill="#523a2a"/>
      ${tijolos}${fumo}</svg><div class="ch-faiscas"></div>`;
  }

  /* ---------- 4. Marcação ---------- */
  function infoData() {
    const { ano, mes, dia } = DADOS.data;
    const d = new Date(ano, mes - 1, dia, 12);
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const alvo = new Date(ano, mes - 1, dia); alvo.setHours(0, 0, 0, 0);
    return {
      semana: d.toLocaleDateString("pt-BR", { weekday: "long" }),
      curta: d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" }),
      dias: Math.round((alvo - hoje) / 86400000),
    };
  }

  function marcacao(info) {
    const falta = info.dias > 1 ? `faltam <b data-dias>${info.dias}</b> dias`
      : info.dias === 1 ? "é <b>amanhã</b>" : info.dias === 0 ? "é <b>hoje</b>" : "já <b>foi</b>";
    const opcoes = DADOS.bebidas.map((b) => `<button type="button" class="ch-opc" data-bebida="${esc(b)}"><span class="ch-opc-ico">${ICONES[b] || ICONES["Outra"]}</span><span>${esc(b)}</span></button>`).join("");
    const pontos = CENAS.slice(1).map(() => "<i></i>").join("");

    return `
<div class="ch" data-cena="abertura">
  <div class="ch-fundo" aria-hidden="true"><div class="ch-brilho"></div><div class="ch-voo"></div></div>

  <div class="ch-base" data-fogo="base" aria-hidden="true">${desenhoBase("fb")}</div>

  <header class="ch-topo">
    <p class="ch-marca">Churrasco da célula</p>
    <div class="ch-pontos" aria-hidden="true">${pontos}</div>
  </header>

  <section class="ch-cena ch-abertura" data-cena-id="abertura">
    <p class="ch-falta">${falta}</p>
    <h1 class="ch-titulo"><span class="ch-t1">${esc(DADOS.titulo)}</span><span class="ch-t2">${esc(DADOS.subtitulo)}</span></h1>
    <p class="ch-quando">${info.semana}, ${info.curta} · ${esc(DADOS.hora)}<br><span>${esc(DADOS.local)}</span></p>
    ${linksMapa()}
    <div class="ch-grelha" data-fogo="grelha" aria-hidden="true">${desenhoChurrasqueira()}</div>
    <div class="ch-pergunta-bloco">
      <p class="ch-pergunta" hidden></p>
      <div class="ch-acoes">
        <button type="button" class="ch-btn" data-vou>Eu vou</button>
        <button type="button" class="ch-link" data-nao>Não vou conseguir</button>
      </div>
    </div>
  </section>

  <section class="ch-cena" data-cena-id="nome" hidden>
    <div class="ch-espeto-grande" aria-hidden="true">${espetoGrande()}</div>
    <h2 class="ch-h2">Como você se chama?</h2>
    <form class="ch-entrar" data-form>
      <label class="ch-campo"><span class="sr-only">Seu nome</span>
        <input type="text" data-nome maxlength="14" autocomplete="given-name" placeholder="Seu nome">
      </label>
      <button type="submit" class="ch-ir" data-continuar disabled aria-label="Continuar">${SETA}</button>
    </form>
  </section>

  <section class="ch-cena" data-cena-id="bebida" hidden>
    <h2 class="ch-h2">O que você leva pra beber?</h2>
    <p class="ch-ajuda" data-ja-tem>Cada um leva uma bebida.</p>
    <div class="ch-opcoes">${opcoes}</div>
  </section>

  <section class="ch-cena" data-cena-id="pix" hidden>
    <h2 class="ch-valor">${esc(DADOS.valor)}</h2>
    <p class="ch-ajuda">Chave Pix (${esc(DADOS.pixTipo)}): <b>${esc(DADOS.pixLegivel)}</b></p>
    <div class="ch-acoes">
      <button type="button" class="ch-btn" data-pix="copiar">Copiar chave Pix</button>
    </div>
  </section>

  <section class="ch-cena ch-fim" data-cena-id="fim" hidden>
    <h2 class="ch-h2 ch-h2-grande" data-ok-titulo>Tudo certo.</h2>
    <ul class="ch-resumo" data-resumo></ul>
    <div class="ch-quemvai" data-quemvai>
      <p class="ch-rotulo">Quem vai</p>
      <ul class="ch-nomes" data-nomes></ul>
    </div>
    <button type="button" class="ch-link ch-refazer" data-reiniciar>Refazer</button>
  </section>

  <p class="sr-only" aria-live="polite" data-aviso></p>
</div>`;
  }

  /* ---------- 5. Montar / desmontar ---------- */
  function montar(alvo) {
    let raiz = null;
    let estado = null;
    let fonte = null;
    let fogos = [];
    let base = null;
    let limpezas = [];
    let timers = [];
    let geracao = 0;
    const quem = "tela-" + Math.random().toString(36).slice(2);
    const $ = (s) => raiz.querySelector(s);
    const $$ = (s) => [...raiz.querySelectorAll(s)];
    const cena = (id) => $(`[data-cena-id="${id}"]`);
    const depois = (ms, fn) => { timers.push(setTimeout(() => { if (raiz) fn(); }, K.semMov() ? 0 : ms)); };
    const demo = new URLSearchParams(location.search).has("demo");
    const aviso = (t) => { const a = raiz && $("[data-aviso]"); if (a) a.textContent = t; };

    // O aparelho lembra a própria confirmação (só com o banco de verdade): quem volta não confirma de novo.
    const GUARDA = "churrasco:eu";
    const lerEu = () => { try { return JSON.parse(localStorage.getItem(GUARDA)); } catch { return null; } };
    const esquecerEu = () => { try { localStorage.removeItem(GUARDA); } catch {} };
    const salvarEu = () => {
      if (!fonte.real || !estado.meuId) return;
      const eu = { id: estado.meuId, nome: estado.nome, bebida: estado.bebida, pix: estado.pix };
      try { localStorage.setItem(GUARDA, JSON.stringify(eu)); } catch {}
    };

    function iniciar() {
      estado = { cena: "abertura", resp: null, nome: "", meuId: null, bebida: null, pix: null, pessoas: [], ocupado: false };
      // ?demo (ou sem a biblioteca do Supabase, como no carrossel) = dados de mentira; senão, o banco.
      fonte = !demo && window.supabase ? criarFonteSupabase() : criarFonteLocal();
      // Busca a config e a lista juntas e só então desenha (as bebidas e o valor entram na marcação).
      const vez = ++geracao;
      const cfg = fonte.config ? fonte.config().catch(() => null) : Promise.resolve(null);
      Promise.all([cfg, fonte.listar().catch(() => null)]).then(([c, lista]) => {
        if (vez !== geracao) return;   // fechou (ou recomeçou) enquanto buscava
        aplicarConfig(c);
        alvo.innerHTML = marcacao(infoData());
        raiz = alvo.querySelector(".ch");
        raiz.addEventListener("click", aoClicar);
        raiz.addEventListener("input", aoDigitar);
        raiz.addEventListener("submit", aoEnviar);
        if (window.gsap) limpezas.push(K.toqueMola(raiz, ".ch-btn, .ch-link, .ch-opc, .ch-ir"));
        limpezas.push(fonte.assinar(aoMudar));
        estado.pessoas = lista || [];
        if (fonte.real && lista) retomar(lista);   // sem a lista (falhou a internet) não dá para conferir: não esquece nada
        entrada();
        if (demo) agendarChegada(2400);
      });
    }

    function parar() {
      geracao++;
      timers.forEach(clearTimeout);
      timers = [];
      fogos.forEach((f) => f.parar());
      fogos = [];
      limpezas.forEach((f) => f());
      limpezas = [];
      if (window.gsap && raiz) gsap.killTweensOf(raiz.querySelectorAll("*"));
      alvo.replaceChildren();
      raiz = null;
    }

    iniciar();
    return { destruir: parar };

    function aoClicar(e) {
      const b = e.target.closest("button, a");
      if (!b || !raiz.contains(b)) return;
      if (b.matches("[data-vou]")) vou();
      else if (b.matches("[data-nao]")) naoVou();
      else if (b.matches("[data-bebida]")) escolherBebida(b.dataset.bebida);
      else if (b.matches("[data-pix]")) pix(b.dataset.pix);
      else if (b.matches("[data-reiniciar]")) refazer();
    }

    // Quem já confirmou neste aparelho: a abertura avisa e o "Eu vou" leva para onde a pessoa parou.
    function retomar(lista) {
      const eu = lerEu();
      if (!eu || !eu.id) return;
      const noBanco = lista.find((p) => p.id === eu.id);
      if (!noBanco) { esquecerEu(); return; }   // foi apagada no banco: começa do zero
      estado.voltou = true;
      estado.meuId = eu.id;
      estado.nome = noBanco.nome;
      estado.bebida = noBanco.bebida || null;
      estado.pix = eu.pix || null;
      // A pergunta fica escondida para quem chega pela primeira vez; só aparece para avisar quem volta.
      $(".ch-pergunta").textContent = `Você já confirmou, ${primeiroNome(noBanco.nome)}.`;
      $(".ch-pergunta").hidden = false;
      $("[data-vou]").textContent = "Ver minha confirmação";
      $("[data-nao]").textContent = "Não vou mais conseguir";
    }

    // Refazer: quem confirmou troca bebida e Pix na MESMA confirmação; quem disse que não vai recomeça.
    function refazer() {
      if (!estado.meuId || estado.resp !== "sim") { parar(); iniciar(); return; }
      estado.bebida = null;
      estado.pix = null;
      $$("[data-bebida]").forEach((x) => x.classList.remove("escolhida"));
      $('[data-pix="copiar"]').textContent = "Copiar chave Pix";
      salvarEu();
      irCena("bebida");
    }

    function aoDigitar(e) {
      if (!e.target.matches("[data-nome]")) return;
      $("[data-continuar]").disabled = e.target.value.trim().length === 0;
    }

    function aoEnviar(e) {
      e.preventDefault();
      entrar();
    }

    /* ---------- 6. Telas ---------- */
    // Troca de tela: a de agora sai para cima, a nova sobe de baixo (com um leve desfoque).
    function irCena(nome) {
      if (estado.cena === nome) return;
      const atual = cena(estado.cena);
      const prox = cena(nome);
      estado.cena = nome;
      raiz.dataset.cena = nome;
      if (base && !estado.baseAcesa) { estado.baseAcesa = true; base.acender(); }
      $$(".ch-pontos i").forEach((p, k) => p.classList.toggle("feito", k < CENAS.indexOf(nome)));
      prox.hidden = false;
      prox.scrollTop = 0;
      if (nome === "bebida") atualizarJaTem();
      if (nome === "fim") fim();
      if (K.semMov()) atual.hidden = true;
      else {
        gsap.to(atual, { autoAlpha: 0, y: -14, duration: 0.25, ease: "power2.in", onComplete: () => { atual.hidden = true; gsap.set(atual, { clearProps: "transform,opacity,visibility" }); } });
        gsap.fromTo(prox, { y: 28, autoAlpha: 0, filter: "blur(6px)" }, { y: 0, autoAlpha: 1, filter: "blur(0px)", duration: 0.5, delay: 0.18, ease: "power3.out", clearProps: "transform,opacity,visibility,filter" });
        const alvos = prox.querySelectorAll(".ch-h2, .ch-ajuda, .ch-entrar, .ch-opc, .ch-valor, .ch-acoes, .ch-resumo li, .ch-quemvai");
        gsap.from(alvos, { y: 14, autoAlpha: 0, duration: 0.45, stagger: 0.06, delay: 0.3, ease: "power3.out", clearProps: "transform,opacity,visibility" });
      }
      const t = prox.querySelector("h1, h2");
      if (t) aviso(t.textContent);
    }

    // Os NOMES de quem vai (nunca o número). Quem chega depois entra na hora.
    function desenharNomes() {
      const ul = $("[data-nomes]");
      ul.replaceChildren();
      estado.pessoas.forEach((p) => ul.append(criarChip(p)));
    }

    function criarChip(p) {
      const li = document.createElement("li");
      li.className = "ch-chip" + (p.id === estado.meuId ? " meu" : "");
      li.dataset.id = p.id;
      const sk = document.createElement("span");
      sk.className = "ch-chip-sk";
      sk.innerHTML = MINI_ESPETO;
      sk.setAttribute("aria-hidden", "true");
      const nome = document.createElement("span");
      nome.textContent = primeiroNome(p.nome);
      const fx = document.createElement("span");
      fx.className = "ch-fx";
      fx.setAttribute("aria-hidden", "true");
      li.append(sk, nome, fx);
      return li;
    }

    function entrouNaLista(p, animar) {
      if (estado.cena !== "fim") return;
      const ul = $("[data-nomes]");
      if (ul.querySelector(`[data-id="${p.id}"]`)) return;
      const li = criarChip(p);
      ul.append(li);
      if (!animar || K.semMov()) return;
      gsap.from(li, { scale: 0.85, y: 8, autoAlpha: 0, duration: 0.4, ease: "power3.out", clearProps: "transform,opacity,visibility" });
      faiscasEm(li, 5);
    }

    // Alguém (de outro aparelho, ou o modo ?demo) entrou, mudou ou saiu.
    function aoMudar({ tipo, pessoa, quem: autor }) {
      if (!raiz || autor === quem || autor === "eu") return;
      if (tipo === "entrou") {
        if (estado.pessoas.some((x) => x.id === pessoa.id)) return;   // já estava (chegou duas vezes)
        estado.pessoas.push(pessoa);
        entrouNaLista(pessoa, true);
        aviso(`${pessoa.nome} confirmou presença`);
      } else if (tipo === "mudou") {
        const k = estado.pessoas.findIndex((x) => x.id === pessoa.id);
        if (k >= 0) estado.pessoas[k] = pessoa;
        if (estado.cena === "bebida") atualizarJaTem();
      } else if (tipo === "saiu") {
        estado.pessoas = estado.pessoas.filter((x) => x.id !== pessoa.id);
        const li = $(`[data-nomes] [data-id="${pessoa.id}"]`);
        if (li) li.remove();
      }
    }

    // "Já vão: Refrigerante, Suco." Só os tipos, sem números (ajuda a não ter só refri).
    function atualizarJaTem() {
      const tipos = DADOS.bebidas.filter((b) => estado.pessoas.some((p) => p.bebida === b));
      $("[data-ja-tem]").textContent = tipos.length ? `Já vão: ${tipos.join(", ")}.` : "Ninguém escolheu ainda. Cada um leva uma bebida.";
    }

    // Modo ?demo: o pessoal vai chegando, um de cada vez.
    function chegando() {
      const usados = new Set(estado.pessoas.map((p) => p.nome));
      const nome = DADOS.chegando.find((n) => !usados.has(n));
      if (!nome) return;
      fonte.confirmar({ nome }, "demo")
        .then((p) => fonte.atualizar(p.id, { bebida: DADOS.bebidas[Math.floor(Math.random() * DADOS.bebidas.length)] }, "demo"))
        .catch(() => {});
      agendarChegada(AJ.demoCada);
    }

    // Timer de verdade (não é zerado no movimento reduzido: o "pessoal chegando" é a demonstração).
    function agendarChegada(ms) {
      timers.push(setTimeout(() => { if (raiz) chegando(); }, ms));
    }

    /* ---------- 7. Respostas ---------- */
    function vou() {
      if (estado.cena !== "abertura" || estado.resp) return;
      estado.resp = "sim";
      if (estado.voltou) irCena(!estado.bebida ? "bebida" : !estado.pix ? "pix" : "fim");
      else irCena("nome");
    }

    function naoVou() {
      if (estado.cena !== "abertura" || estado.resp) return;
      estado.resp = "nao";
      if (!estado.voltou) { irCena("fim"); return; }
      // Já tinha confirmado: cancela de verdade (o nome sai da lista de todo mundo).
      fonte.remover(estado.meuId, quem).then(() => {
        if (!raiz) return;
        esquecerEu();
        estado.pessoas = estado.pessoas.filter((p) => p.id !== estado.meuId);
        estado.meuId = null;
        estado.voltou = false;
        irCena("fim");
      }).catch(() => {
        if (!raiz) return;
        estado.resp = null;
        aviso("Não deu para cancelar agora. Tente de novo.");
      });
    }

    function entrar() {
      if (estado.cena !== "nome" || estado.ocupado || estado.meuId) return;
      const campo = $("[data-nome]");
      const nome = campo.value.trim().replace(/\s+/g, " ").slice(0, 14);
      if (!nome) return;
      estado.ocupado = true;
      estado.nome = nome;
      campo.disabled = true;
      fonte.confirmar({ nome }, quem).then((p) => {
        if (!raiz) return;
        estado.ocupado = false;
        estado.meuId = p.id;
        // O aviso em tempo real pode chegar antes desta resposta: troca em vez de repetir o nome.
        estado.pessoas = estado.pessoas.filter((x) => x.id !== p.id).concat(p);
        salvarEu();
        depois(AJ.pausa, () => irCena("bebida"));
      }).catch(() => {
        if (!raiz) return;
        estado.ocupado = false;
        campo.disabled = false;
        aviso("Não deu para confirmar agora. Tente de novo.");
      });
    }

    function escolherBebida(b) {
      if (estado.cena !== "bebida" || estado.bebida || !DADOS.bebidas.includes(b)) return;
      estado.bebida = b;
      const eu = estado.pessoas.find((p) => p.id === estado.meuId);
      if (eu) eu.bebida = b;
      $$("[data-bebida]").forEach((x) => x.classList.toggle("escolhida", x.dataset.bebida === b));
      fonte.atualizar(estado.meuId, { bebida: b }, quem).catch(() => {});
      salvarEu();
      depois(AJ.pausa, () => irCena("pix"));
    }

    async function pix(escolha) {
      if (estado.cena !== "pix" || estado.pix) return;
      if (escolha === "copiar") {
        estado.pix = "copiado";
        const ok = await K.copiar(DADOS.pix);
        if (!raiz) return;   // fechou enquanto copiava
        $('[data-pix="copiar"]').textContent = ok ? "Chave copiada" : "Copie a chave acima";
        // Copiar a chave não é pagar: quem marca o pagamento é o admin, no painel.
        salvarEu();
        depois(900, () => irCena("fim"));
      } else {
        estado.pix = "depois";
        salvarEu();
        irCena("fim");
      }
    }

    /* ---------- 8. Fogo e efeitos ---------- */
    function fim() {
      const nao = estado.resp === "nao";
      $("[data-ok-titulo]").textContent = nao ? "Obrigado por avisar." : `Te vejo lá, ${primeiroNome(estado.nome)}.`;
      const li = (k, v) => `<li><span>${k}</span><b>${v}</b></li>`;
      const info = infoData();
      $("[data-resumo]").innerHTML = nao
        ? li("Presença", "Aviso recebido")
        : [
            li("Quando", `${esc(info.semana)}, ${esc(info.curta)} · ${esc(DADOS.hora)}`),
            li("Onde", esc(DADOS.local) + linksMapa("ch-mapas-resumo")),
            li("Você leva", esc(estado.bebida || "—")),
            li("Churrasco", estado.pix === "copiado" ? `${esc(DADOS.valor)} · Pix copiado` : `${esc(DADOS.valor)} · paga depois`),
          ].join("");
      $("[data-quemvai]").hidden = nao;
      if (nao) return;
      desenharNomes();
      depois(700, () => { if (base) base.rajada(10); });
    }

    function entrada() {
      const falta = $("[data-dias]");
      if (falta) K.contar(falta, 0, Number(falta.textContent), { duracao: 1, atraso: 0.6 });
      const grelha = criarFogo($('[data-fogo="grelha"]'));
      fogos.push(grelha);
      base = criarFogo($('[data-fogo="base"]'));
      fogos.push(base);
      fundoVoando();
      if (K.semMov()) return;
      gsap.timeline({ delay: 0.05 })
        .from($(".ch-falta"), { autoAlpha: 0, y: -8, duration: 0.5, clearProps: "transform,opacity,visibility" }, 0.08)
        .from($(".ch-t1"), { y: 34, autoAlpha: 0, filter: "blur(8px)", duration: 0.8, ease: "power3.out", clearProps: "transform,opacity,visibility,filter" }, 0.1)
        .from($(".ch-t2"), { y: 18, autoAlpha: 0, duration: 0.6, ease: "power3.out", clearProps: "transform,opacity,visibility" }, 0.35)
        .from($$(".ch-abertura .ch-quando, .ch-abertura .ch-mapas"), { y: 12, autoAlpha: 0, duration: 0.5, ease: "power3.out", clearProps: "transform,opacity,visibility" }, 0.5)
        .from($(".ch-grelha"), { y: 30, autoAlpha: 0, duration: 0.8, ease: "power3.out", clearProps: "transform,opacity,visibility" }, 0.45)
        .add(() => grelha.acender(), 0.9)
        .from($$(".ch-pergunta-bloco > *, .ch-acoes > *"), { y: 14, autoAlpha: 0, duration: 0.5, stagger: 0.08, ease: "power3.out", clearProps: "transform,opacity,visibility" }, 1.2);
    }

    // Brasas soltas voando pelo fundo, em todas as telas (só transform e opacity).
    function fundoVoando() {
      if (K.semMov()) return;
      const camada = $(".ch-voo");
      function solta() {
        if (!raiz) return;
        const h = raiz.clientHeight;
        const f = document.createElement("i");
        f.className = "ch-faisca";
        f.style.left = gsap.utils.random(4, 96) + "%";
        f.style.bottom = "-2%";
        camada.append(f);
        const dur = gsap.utils.random(4, 7);
        gsap.timeline({ onComplete: () => f.remove() })
          .fromTo(f, { x: 0, y: 0, scale: gsap.utils.random(0.6, 1.3) }, { x: gsap.utils.random(-50, 50), y: -h * gsap.utils.random(0.5, 1.05), scale: 0.2, duration: dur, ease: "power1.out" }, 0)
          .fromTo(f, { autoAlpha: 0 }, { autoAlpha: 0.9, duration: 0.8, ease: "power1.out" }, 0)
          .to(f, { autoAlpha: 0, duration: 1.6, ease: "power1.in" }, dur - 1.6);
        timers.push(setTimeout(solta, gsap.utils.random(AJ.fundoCada[0], AJ.fundoCada[1])));
      }
      solta();
    }

    // Faíscas que saem de um elemento (a etiqueta de quem acabou de chegar).
    function faiscasEm(el, n) {
      if (K.semMov() || !raiz) return;
      const fx = el.querySelector(".ch-fx");
      const u = el.clientWidth / 100;
      for (let k = 0; k < n; k++) {
        const f = document.createElement("i");
        f.className = "ch-faisca";
        f.style.left = gsap.utils.random(10, 90) + "%";
        fx.append(f);
        gsap.fromTo(f,
          { x: 0, y: 0, scale: 1, autoAlpha: 1 },
          { x: gsap.utils.random(-12, 12) * u / 4, y: -gsap.utils.random(14, 34), scale: 0.2, autoAlpha: 0, duration: gsap.utils.random(0.6, 1.1), ease: "power2.out", onComplete: () => f.remove() });
      }
    }

    // Controla um fogo: chamas, brasas, fumaça, espetos girando e faíscas dentro de uma caixa [data-fogo].
    // Só transform e opacity. Pausa sozinho quando sai da tela e para ao fechar o convite.
    function criarFogo(caixa) {
      const chamas = [...caixa.querySelectorAll(".ch-chama")];
      const brasas = [...caixa.querySelectorAll(".ch-brasa-pt")];
      const giros = [...caixa.querySelectorAll(".ch-giro")];
      const fumos = [...caixa.querySelectorAll(".ch-fumo")];
      const camada = caixa.querySelector(".ch-faiscas");
      let tweens = [];
      let visivel = true;
      let ativo = false;
      let timer = null;
      let obs = null;

      if (!K.semMov()) {
        gsap.set(chamas, { transformBox: "fill-box", transformOrigin: "50% 100%", scaleY: 0.12, autoAlpha: 0 });
        if (giros.length) gsap.set(giros, { transformBox: "fill-box", transformOrigin: "50% 50%" });
        if (fumos.length) gsap.set(fumos, { transformBox: "fill-box", transformOrigin: "50% 50%" });
        if ("IntersectionObserver" in window) {
          obs = new IntersectionObserver((es) => {
            visivel = es[es.length - 1].isIntersecting;
            tweens.forEach((t) => t.paused(!visivel));
            if (visivel && ativo) proximaFaisca();
          });
          obs.observe(caixa);
        }
      }

      function acender() {
        if (K.semMov()) return;
        ativo = true;
        gsap.to(chamas, { scaleY: 1, autoAlpha: 1, duration: 0.9, ease: "power3.out", stagger: { each: 0.07, from: "center" }, onComplete: tremer });
        brasas.forEach((b) => {
          tweens.push(gsap.fromTo(b, { opacity: 0.55 }, { opacity: 1, duration: gsap.utils.random(0.7, 1.6), delay: gsap.utils.random(0, 1), ease: "sine.inOut", yoyo: true, repeat: -1 }));
        });
        // Os espetos giram devagar: o espeto "vira" (achata e volta), cada um no seu tempo.
        giros.forEach((g, k) => {
          tweens.push(gsap.to(g, { scaleY: 0.78, duration: 1.3 + k * 0.25, delay: k * 0.4, ease: "sine.inOut", yoyo: true, repeat: -1 }));
        });
        // Fumaça: sobe, cresce e some.
        fumos.forEach((f, k) => {
          tweens.push(gsap.timeline({ repeat: -1, delay: k * 1.1 })
            .fromTo(f, { y: 0, scale: 0.6 }, { y: -52, scale: 1.8, duration: 3.6, ease: "none" }, 0)
            .fromTo(f, { opacity: 0 }, { opacity: 0.4, duration: 1, ease: "power1.out" }, 0)
            .to(f, { opacity: 0, duration: 1.8, ease: "power1.in" }, 1.8));
        });
        proximaFaisca();
      }

      // As chamas balançam, cada uma no seu ritmo.
      function tremer() {
        chamas.forEach((c) => {
          tweens.push(gsap.to(c, {
            scaleY: gsap.utils.random(0.86, 1.1), scaleX: gsap.utils.random(0.94, 1.06), skewX: gsap.utils.random(-4, 4),
            duration: gsap.utils.random(0.45, 0.95), ease: "sine.inOut", yoyo: true, repeat: -1,
          }));
        });
      }

      function proximaFaisca() {
        clearTimeout(timer);
        if (!ativo || !visivel) return;
        faisca();
        timer = setTimeout(proximaFaisca, gsap.utils.random(AJ.faiscaCada[0], AJ.faiscaCada[1]));
        timers.push(timer);
      }

      function faisca() {
        if (!camada || K.semMov()) return;
        const h = caixa.clientHeight;
        const f = document.createElement("i");
        f.className = "ch-faisca";
        f.style.left = gsap.utils.random(20, 80) + "%";
        f.style.bottom = "30%";
        camada.append(f);
        gsap.fromTo(f,
          { x: 0, y: 0, scale: 1, autoAlpha: 1 },
          { x: gsap.utils.random(-30, 30), y: -h * gsap.utils.random(0.5, 1), scale: 0.2, autoAlpha: 0, duration: gsap.utils.random(1.2, 2.2), ease: "power1.out", onComplete: () => f.remove() });
      }

      // Uma chuva de faíscas de uma vez (comemoração).
      function rajada(n) {
        for (let k = 0; k < n; k++) faisca();
      }

      function parar() {
        ativo = false;
        clearTimeout(timer);
        if (obs) obs.disconnect();
        tweens.forEach((t) => t.kill());
        tweens = [];
      }

      return { acender, rajada, parar };
    }
  }

  window.Modelos.churrasco = { nome: "Churrasco", montar };
})();
