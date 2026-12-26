// Integração com o aplicativo Android. No navegador comum, este arquivo não faz nada visível.
(function () {
  const MANIFESTO = "https://github.com/igorttosta/central-de-jogos/releases/latest/download/versao.json";
  const cap = window.Capacitor;
  if (!cap || !cap.isNativePlatform || !cap.isNativePlatform()) return;

  const { App, KeepAwake, CapacitorHttp, CapacitorUpdater } = cap.Plugins;
  const menu = !!document.getElementById("games");
  const $ = id => document.getElementById(id);
  const ignora = () => {};

  // Confirma que esta versão abriu bem. Sem isso, o app volta sozinho para a anterior.
  CapacitorUpdater.notifyAppReady().catch(ignora);

  // Tela sempre acesa só nos jogos com cronômetro.
  if (/(tempo-certo|jogo-da-dica|stop)\.html$/.test(location.pathname)) KeepAwake.keepAwake().catch(ignora);
  else KeepAwake.allowSleep().catch(ignora);

  const estilo = document.createElement("style");
  estilo.textContent = `
    .app-aviso{position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:9999;background:#f3f1f7;color:#111;
      padding:12px 18px;border-radius:99px;font:600 14px Inter,sans-serif;white-space:nowrap;box-shadow:0 8px 30px #0008}
    .app-nova{background:#18171e;border:1px solid #b8f05a;border-radius:16px;padding:16px;margin:0 0 18px;font-size:14px}
    .app-nova b{font:800 18px "Bricolage Grotesque",sans-serif}
    .app-nova ul{margin:8px 0 14px;padding-left:18px;color:#99949f}
    .app-nova button{width:100%;padding:14px;border:0;border-radius:14px;background:#b8f05a;color:#111;font:700 16px Inter,sans-serif}
    .app-nova button:disabled{opacity:.6}
    .app-buscar{background:none;border:0;padding:12px;color:#99949f;font:500 13px Inter,sans-serif;text-decoration:underline;display:block;margin:0 auto}`;
  document.head.appendChild(estilo);

  let avisoT;
  function aviso(texto) {
    let el = document.querySelector(".app-aviso");
    if (!el) { el = document.createElement("div"); el.className = "app-aviso"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = texto;
    clearTimeout(avisoT);
    avisoT = setTimeout(() => el.remove(), 2500);
  }

  // Botão voltar do Android: no menu fecha o app; no meio de um jogo pede confirmação.
  let saindo = 0;
  App.addListener("backButton", () => {
    if (menu) { App.exitApp(); return; }
    const config = $("scrConfig");
    const naConfig = config && !config.classList.contains("hidden");
    if (naConfig || Date.now() - saindo < 2500) { location.href = "index.html"; return; }
    saindo = Date.now();
    aviso("Volte de novo para sair do jogo");
  });

  if (!menu) return;

  // ---- Atualização (só no menu, para nunca interromper uma partida) ----
  const atual = window.APP_VERSAO || "0.0.0";
  let ocupado = false;

  function maior(a, b) {
    const x = a.split(".").map(Number), y = b.split(".").map(Number);
    for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
    return false;
  }

  async function buscar(manual) {
    if (ocupado) return;
    ocupado = true;
    try {
      const r = await CapacitorHttp.get({ url: MANIFESTO, connectTimeout: 8000, readTimeout: 8000 });
      if (r.status !== 200) throw new Error("HTTP " + r.status);
      const m = typeof r.data === "string" ? JSON.parse(r.data) : r.data;
      if (maior(m.versao, atual)) mostrar(m, maior(m.apkMinimo, (await App.getInfo()).version));
      else if (manual) aviso("Você já tem a versão mais nova");
    } catch (e) {
      if (manual) aviso("Não deu para verificar. Confira a internet.");
    } finally { ocupado = false; }
  }

  function mostrar(m, precisaApk) {
    const velho = document.querySelector(".app-nova");
    if (velho) velho.remove();
    const card = document.createElement("div");
    card.className = "app-nova";
    const titulo = document.createElement("b");
    titulo.textContent = "Nova versão " + m.versao;
    const lista = document.createElement("ul");
    (m.novidades || []).forEach(n => { const li = document.createElement("li"); li.textContent = n; lista.appendChild(li); });
    const botao = document.createElement("button");
    botao.textContent = precisaApk ? "Baixar novo APK" : "Atualizar agora";
    botao.onclick = () => precisaApk ? (location.href = m.apk) : instalar(m, botao);
    card.append(titulo, lista, botao);
    $("games").before(card);
  }

  async function instalar(m, botao) {
    if (ocupado) return;
    ocupado = true;
    botao.disabled = true;
    botao.textContent = "Baixando…";
    let ouvinte;
    try {
      ouvinte = await CapacitorUpdater.addListener("download", e => { botao.textContent = `Baixando… ${Math.round(e.percent)}%`; });
      const pacote = await CapacitorUpdater.download({ url: m.pacote, version: m.versao, checksum: m.sha256 });
      await CapacitorUpdater.set({ id: pacote.id }); // recarrega o app já na versão nova
    } catch (e) {
      botao.disabled = false;
      botao.textContent = "Tentar de novo";
      aviso("Não deu para atualizar");
    } finally {
      ocupado = false;
      if (ouvinte && ouvinte.remove) ouvinte.remove();
    }
  }

  $("foot").textContent += " · versão " + atual;
  const b = document.createElement("button");
  b.className = "app-buscar";
  b.textContent = "Buscar atualização";
  b.onclick = () => buscar(true);
  $("foot").after(b);

  App.addListener("resume", () => { if (!document.querySelector(".app-nova")) buscar(false); });
  buscar(false);
})();
