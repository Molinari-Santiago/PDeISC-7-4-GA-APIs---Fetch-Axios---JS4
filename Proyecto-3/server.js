// Importa Express para crear el servidor y Path para armar rutas de archivos.
const express = require('express');
const path = require('path');

// Crea la aplicacion que responde las solicitudes del navegador.
const app = express();

// Puerto donde se ejecuta este proyecto.
const PORT = 3002;

// Permite leer datos JSON enviados en el cuerpo de las solicitudes.
app.use(express.json());

// Publica los archivos estaticos de estilos, scripts y la vista HTML.
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'views')));

// No se agregan rutas POST locales; las consultas POST se realizan desde main.js.

// Inicia el servidor y muestra la URL local para abrir el proyecto.
app.listen(PORT, () => {
  console.log(`Servidor iniciado en http://localhost:${PORT}`);
});

