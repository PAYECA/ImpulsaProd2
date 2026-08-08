const express = require('express');
const router = express.Router();
const { verificarToken } = require('../middleware/authMiddleware');
const {
  registrarVenta, obtenerVentas, obtenerDetalleVenta,
  anularVenta, resumenDia
} = require('../controllers/ventaController');

// Todas las rutas requieren token
router.use(verificarToken);

// GET /api/ventas
router.get('/', obtenerVentas);

// GET /api/ventas/resumen-dia
router.get('/resumen-dia', resumenDia);

// GET /api/ventas/:id
router.get('/:id', obtenerDetalleVenta);

// POST /api/ventas
router.post('/', registrarVenta);

// PUT /api/ventas/:id/anular
router.put('/:id/anular', anularVenta);

module.exports = router;