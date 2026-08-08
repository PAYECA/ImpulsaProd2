const express = require('express');
const router = express.Router();
const { verificarToken } = require('../middleware/authMiddleware');
const { dashboard, reporteVentas, reporteInventario, cierreCaja } = require('../controllers/reporteController');

router.use(verificarToken);

// GET /api/reportes/dashboard
router.get('/dashboard', dashboard);

// GET /api/reportes/ventas?fecha_inicio=2026-08-01&fecha_fin=2026-08-05
router.get('/ventas', reporteVentas);

// GET /api/reportes/inventario
router.get('/inventario', reporteInventario);

// GET /api/reportes/cierre-caja?fecha=2026-08-05
router.get('/cierre-caja', cierreCaja);

module.exports = router;