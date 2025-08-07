let productos = [];
let usuario = localStorage.getItem('usuario') || 'admin';
let contrasena = localStorage.getItem('contrasena') || 'admin';
let grafica;

const coloresEmpresas = {
  "Pepsi": "#003366",
  "Coca-Cola": "#990000",
  "Bimbo": "#A9A9A9",
  "Nestlé": "#FED353",
  "Gamesa": "#89CFF0"
};

document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const user = document.getElementById("usuario").value;
  const pass = document.getElementById("contrasena").value;
  if (user === usuario && pass === contrasena) {
    document.getElementById("login").style.display = "none";
    document.getElementById("app").style.display = "block";
    actualizarTabla();
    actualizarGrafica();
  } else {
    alert("Usuario o contraseña incorrectos");
  }
});

document.getElementById("mostrarContrasena").addEventListener("change", function () {
  const input = document.getElementById("contrasena");
  input.type = this.checked ? "text" : "password";
});

document.getElementById("formulario").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  const producto = {
    nombre: form.nombre.value,
    cantidad: parseInt(form.cantidad.value),
    precio: parseFloat(form.precio.value),
    empresa: form.empresa.value
  };

  const index = productos.findIndex(p => p.nombre === producto.nombre);
  if (index !== -1) {
    productos[index] = producto;
  } else {
    productos.push(producto);
  }

  form.reset();
  actualizarTabla();
  actualizarGrafica();
});

function actualizarTabla() {
  const tbody = document.getElementById("tabla");
  tbody.innerHTML = "";
  productos.forEach((p, i) => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${p.nombre}</td>
      <td>${p.cantidad}</td>
      <td>$${p.precio.toFixed(2)}</td>
      <td>${p.empresa}</td>
      <td>
        <button onclick="editar(${i})">Editar</button>
        <button onclick="eliminar(${i})">Eliminar</button>
      </td>
    `;
    tbody.appendChild(fila);
  });
}

function editar(i) {
  const p = productos[i];
  const form = document.getElementById("formulario");
  form.nombre.value = p.nombre;
  form.cantidad.value = p.cantidad;
  form.precio.value = p.precio;
  form.empresa.value = p.empresa;
}

function eliminar(i) {
  productos.splice(i, 1);
  actualizarTabla();
  actualizarGrafica();
}

document.getElementById("cerrarSesionBtn").addEventListener("click", () => {
  location.reload();
});

document.getElementById("cambiarCredenciales").addEventListener("submit", (e) => {
  e.preventDefault();
  const nuevoUsuario = document.getElementById("nuevoUsuario").value;
  const nuevaContrasena = document.getElementById("nuevaContrasena").value;

  if (nuevoUsuario) localStorage.setItem('usuario', nuevoUsuario);
  if (nuevaContrasena) localStorage.setItem('contrasena', nuevaContrasena);

  alert("Credenciales actualizadas. Vuelve a iniciar sesión.");
  location.reload();
});

function actualizarGrafica() {
  if (grafica) grafica.destroy();

  const ctx = document.getElementById("grafica").getContext("2d");
  const tipo = document.getElementById("tipoGrafica").value;

  const labels = productos.map(p => p.nombre);
  const datos = productos.map(p => p.precio);
  const colores = productos.map(p => coloresEmpresas[p.empresa] || "#FFA500");

  grafica = new Chart(ctx, {
    type: tipo === 'barra' ? 'bar' : tipo === 'linea' ? 'line' : 'pie',
    data: {
      labels,
      datasets: [{
        label: "Precio",
        data: datos,
        backgroundColor: colores,
        borderColor: colores,
        borderWidth: 1
      }]
    },
    options: {
      plugins: {
        tooltip: {
          callbacks: {
            label: function (context) {
              const index = context.dataIndex;
              const p = productos[index];
              return `${p.nombre} - $${p.precio} (${p.empresa})`;
            }
          }
        }
      }
    }
  });
}

document.getElementById("tipoGrafica").addEventListener("change", actualizarGrafica);

document.getElementById("exportarPDF").addEventListener("click", async () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  let y = 10;
  doc.text("Productos", 10, y);
  y += 10;

  productos.forEach((p) => {
    doc.text(`Nombre: ${p.nombre} | Cantidad: ${p.cantidad} | Precio: $${p.precio.toFixed(2)} | Empresa: ${p.empresa}`, 10, y);
    y += 10;
  });

  doc.text("Notas:", 10, y);
  y += 10;
  const notas = document.getElementById("notas").value;
  doc.text(notas, 10, y);

  const canvas = document.getElementById("grafica");
  const imgData = canvas.toDataURL("image/png");
  doc.addPage();
  doc.addImage(imgData, "PNG", 15, 40, 180, 100);

  doc.save("reporte.pdf");
});

document.getElementById("exportarExcel").addEventListener("click", () => {
  const wb = XLSX.utils.book_new();
  const data = [
    ["Nombre", "Cantidad", "Precio", "Empresa"],
    ...productos.map(p => [p.nombre, p.cantidad, p.precio, p.empresa])
  ];
  const ws = XLSX.utils.aoa_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, "Inventario");
  XLSX.writeFile(wb, "inventario.xlsx");
});
