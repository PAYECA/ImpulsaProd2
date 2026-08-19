const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { enviarCodigoOTP } = require('../emailService');

// ─── REGISTRO ─────────────────────────────────────────────────
const registrar = (req, res) => {
  const { nombreNegocio, nit, nombre, email, password, plan } = req.body;

  if (!nombreNegocio || !nombre || !email || !password) {
    return res.status(400).json({ 
      error: 'Faltan campos obligatorios: nombreNegocio, nombre, email, password' 
    });
  }

  const sqlNegocio = 'INSERT INTO negocios (nombre, nit, plan) VALUES (?, ?, ?)';
  db.query(sqlNegocio, [nombreNegocio, nit || null, plan || 'gratis'], (err, resultado) => {
    if (err) return res.status(500).json({ error: 'Error creando el negocio: ' + err.message });

    const negocioId = resultado.insertId;
    const passwordHash = bcrypt.hashSync(password, 10);

    const sqlUsuario = `
      INSERT INTO usuarios (negocio_id, nombre, email, password_hash, rol, activo)
      VALUES (?, ?, ?, ?, 'admin', 1)
    `;
    db.query(sqlUsuario, [negocioId, nombre, email, passwordHash], (err2, res2) => {
      if (err2) return res.status(500).json({ error: 'Error creando el usuario: ' + err2.message });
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
    if (err) return res.status(500).json({ error: 'Error en el servidor: ' + err.message });

    if (resultados.length === 0) {
      return res.status(401).json({ error: 'Credenciales incorrectas o usuario inactivo' });
    }

    const usuario = resultados[0];
    const passwordValida = bcrypt.compareSync(password, usuario.password_hash);

    if (!passwordValida) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    // Si es superadmin → enviar OTP
    if (usuario.rol === 'superadmin') {
      const codigo = Math.floor(100000 + Math.random() * 900000).toString();
      const expira = new Date(Date.now() + 10 * 60 * 1000); // 10 minutos

      const sqlOtp = `
        INSERT INTO codigos_otp (usuario_id, codigo, expira_en)
        VALUES (?, ?, ?)
      `;
      db.query(sqlOtp, [usuario.id, codigo, expira], async (err2) => {
        if (err2) return res.status(500).json({ error: 'Error generando OTP' });

        try {
          await enviarCodigoOTP(usuario.email, usuario.nombre, codigo);
          return res.json({
            mensaje: '📧 Código de verificación enviado a tu correo',
            requiere_otp: true,
            usuario_id: usuario.id
          });
        } catch (emailErr) {
          return res.status(500).json({ error: 'Error enviando correo: ' + emailErr.message });
        }
      });
      return;
    }

    // Para otros roles → acceso directo con JWT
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

// ─── VERIFICAR OTP ────────────────────────────────────────────
const verificarOtp = (req, res) => {
  const { usuario_id, codigo } = req.body;

  if (!usuario_id || !codigo) {
    return res.status(400).json({ error: 'usuario_id y codigo son obligatorios' });
  }

  const sql = `
    SELECT * FROM codigos_otp 
    WHERE usuario_id = ? AND codigo = ? AND usado = 0 AND expira_en > NOW()
    ORDER BY created_at DESC LIMIT 1
  `;

  db.query(sql, [usuario_id, codigo], (err, resultados) => {
    if (err) return res.status(500).json({ error: err.message });

    if (resultados.length === 0) {
      return res.status(401).json({ error: '❌ Código incorrecto o expirado' });
    }

    // Marcar OTP como usado
    db.query('UPDATE codigos_otp SET usado = 1 WHERE id = ?', [resultados[0].id]);

    // Obtener usuario
    db.query('SELECT * FROM usuarios WHERE id = ?', [usuario_id], (err2, usuarios) => {
      if (err2 || usuarios.length === 0) return res.status(500).json({ error: 'Error obteniendo usuario' });

      const usuario = usuarios[0];
      const secretKey = process.env.JWT_SECRET || 'secreto_super_seguro_impulsa';
      const token = jwt.sign(
        { id: usuario.id, rol: usuario.rol, negocioId: usuario.negocio_id },
        secretKey,
        { expiresIn: '8h' }
      );

      res.json({
        mensaje: '✅ Verificación exitosa',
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
  });
};

module.exports = { registrar, login, verificarOtp };