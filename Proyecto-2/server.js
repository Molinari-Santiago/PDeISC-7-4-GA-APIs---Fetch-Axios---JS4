// Importa Express para crear el servidor y Path para armar rutas de archivos.
const express = require('express');
const path = require('path');

// Crea la aplicacion que responde las solicitudes del navegador.
const app = express();

// Puerto donde se ejecuta este proyecto.
const PORT = 3001;

// Guarda usuarios solo mientras el servidor esta encendido.
const usuarios = [];

// Permite leer datos JSON enviados en el cuerpo de las solicitudes.
app.use(express.json());

// Publica los archivos estaticos de estilos, scripts y la vista HTML.
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'views')));

// Genera la fecha de registro con formato DD/MM/AAAA.
function obtenerFechaRegistro() {
  const hoy = new Date();
  const dia = String(hoy.getDate()).padStart(2, '0');
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const anio = hoy.getFullYear();
  return `${dia}/${mes}/${anio}`;
}

// Valida un formato basico de email antes de registrar.
function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Ruta POST propia para registrar usuarios en memoria.
app.post('/api/usuarios', (req, res) => {
  // req.body contiene los datos enviados por Axios desde el formulario.
  const nombre = req.body.nombre?.trim();
  const email = req.body.email?.trim().toLowerCase();

  // Valida campos obligatorios y formato antes de crear el usuario.
  if (!nombre || !email) {
    return res.status(400).json({ mensaje: 'Nombre y email son obligatorios.' });
  }

  if (!emailValido(email)) {
    return res.status(400).json({ mensaje: 'El email no tiene un formato valido.' });
  }

  // Evita registrar dos usuarios con el mismo email.
  const emailRepetido = usuarios.some((usuario) => usuario.email === email);

  if (emailRepetido) {
    return res.status(409).json({ mensaje: 'El email ya esta registrado.' });
  }

  // El ID se genera con la cantidad actual de usuarios registrados.
  const id = usuarios.length + 1;

  const nuevoUsuario = {
    id,
    nombre,
    email,
    fechaRegistro: obtenerFechaRegistro()
  };

  // Agrega el usuario al array temporal y devuelve la lista actualizada.
  usuarios.push(nuevoUsuario);

  // res envia una respuesta JSON con estado 201 porque se creo un recurso.
  return res.status(201).json({
    mensaje: 'Usuario registrado correctamente',
    usuario: nuevoUsuario,
    cantidad: usuarios.length,
    usuarios
  });
});

// Inicia el servidor y muestra la URL local para abrir el proyecto.
app.listen(PORT, () => {
  console.log(`Servidor iniciado en http://localhost:${PORT}`);
});
