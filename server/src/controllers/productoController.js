const db = require('../config/db');

// ─── OBTENER TODOS LOS PRODUCTOS ─────────────────────────────
const obtenerProductos = (req, res) => {
  const negocioId = req.usuario.negocioId;

  const sql = `
    SELECT p.*, c.nombre AS categoria
    FROM productos p
    LEFT JOIN categorias c ON p.categoria_id = c.id
    WHERE p.negocio_id = ? AND p.activo = 1
    ORDER BY p.nombre ASC
  `;

  db.query(sql, [negocioId], (err, resultados) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ productos: resultados, total: resultados.length });
  });
};

// ─── OBTENER UN PRODUCTO ──────────────────────────────────────
const obtenerProducto = (req, res) => {
  const negocioId = req.usuario.negocioId;
  const { id } = req.params;

  const sql = 'SELECT * FROM productos WHERE id = ? AND negocio_id = ? AND activo = 1';
  db.query(sql, [id, negocioId], (err, resultados) => {
    if (err) return res.status(500).json({ error: err.message });
    if (resultados.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(resultados[0]);
  });
};

// ─── CREAR PRODUCTO ───────────────────────────────────────────
const crearProducto = (req, res) => {
  const negocioId = req.usuario.negocioId;
  const { nombre, codigo, tipo, precio_compra, precio_venta, stock, stock_minimo, categoria_id, fecha_vencimiento } = req.body;

  if (!nombre || !precio_venta) {
    return res.status(400).json({ error: 'Nombre y precio de venta son obligatorios' });
  }

  const sql = `
    INSERT INTO productos 
    (negocio_id, nombre, codigo, tipo, precio_compra, precio_venta, stock, stock_minimo, categoria_id, fecha_vencimiento)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const valores = [
    negocioId, nombre, codigo || null, tipo || 'normal',
    precio_compra || 0, precio_venta, stock || 0,
    stock_minimo || 5, categoria_id || null, fecha_vencimiento || null
  ];

  db.query(sql, valores, (err, resultado) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({
      mensaje: '✅ Producto creado exitosamente',
      productoId: resultado.insertId
    });
  });
};

// ─── ACTUALIZAR PRODUCTO ──────────────────────────────────────
const actualizarProducto = (req, res) => {
  const negocioId = req.usuario.negocioId;
  const { id } = req.params;
  const { nombre, codigo, tipo, precio_compra, precio_venta, stock, stock_minimo, categoria_id, fecha_vencimiento } = req.body;

  const sql = `
    UPDATE productos SET
    nombre = ?, codigo = ?, tipo = ?, precio_compra = ?,
    precio_venta = ?, stock = ?, stock_minimo = ?,
    categoria_id = ?, fecha_vencimiento = ?
    WHERE id = ? AND negocio_id = ?
  `;

  const valores = [
    nombre, codigo || null, tipo || 'normal',
    precio_compra || 0, precio_venta, stock || 0,
    stock_minimo || 5, categoria_id || null,
    fecha_vencimiento || null, id, negocioId
  ];

  db.query(sql, valores, (err, resultado) => {
    if (err) return res.status(500).json({ error: err.message });
    if (resultado.affectedRows === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json({ mensaje: '✅ Producto actualizado exitosamente' });
  });
};

// ─── ELIMINAR PRODUCTO (desactivar) ──────────────────────────
const eliminarProducto = (req, res) => {
  const negocioId = req.usuario.negocioId;
  const { id } = req.params;

  const sql = 'UPDATE productos SET activo = 0 WHERE id = ? AND negocio_id = ?';
  db.query(sql, [id, negocioId], (err, resultado) => {
    if (err) return res.status(500).json({ error: err.message });
    if (resultado.affectedRows === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json({ mensaje: '✅ Producto eliminado exitosamente' });
  });
};

// ─── PRODUCTOS CON STOCK BAJO ─────────────────────────────────
const stockBajo = (req, res) => {
  const negocioId = req.usuario.negocioId;

  const sql = `
    SELECT id, nombre, stock, stock_minimo 
    FROM productos 
    WHERE negocio_id = ? AND stock <= stock_minimo AND activo = 1
    ORDER BY stock ASC
  `;

  db.query(sql, [negocioId], (err, resultados) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ productos: resultados, total: resultados.length });
  });
};

module.exports = { obtenerProductos, obtenerProducto, crearProducto, actualizarProducto, eliminarProducto, stockBajo };