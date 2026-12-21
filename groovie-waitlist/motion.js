// Animações da página principal. Com "reduzir movimento" ligado, nada aqui roda
// e a página fica estática (as cenas do clube aparecem uma embaixo da outra).
(() => {
  const root = document.documentElement;
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const toque = matchMedia("(hover: none), (pointer: coarse)").matches;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Quebra textos marcados com data-split em letras (para animar uma por uma).
  $$("[data-split]").forEach((el) => {
    let i = 0;
    const palavras = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    palavras.forEach((p, n) => {
      const w = document.createElement("span");
      w.className = "palavra-s";
      w.setAttribute("aria-hidden", "true");
      [...p].forEach((c) => {
        const l = document.createElement("span");
        l.className = "l";
        l.textContent = c;
        l.style.setProperty("--i", i++);
        w.append(l);
      });
      el.append(w);
      if (n < palavras.length - 1) el.append(" ");
    });
    if (!el.closest("[aria-label]")) el.setAttribute("aria-label", palavras.join(" "));
  });

  // Topo ganha fundo depois de rolar um pouco (vale com ou sem movimento).
  const topo = document.querySelector(".top");
  const marcarTopo = () => topo.classList.toggle("rolou", scrollY > 30);
  addEventListener("scroll", marcarTopo, { passive: true });
  marcarTopo();

  // Contador dos mil primeiros.
  const contador = document.querySelector("[data-conta]");
  function contar() {
    const alvo = Number(contador.dataset.conta);
    if (calmo) { contador.textContent = alvo; return; }
    const inicio = performance.now();
    const dur = 1600;
    const passo = (t) => {
      const p = Math.min(1, (t - inicio) / dur);
      contador.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }
  if (contador && !calmo) {
    contador.textContent = "0";
    new IntersectionObserver((itens, obs) => {
      if (itens.some((x) => x.isIntersecting)) { contar(); obs.disconnect(); }
    }, { threshold: 0.4 }).observe(contador);
  }

  // Confete quando a inscrição dá certo.
  const tela = document.querySelector(".confete");
  function confete() {
    if (calmo) return;
    const ctx = tela.getContext("2d");
    const dpr = Math.min(2, devicePixelRatio || 1);
    tela.width = innerWidth * dpr;
    tela.height = innerHeight * dpr;
    ctx.scale(dpr, dpr);
    const botao = document.getElementById("submit-btn").getBoundingClientRect();
    const ox = botao.left + botao.width / 2, oy = botao.top + botao.height / 2;
    const cores = ["#f2543d", "#ffbe2e", "#e9a3d6", "#8cc63f", "#17140f"];
    const pedacos = Array.from({ length: 140 }, () => {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const v = 7 + Math.random() * 11;
      return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 4 + Math.random() * 6, giro: Math.random() * 6, vg: (Math.random() - 0.5) * 0.4, cor: cores[(Math.random() * cores.length) | 0], redondo: Math.random() < 0.4 };
    });
    let quadros = 0;
    (function anima() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      pedacos.forEach((p) => {
        p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.giro += p.vg;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.giro);
        ctx.fillStyle = p.cor;
        if (p.redondo) { ctx.beginPath(); ctx.arc(0, 0, p.r / 1.4, 0, Math.PI * 2); ctx.fill(); }
        else ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
        ctx.restore();
      });
      if (++quadros < 200) requestAnimationFrame(anima);
      else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })();
  }
  document.addEventListener("groovie:inscrito", confete);

  if (calmo) return;
  root.classList.add("anima");
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("pronto")));

  // Aparecer ao rolar.
  const ver = new IntersectionObserver((itens) => {
    itens.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("visto"); ver.unobserve(x.target); } });
  }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
  $$("[data-reveal]").forEach((el) => ver.observe(el));

  // Como os três se conheceram: o parágrafo no meio da tela define o momento da cena.
  const cena = document.querySelector(".origem-cena");
  const passos = $$(".passo");
  let passoAtual = -2;
  function mostrarPasso(n) {
    if (n === passoAtual) return;
    passoAtual = n;
    const classes = ["origem-cena"];
    for (let i = 0; i <= n; i++) classes.push("a" + i);
    if (n >= 0) classes.push("x" + n);
    cena.className = classes.join(" ");
    passos.forEach((p, i) => {
      p.classList.toggle("agora", i === n);
      p.classList.toggle("lido", i < n);
    });
  }
  function passoNoScroll() {
    const meio = innerHeight * 0.55;
    let n = -1;
    passos.forEach((p, i) => { if (p.getBoundingClientRect().top < meio) n = i; });
    mostrarPasso(n);
  }
  if (cena) {
    addEventListener("scroll", passoNoScroll, { passive: true });
    addEventListener("resize", passoNoScroll);
    passoNoScroll();
  }

  // Cenas do clube: o palco fica preso na tela e cada terço da rolagem mostra um bicho.
  const clube = document.querySelector(".clube");
  const palco = clube && clube.querySelector(".palco");
  const cenas = clube ? $$(".cena", palco) : [];
  const pontos = clube ? $$(".pontos li", palco) : [];
  const fundos = ["#f2543d", "#ffbe2e", "#a64d9a"];
  let ativa = -1;
  function cenasNoScroll() {
    if (!clube) return;
    const caixa = clube.getBoundingClientRect();
    const total = caixa.height - innerHeight;
    const p = Math.min(0.9999, Math.max(0, -caixa.top / total));
    const i = Math.floor(p * 3);
    palco.style.setProperty("--t", (p * 3 - i).toFixed(3));
    if (i !== ativa) {
      ativa = i;
      palco.dataset.ativa = i;
      palco.style.setProperty("--fundo", fundos[i]);
      cenas.forEach((c, n) => c.classList.toggle("on", n === i));
      pontos.forEach((d, n) => d.classList.toggle("on", n === i));
    }
  }

  // "Quero esse primeiro" nas cenas: turma.js leva até o formulário da página principal.

  // Bichos da abertura seguem o mouse (ou só a rolagem, no celular).
  const cast = $$(".cast img");
  let mx = 0, my = 0;
  if (!toque) {
    addEventListener("pointermove", (e) => {
      mx = e.clientX / innerWidth - 0.5;
      my = e.clientY / innerHeight - 0.5;
    }, { passive: true });
  }

  function quadro() {
    if (scrollY < innerHeight * 1.2) {
      cast.forEach((img) => {
        const prof = Number(img.dataset.prof);
        img.style.setProperty("--px", `${(mx * prof).toFixed(1)}px`);
        img.style.setProperty("--py", `${(my * prof * 0.6 - scrollY * prof * 0.004).toFixed(1)}px`);
      });
    }
    cenasNoScroll();
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);

  if (toque) return;

  // Cursor redondo que cresce em cima do que dá pra clicar.
  const cursor = document.querySelector(".cursor");
  let cx = -100, cy = -100, tx = -100, ty = -100;
  addEventListener("pointermove", (e) => {
    tx = e.clientX; ty = e.clientY;
    cursor.classList.add("on");
    cursor.classList.toggle("grande", Boolean(e.target.closest("a, button, label, input")));
  }, { passive: true });
  document.addEventListener("pointerleave", () => cursor.classList.remove("on"));
  (function segue() {
    cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
    cursor.style.transform = `translate3d(${cx}px,${cy}px,0)`;
    requestAnimationFrame(segue);
  })();

  // Botões magnéticos: puxam um pouco na direção do mouse.
  $$(".magnetico").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.18}px, ${y * 0.28}px)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
})();
