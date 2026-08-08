const express = require('express');
const router = express.Router();
const { verificarToken } = require('../middleware/authMiddleware');
const {
  obtenerProductos, obtenerProducto, crearProducto,
  actualizarProducto, eliminarProducto, stockBajo
} = require('../controllers/productoController');

// Todas las rutas requieren token
router.use(verificarToken);

// GET /api/productos
router.get('/', obtenerProductos);

// GET /api/productos/stock-bajo
router.get('/stock-bajo', stockBajo);

// GET /api/productos/:id
router.get('/:id', obtenerProducto);

// POST /api/productos
router.post('/', crearProducto);

// PUT /api/productos/:id
router.put('/:id', actualizarProducto);

// DELETE /api/productos/:id
router.delete('/:id', eliminarProducto);

module.exports = router;