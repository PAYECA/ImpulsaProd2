const db = require('../config/db');

// ─── OBTENER CLIENTES ─────────────────────────────────────────
const obtenerClientes = (req, res) => {
  const negocioId = req.usuario.negocioId;

  const sql = `
    SELECT c.*, 
    COUNT(cr.id) AS creditos_activos,
    SUM(cr.saldo_pendiente) AS deuda_total
    FROM clientes c
    LEFT JOIN creditos cr ON c.id = cr.cliente_id AND cr.estado = 'pendiente'
    WHERE c.negocio_id = ?
    GROUP BY c.id
    ORDER BY c.nombre ASC
  `;

  db.query(sql, [negocioId], (err, resultados) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ clientes: resultados, total: resultados.length });
  });
};

// ─── CREAR CLIENTE ────────────────────────────────────────────
const crearCliente = (req, res) => {
  const negocioId = req.usuario.negocioId;
  const { nombre, tipo_id, numero_id, telefono, email, direccion } = req.body;

  if (!nombre) return res.status(400).json({ error: 'El nombre es obligatorio' });

  const sql = `
    INSERT INTO clientes (negocio_id, nombre, tipo_id, numero_id, telefono, email, direccion)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(sql, [
    negocioId, nombre, tipo_id || 'CC',
    numero_id || null, telefono || null,
    email || null, direccion || null
  ], (err, resultado) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({
      mensaje: '✅ Cliente creado exitosamente',
      clienteId: resultado.insertId
    });
  });
};

// ─── OBTENER UN CLIENTE ───────────────────────────────────────
const obtenerCliente = (req, res) => {
  const negocioId = req.usuario.negocioId;
  const { id } = req.params;

  const sql = 'SELECT * FROM clientes WHERE id = ? AND negocio_id = ?';
  db.query(sql, [id, negocioId], (err, resultados) => {
    if (err) return res.status(500).json({ error: err.message });
    if (resultados.length === 0) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json(resultados[0]);
  });
};

// ─── ACTUALIZAR CLIENTE ───────────────────────────────────────
const actualizarCliente = (req, res) => {
  const negocioId = req.usuario.negocioId;
  const { id } = req.params;
  const { nombre, tipo_id, numero_id, telefono, email, direccion } = req.body;

  const sql = `
    UPDATE clientes SET
    nombre = ?, tipo_id = ?, numero_id = ?,
    telefono = ?, email = ?, direccion = ?
    WHERE id = ? AND negocio_id = ?
  `;

  db.query(sql, [
    nombre, tipo_id || 'CC', numero_id || null,
    telefono || null, email || null,
    direccion || null, id, negocioId
  ], (err, resultado) => {
    if (err) return res.status(500).json({ error: err.message });
    if (resultado.affectedRows === 0) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json({ mensaje: '✅ Cliente actualizado exitosamente' });
  });
};

module.exports = { obtenerClientes, crearCliente, obtenerCliente, actualizarCliente };