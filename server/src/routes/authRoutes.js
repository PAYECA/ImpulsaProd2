const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { verificarToken } = require('../middleware/authMiddleware');
const { registrar, login, verificarOtp } = require('../controllers/authController');

// POST /api/auth/registro
router.post('/registro', registrar);

// POST /api/auth/login
router.post('/login', login);

// POST /api/auth/verificar-otp
router.post('/verificar-otp', verificarOtp);

// ─── RUTAS SUPERADMIN ─────────────────────────────────────────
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
  const sql = `INSERT INTO usuarios (negocio_id, nombre, email, password_hash, rol, activo) VALUES (?, ?, ?, ?, ?, 1)`;
  db.query(sql, [negocioId, nombre, email, passwordHash, rol || 'vendedor'], (err, resultado) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ mensaje: '✅ Empleado creado exitosamente', usuarioId: resultado.insertId });
  });
});

router.get('/empleados', verificarToken, (req, res) => {
  const negocioId = req.usuario.negocioId;
  const sql = `SELECT id, nombre, email, rol, activo, created_at FROM usuarios WHERE negocio_id = ? AND rol != 'superadmin' ORDER BY created_at DESC`;
  db.query(sql, [negocioId], (err, resultados) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ usuarios: resultados });
  });
});

// ─── RUTAS TEMPORALES ─────────────────────────────────────────
router.get('/crear-admin-test', (req, res) => {
  const passwordHash = bcrypt.hashSync('123456', 10);
  const sql = `INSERT INTO usuarios (negocio_id, nombre, email, password_hash, rol, activo) VALUES (2, 'María López', 'maria@esperanza.com', ?, 'admin', 1) ON DUPLICATE KEY UPDATE password_hash = ?`;
  db.query(sql, [passwordHash, passwordHash], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: '✅ Usuario maria@esperanza.com listo con clave 123456' });
  });
});

router.get('/crear-superadmin', (req, res) => {
  const passwordHash = bcrypt.hashSync('impulsa2026', 10);
  const sql = `INSERT INTO usuarios (negocio_id, nombre, email, password_hash, rol, activo) VALUES (1, 'Paula Cañon', 'paula@impulsaprod.com', ?, 'superadmin', 1) ON DUPLICATE KEY UPDATE password_hash = ?`;
  db.query(sql, [passwordHash, passwordHash], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: '✅ Superadmin paula@impulsaprod.com listo con clave impulsa2026' });
  });
});

router.get('/crear-juan', (req, res) => {
  const passwordHash = bcrypt.hashSync('juan2026', 10);
  const sql = `INSERT INTO usuarios (negocio_id, nombre, email, password_hash, rol, activo) VALUES (3, 'Juan García', 'juan@elsol.com', ?, 'admin', 1) ON DUPLICATE KEY UPDATE password_hash = ?`;
  db.query(sql, [passwordHash, passwordHash], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: '✅ Usuario juan@elsol.com listo con clave juan2026' });
  });
});

router.get('/crear-sofia', (req, res) => {
  const passwordHash = bcrypt.hashSync('31583545', 10);
  const sql = `INSERT INTO usuarios (negocio_id, nombre, email, password_hash, rol, activo) VALUES (2, 'Sofia', 'payeca1@hotmail.com', ?, 'vendedor', 1) ON DUPLICATE KEY UPDATE password_hash = ?`;
  db.query(sql, [passwordHash, passwordHash], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ mensaje: '✅ Usuario payeca1@hotmail.com listo con clave 31583545' });
  });
});

module.exports = router;