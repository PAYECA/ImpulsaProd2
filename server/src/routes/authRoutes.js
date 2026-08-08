const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { registrar, login } = require('../controllers/authController');

// POST /api/auth/registro
router.post('/registro', registrar);

// POST /api/auth/login
router.post('/login', login);

// RUTA TEMPORAL — crear usuario con contraseña válida
router.get('/crear-admin-test', (req, res) => {
  const passwordHash = bcrypt.hashSync('123456', 10);
  const sql = `
    INSERT INTO usuarios (negocio_id, nombre, email, password_hash, rol, activo)
    VALUES (2, 'María López', 'maria@esperanza.com', ?, 'admin', 1)
    ON DUPLICATE KEY UPDATE password_hash = ?
  `;
  db.query(sql, [passwordHash, passwordHash], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: '✅ Usuario maria@esperanza.com listo con clave 123456' });
  });
});
// ─── RUTAS SUPERADMIN ─────────────────────────────────────────
const { verificarToken } = require('../middleware/authMiddleware');

// GET /api/auth/negocios — ver todos los negocios
router.get('/negocios', verificarToken, (req, res) => {
  if (req.usuario.rol !== 'superadmin') {
    return res.status(403).json({ error: 'Acceso denegado' });
  }
  const sql = `
    SELECT n.*, 
    COUNT(DISTINCT u.id) AS total_usuarios,
    COUNT(DISTINCT v.id) AS total_ventas,
    COALESCE(SUM(v.total), 0) AS ingresos_totales
    FROM negocios n
    LEFT JOIN usuarios u ON n.id = u.negocio_id
    LEFT JOIN ventas v ON n.id = v.negocio_id AND v.estado = 'completada'
    GROUP BY n.id
    ORDER BY n.created_at DESC
  `;
  db.query(sql, (err, resultados) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ negocios: resultados, total: resultados.length });
  });
});

// POST /api/auth/empleado — crear empleado dentro de un negocio
router.post('/empleado', verificarToken, (req, res) => {
  if (!['superadmin', 'admin'].includes(req.usuario.rol)) {
    return res.status(403).json({ error: 'Acceso denegado' });
  }
  const { nombre, email, password, rol } = req.body;
  const negocioId = req.usuario.negocioId;

  if (!nombre || !email || !password) {
    return res.status(400).json({ error: 'Nombre, email y contraseña son obligatorios' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const sql = `
    INSERT INTO usuarios (negocio_id, nombre, email, password_hash, rol, activo)
    VALUES (?, ?, ?, ?, ?, 1)
  `;
  db.query(sql, [negocioId, nombre, email, passwordHash, rol || 'vendedor'], (err, resultado) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({
      mensaje: '✅ Empleado creado exitosamente',
      usuarioId: resultado.insertId
    });
  });
});
// RUTA TEMPORAL — crear superadmin
router.get('/crear-superadmin', (req, res) => {
  const passwordHash = bcrypt.hashSync('impulsa2026', 10);
  const sql = `
    INSERT INTO usuarios (negocio_id, nombre, email, password_hash, rol, activo)
    VALUES (1, 'Paula Cañon', 'paula@impulsaprod.com', ?, 'superadmin', 1)
    ON DUPLICATE KEY UPDATE password_hash = ?
  `;
  db.query(sql, [passwordHash, passwordHash], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: '✅ Superadmin paula@impulsaprod.com listo con clave impulsa2026' });
  });
});
// GET /api/auth/empleados — ver empleados del negocio
router.get('/empleados', verificarToken, (req, res) => {
  const negocioId = req.usuario.negocioId;
  const sql = `
    SELECT id, nombre, email, rol, activo, created_at 
    FROM usuarios 
    WHERE negocio_id = ? AND rol != 'superadmin'
    ORDER BY created_at DESC
  `;
  db.query(sql, [negocioId], (err, resultados) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ usuarios: resultados });
  });
});
module.exports = router;