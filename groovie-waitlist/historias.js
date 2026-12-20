// Painel com a história de cada bicho. Usa <dialog>: fecha no ×, no Esc ou clicando fora.
(() => {
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let origem = null;

  function fechar(d) {
    if (!d.open) return;
    if (calmo) { d.close(); return; }
    d.classList.add("saindo");
    d.addEventListener("animationend", () => { d.classList.remove("saindo"); d.close(); }, { once: true });
  }

  document.querySelectorAll(".ler").forEach((b) =>
    b.addEventListener("click", () => {
      const d = document.getElementById(b.dataset.historia);
      origem = b;
      d.scrollTop = 0;
      d.showModal();
      d.querySelector(".fechar").focus({ preventScroll: true });
    })
  );

  document.querySelectorAll(".historia").forEach((d) => {
    d.querySelector(".fechar").addEventListener("click", () => fechar(d));
    // clique no fundo escuro (fora do painel)
    d.addEventListener("click", (e) => {
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left) fechar(d);
    });
    d.addEventListener("cancel", (e) => { e.preventDefault(); fechar(d); });
    d.addEventListener("close", () => { if (origem) origem.focus({ preventScroll: true }); origem = null; });
    // "Quero ... primeiro": fecha o painel antes de o script.js levar até o formulário
    d.addEventListener("click", (e) => {
      if (e.target.closest(".pick")) { origem = null; d.close(); }
    }, true);
  });
})();
