// Maneja el formulario del Proyecto-2, el tema y el registro local con Axios.

// Ruta POST propia donde Express registra usuarios en memoria.
const API_URL = '/api/usuarios';

// Elementos del HTML usados para leer datos, mostrar estado y crear tarjetas.
const formulario = document.querySelector('#formUsuario');
const btnEnviar = document.querySelector('#btnEnviar');
const btnTema = document.querySelector('#btnTema');
const fechaActual = document.querySelector('#fechaActual');
const estado = document.querySelector('#estado');
const resultado = document.querySelector('#resultado');
const nombreInput = document.querySelector('#nombre');
const emailInput = document.querySelector('#email');
const contadorUsuarios = document.querySelector('#contadorUsuarios');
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
  localStorage.setItem('tema-proyecto-2', tema);
}

// Informa validaciones, carga, exito o errores del formulario.
function definirEstado(mensaje, tipo = '') {
  estado.textContent = mensaje;
  estado.className = `estado ${tipo}`.trim();
}

// Agrega doble clic para marcar o desmarcar una tarjeta.
function activarEventosTarjeta(tarjeta) {
  tarjeta.addEventListener('dblclick', () => {
    tarjeta.classList.toggle('selected');
  });

  tarjeta.addEventListener('mouseenter', () => {
    tarjeta.classList.add('sobre-tarjeta');
  });

  tarjeta.addEventListener('mouseleave', () => {
    tarjeta.classList.remove('sobre-tarjeta');
  });
}

// Crea un parrafo para mostrar un dato del usuario sin usar innerHTML.
function crearDato(etiqueta, valor) {
  const parrafo = document.createElement('p');
  parrafo.textContent = `${etiqueta}: ${valor}`;
  return parrafo;
}

// Crea una tarjeta con ID, nombre, email y fecha de registro.
function crearTarjetaUsuario(usuario, tituloTexto = '') {
  const tarjeta = document.createElement('article');
  tarjeta.className = 'tarjeta user-card';
  tarjeta.tabIndex = 0;

  const nombre = document.createElement('h3');
  nombre.textContent = usuario.nombre;

  const ayuda = document.createElement('small');
  ayuda.textContent = 'Doble clic para destacar';

  if (tituloTexto) {
    const titulo = document.createElement('h2');
    titulo.textContent = tituloTexto;
    tarjeta.appendChild(titulo);
  }

  tarjeta.append(
    nombre,
    crearDato('ID', usuario.id),
    crearDato('Email', usuario.email),
    crearDato('Fecha', usuario.fechaRegistro),
    ayuda
  );

  activarEventosTarjeta(tarjeta);
  return tarjeta;
}

// Muestra la tarjeta del usuario que acaba de registrarse.
function mostrarRespuesta(usuario) {
  resultado.replaceChildren(crearTarjetaUsuario(usuario, 'Usuario registrado'));
}

// Muestra todos los usuarios que contiene el array devuelto por el servidor.
function mostrarUsuarios(usuarios) {
  listaUsuarios.replaceChildren();

  usuarios.forEach((usuario) => {
    listaUsuarios.appendChild(crearTarjetaUsuario(usuario));
  });
}

// Evento submit: valida en cliente y envia el formulario con POST a la API propia.
formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const nombre = nombreInput.value.trim();
  const email = emailInput.value.trim();

  if (!nombre || !email) {
    definirEstado('Completa todos los campos.', 'error');
    return;
  }

  try {
    btnEnviar.disabled = true;
    definirEstado('Registrando usuario...');

    // async/await espera la respuesta del servidor antes de actualizar la interfaz.
    const respuesta = await axios.post(API_URL, {
      nombre,
      email
    });

    mostrarRespuesta(respuesta.data.usuario);
    mostrarUsuarios(respuesta.data.usuarios);
    contadorUsuarios.textContent = `Usuarios registrados: ${respuesta.data.cantidad}`;
    definirEstado(`${respuesta.data.mensaje}. ID generado: ${respuesta.data.usuario.id}.`, 'exito');
    formulario.reset();
  } catch (error) {
    // Axios guarda la respuesta de error del servidor en error.response.
    const mensaje = error.response?.data?.mensaje || error.message;
    definirEstado(`No se pudo registrar el usuario: ${mensaje}`, 'error');
  } finally {
    // El boton vuelve a quedar disponible al terminar la consulta.
    btnEnviar.disabled = false;
  }
});

// Estado inicial de fecha y tema guardado en localStorage.
mostrarFechaActual();
aplicarTema(localStorage.getItem('tema-proyecto-2') || 'dia');

// Evento click que alterna entre modo dia y modo noche.
btnTema.addEventListener('click', () => {
  const temaActual = document.body.classList.contains('tema-noche') ? 'noche' : 'dia';
  aplicarTema(temaActual === 'noche' ? 'dia' : 'noche');
});

