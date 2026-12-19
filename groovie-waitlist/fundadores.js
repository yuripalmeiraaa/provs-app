(function () {
  const TOTAL = 1000;
  const BICHOS = {
    tucano: { nome: "Tucano", plural: "tucanos", sabor: "frutas vermelhas", img: "img/tucano.webp" },
    mico: { nome: "Mico", plural: "micos", sabor: "maracujá com manga", img: "img/mico.webp" },
    jaguatirica: { nome: "Jaguatirica", plural: "jaguatiricas", sabor: "açaí", img: "img/jaguatirica.webp" },
  };
  const $ = (id) => document.getElementById(id);
  const num = (n) => String(n).padStart(4, "0");
  const semAcento = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  const membros = (window.FUNDADORES || [])
    .filter((m) => m && m.n >= 1 && m.n <= TOTAL && BICHOS[m.bicho])
    .sort((a, b) => a.n - b.n);
  $("modelo").hidden = !window.FUNDADORES_EXEMPLO;

  // ---------- placar ----------
  const conta = { tucano: 0, mico: 0, jaguatirica: 0 };
  membros.forEach((m) => conta[m.bicho]++);
  $("total").textContent = membros.length.toLocaleString("pt-BR");
  if (membros.length === 0) $("legenda").textContent = "As vendas ainda não abriram. O nº 0001 pode ser seu.";
  if (membros.length >= TOTAL) $("legenda").textContent = "Todas as vagas foram preenchidas. Obrigado, fundadores.";

  const barra = $("barra");
  Object.keys(BICHOS).forEach((b) => {
    if (!conta[b]) return;
    const s = document.createElement("span");
    s.className = b;
    s.style.width = (conta[b] / TOTAL) * 100 + "%";
    barra.appendChild(s);
  });
  barra.setAttribute("aria-label", `${membros.length} de ${TOTAL} vagas preenchidas`);
  $("partes").innerHTML = Object.keys(BICHOS)
    .map((b) => `<li class="${b}"><i></i>${conta[b]} ${conta[b] === 1 ? BICHOS[b].nome.toLowerCase() : BICHOS[b].plural}<span> · ${BICHOS[b].sabor}</span></li>`)
    .join("");

  // ---------- lista de membros ----------
  const grade = $("grade");
  const frag = document.createDocumentFragment();
  membros.forEach((m) => {
    const li = document.createElement("li");
    li.className = `membro ${m.bicho}` + (m.n === 1 ? " primeiro" : "");
    li.id = "m" + num(m.n);
    li.dataset.n = m.n;
    li.dataset.bicho = m.bicho;
    li.dataset.busca = m.nome ? semAcento(m.nome) : "";
    const nome = m.nome
      ? `<span class="nome">${m.nome.replace(/[<>&"]/g, "")}</span>`
      : `<span class="nome anonimo">Membro fundador</span>`;
    li.innerHTML = `
      <button type="button" class="cartao" aria-label="Membro fundador nº ${num(m.n)}${m.nome ? ", " + m.nome.replace(/[<>&"]/g, "") : ""}. Copiar link">
        <span class="foto"><img src="${BICHOS[m.bicho].img}" alt="" loading="lazy" width="80" height="94" /></span>
        <span class="num">nº ${num(m.n)}</span>
        ${nome}
        ${m.n === 1 ? '<span class="selo">o primeiro</span>' : ""}
      </button>`;
    frag.appendChild(li);
  });
  grade.appendChild(frag);
  const itens = [...grade.children];

  // ---------- vagas abertas ----------
  const livres = TOTAL - membros.length;
  if (livres <= 0) {
    $("abertas").hidden = true;
  } else {
    $("abertas-titulo").textContent = `${livres.toLocaleString("pt-BR")} ${livres === 1 ? "vaga aberta" : "vagas abertas"}.`;
    const ocupados = new Set(membros.map((m) => m.n));
    const vagas = document.createDocumentFragment();
    for (let n = 1; n <= TOTAL; n++) {
      if (ocupados.has(n)) continue;
      const v = document.createElement("li");
      v.title = "nº " + num(n);
      vagas.appendChild(v);
    }
    $("vagas").appendChild(vagas);
  }

  // ---------- busca e filtros ----------
  // Mostra os membros aos poucos, para a página não ficar enorme.
  const PASSO = 60;
  let filtro = "";
  let limite = PASSO;
  function aplicar() {
    const termo = $("busca").value.trim();
    const digitos = termo.replace(/^n?º?\s*#?/i, "");
    const porNumero = /^\d+$/.test(digitos);
    const texto = semAcento(termo);
    let vistos = 0;
    itens.forEach((li) => {
      const okBicho = !filtro || li.dataset.bicho === filtro;
      const okBusca = !termo || (porNumero ? li.dataset.n === String(Number(digitos)) : li.dataset.busca.includes(texto));
      const combina = okBicho && okBusca;
      if (combina) vistos++;
      li.hidden = !combina || vistos > limite;
    });
    const faltam = vistos - limite;
    $("mais").hidden = faltam <= 0;
    if (faltam > 0) $("mais").textContent = `Mostrar mais (faltam ${faltam.toLocaleString("pt-BR")})`;
    const r = $("resultado");
    if (!membros.length) r.textContent = "";
    else if (!vistos && porNumero && Number(digitos) <= TOTAL && Number(digitos) >= 1) r.textContent = `O nº ${num(digitos)} ainda está livre.`;
    else if (!vistos) r.textContent = "Ninguém com esse nome por aqui ainda.";
    else if (termo || filtro) r.textContent = `${vistos} ${vistos === 1 ? "membro" : "membros"}`;
    else r.textContent = "";
  }
  $("busca").addEventListener("input", () => { limite = PASSO; aplicar(); });
  $("mais").addEventListener("click", () => { limite += PASSO; aplicar(); });
  document.querySelectorAll(".filtro").forEach((b) =>
    b.addEventListener("click", () => {
      filtro = b.dataset.bicho;
      limite = PASSO;
      document.querySelectorAll(".filtro").forEach((x) => {
        x.classList.toggle("ativo", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
      aplicar();
    })
  );

  // ---------- link de cada membro (fundadores.html#n0427) ----------
  function destacar(n, rolar) {
    const li = $("m" + num(n));
    if (!li) return;
    if (li.hidden) { limite = Math.max(limite, itens.indexOf(li) + 1); aplicar(); }
    itens.forEach((x) => x.classList.remove("destaque"));
    li.classList.add("destaque");
    if (rolar) li.scrollIntoView({ block: "center" });
  }
  grade.addEventListener("click", async (e) => {
    const li = e.target.closest(".membro");
    if (!li) return;
    const marca = "#n" + num(li.dataset.n);
    const link = location.href.split("#")[0] + marca;
    history.replaceState(null, "", marca);
    destacar(li.dataset.n, false);
    const r = $("resultado");
    try {
      await navigator.clipboard.writeText(link);
      r.textContent = `Link do nº ${num(li.dataset.n)} copiado. `;
    } catch {
      r.textContent = `Link do nº ${num(li.dataset.n)}: ${link} `;
    }
    const pin = document.createElement("a");
    pin.href = "pin.html" + marca;
    pin.textContent = "Ver o pin →";
    r.append(pin);
  });
  function pedidoNoEndereco() {
    const h = location.hash.match(/^#n(\d{1,4})$/);
    const q = new URLSearchParams(location.search).get("n"); // formato antigo: ?n=427
    const n = h ? h[1] : q && /^\d+$/.test(q) ? q : null;
    if (n) requestAnimationFrame(() => destacar(Number(n), true));
  }
  addEventListener("hashchange", pedidoNoEndereco);
  pedidoNoEndereco();

  aplicar();
})();
