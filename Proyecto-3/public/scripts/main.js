// Maneja el buscador del Proyecto-3, la carga POST de usuarios y el tema.

// Direccion de la API publica GraphQL usada para cargar usuarios.
const API_URL = 'https://graphqlzero.almansi.me/api';

// Consulta enviada por POST para obtener los datos que luego se filtran.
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

// Elementos del HTML usados para buscar, mostrar mensajes y pintar tarjetas.
const buscador = document.querySelector('#buscador');
const btnTema = document.querySelector('#btnTema');
const fechaActual = document.querySelector('#fechaActual');
const estado = document.querySelector('#estado');
const listaUsuarios = document.querySelector('#listaUsuarios');

// Guarda los usuarios cargados para poder filtrarlos sin pedirlos de nuevo.
let usuarios = [];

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
  localStorage.setItem('tema-proyecto-3', tema);
}

// Elimina tarjetas anteriores antes de mostrar resultados nuevos.
function limpiarLista() {
  while (listaUsuarios.firstChild) {
    listaUsuarios.removeChild(listaUsuarios.firstChild);
  }
}

// Actualiza el mensaje con cantidad de resultados o errores.
function definirEstado(mensaje, tipo = '') {
  estado.textContent = mensaje;
  estado.className = `estado ${tipo}`.trim();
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

// Crea una tarjeta para cada usuario mostrado por el filtro.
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

// Muestra los usuarios recibidos o un aviso si no hay coincidencias.
function mostrarUsuarios(lista) {
  limpiarLista();

  if (lista.length === 0) {
    const aviso = document.createElement('p');
    aviso.className = 'estado';
    aviso.textContent = 'No se encontraron coincidencias.';
    listaUsuarios.appendChild(aviso);
    return;
  }

  lista.forEach((usuario) => {
    listaUsuarios.appendChild(crearTarjetaUsuario(usuario));
  });
}

// Carga todos los usuarios mediante Fetch y una solicitud POST.
async function obtenerUsuarios() {
  try {
    buscador.disabled = true;
    definirEstado('Cargando usuarios...');

    // await espera la respuesta HTTP antes de continuar.
    const respuesta = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: CONSULTA_USUARIOS })
    });

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status}`);
    }

    // Convierte la respuesta a JSON para acceder a data.users.data.
    const resultado = await respuesta.json();

    if (resultado.errors) {
      throw new Error(resultado.errors[0]?.message || 'La API devolvio un error.');
    }

    usuarios = resultado.data.users.data;
    mostrarUsuarios(usuarios);
    buscador.disabled = false;
    definirEstado(`${usuarios.length} usuarios cargados.`, 'exito');
  } catch (error) {
    // Captura errores de red, HTTP o formato de respuesta.
    definirEstado(`No se pudieron cargar los usuarios: ${error.message}`, 'error');
  }
}

// Evento input: filtra el array mientras se escribe en el buscador.
buscador.addEventListener('input', (evento) => {
  const textoBuscado = evento.target.value.trim().toLowerCase();

  const usuariosFiltrados = usuarios.filter((usuario) =>
    usuario.name.toLowerCase().includes(textoBuscado)
  );

  mostrarUsuarios(usuariosFiltrados);
  definirEstado(`${usuariosFiltrados.length} resultado(s).`, 'exito');
});

// Estado inicial de fecha y tema guardado en localStorage.
mostrarFechaActual();
aplicarTema(localStorage.getItem('tema-proyecto-3') || 'dia');

// Evento click que alterna entre modo dia y modo noche.
btnTema.addEventListener('click', () => {
  const temaActual = document.body.classList.contains('tema-noche') ? 'noche' : 'dia';
  aplicarTema(temaActual === 'noche' ? 'dia' : 'noche');
});

// Carga inicial para que el buscador tenga datos disponibles.
obtenerUsuarios();
