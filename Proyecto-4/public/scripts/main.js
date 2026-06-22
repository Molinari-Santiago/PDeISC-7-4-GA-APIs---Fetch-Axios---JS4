// Maneja la pantalla del Proyecto-4 y consulta la API propia de alumnos.

// Elementos del HTML usados para consultar, mostrar estado y crear tarjetas.
const boton = document.querySelector('#btnAlumnos');
const btnTema = document.querySelector('#btnTema');
const fechaActual = document.querySelector('#fechaActual');
const estado = document.querySelector('#estado');
const listaAlumnos = document.querySelector('#listaAlumnos');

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
  localStorage.setItem('tema-proyecto-4', tema);
}

// Limpia las tarjetas antes de mostrar una nueva respuesta.
function limpiarLista() {
  while (listaAlumnos.firstChild) {
    listaAlumnos.removeChild(listaAlumnos.firstChild);
  }
}

// Muestra mensajes de carga, exito o error de la API local.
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

// Crea un texto descriptivo para cada dato del alumno.
function crearDato(etiqueta, valor) {
  const parrafo = document.createElement('p');
  parrafo.textContent = `${etiqueta}: ${valor}`;
  return parrafo;
}

// Crea una tarjeta para un alumno recibido desde /api/alumnos.
function crearTarjetaAlumno(alumno) {
  const tarjeta = document.createElement('article');
  tarjeta.className = 'tarjeta';
  tarjeta.tabIndex = 0;

  const nombre = document.createElement('h2');
  nombre.textContent = alumno.nombre;

  const ayuda = document.createElement('small');
  ayuda.textContent = 'Doble clic para destacar';

  tarjeta.append(
    nombre,
    crearDato('Curso', alumno.curso),
    crearDato('Email', alumno.email),
    ayuda
  );

  activarEventosTarjeta(tarjeta);
  return tarjeta;
}

// Muestra una tarjeta por cada alumno devuelto por la API.
function mostrarAlumnos(alumnos) {
  limpiarLista();

  alumnos.forEach((alumno) => {
    listaAlumnos.appendChild(crearTarjetaAlumno(alumno));
  });
}

// Consulta la ruta POST local y convierte la respuesta a JSON.
async function obtenerAlumnos() {
  try {
    boton.disabled = true;
    definirEstado('Consultando la API...');
    limpiarLista();

    // Fetch usa POST para cumplir la consigna de la API propia.
    const respuesta = await fetch('/api/alumnos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accion: 'listar' })
    });

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status}`);
    }

    const datos = await respuesta.json();
    mostrarAlumnos(datos.alumnos);
    definirEstado(`${datos.total} alumnos recibidos.`, 'exito');
  } catch (error) {
    // Muestra cualquier problema sin eliminar los controles de la pagina.
    definirEstado(`No se pudieron obtener los alumnos: ${error.message}`, 'error');
  } finally {
    // El boton vuelve a estar disponible al finalizar la consulta.
    boton.disabled = false;
  }
}

// Estado inicial de fecha y tema guardado en localStorage.
mostrarFechaActual();
aplicarTema(localStorage.getItem('tema-proyecto-4') || 'dia');

// Evento click que alterna entre modo dia y modo noche.
btnTema.addEventListener('click', () => {
  const temaActual = document.body.classList.contains('tema-noche') ? 'noche' : 'dia';
  aplicarTema(temaActual === 'noche' ? 'dia' : 'noche');
});

// Evento click que consulta la API propia de alumnos.
boton.addEventListener('click', obtenerAlumnos);
