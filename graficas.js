document.addEventListener("DOMContentLoaded", function () {
  const select = document.getElementById("tipoGrafica");
  const canvas = document.getElementById("grafica");
  const ctx = canvas.getContext("2d");

  let grafica;

  const datos = {
    labels: ["Producto 1", "Producto 2", "Producto 3"],
    datasets: [
      {
        label: "Cantidad",
        data: [12, 19, 3],
        borderWidth: 1,
        backgroundColor: ["#4caf50", "#2196f3", "#ff9800"],
        borderColor: "#333",
      },
    ],
  };

  function crearGrafica(tipo) {
    if (grafica) {
      grafica.destroy(); // Elimina gráfica anterior
    }

    grafica = new Chart(ctx, {
      type: tipo,
      data: datos,
      options: {
        responsive: true,
        scales: tipo !== "pie" && tipo !== "doughnut" ? {
          y: {
            beginAtZero: true,
          },
        } : {},
      },
    });
  }

  // Crear gráfica inicial
  crearGrafica("bar");

  // Cambiar tipo de gráfica
  select.addEventListener("change", function () {
    const tipo = select.value;
    let tipoGrafica = "bar";

    if (tipo === "barra") tipoGrafica = "bar";
    else if (tipo === "linea") tipoGrafica = "line";
    else if (tipo === "pastel") tipoGrafica = "pie";

    crearGrafica(tipoGrafica);
  });
});
