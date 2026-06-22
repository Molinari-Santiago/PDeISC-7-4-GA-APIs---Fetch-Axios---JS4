// Importa Express para crear el servidor y Path para armar rutas de archivos.
const express = require('express');
const path = require('path');

// Crea la aplicacion que administra archivos estaticos y rutas POST.
const app = express();

// Puerto donde se ejecuta este proyecto.
const PORT = 3003;

// Permite leer JSON enviado por Fetch en req.body.
app.use(express.json());

// Publica los archivos de public y views para cargar la pagina sin rutas GET.
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'views')));

// Datos locales que representa la API propia de alumnos.
const alumnos = [
  { id: 1, nombre: 'Sofía Martínez', curso: '7Â° Informática', email: 'sofia@escuela.edu.ar' },
  { id: 2, nombre: 'Tomás Rodríguez', curso: '7Â° Informática', email: 'tomas@escuela.edu.ar' },
  { id: 3, nombre: 'Valentina Gomez', curso: '6Â° Informática', email: 'valentina@escuela.edu.ar' },
  { id: 4, nombre: 'Mateo Fernández', curso: '6Â° Informática', email: 'mateo@escuela.edu.ar' }
];

// Ruta POST de la API: req trae la solicitud y res envia la respuesta.
app.post('/api/alumnos', (req, res) => {
  // Devuelve un objeto JSON con el resultado y la lista de alumnos.
  res.status(200).json({
    ok: true,
    total: alumnos.length,
    alumnos
  });
});

// Inicia el servidor y deja disponible la aplicacion en el puerto configurado.
app.listen(PORT, () => {
  console.log(`Servidor iniciado en http://localhost:${PORT}`);
});

