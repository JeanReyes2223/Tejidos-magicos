const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const menu = [
  { id: 1, nombre: 'Abejitas Dúo', descripcion: 'Tiernas abejitas tejidas con detalles amarillos y negros.', precio: 14.00, categoria: 'Animales Clásicos' },
  { id: 2, nombre: 'Conejito Tierno', descripcion: 'Conejito orejón ideal para acompañar a los más pequeños.', precio: 13.50, categoria: 'Animales Clásicos' },
  { id: 3, nombre: 'Set Amigos del Bosque', descripcion: 'Colección especial de animalitos del bosque en miniatura.', precio: 25.00, categoria: 'Animales Clásicos' },
  { id: 4, nombre: 'Dino Amarillo', descripcion: 'Dinosaurio simpático y suave, perfecto para abrazar.', precio: 15.00, categoria: 'Fantasía y Mágicos' },
  { id: 5, nombre: 'Zorrito Bosque', descripcion: 'Zorrito astuto y tierno con cola detallada a crochet.', precio: 18.00, categoria: 'Animales Clásicos' },
  { id: 6, nombre: 'Perrito Blanco', descripcion: 'Perrito fiel y esponjoso tejido con hilo ultrasuave.', precio: 13.00, categoria: 'Animales Clásicos' },
  { id: 7, nombre: 'Osito Morado', descripcion: 'Clásico osito de peluche en tonos morados pastel.', precio: 15.00, categoria: 'Animales Clásicos' },
  { id: 8, nombre: 'Osito Sol', descripcion: 'Pequeño y alegre osito con detalles brillantes.', precio: 10.00, categoria: 'Detalles y Llaveros' },
  { id: 9, nombre: 'Dúo Snoopy', descripcion: 'Pareja temática inspirada en el clásico personaje.', precio: 20.00, categoria: 'Fantasía y Mágicos' },
  { id: 10, nombre: 'Gatito Dormilón', descripcion: 'Gatito acurrucado con expresión tierna y relajada.', precio: 16.50, categoria: 'Animales Clásicos' },
  { id: 11, nombre: 'Pingüino Antártico', descripcion: 'Divertido pingüinito con bufanda tejida a mano.', precio: 15.50, categoria: 'Fantasía y Mágicos' }
];

const mensajes = [];

app.get('/api/menu', (req, res) => {
  res.json(menu);
});

app.post('/api/contacto', (req, res) => {
  const { nombre, correo, email, mensaje, producto, especificacion, regalo } = req.body;
  const correoFinal = (correo || email || '').trim();
  const nombreLimpio = (nombre || '').trim();
  const mensajeLimpio = (mensaje || '').trim();

  if (!nombreLimpio || !correoFinal || !correoFinal.includes('@') || !mensajeLimpio) {
    return res.status(400).json({ error: 'Faltan campos obligatorios o el correo no es válido.' });
  }

  const nuevoMensaje = {
    id: mensajes.length + 1,
    nombre: nombreLimpio,
    correo: correoFinal,
    producto: producto || '',
    especificacion: especificacion || '',
    regalo: regalo || 'No',
    mensaje: mensajeLimpio,
    fecha: new Date().toISOString()
  };

  mensajes.push(nuevoMensaje);

  res.status(201).json({
    texto: `¡Gracias por tu mensaje, ${nombreLimpio}! Hemos recibido tu solicitud en Tejidos Mágicos.`
  });
});

app.get('/api/mensajes', (req, res) => {
  res.json(mensajes);
});

app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});