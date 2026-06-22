// Maneja la interfaz del Proyecto-1: tema, fecha y consultas POST con Fetch y Axios.

// Direccion de la API publica GraphQL usada para obtener usuarios.
const API_URL = 'https://graphqlzero.almansi.me/api';

// Consulta GraphQL enviada en el cuerpo de las solicitudes POST.
const CONSULTA_USUARIOS = `
  query {
    users(options: { paginate: { page: 1, limit: 10 } }) {
      data {
        id
        name
        email
      }
    }
  }
`;

// Elementos del HTML que se actualizan o escuchan desde JavaScript.
const btnFetch = document.querySelector('#btnFetch');
const btnAxios = document.querySelector('#btnAxios');
const btnTema = document.querySelector('#btnTema');
const fechaActual = document.querySelector('#fechaActual');
const estado = document.querySelector('#estado');
const listaUsuarios = document.querySelector('#listaUsuarios');

// Muestra la fecha actual con formato DD/MM/AAAA.
function mostrarFechaActual() {
  const hoy = new Date();
  const dia = String(hoy.getDate()).padStart(2, '0');
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const anio = hoy.getFullYear();
  fechaActual.textContent = `${dia}/${mes}/${anio}`;
}

// Aplica el tema elegido y lo guarda para mantenerlo al recargar.
function aplicarTema(tema) {
  document.body.classList.toggle('tema-noche', tema === 'noche');
  btnTema.textContent = tema === 'noche' ? 'Modo dia' : 'Modo noche';
  btnTema.setAttribute('aria-label', `Cambiar a ${tema === 'noche' ? 'modo dia' : 'modo noche'}`);
  localStorage.setItem('tema-proyecto-1', tema);
}

// Vacia un contenedor antes de dibujar nuevos resultados.
function limpiarLista(elemento) {
  while (elemento.firstChild) {
    elemento.removeChild(elemento.firstChild);
  }
}

// Muestra mensajes de carga, exito o error sin mezclar datos de la API.
function definirEstado(mensaje, tipo = '') {
  estado.textContent = mensaje;
  estado.className = `estado ${tipo}`.trim();
}

// Evita consultas duplicadas mientras una solicitud esta en curso.
function cambiarCarga(cargando) {
  btnFetch.disabled = cargando;
  btnAxios.disabled = cargando;
}

// Agrega hover por JS y doble clic para destacar tarjetas.
function activarEventosTarjeta(tarjeta) {
  tarjeta.addEventListener('dblclick', () => {
    tarjeta.classList.toggle('seleccionada');
  });

  tarjeta.addEventListener('mouseenter', () => {
    tarjeta.classList.add('sobre-tarjeta');
  });

  tarjeta.addEventListener('mouseleave', () => {
    tarjeta.classList.remove('sobre-tarjeta');
  });
}

// Revisa la respuesta GraphQL y devuelve solamente el array de usuarios.
function obtenerUsuariosDelResultado(resultado) {
  if (resultado.errors) {
    throw new Error(resultado.errors[0]?.message || 'La API devolvio un error.');
  }

  return resultado.data.users.data;
}

// Crea una tarjeta accesible para un usuario recibido desde la API.
function crearTarjetaUsuario(usuario) {
  const tarjeta = document.createElement('article');
  tarjeta.className = 'tarjeta';
  tarjeta.tabIndex = 0;

  const nombre = document.createElement('h2');
  nombre.textContent = usuario.name;

  const email = document.createElement('p');
  email.textContent = usuario.email;

  const ayuda = document.createElement('small');
  ayuda.textContent = 'Doble clic para destacar';

  tarjeta.append(nombre, email, ayuda);
  activarEventosTarjeta(tarjeta);
  return tarjeta;
}

// Crea y muestra una tarjeta por cada usuario obtenido.
function mostrarUsuarios(usuarios, herramienta) {
  limpiarLista(listaUsuarios);

  usuarios.forEach((usuario) => {
    listaUsuarios.appendChild(crearTarjetaUsuario(usuario));
  });

  definirEstado(`${usuarios.length} usuarios obtenidos con ${herramienta}.`, 'exito');
}

// Obtiene usuarios mediante Fetch usando una solicitud POST.
async function consultarConFetch() {
  try {
    cambiarCarga(true);
    definirEstado('Consultando con Fetch...');
    limpiarLista(listaUsuarios);

    // await espera la respuesta sin bloquear la interfaz.
    const respuesta = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: CONSULTA_USUARIOS })
    });

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status}`);
    }

    // Convierte la respuesta HTTP a JSON para poder leer sus datos.
    const resultado = await respuesta.json();
    mostrarUsuarios(obtenerUsuariosDelResultado(resultado), 'Fetch');
  } catch (error) {
    // Captura problemas de red, HTTP o datos devueltos por la API.
    definirEstado(`Error: ${error.message}`, 'error');
  } finally {
    // Rehabilita los botones aunque la consulta falle.
    cambiarCarga(false);
  }
}

// Obtiene usuarios mediante Axios usando el mismo metodo POST.
async function consultarConAxios() {
  try {
    cambiarCarga(true);
    definirEstado('Consultando con Axios...');
    limpiarLista(listaUsuarios);

    const respuesta = await axios.post(
      API_URL,
      { query: CONSULTA_USUARIOS },
      { headers: { 'Content-Type': 'application/json' } }
    );

    mostrarUsuarios(obtenerUsuariosDelResultado(respuesta.data), 'Axios');
  } catch (error) {
    definirEstado(`Error: ${error.message}`, 'error');
  } finally {
    cambiarCarga(false);
  }
}

// Estado inicial de fecha y tema guardado en localStorage.
mostrarFechaActual();
aplicarTema(localStorage.getItem('tema-proyecto-1') || 'dia');

// Evento click que alterna entre modo dia y modo noche.
btnTema.addEventListener('click', () => {
  const temaActual = document.body.classList.contains('tema-noche') ? 'noche' : 'dia';
  aplicarTema(temaActual === 'noche' ? 'dia' : 'noche');
});

// Eventos click que disparan las dos formas de consulta.
btnFetch.addEventListener('click', consultarConFetch);
btnAxios.addEventListener('click', consultarConAxios);
