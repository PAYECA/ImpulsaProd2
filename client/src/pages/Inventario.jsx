import { useState, useEffect } from 'react';
import API from '../api';
import Sidebar from '../components/Sidebar';

export default function Inventario() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [mostrarForm, setMostrarForm] = useState(false);
  const [form, setForm] = useState({
    nombre: '', codigo: '', tipo: 'normal',
    precio_compra: '', precio_venta: '',
    stock: '', stock_minimo: 5
  });
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async () => {
    try {
      const res = await API.get('/productos');
      setProductos(res.data.productos);
    } catch (err) {
      console.error(err);
    } finally {
      setCargando(false);
    }
  };

  const handleGuardar = async () => {
    try {
      await API.post('/productos', form);
      setMensaje('✅ Producto creado exitosamente');
      setMostrarForm(false);
      setForm({ nombre: '', codigo: '', tipo: 'normal', precio_compra: '', precio_venta: '', stock: '', stock_minimo: 5 });
      cargarProductos();
    } catch (err) {
      setMensaje('❌ Error al crear el producto');
    }
    setTimeout(() => setMensaje(''), 3000);
  };

  const handleEliminar = async (id) => {
    if (!confirm('¿Estás segura de eliminar este producto?')) return;
    try {
      await API.delete(`/productos/${id}`);
      setMensaje('✅ Producto eliminado');
      cargarProductos();
    } catch (err) {
      setMensaje('❌ Error al eliminar');
    }
    setTimeout(() => setMensaje(''), 3000);
  };

  const productosFiltrados = productos.filter(p =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="ml-64 flex-1 overflow-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">📦 Inventario</h2>
          <button
            onClick={() => setMostrarForm(true)}
            className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg font-semibold"
          >
            + Nuevo producto
          </button>
        </div>

        {mensaje && (
          <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800">
            {mensaje}
          </div>
        )}

        <input
          type="text"
          placeholder="Buscar producto..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-4 py-3 mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {mostrarForm && (
          <div className="bg-white rounded-xl shadow p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Nuevo Producto</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input placeholder="Nombre *" value={form.nombre}
                onChange={(e) => setForm({...form, nombre: e.target.value})}
                className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <input placeholder="Código" value={form.codigo}
                onChange={(e) => setForm({...form, codigo: e.target.value})}
                className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <select value={form.tipo}
                onChange={(e) => setForm({...form, tipo: e.target.value})}
                className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="normal">Normal</option>
                <option value="perecedero">Perecedero</option>
                <option value="digital">Digital</option>
              </select>
              <input placeholder="Precio compra" type="number" value={form.precio_compra}
                onChange={(e) => setForm({...form, precio_compra: e.target.value})}
                className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <input placeholder="Precio venta *" type="number" value={form.precio_venta}
                onChange={(e) => setForm({...form, precio_venta: e.target.value})}
                className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <input placeholder="Stock inicial" type="number" value={form.stock}
                onChange={(e) => setForm({...form, stock: e.target.value})}
                className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleGuardar}
                className="bg-blue-700 hover:bg-blue-800 text-white px-6 py-2 rounded-lg font-semibold">
                Guardar
              </button>
              <button onClick={() => setMostrarForm(false)}
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-6 py-2 rounded-lg font-semibold">
                Cancelar
              </button>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow overflow-hidden">
          {cargando ? (
            <p className="text-center py-8 text-gray-500">Cargando productos...</p>
          ) : productosFiltrados.length === 0 ? (
            <p className="text-center py-8 text-gray-400">No hay productos registrados</p>
          ) : (
            <table className="w-full">
              <thead className="bg-blue-800 text-white">
                <tr>
                  <th className="px-4 py-3 text-left">Nombre</th>
                  <th className="px-4 py-3 text-left">Código</th>
                  <th className="px-4 py-3 text-left">Tipo</th>
                  <th className="px-4 py-3 text-right">Precio venta</th>
                  <th className="px-4 py-3 text-right">Stock</th>
                  <th className="px-4 py-3 text-center">Estado</th>
                  <th className="px-4 py-3 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {productosFiltrados.map((p, i) => (
                  <tr key={p.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-4 py-3 font-medium">{p.nombre}</td>
                    <td className="px-4 py-3 text-gray-500">{p.codigo || '-'}</td>
                    <td className="px-4 py-3 capitalize">{p.tipo}</td>
                    <td className="px-4 py-3 text-right font-semibold text-green-700">
                      ${parseFloat(p.precio_venta).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">{p.stock}</td>
                    <td className="px-4 py-3 text-center">
                      {p.stock <= p.stock_minimo ? (
                        <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-semibold">
                          Stock bajo
                        </span>
                      ) : (
                        <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-semibold">
                          OK
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleEliminar(p.id)}
                        className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded-lg text-sm"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}