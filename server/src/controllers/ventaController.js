const db = require('../config/db');

// ─── REGISTRAR VENTA ──────────────────────────────────────────
const registrarVenta = (req, res) => {
  const negocioId = req.usuario.negocioId;
  const usuarioId = req.usuario.id;
  const { cliente_id, productos, metodo_pago, descuento } = req.body;

  if (!productos || productos.length === 0) {
    return res.status(400).json({ error: 'Debe incluir al menos un producto' });
  }

  // Calcular subtotal
  let subtotal = 0;
  productos.forEach(p => { subtotal += p.precio_unitario * p.cantidad; });

  const descuentoVal = descuento || 0;
  const iva = (subtotal - descuentoVal) * 0.19;
  const total = subtotal - descuentoVal + iva;

  // Paso 1: Crear la venta
  const sqlVenta = `
    INSERT INTO ventas (negocio_id, usuario_id, cliente_id, subtotal, descuento, iva, total, metodo_pago)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(sqlVenta, [
    negocioId, usuarioId, cliente_id || null,
    subtotal, descuentoVal, iva, total,
    metodo_pago || 'efectivo'
  ], (err, resultado) => {
    if (err) return res.status(500).json({ error: err.message });

    const ventaId = resultado.insertId;

    // Paso 2: Insertar detalle de venta y actualizar stock
    let completados = 0;
    let errorDetalle = null;

    productos.forEach(p => {
      const sqlDetalle = `
        INSERT INTO detalle_venta (venta_id, producto_id, cantidad, precio_unitario, subtotal)
        VALUES (?, ?, ?, ?, ?)
      `;
      const subP = p.precio_unitario * p.cantidad;

      db.query(sqlDetalle, [ventaId, p.producto_id, p.cantidad, p.precio_unitario, subP], (err2) => {
        if (err2) errorDetalle = err2.message;

        // Actualizar stock
        const sqlStock = 'UPDATE productos SET stock = stock - ? WHERE id = ? AND negocio_id = ?';
        db.query(sqlStock, [p.cantidad, p.producto_id, negocioId], () => {
          completados++;
          if (completados === productos.length) {
            if (errorDetalle) return res.status(500).json({ error: errorDetalle });

            // Si es a crédito, crear el crédito
            if (metodo_pago === 'credito' && cliente_id) {
              const sqlCredito = `
                INSERT INTO creditos (venta_id, cliente_id, total, saldo_pendiente)
                VALUES (?, ?, ?, ?)
              `;
              db.query(sqlCredito, [ventaId, cliente_id, total, total], () => {});
            }

            res.status(201).json({
              mensaje: '✅ Venta registrada exitosamente',
              ventaId,
              total: total.toFixed(2),
              iva: iva.toFixed(2),
              subtotal: subtotal.toFixed(2)
            });
          }
        });
      });
    });
  });
};

// ─── OBTENER VENTAS ───────────────────────────────────────────
const obtenerVentas = (req, res) => {
  const negocioId = req.usuario.negocioId;
  const { fecha_inicio, fecha_fin } = req.query;

  let sql = `
    SELECT v.*, u.nombre AS vendedor, c.nombre AS cliente
    FROM ventas v
    LEFT JOIN usuarios u ON v.usuario_id = u.id
    LEFT JOIN clientes c ON v.cliente_id = c.id
    WHERE v.negocio_id = ?
  `;
  const params = [negocioId];

  if (fecha_inicio && fecha_fin) {
    sql += ' AND DATE(v.created_at) BETWEEN ? AND ?';
    params.push(fecha_inicio, fecha_fin);
  }

  sql += ' ORDER BY v.created_at DESC';

  db.query(sql, params, (err, resultados) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ ventas: resultados, total: resultados.length });
  });
};

// ─── OBTENER DETALLE DE VENTA ─────────────────────────────────
const obtenerDetalleVenta = (req, res) => {
  const negocioId = req.usuario.negocioId;
  const { id } = req.params;

  const sqlVenta = 'SELECT * FROM ventas WHERE id = ? AND negocio_id = ?';
  db.query(sqlVenta, [id, negocioId], (err, ventas) => {
    if (err) return res.status(500).json({ error: err.message });
    if (ventas.length === 0) return res.status(404).json({ error: 'Venta no encontrada' });

    const sqlDetalle = `
      SELECT dv.*, p.nombre AS producto
      FROM detalle_venta dv
      JOIN productos p ON dv.producto_id = p.id
      WHERE dv.venta_id = ?
    `;
    db.query(sqlDetalle, [id], (err2, detalle) => {
      if (err2) return res.status(500).json({ error: err2.message });
      res.json({ venta: ventas[0], detalle });
    });
  });
};

// ─── ANULAR VENTA ─────────────────────────────────────────────
const anularVenta = (req, res) => {
  const negocioId = req.usuario.negocioId;
  const { id } = req.params;
  const { motivo } = req.body;

  const sql = "UPDATE ventas SET estado = 'anulada' WHERE id = ? AND negocio_id = ? AND estado = 'completada'";
  db.query(sql, [id, negocioId], (err, resultado) => {
    if (err) return res.status(500).json({ error: err.message });
    if (resultado.affectedRows === 0) return res.status(404).json({ error: 'Venta no encontrada o ya anulada' });
    res.json({ mensaje: '✅ Venta anulada exitosamente' });
  });
};

// ─── RESUMEN DEL DÍA ──────────────────────────────────────────
const resumenDia = (req, res) => {
  const negocioId = req.usuario.negocioId;

  const sql = `
    SELECT 
      COUNT(*) AS total_ventas,
      SUM(total) AS ingresos_total,
      SUM(CASE WHEN metodo_pago = 'efectivo' THEN total ELSE 0 END) AS efectivo,
      SUM(CASE WHEN metodo_pago = 'transferencia' THEN total ELSE 0 END) AS transferencia,
      SUM(CASE WHEN metodo_pago = 'credito' THEN total ELSE 0 END) AS credito
    FROM ventas
    WHERE negocio_id = ? 
    AND DATE(created_at) = CURDATE()
    AND estado = 'completada'
  `;

  db.query(sql, [negocioId], (err, resultado) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ resumen: resultado[0] });
  });
};

module.exports = { registrarVenta, obtenerVentas, obtenerDetalleVenta, anularVenta, resumenDia };