// Pin digital de membro fundador: desenha o pin num <canvas> e baixa como PNG.
// Dois formatos: "pin" (1000x1000, fundo transparente) e "story" (1080x1920).
(() => {
  const BICHOS = {
    tucano: { cor: "#FF8A7A", img: "img/tucano.webp" },
    mico: { cor: "#FFC62B", img: "img/mico.webp" },
    jaguatirica: { cor: "#E9A3D6", img: "img/jaguatirica.webp" },
  };
  const TINTA = "#111";
  const CREME = "#FFFAE1";
  const FONTE = "Inter, system-ui, sans-serif";

  const $ = (id) => document.getElementById(id);
  const tela = $("tela");
  const ctx = tela.getContext("2d");
  const num = (n) => String(n).padStart(4, "0");
  const logo = new Path2D(document.querySelector("#groovie-logo path").getAttribute("d"));
  const fotos = {};
  let formato = "pin";

  if (!window.FUNDADORES_EXEMPLO) $("modelo").hidden = true;

  // ---------- desenho ----------
  function ouro(x0, y0, x1, y1) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, "#f6e29a");
    g.addColorStop(0.35, "#c99a3c");
    g.addColorStop(0.6, "#f3d77f");
    g.addColorStop(1, "#9c7326");
    return g;
  }

  function circulo(x, y, r, fill) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  // Texto em arco. "cima" lê no sentido horário; "baixo" fica de pé, lido da esquerda pra direita.
  function textoEmArco(texto, cx, cy, r, tamanho, cima) {
    ctx.font = `800 ${tamanho}px ${FONTE}`;
    ctx.fillStyle = TINTA;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const espaco = tamanho * 0.16;
    const larguras = [...texto].map((c) => ctx.measureText(c).width + espaco);
    const total = larguras.reduce((a, b) => a + b, 0) - espaco;
    const centro = cima ? -Math.PI / 2 : Math.PI / 2;
    let a = cima ? centro - total / r / 2 : centro + total / r / 2;
    [...texto].forEach((c, i) => {
      const meio = (larguras[i] - espaco) / 2 / r;
      a += cima ? meio : -meio;
      ctx.save();
      ctx.translate(cx + r * Math.cos(a), cy + r * Math.sin(a));
      ctx.rotate(cima ? a + Math.PI / 2 : a - Math.PI / 2);
      ctx.fillText(c, 0, 0);
      ctx.restore();
      const resto = (larguras[i] - (larguras[i] - espaco) / 2) / r;
      a += cima ? resto : -resto;
    });
  }

  function faixa(cx, y, largura, altura, texto) {
    const x0 = cx - largura / 2, x1 = cx + largura / 2;
    const ponta = altura * 0.55, recuo = altura * 0.32, queda = altura * 0.22;
    // pontas de trás (mais escuras, um pouco abaixo)
    ctx.fillStyle = "#2c2c2c";
    for (const lado of [-1, 1]) {
      const borda = lado < 0 ? x0 : x1;
      ctx.beginPath();
      ctx.moveTo(borda - lado * altura * 0.1, y - altura / 2 + queda);
      ctx.lineTo(borda + lado * ponta, y - altura / 2 + queda);
      ctx.lineTo(borda + lado * (ponta - recuo), y + queda);
      ctx.lineTo(borda + lado * ponta, y + altura / 2 + queda);
      ctx.lineTo(borda - lado * altura * 0.1, y + altura / 2 + queda);
      ctx.closePath();
      ctx.fill();
    }
    // frente
    ctx.beginPath();
    ctx.rect(x0, y - altura / 2, largura, altura);
    ctx.fillStyle = TINTA;
    ctx.fill();
    ctx.lineWidth = altura * 0.06;
    ctx.strokeStyle = ouro(x0, y - altura / 2, x1, y + altura / 2);
    ctx.stroke();
    ctx.font = `800 ${altura * 0.58}px ${FONTE}`;
    ctx.fillStyle = CREME;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(texto, cx, y + altura * 0.03);
  }

  function pin(cx, cy, R, bicho, n) {
    const { cor } = BICHOS[bicho];
    const foto = fotos[bicho];

    // aro de metal com sombra
    ctx.save();
    ctx.shadowColor = "rgb(0 0 0 / .28)";
    ctx.shadowBlur = R * 0.07;
    ctx.shadowOffsetY = R * 0.03;
    circulo(cx, cy, R, ouro(cx - R, cy - R, cx + R, cy + R));
    ctx.restore();

    // anel colorido com os textos
    circulo(cx, cy, R * 0.94, cor);
    const rTexto = R * 0.815;
    textoEmArco("MEMBRO FUNDADOR", cx, cy, rTexto, R * 0.112, true);
    textoEmArco("CLUBE DA MATA", cx, cy, rTexto, R * 0.112, false);
    for (const lado of [-1, 1]) circulo(cx + lado * rTexto, cy, R * 0.032, ouro(cx - R, cy - R, cx + R, cy + R));

    // miolo creme com raios na cor do sabor
    circulo(cx, cy, R * 0.68, ouro(cx + R, cy - R, cx - R, cy + R));
    const rMiolo = R * 0.645;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, rMiolo, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = CREME;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.fillStyle = cor + "40";
    const raios = 18;
    for (let i = 0; i < raios; i++) {
      const a = (i / raios) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy + R * 0.1);
      ctx.arc(cx, cy + R * 0.1, R, a, a + Math.PI / raios);
      ctx.closePath();
      ctx.fill();
    }
    if (foto) {
      const h = R * 0.98;
      const w = (foto.naturalWidth / foto.naturalHeight) * h;
      ctx.drawImage(foto, cx - w / 2, cy - R * 0.6, w, h);
    }
    ctx.restore();

    // faixa com o número
    faixa(cx, cy + R * 0.44, R * 1.18, R * 0.22, `Nº ${num(n)}`);

    // brilho de esmalte
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.94, 0, Math.PI * 2);
    ctx.clip();
    const brilho = ctx.createLinearGradient(cx - R, cy - R, cx, cy);
    brilho.addColorStop(0, "rgb(255 255 255 / .38)");
    brilho.addColorStop(1, "rgb(255 255 255 / 0)");
    ctx.fillStyle = brilho;
    ctx.beginPath();
    ctx.ellipse(cx - R * 0.3, cy - R * 0.42, R * 0.75, R * 0.42, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function logoEm(cx, y, largura, cor) {
    const escala = largura / 783;
    ctx.save();
    ctx.translate(cx - largura / 2, y);
    ctx.scale(escala, escala);
    ctx.fillStyle = cor;
    ctx.fill(logo, "evenodd");
    ctx.restore();
  }

  // Texto centralizado com espaço entre letras, desenhado letra por letra
  // (sem ctx.letterSpacing, que no Chrome vaza pra outros desenhos).
  function espacado(texto, x, y, tamanho, peso, espaco) {
    ctx.font = `${peso} ${tamanho}px ${FONTE}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    const letras = [...texto];
    if (!espaco) {
      ctx.textAlign = "center";
      ctx.fillText(texto, x, y);
      return;
    }
    const larguras = letras.map((c) => ctx.measureText(c).width);
    const total = larguras.reduce((a, b) => a + b, 0) + espaco * (letras.length - 1);
    let cx = x - total / 2;
    letras.forEach((c, i) => { ctx.fillText(c, cx, y); cx += larguras[i] + espaco; });
  }

  function desenhar() {
    const { bicho, n, nome } = estado();
    if (formato === "pin") {
      tela.width = 1000;
      tela.height = 1000;
      ctx.clearRect(0, 0, 1000, 1000);
      pin(500, 490, 450, bicho, n);
      return;
    }
    const W = 1080, H = 1920;
    tela.width = W;
    tela.height = H;
    ctx.fillStyle = BICHOS[bicho].cor;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = TINTA;
    logoEm(W / 2, 150, 400, TINTA);
    ctx.fillStyle = TINTA;
    espacado("CLUBE DA MATA", W / 2, 300, 30, 600, 9);
    pin(W / 2, 830, 420, bicho, n);
    ctx.fillStyle = TINTA;
    espacado("Membro fundador", W / 2, 1420, 100, 800, 0);
    espacado(`nº ${num(n)} de 1000`, W / 2, 1510, 50, 600, 0);
    if (nome) espacado(nome, W / 2, 1640, 64, 700, 0);
    espacado("estilo de ser carioca", W / 2, 1810, 30, 600, 7);
  }

  // ---------- formulário ----------
  function estado() {
    let n = Math.round(Number($("numero").value));
    if (!Number.isFinite(n) || n < 1) n = 1;
    if (n > 1000) n = 1000;
    const bicho = document.querySelector('input[name="bicho"]:checked').value;
    const nome = $("nome").value.trim();
    return { n, bicho, nome };
  }

  function membro(n) {
    return (window.FUNDADORES || []).find((m) => m.n === n);
  }

  function lerEndereco() {
    const h = location.hash.match(/^#n(\d{1,4})$/);
    if (!h) return;
    const n = Math.min(1000, Math.max(1, Number(h[1])));
    $("numero").value = n;
    const m = membro(n);
    if (m) {
      document.querySelector(`input[name="bicho"][value="${m.bicho}"]`).checked = true;
      $("nome").value = m.nome || "";
    }
  }

  $("campos").addEventListener("input", (e) => {
    if (e.target.id === "numero") {
      const { n } = estado();
      history.replaceState(null, "", "#n" + num(n));
      const m = membro(n);
      if (m && !window.FUNDADORES_EXEMPLO) {
        document.querySelector(`input[name="bicho"][value="${m.bicho}"]`).checked = true;
      }
    }
    $("msg").textContent = "";
    desenhar();
  });
  $("campos").addEventListener("submit", (e) => e.preventDefault());
  $("numero").addEventListener("blur", () => { $("numero").value = estado().n; });

  document.querySelectorAll(".aba").forEach((aba) =>
    aba.addEventListener("click", () => {
      formato = aba.dataset.formato;
      document.querySelectorAll(".aba").forEach((x) => x.setAttribute("aria-selected", String(x === aba)));
      tela.classList.toggle("story", formato === "story");
      tela.setAttribute("aria-label", formato === "story" ? "Prévia do story" : "Prévia do pin");
      $("baixar").textContent = formato === "story" ? "Baixar story" : "Baixar pin";
      $("msg").textContent = "";
      desenhar();
    })
  );

  // ---------- baixar e compartilhar ----------
  const arquivoNome = () => `groovie-membro-fundador-${num(estado().n)}${formato === "story" ? "-story" : ""}.png`;
  const imagem = () => new Promise((ok) => tela.toBlob(ok, "image/png"));

  $("baixar").addEventListener("click", async () => {
    const blob = await imagem();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = arquivoNome();
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    $("msg").textContent = formato === "story"
      ? "Story baixado. É só postar e marcar a Groovie."
      : "Pin baixado.";
  });

  const teste = new File([new Blob()], "x.png", { type: "image/png" });
  if (navigator.canShare && navigator.canShare({ files: [teste] })) {
    $("compartilhar").hidden = false;
    $("compartilhar").addEventListener("click", async () => {
      const arquivo = new File([await imagem()], arquivoNome(), { type: "image/png" });
      try {
        await navigator.share({ files: [arquivo], text: `Sou membro fundador nº ${num(estado().n)} do clube da mata da Groovie.` });
      } catch { /* a pessoa cancelou */ }
    });
  }

  // ---------- início ----------
  lerEndereco();
  addEventListener("hashchange", () => { lerEndereco(); desenhar(); });
  const carregar = Object.entries(BICHOS).map(([k, b]) => {
    const im = new Image();
    im.src = b.img;
    return im.decode().then(() => { fotos[k] = im; }).catch(() => {});
  });
  desenhar();
  Promise.all([...carregar, document.fonts.load(`800 40px Inter`), document.fonts.load(`600 40px Inter`)])
    .then(() => document.fonts.ready)
    .then(desenhar);
})();
