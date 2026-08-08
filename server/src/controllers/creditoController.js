const db = require('../config/db');

// ─── OBTENER CRÉDITOS ─────────────────────────────────────────
const obtenerCreditos = (req, res) => {
  const negocioId = req.usuario.negocioId;
  const { estado } = req.query;

  let sql = `
    SELECT cr.*, c.nombre AS cliente, c.telefono,
    v.total AS total_venta, v.created_at AS fecha_venta
    FROM creditos cr
    JOIN clientes c ON cr.cliente_id = c.id
    JOIN ventas v ON cr.venta_id = v.id
    WHERE c.negocio_id = ?
  `;
  const params = [negocioId];

  if (estado) {
    sql += ' AND cr.estado = ?';
    params.push(estado);
  }

  sql += ' ORDER BY cr.created_at DESC';

  db.query(sql, params, (err, resultados) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ creditos: resultados, total: resultados.length });
  });
};

// ─── OBTENER CRÉDITO CON PAGOS ────────────────────────────────
const obtenerCredito = (req, res) => {
  const { id } = req.params;

  const sqlCredito = `
    SELECT cr.*, c.nombre AS cliente, c.telefono
    FROM creditos cr
    JOIN clientes c ON cr.cliente_id = c.id
    WHERE cr.id = ?
  `;

  db.query(sqlCredito, [id], (err, creditos) => {
    if (err) return res.status(500).json({ error: err.message });
    if (creditos.length === 0) return res.status(404).json({ error: 'Crédito no encontrado' });

    const sqlPagos = 'SELECT * FROM pagos_credito WHERE credito_id = ? ORDER BY fecha DESC';
    db.query(sqlPagos, [id], (err2, pagos) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.json({ credito: creditos[0], pagos });
    });
  });
};

// ─── REGISTRAR PAGO ───────────────────────────────────────────
const registrarPago = (req, res) => {
  const { id } = req.params;
  const { monto, metodo_pago } = req.body;

  if (!monto || monto <= 0) {
    return res.status(400).json({ error: 'El monto debe ser mayor a 0' });
  }

  // Verificar saldo pendiente
  const sqlCredito = 'SELECT * FROM creditos WHERE id = ?';
  db.query(sqlCredito, [id], (err, creditos) => {
    if (err) return res.status(500).json({ error: err.message });
    if (creditos.length === 0) return res.status(404).json({ error: 'Crédito no encontrado' });

    const credito = creditos[0];

    if (credito.estado === 'pagado') {
      return res.status(400).json({ error: 'Este crédito ya está pagado' });
    }

    if (monto > credito.saldo_pendiente) {
      return res.status(400).json({ 
        error: `El monto excede el saldo pendiente de $${credito.saldo_pendiente}` 
      });
    }

    // Registrar pago
    const sqlPago = `
      INSERT INTO pagos_credito (credito_id, monto, metodo_pago)
      VALUES (?, ?, ?)
    `;
    db.query(sqlPago, [id, monto, metodo_pago || 'efectivo'], (err2) => {
      if (err2) return res.status(500).json({ error: err2.message });

      // Actualizar saldo pendiente
      const nuevoSaldo = credito.saldo_pendiente - monto;
      const nuevoEstado = nuevoSaldo <= 0 ? 'pagado' : 'pendiente';

      const sqlUpdate = 'UPDATE creditos SET saldo_pendiente = ?, estado = ? WHERE id = ?';
      db.query(sqlUpdate, [nuevoSaldo, nuevoEstado, id], (err3) => {
        if (err3) return res.status(500).json({ error: err3.message });

        res.status(201).json({
          mensaje: '✅ Pago registrado exitosamente',
          saldo_anterior: credito.saldo_pendiente,
          monto_pagado: monto,
          saldo_pendiente: nuevoSaldo,
          estado: nuevoEstado
        });
      });
    });
  });
};

// ─── CRÉDITOS VENCIDOS ────────────────────────────────────────
const creditosVencidos = (req, res) => {
  const negocioId = req.usuario.negocioId;

  const sql = `
    SELECT cr.*, c.nombre AS cliente, c.telefono,
    DATEDIFF(CURDATE(), cr.fecha_limite) AS dias_vencido
    FROM creditos cr
    JOIN clientes c ON cr.cliente_id = c.id
    WHERE c.negocio_id = ?
    AND cr.estado = 'pendiente'
    AND cr.fecha_limite < CURDATE()
    ORDER BY dias_vencido DESC
  `;

  db.query(sql, [negocioId], (err, resultados) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ creditos: resultados, total: resultados.length });
  });
};

module.exports = { obtenerCreditos, obtenerCredito, registrarPago, creditosVencidos };