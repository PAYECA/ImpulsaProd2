import { useState, useEffect } from 'react';
import API from '../api';
import Sidebar from '../components/Sidebar';

export default function Ventas() {
  const [productos, setProductos] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [carrito, setCarrito] = useState([]);
  const [metodoPago, setMetodoPago] = useState('efectivo');
  const [clienteId, setClienteId] = useState('');
  const [fechaLimite, setFechaLimite] = useState('');
  const [descuento, setDescuento] = useState(0);
  const [busqueda, setBusqueda] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [resP, resV, resC] = await Promise.all([
        API.get('/productos'),
        API.get('/ventas'),
        API.get('/clientes')
      ]);
      setProductos(resP.data.productos || []);
      setVentas(resV.data.ventas || []);
      setClientes(resC.data.clientes || []);
    } catch (err) {
      console.error('Error al cargar datos:', err);
    } finally {
      setCargando(false);
    }
  };

  const agregarAlCarrito = (producto) => {
    const existe = carrito.find(p => p.producto_id === producto.id);
    if (existe) {
      setCarrito(carrito.map(p =>
        p.producto_id === producto.id
          ? { ...p, cantidad: p.cantidad + 1 }
          : p
      ));
    } else {
      setCarrito([...carrito, {
        producto_id: producto.id,
        nombre: producto.nombre,
        precio_unitario: parseFloat(producto.precio_venta),
        cantidad: 1
      }]);
    }
  };

  const quitarDelCarrito = (productoId) => {
    setCarrito(carrito.filter(p => p.producto_id !== productoId));
  };

  const calcularSubtotal = () =>
    carrito.reduce((acc, p) => acc + p.precio_unitario * p.cantidad, 0);

  const calcularIva = () => (calcularSubtotal() - descuento) * 0.19;

  const calcularTotal = () => calcularSubtotal() - descuento + calcularIva();

  const registrarVenta = async () => {
    if (carrito.length === 0) {
      setMensaje('❌ Agrega al menos un producto al carrito');
      setTimeout(() => setMensaje(''), 3000);
      return;
    }
    if (metodoPago === 'credito' && !clienteId) {
      setMensaje('❌ Para ventas a crédito debes seleccionar un cliente');
      setTimeout(() => setMensaje(''), 3000);
      return;
    }
    try {
      await API.post('/ventas', {
        productos: carrito,
        metodo_pago: metodoPago,
        cliente_id: clienteId || null,
        descuento: parseFloat(descuento),
        fecha_limite: fechaLimite || null
      });
      setMensaje('✅ Venta registrada exitosamente');
      setCarrito([]);
      setDescuento(0);
      setClienteId('');
      setFechaLimite('');
      setMetodoPago('efectivo');
      cargarDatos();
    } catch (err) {
      setMensaje('❌ Error al registrar la venta');
    }
    setTimeout(() => setMensaje(''), 3000);
  };

  const productosFiltrados = productos.filter(p =>
    p.nombre?.toLowerCase().includes(busqueda.toLowerCase())
  );

  if (cargando) return (
    <div className="p-6 text-center text-gray-500">Cargando módulo de ventas...</div>
  );

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="ml-64 flex-1 overflow-auto p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">💰 Registro de Ventas</h2>

        {mensaje && (
          <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 font-medium">
            {mensaje}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Seleccionar productos</h3>
              <input
                type="text"
                placeholder="Buscar producto..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {productosFiltrados.map(p => (
                  <div key={p.id}
                    onClick={() => agregarAlCarrito(p)}
                    className="flex justify-between items-center p-3 border rounded-lg hover:bg-blue-50 cursor-pointer transition">
                    <div>
                      <p className="font-medium">{p.nombre}</p>
                      <p className="text-sm text-gray-500">Stock: {p.stock}</p>
                    </div>
                    <p className="font-bold text-green-700">
                      ${parseFloat(p.precio_venta).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Ventas recientes</h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {ventas.slice(0, 10).map(v => (
                  <div key={v.id} className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium text-sm">Venta #{v.id}</p>
                      <p className="text-xs text-gray-500">{v.metodo_pago} — {v.vendedor || 'General'}</p>
                      <p className="text-xs text-blue-500">
                        {new Date(v.created_at).toLocaleDateString('es-CO', {
                          day: '2-digit', month: '2-digit', year: 'numeric',
                          hour: '2-digit', minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-700">${parseFloat(v.total).toLocaleString()}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${v.estado === 'completada' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {v.estado || 'completada'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6 h-fit">
            <h3 className="text-lg font-bold text-gray-800 mb-4">🛒 Carrito</h3>

            {carrito.length === 0 ? (
              <p className="text-gray-400 text-center py-8">Haz clic en un producto para agregarlo</p>
            ) : (
              <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                {carrito.map(p => (
                  <div key={p.producto_id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{p.nombre}</p>
                      <p className="text-sm text-gray-500">
                        {p.cantidad} x ${p.precio_unitario.toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="font-bold text-green-700">
                        ${(p.cantidad * p.precio_unitario).toLocaleString()}
                      </p>
                      <button
                        onClick={() => quitarDelCarrito(p.producto_id)}
                        className="text-red-500 hover:text-red-700 font-bold"
                      >✕</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span>${calcularSubtotal().toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">Descuento</span>
                <input
                  type="number"
                  value={descuento}
                  onChange={(e) => setDescuento(parseFloat(e.target.value) || 0)}
                  className="w-24 border rounded px-2 py-1 text-right text-sm"
                />
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">IVA (19%)</span>
                <span>${calcularIva().toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>Total</span>
                <span className="text-green-700">${calcularTotal().toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cliente (opcional — requerido para crédito)
                </label>
                <select
                  value={clienteId}
                  onChange={(e) => setClienteId(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                >
                  <option value="">Sin cliente registrado</option>
                  {clientes.map(c => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Método de pago</label>
                <select
                  value={metodoPago}
                  onChange={(e) => setMetodoPago(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                >
                  <option value="efectivo">Efectivo</option>
                  <option value="transferencia">Transferencia</option>
                  <option value="credito">Crédito</option>
                </select>
              </div>

              {metodoPago === 'credito' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    📅 Fecha límite de pago
                  </label>
                  <input
                    type="date"
                    value={fechaLimite}
                    onChange={(e) => setFechaLimite(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
              )}
            </div>

            <button
              onClick={registrarVenta}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg mt-6 transition shadow-md"
            >
              💰 Registrar Venta
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}