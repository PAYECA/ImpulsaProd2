const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Importar conexión a base de datos
const db = require('./src/config/db');

// Importar rutas
const authRoutes = require('./src/routes/authRoutes');
const productoRoutes = require('./src/routes/productoRoutes');
const ventaRoutes = require('./src/routes/ventaRoutes');
const clienteRoutes = require('./src/routes/clienteRoutes');
const creditoRoutes = require('./src/routes/creditoRoutes');
const reporteRoutes = require('./src/routes/reporteRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors());
app.use(express.json());

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/productos', productoRoutes);
app.use('/api/ventas', ventaRoutes);
app.use('/api/clientes', clienteRoutes);
app.use('/api/creditos', creditoRoutes);
app.use('/api/reportes', reporteRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ 
    mensaje: '🚀 ImpulsaProd API funcionando correctamente',
    version: '2.0',
    estado: 'activo',
    modulos: [
      'auth', 'productos', 'ventas', 
      'clientes', 'creditos', 'reportes'
    ]
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});