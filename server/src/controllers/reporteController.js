const db = require('../config/db');

// ─── DASHBOARD PRINCIPAL ──────────────────────────────────────
const dashboard = (req, res) => {
  const negocioId = req.usuario.negocioId;

  const queries = {
    // Ventas de hoy
    ventasHoy: `
      SELECT COUNT(*) AS total_ventas, COALESCE(SUM(total), 0) AS ingresos
      FROM ventas
      WHERE negocio_id = ? AND DATE(created_at) = CURDATE() AND estado = 'completada'
    `,
    // Ventas del mes
    ventasMes: `
      SELECT COUNT(*) AS total_ventas, COALESCE(SUM(total), 0) AS ingresos
      FROM ventas
      WHERE negocio_id = ? AND MONTH(created_at) = MONTH(CURDATE())
      AND YEAR(created_at) = YEAR(CURDATE()) AND estado = 'completada'
    `,
    // Productos con stock bajo
    stockBajo: `
      SELECT COUNT(*) AS total
      FROM productos
      WHERE negocio_id = ? AND stock <= stock_minimo AND activo = 1
    `,
    // Créditos pendientes
    creditosPendientes: `
      SELECT COUNT(*) AS total, COALESCE(SUM(cr.saldo_pendiente), 0) AS monto
      FROM creditos cr
      JOIN clientes c ON cr.cliente_id = c.id
      WHERE c.negocio_id = ? AND cr.estado = 'pendiente'
    `,
    // Top 5 productos más vendidos
    topProductos: `
      SELECT p.nombre, SUM(dv.cantidad) AS total_vendido, SUM(dv.subtotal) AS total_ingresos
      FROM detalle_venta dv
      JOIN productos p ON dv.producto_id = p.id
      JOIN ventas v ON dv.venta_id = v.id
      WHERE v.negocio_id = ? AND v.estado = 'completada'
      AND MONTH(v.created_at) = MONTH(CURDATE())
      GROUP BY p.id, p.nombre
      ORDER BY total_vendido DESC
      LIMIT 5
    `,
    // Ventas por día (últimos 7 días)
    ventasSemana: `
      SELECT DATE(created_at) AS fecha, 
      COUNT(*) AS total_ventas,
      COALESCE(SUM(total), 0) AS ingresos
      FROM ventas
      WHERE negocio_id = ? AND estado = 'completada'
      AND created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY DATE(created_at)
      ORDER BY fecha ASC
    `
  };

  const resultados = {};
  const keys = Object.keys(queries);
  let completados = 0;

  keys.forEach(key => {
    db.query(queries[key], [negocioId], (err, data) => {
      if (err) {
        resultados[key] = null;
      } else {
        resultados[key] = Array.isArray(data) && data.length === 1 && !queries[key].includes('LIMIT') 
          ? data[0] : data;
      }
      completados++;
      if (completados === keys.length) {
        res.json({ dashboard: resultados });
      }
    });
  });
};

// ─── REPORTE DE VENTAS POR PERÍODO ───────────────────────────
const reporteVentas = (req, res) => {
  const negocioId = req.usuario.negocioId;
  const { fecha_inicio, fecha_fin } = req.query;

  if (!fecha_inicio || !fecha_fin) {
    return res.status(400).json({ error: 'Se requieren fecha_inicio y fecha_fin' });
  }

  const sql = `
    SELECT 
      DATE(v.created_at) AS fecha,
      COUNT(*) AS total_ventas,
      SUM(v.subtotal) AS subtotal,
      SUM(v.descuento) AS descuentos,
      SUM(v.iva) AS iva,
      SUM(v.total) AS total,
      SUM(CASE WHEN v.metodo_pago = 'efectivo' THEN v.total ELSE 0 END) AS efectivo,
      SUM(CASE WHEN v.metodo_pago = 'transferencia' THEN v.total ELSE 0 END) AS transferencia,
      SUM(CASE WHEN v.metodo_pago = 'credito' THEN v.total ELSE 0 END) AS credito
    FROM ventas v
    WHERE v.negocio_id = ?
    AND DATE(v.created_at) BETWEEN ? AND ?
    AND v.estado = 'completada'
    GROUP BY DATE(v.created_at)
    ORDER BY fecha ASC
  `;

  db.query(sql, [negocioId, fecha_inicio, fecha_fin], (err, resultados) => {
    if (err) return res.status(500).json({ error: err.message });

    // Totales generales
    const totales = resultados.reduce((acc, row) => {
      acc.total_ventas += row.total_ventas;
      acc.subtotal += parseFloat(row.subtotal);
      acc.descuentos += parseFloat(row.descuentos);
      acc.iva += parseFloat(row.iva);
      acc.total += parseFloat(row.total);
      return acc;
    }, { total_ventas: 0, subtotal: 0, descuentos: 0, iva: 0, total: 0 });

    res.json({ reporte: resultados, totales, periodo: { fecha_inicio, fecha_fin } });
  });
};

// ─── REPORTE DE INVENTARIO ────────────────────────────────────
const reporteInventario = (req, res) => {
  const negocioId = req.usuario.negocioId;

  const sql = `
    SELECT 
      p.nombre, p.codigo, p.tipo,
      c.nombre AS categoria,
      p.stock, p.stock_minimo,
      p.precio_compra, p.precio_venta,
      (p.stock * p.precio_compra) AS valor_inventario,
      CASE WHEN p.stock <= p.stock_minimo THEN 'STOCK BAJO' ELSE 'OK' END AS estado_stock
    FROM productos p
    LEFT JOIN categorias c ON p.categoria_id = c.id
    WHERE p.negocio_id = ? AND p.activo = 1
    ORDER BY p.nombre ASC
  `;

  db.query(sql, [negocioId], (err, resultados) => {
    if (err) return res.status(500).json({ error: err.message });

    const valorTotal = resultados.reduce((acc, p) => acc + parseFloat(p.valor_inventario), 0);
    const stockBajo = resultados.filter(p => p.estado_stock === 'STOCK BAJO').length;

    res.json({ 
      inventario: resultados, 
      total_productos: resultados.length,
      valor_total_inventario: valorTotal.toFixed(2),
      productos_stock_bajo: stockBajo
    });
  });
};

// ─── CIERRE DE CAJA ───────────────────────────────────────────
const cierreCaja = (req, res) => {
  const negocioId = req.usuario.negocioId;
  const fecha = req.query.fecha || new Date().toISOString().split('T')[0];

  const sql = `
    SELECT 
      COUNT(*) AS total_ventas,
      COALESCE(SUM(total), 0) AS total_ingresos,
      COALESCE(SUM(CASE WHEN metodo_pago = 'efectivo' THEN total ELSE 0 END), 0) AS efectivo,
      COALESCE(SUM(CASE WHEN metodo_pago = 'transferencia' THEN total ELSE 0 END), 0) AS transferencia,
      COALESCE(SUM(CASE WHEN metodo_pago = 'credito' THEN total ELSE 0 END), 0) AS credito,
      COALESCE(SUM(descuento), 0) AS total_descuentos,
      COALESCE(SUM(iva), 0) AS total_iva,
      COUNT(CASE WHEN estado = 'anulada' THEN 1 END) AS ventas_anuladas
    FROM ventas
    WHERE negocio_id = ? AND DATE(created_at) = ?
  `;

  db.query(sql, [negocioId, fecha], (err, resultado) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ cierre: resultado[0], fecha });
  });
};

module.exports = { dashboard, reporteVentas, reporteInventario, cierreCaja };