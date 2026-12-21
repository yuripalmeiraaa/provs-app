// Página da turma: "Quero ... primeiro" leva ao formulário da página principal com o sabor marcado.
document.querySelectorAll(".pick[data-flavor]").forEach((b) =>
  b.addEventListener("click", () => { location.href = "index.html#sabor-" + b.dataset.flavor; })
);
