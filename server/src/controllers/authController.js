const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// ─── REGISTRO DE NEGOCIO Y USUARIO ADMIN ─────────────────────
const registrar = (req, res) => {
  const { nombreNegocio, nit, nombre, email, password, plan } = req.body;

  if (!nombreNegocio || !nombre || !email || !password) {
    return res.status(400).json({ 
      error: 'Faltan campos obligatorios: nombreNegocio, nombre, email, password' 
    });
  }

  const sqlNegocio = 'INSERT INTO negocios (nombre, nit, plan) VALUES (?, ?, ?)';
  db.query(sqlNegocio, [nombreNegocio, nit || null, plan || 'gratis'], (err, resultado) => {
    if (err) {
      return res.status(500).json({ error: 'Error creando el negocio: ' + err.message });
    }

    const negocioId = resultado.insertId;
    const passwordHash = bcrypt.hashSync(password, 10);

    const sqlUsuario = `
      INSERT INTO usuarios (negocio_id, nombre, email, password_hash, rol, activo)
      VALUES (?, ?, ?, ?, 'admin', 1)
    `;
    db.query(sqlUsuario, [negocioId, nombre, email, passwordHash], (err2, res2) => {
      if (err2) {
        return res.status(500).json({ error: 'Error creando el usuario: ' + err2.message });
      }
      res.status(201).json({
        mensaje: '✅ Negocio y usuario creados exitosamente',
        negocioId,
        usuarioId: res2.insertId
      });
    });
  });
};

// ─── LOGIN ────────────────────────────────────────────────────
const login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email y contraseña son obligatorios' });
  }

  const sql = 'SELECT * FROM usuarios WHERE email = ? AND activo = 1';
  db.query(sql, [email], (err, resultados) => {
    if (err) {
      return res.status(500).json({ error: 'Error en el servidor: ' + err.message });
    }

    if (resultados.length === 0) {
      return res.status(401).json({ error: 'Credenciales incorrectas o usuario inactivo' });
    }

    const usuario = resultados[0];

    console.log('=== DIAGNÓSTICO LOGIN ===');
    console.log('Email:', usuario.email);
    console.log('Password ingresado:', password);
    console.log('Hash en BD:', usuario.password_hash);
    const passwordValida = bcrypt.compareSync(password, usuario.password_hash);
    console.log('¿Contraseña válida?:', passwordValida);
    console.log('=========================');

    if (!passwordValida) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    const secretKey = process.env.JWT_SECRET || 'secreto_super_seguro_impulsa';
    const token = jwt.sign(
      { id: usuario.id, rol: usuario.rol, negocioId: usuario.negocio_id },
      secretKey,
      { expiresIn: '8h' }
    );

    res.json({
      mensaje: '✅ Login exitoso',
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        negocioId: usuario.negocio_id
      }
    });
  });
};

module.exports = { registrar, login };