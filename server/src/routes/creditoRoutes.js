const express = require('express');
const router = express.Router();
const { verificarToken } = require('../middleware/authMiddleware');
const { obtenerCreditos, obtenerCredito, registrarPago, creditosVencidos } = require('../controllers/creditoController');

router.use(verificarToken);

router.get('/', obtenerCreditos);
router.get('/vencidos', creditosVencidos);
router.get('/:id', obtenerCredito);
router.post('/:id/pago', registrarPago);

module.exports = router;