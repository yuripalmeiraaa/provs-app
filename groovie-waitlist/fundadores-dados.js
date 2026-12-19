// ============================================================================
// DADOS DE EXEMPLO. Nenhuma dessas pessoas existe.
// Quando as vendas começarem, troque tudo abaixo pela lista real, assim:
//
//   window.FUNDADORES_EXEMPLO = false;
//   window.FUNDADORES = [
//     { n: 1, nome: "Ana S.", bicho: "mico" },
//     { n: 2, nome: null,     bicho: "tucano" },   // null = preferiu não aparecer
//     ...
//   ];
//
// n      número do membro fundador, de 1 a 1000, na ordem das compras
// nome   como a pessoa escolheu aparecer (só com autorização dela), ou null
// bicho  sabor da primeira compra: "tucano" (frutas vermelhas),
//        "mico" (maracujá com manga) ou "jaguatirica" (açaí)
// ============================================================================

window.FUNDADORES_EXEMPLO = true;

window.FUNDADORES = (() => {
  const nomes = ["Ana", "Bruno", "Carla", "Diego", "Duda", "Fernanda", "Gabriel", "Helena", "Igor", "Júlia",
    "Kauã", "Larissa", "Lucas", "Mariana", "Mateus", "Nina", "Otávio", "Paula", "Pedro", "Rafaela",
    "Renan", "Sofia", "Thiago", "Valentina", "Vitor", "Yasmin", "Caio", "Bia", "Lara", "Davi",
    "Clara", "Enzo", "Luiza", "Miguel", "Giovana", "Rodrigo", "Manu", "Felipe", "Tati", "Arthur"];
  const letras = "ABCDFGLMNPRSTV";
  const bichos = ["tucano", "mico", "jaguatirica"];
  let semente = 7;
  const sorteia = (max) => { semente = (semente * 16807) % 2147483647; return semente % max; };
  const lista = [];
  for (let n = 1; n <= 427; n++) {
    const anonimo = sorteia(10) === 0; // cerca de 1 em 10 prefere não aparecer
    lista.push({
      n,
      nome: anonimo ? null : `${nomes[sorteia(nomes.length)]} ${letras[sorteia(letras.length)]}.`,
      bicho: bichos[sorteia(3)],
    });
  }
  return lista;
})();
