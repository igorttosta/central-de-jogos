// Lista única de nomes, compartilhada por todos os jogos.
const Turma = (() => {
  const CHAVE = "turma", MAX = 40;
  const igual = (a, b) => a.toLowerCase() === b.toLowerCase();
  const limpar = nomes => nomes.map(n => String(n).trim()).filter(Boolean)
    .filter((n, i, t) => t.findIndex(x => igual(x, n)) === i).slice(0, MAX);

  function lista() { try { return limpar(JSON.parse(localStorage.getItem(CHAVE)) || []); } catch (e) { return []; } }
  function salvar(nomes) { try { localStorage.setItem(CHAVE, JSON.stringify(limpar(nomes))); } catch (e) {} }
  // Quem está jogando vai para o começo da lista; os outros continuam guardados.
  const usar = nomes => salvar([...nomes, ...lista()]);

  // Preenche os campos de nome de um jogo e mostra quem mais da turma pode entrar.
  function ligar(box) {
    const campos = [...box.querySelectorAll("input")];
    const nomes = lista();
    campos.forEach((c, i) => { c.value = nomes[i] || ""; });

    const antigo = document.getElementById("turmaExtra");
    if (antigo) antigo.remove();
    const extra = document.createElement("div");
    extra.id = "turmaExtra";
    extra.style.cssText = "margin-top:14px;display:flex;flex-wrap:wrap;gap:8px;align-items:center";
    // Não tira o foco do campo, senão a lista é redesenhada no meio do toque.
    extra.onmousedown = e => e.preventDefault();
    box.after(extra);

    const guardar = () => usar(campos.map(c => c.value));
    function mostrar() {
      extra.innerHTML = "";
      const fora = lista().filter(n => !campos.some(c => igual(c.value.trim(), n)));
      if (!fora.length) return;
      const vago = campos.find(c => !c.value.trim());
      const dica = document.createElement("div");
      dica.style.cssText = "width:100%;color:var(--muted);font-size:13px";
      dica.textContent = vago ? "Toque para colocar no jogo:" : "Para trocar alguém, apague um nome e toque em outro:";
      extra.appendChild(dica);
      fora.forEach(n => {
        const b = document.createElement("button");
        b.textContent = "+ " + n;
        b.disabled = !vago;
        b.style.cssText = `border:1px solid var(--line);background:var(--card);color:var(--text);border-radius:999px;padding:9px 14px;font:inherit;font-size:14px;opacity:${vago ? 1 : .45}`;
        b.onclick = () => { vago.value = n; guardar(); mostrar(); };
        extra.appendChild(b);
      });
    }
    campos.forEach(c => { c.addEventListener("input", mostrar); c.addEventListener("change", () => { guardar(); mostrar(); }); });
    mostrar();
  }

  return { lista, salvar, ligar };
})();
