// =======================================================
// CRUD PELÃCULAS - LÃ“GICA (app.js)
// =======================================================

// ---------------- DATOS INICIALES ----------------
// Usuarios de prueba (mencionados en el login: admin/admin123, usuario/1234, demo/demo)
const USUARIOS_PRUEBA = [
  { nombre: "Administrador", email: "admin@cineflix.com", usuario: "admin", password: "admin123" },
  { nombre: "Usuario Demo", email: "usuario@cineflix.com", usuario: "usuario", password: "1234" },
  { nombre: "Demo", email: "demo@cineflix.com", usuario: "demo", password: "demo" }
];

// La app arranca sin pelÃ­culas: tÃº las vas creando desde el formulario "Agregar PelÃ­cula"
const PELICULAS_INICIALES = [];

// ---------------- VARIABLES GLOBALES ----------------
let peliculaEditandoId = null; // null = modo "agregar" | nÃºmero = modo "editar"

// ---------------- FUNCIONES DE localStorage ----------------

function obtenerUsuarios() {
  const datos = localStorage.getItem("usuarios");
  if (!datos) {
    localStorage.setItem("usuarios", JSON.stringify(USUARIOS_PRUEBA));
    return USUARIOS_PRUEBA;
  }
  return JSON.parse(datos);
}

function guardarUsuarios(usuarios) {
  localStorage.setItem("usuarios", JSON.stringify(usuarios));
}

function obtenerPeliculas() {
  const datos = localStorage.getItem("peliculas");
  if (!datos) {
    localStorage.setItem("peliculas", JSON.stringify(PELICULAS_INICIALES));
    return PELICULAS_INICIALES;
  }
  return JSON.parse(datos);
}

function guardarPeliculas(peliculas) {
  localStorage.setItem("peliculas", JSON.stringify(peliculas));
}

function obtenerUsuarioActual() {
  const datos = localStorage.getItem("usuarioActual");
  return datos ? JSON.parse(datos) : null;
}

function guardarUsuarioActual(usuario) {
  localStorage.setItem("usuarioActual", JSON.stringify(usuario));
}

function borrarUsuarioActual() {
  localStorage.removeItem("usuarioActual");
}

// ---------------- REFERENCIAS AL DOM ----------------

const loginSection = document.getElementById("loginSection");
const mainContent = document.getElementById("mainContent");
const btnLogout = document.getElementById("btnLogout");
const btnAgregar = document.getElementById("btnAgregar");

const formLogin = document.getElementById("formLogin");
const formRegistro = document.getElementById("formRegistro");
const linkLogin = document.getElementById("linkLogin");

const inputBuscar = document.getElementById("inputBuscar");
const selectGenero = document.getElementById("selectGenero");
const gridPeliculas = document.getElementById("gridPeliculas");
const sinResultados = document.getElementById("sinResultados");
const carouselMovies = document.getElementById("carouselMovies");

const modalPeliculaEl = document.getElementById("modalPelicula");
const modalPelicula = new bootstrap.Modal(modalPeliculaEl);
const modalTitulo = document.getElementById("modalTitulo");
const formPelicula = document.getElementById("formPelicula");
const btnGuardarPelicula = document.getElementById("btnGuardarPelicula");

const modalDetallesEl = document.getElementById("modalDetalles");
const modalDetalles = new bootstrap.Modal(modalDetallesEl);

// ---------------- INICIO DE LA APP ----------------

document.addEventListener("DOMContentLoaded", () => {
  const usuarioActual = obtenerUsuarioActual();
  if (usuarioActual) {
    mostrarApp();
  }
  renderizarPeliculas();
});

// ---------------- LOGIN / LOGOUT ----------------

formLogin.addEventListener("submit", (e) => {
  e.preventDefault();

  const usuario = document.getElementById("inputUser").value.trim();
  const password = document.getElementById("inputPassword").value.trim();

  const usuarios = obtenerUsuarios();
  const encontrado = usuarios.find(u => u.usuario === usuario && u.password === password);

  if (!encontrado) {
    alert("Usuario o contraseÃ±a incorrectos");
    return;
  }

  guardarUsuarioActual(encontrado);
  mostrarApp();
  formLogin.reset();
});

function mostrarApp() {
  loginSection.style.display = "none";
  mainContent.style.display = "block";
  btnLogout.style.display = "inline-block";
  btnAgregar.style.display = "inline-block";
}

btnLogout.addEventListener("click", () => {
  borrarUsuarioActual();
  loginSection.style.display = "flex";
  mainContent.style.display = "none";
  btnLogout.style.display = "none";
  btnAgregar.style.display = "none";
});

// ---------------- REGISTRO ----------------

formRegistro.addEventListener("submit", (e) => {
  e.preventDefault();

  const nombre = document.getElementById("inputNombre").value.trim();
  const email = document.getElementById("inputEmail").value.trim();
  const usuario = document.getElementById("inputUserReg").value.trim();
  const password = document.getElementById("inputPasswordReg").value.trim();
  const confirmar = document.getElementById("inputConfirmPassword").value.trim();

  if (usuario.length < 4) {
    alert("El usuario debe tener mÃ­nimo 4 caracteres");
    return;
  }
  if (password.length < 6) {
    alert("La contraseÃ±a debe tener mÃ­nimo 6 caracteres");
    return;
  }
  if (password !== confirmar) {
    alert("Las contraseÃ±as no coinciden");
    return;
  }

  const usuarios = obtenerUsuarios();
  if (usuarios.some(u => u.usuario === usuario)) {
    alert("Ese nombre de usuario ya existe, elige otro");
    return;
  }

  usuarios.push({ nombre, email, usuario, password });
  guardarUsuarios(usuarios);

  alert("Cuenta creada con Ã©xito, ahora inicia sesiÃ³n");
  formRegistro.reset();
  document.getElementById("login-tab").click(); // vuelve al tab de login
});

linkLogin.addEventListener("click", (e) => {
  e.preventDefault();
  document.getElementById("login-tab").click();
});

// ---------------- RENDERIZADO DE PELÃCULAS ----------------

function crearTarjetaPelicula(pelicula) {
  const col = document.createElement("div");
  col.className = "col-md-4 col-lg-3";

  col.innerHTML = `
    <div class="movie-card">
      <img src="${pelicula.imagen}" alt="${pelicula.titulo}" class="movie-image">
      <div class="movie-content">
        <div class="movie-title">${pelicula.titulo}</div>
        <span class="movie-genre">${pelicula.genero}</span>
        <div class="movie-meta">${pelicula.director} Â· ${pelicula.anio}</div>
        <div class="movie-rating">â­ ${pelicula.calificacion}</div>
        <p class="movie-description">${pelicula.descripcion}</p>
        <div class="movie-actions">
          <button class="btn btn-sm btn-info" onclick="verDetalles(${pelicula.id})">
            <i class="bi bi-eye"></i>
          </button>
          <button class="btn btn-sm btn-warning" onclick="editarPelicula(${pelicula.id})">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-danger" onclick="eliminarPelicula(${pelicula.id})">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      </div>
    </div>
  `;
  return col;
}

// Esta es la funciÃ³n clave para la tarea: filtra en vivo por texto + gÃ©nero
function renderizarPeliculas() {
  const peliculas = obtenerPeliculas();
  const textoBusqueda = inputBuscar.value.trim().toLowerCase();
  const generoSeleccionado = selectGenero.value;

  const filtradas = peliculas.filter(p => {
    const coincideTitulo = p.titulo.toLowerCase().startsWith(textoBusqueda);
    const coincideGenero = generoSeleccionado === "" || p.genero === generoSeleccionado;
    return coincideTitulo && coincideGenero;
  });

  gridPeliculas.innerHTML = "";

  if (filtradas.length === 0) {
    sinResultados.style.display = "block";
  } else {
    sinResultados.style.display = "none";
    filtradas.forEach(p => gridPeliculas.appendChild(crearTarjetaPelicula(p)));
  }

  renderizarSlider(peliculas);
}

function renderizarSlider(peliculas) {
  const recientes = [...peliculas].slice(-8).reverse();
  carouselMovies.innerHTML = "";

  recientes.forEach(p => {
    const div = document.createElement("div");
    div.className = "slider-movie-card";
    div.onclick = () => verDetalles(p.id);
    div.innerHTML = `
      <img src="${p.imagen}" alt="${p.titulo}">
      <div class="slider-movie-info">
        <h6>${p.titulo}</h6>
        <small class="text-muted">${p.anio}</small>
      </div>
    `;
    carouselMovies.appendChild(div);
  });
}

function scrollSlider(direccion) {
  carouselMovies.scrollBy({ left: direccion * 220, behavior: "smooth" });
}

// ---------------- BÃšSQUEDA Y FILTRO EN VIVO ----------------
// El evento "input" se dispara CADA VEZ que el usuario escribe una letra
// (a diferencia de "change", que solo se dispara al salir del campo)
inputBuscar.addEventListener("input", renderizarPeliculas);
selectGenero.addEventListener("change", renderizarPeliculas);

// ---------------- AGREGAR / EDITAR PELÃCULA ----------------

btnAgregar.addEventListener("click", () => {
  peliculaEditandoId = null;
  modalTitulo.textContent = "Agregar PelÃ­cula";
  formPelicula.reset();
});

function editarPelicula(id) {
  const peliculas = obtenerPeliculas();
  const pelicula = peliculas.find(p => p.id === id);
  if (!pelicula) return;

  peliculaEditandoId = id;
  modalTitulo.textContent = "Editar PelÃ­cula";

  document.getElementById("inputTitulo").value = pelicula.titulo;
  document.getElementById("inputGenero").value = pelicula.genero;
  document.getElementById("inputDirector").value = pelicula.director;
  document.getElementById("inputAno").value = pelicula.anio;
  document.getElementById("inputCalificacion").value = pelicula.calificacion;
  document.getElementById("inputDescripcion").value = pelicula.descripcion;
  document.getElementById("inputImagen").value = pelicula.imagen;

  modalPelicula.show();
}

btnGuardarPelicula.addEventListener("click", () => {
  if (!formPelicula.checkValidity()) {
    formPelicula.reportValidity();
    return;
  }

  const datos = {
    titulo: document.getElementById("inputTitulo").value.trim(),
    genero: document.getElementById("inputGenero").value,
    director: document.getElementById("inputDirector").value.trim(),
    anio: Number(document.getElementById("inputAno").value),
    calificacion: Number(document.getElementById("inputCalificacion").value),
    descripcion: document.getElementById("inputDescripcion").value.trim(),
    imagen: document.getElementById("inputImagen").value.trim()
  };

  const peliculas = obtenerPeliculas();

  if (peliculaEditandoId === null) {
    // Modo agregar: generamos un id nuevo
    const nuevoId = peliculas.length > 0 ? Math.max(...peliculas.map(p => p.id)) + 1 : 1;
    peliculas.push({ id: nuevoId, ...datos });
  } else {
    // Modo editar: reemplazamos la pelÃ­cula existente
    const index = peliculas.findIndex(p => p.id === peliculaEditandoId);
    peliculas[index] = { id: peliculaEditandoId, ...datos };
  }

  guardarPeliculas(peliculas);
  modalPelicula.hide();
  formPelicula.reset();
  peliculaEditandoId = null;
  renderizarPeliculas();
});

// ---------------- ELIMINAR PELÃCULA ----------------

function eliminarPelicula(id) {
  const confirmar = confirm("Â¿Seguro que deseas eliminar esta pelÃ­cula?");
  if (!confirmar) return;

  let peliculas = obtenerPeliculas();
  peliculas = peliculas.filter(p => p.id !== id);
  guardarPeliculas(peliculas);
  renderizarPeliculas();
}

// ---------------- VER DETALLES ----------------

function verDetalles(id) {
  const peliculas = obtenerPeliculas();
  const pelicula = peliculas.find(p => p.id === id);
  if (!pelicula) return;

  document.getElementById("detallesTitulo").textContent = pelicula.titulo;
  document.getElementById("detallesImagen").src = pelicula.imagen;
  document.getElementById("detallesGenero").textContent = pelicula.genero;
  document.getElementById("detallesDirector").textContent = pelicula.director;
  document.getElementById("detallesAno").textContent = pelicula.anio;
  document.getElementById("detallesCalificacion").textContent = pelicula.calificacion;
  document.getElementById("detallesDescripcion").textContent = pelicula.descripcion;

  modalDetalles.show();
}