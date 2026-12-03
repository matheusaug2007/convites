/* Grava divulgacao/story.html como vídeo MP4 1080x1920 (30 qps), quadro a quadro.
   A página recebe um relógio de mentira (tempo, timers e requestAnimationFrame) que só anda quando o
   gravador manda: cada quadro avança exatamente 1/30 s, então o vídeo sai liso mesmo em computador lento.

   Precisa de: npm i playwright ffmpeg-static   (usa o Google Chrome já instalado)
   Uso:
     node divulgacao/gravar.js                         -> divulgacao/story.mp4
     node divulgacao/gravar.js --fotos 1,7,20 <pasta>  -> só tira fotos nesses segundos (para conferir)
*/
const { chromium } = require("playwright");
const ffmpeg = require("ffmpeg-static");
const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");
const { pathToFileURL } = require("url");

const QPS = 30;
const pagina = pathToFileURL(path.join(__dirname, "story.html")).href + "?gravar";

// Roda dentro da página antes de qualquer script.
function relogio() {
  let agora = 0, id = 1;
  const inicio = Date.now();
  const timers = new Map();
  let quadros = new Map();
  performance.now = () => agora;
  Date.now = () => inicio + agora;
  window.setTimeout = (fn, ms = 0, ...a) => { const i = id++; timers.set(i, { t: agora + Math.max(0, +ms || 0), fn, a }); return i; };
  window.setInterval = (fn, ms = 0, ...a) => { const r = Math.max(1, +ms || 0); const i = id++; timers.set(i, { t: agora + r, fn, a, r }); return i; };
  window.clearTimeout = window.clearInterval = (i) => { timers.delete(i); };
  window.requestAnimationFrame = (fn) => { const i = id++; quadros.set(i, fn); return i; };
  window.cancelAnimationFrame = (i) => { quadros.delete(i); };
  window.__avancar = (ms) => {
    const fim = agora + ms;
    for (let voltas = 0; voltas < 5000; voltas++) {
      let prox = null, pid = null;
      for (const [i, t] of timers) if (t.t <= fim && (!prox || t.t < prox.t)) { prox = t; pid = i; }
      if (!prox) break;
      agora = Math.max(agora, prox.t);
      if (prox.r) prox.t += prox.r; else timers.delete(pid);
      try { if (typeof prox.fn === "function") prox.fn(...prox.a); } catch (e) { console.error(e); }
    }
    agora = fim;
    const lista = quadros; quadros = new Map();
    for (const fn of lista.values()) { try { fn(agora); } catch (e) { console.error(e); } }
  };
}

(async () => {
  const args = process.argv.slice(2);
  const fotos = args[0] === "--fotos" ? args[1].split(",").map(Number) : null;
  const pastaFotos = fotos ? args[2] : null;

  const navegador = await chromium.launch({ channel: "chrome" });
  const ctx = await navegador.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 });
  await ctx.addInitScript(relogio);
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") console.log("[página]", m.text()); });
  page.on("pageerror", (e) => console.log("[erro na página]", e.message));

  await page.goto(pagina, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const duracao = await page.evaluate(() => window.DURACAO);
  await page.evaluate(() => { window.iniciar(); window.__avancar(1); });
  const story = page.locator("#story");
  const avancar = (ms) => page.evaluate((m) => window.__avancar(m), ms);

  if (fotos) {
    fs.mkdirSync(pastaFotos, { recursive: true });
    let agora = 0;
    for (const s of fotos) {
      while (agora < s - 1e-6) { await avancar(1000 / QPS); agora += 1 / QPS; }
      await story.screenshot({ path: path.join(pastaFotos, `t${String(s).replace(".", "_")}.jpg`), type: "jpeg", quality: 75 });
      console.log("foto", s);
    }
    await navegador.close();
    return;
  }

  const saida = path.join(__dirname, "story.mp4");
  const ff = spawn(ffmpeg, [
    "-y", "-f", "image2pipe", "-framerate", String(QPS), "-c:v", "mjpeg", "-i", "-",
    "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", saida,
  ], { stdio: ["pipe", "ignore", "inherit"] });

  const total = Math.ceil(duracao * QPS);
  for (let q = 0; q < total; q++) {
    const img = await story.screenshot({ type: "jpeg", quality: 95 });
    if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once("drain", r));
    await avancar(1000 / QPS);
    if (q % QPS === 0) process.stdout.write(`\r${Math.round(q / QPS)}s de ${Math.round(duracao)}s`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  await navegador.close();
  console.log("\npronto:", saida);
})();
