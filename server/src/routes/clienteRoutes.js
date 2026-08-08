const express = require('express');
const router = express.Router();
const { verificarToken } = require('../middleware/authMiddleware');
const { obtenerClientes, crearCliente, obtenerCliente, actualizarCliente } = require('../controllers/clienteController');

router.use(verificarToken);

router.get('/', obtenerClientes);
router.get('/:id', obtenerCliente);
router.post('/', crearCliente);
router.put('/:id', actualizarCliente);

module.exports = router;