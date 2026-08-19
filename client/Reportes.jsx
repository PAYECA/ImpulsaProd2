import { useState, useEffect } from 'react';
import API from '../api';
import Sidebar from '../components/Sidebar';

export default function Reportes() {
  const [reporte, setReporte] = useState(null);
  const [inventario, setInventario] = useState(null);
  const [cierre, setCierre] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [tipoReporte, setTipoReporte] = useState('ventas');

  const hoy = new Date().toISOString().split('T')[0];
  const primerDiaMes = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
    .toISOString().split('T')[0];

  const [fechaInicio, setFechaInicio] = useState(primerDiaMes);
  const [fechaFin, setFechaFin] = useState(hoy);

  useEffect(() => {
    cargarInventario();
    cargarCierre();
  }, []);

  const cargarReporteVentas = async () => {
    setCargando(true);
    try {
      const res = await API.get(`/reportes/ventas?fecha_inicio=${fechaInicio}&fecha_fin=${fechaFin}`);
      setReporte(res.data);
    } catch (err) {
      setMensaje('❌ Error al cargar reporte');
    } finally {
      setCargando(false);
    }
  };

  const cargarInventario = async () => {
    try {
      const res = await API.get('/reportes/inventario');
      setInventario(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const cargarCierre = async () => {
    try {
      const res = await API.get(`/reportes/cierre-caja?fecha=${hoy}`);
      setCierre(res.data.cierre);
    } catch (err) {
      console.error(err);
    }
  };

  const formatFecha = (fecha) => {
    if (!fecha) return '-';
    return new Date(fecha).toLocaleDateString('es-CO', {
      day: '2-digit', month: '2-digit', year: 'numeric'
    });
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="ml-64 flex-1 overflow-auto p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">📈 Reportes</h2>

        {mensaje && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800">
            {mensaje}
          </div>
        )}

        <div className="flex gap-3 mb-6">
          <button onClick={() => setTipoReporte('ventas')}
            className={`px-4 py-2 rounded-lg font-semibold text-sm ${tipoReporte === 'ventas' ? 'bg-blue-700 text-white' : 'bg-white text-gray-700 border'}`}>
            💰 Ventas por período
          </button>
          <button onClick={() => setTipoReporte('inventario')}
            className={`px-4 py-2 rounded-lg font-semibold text-sm ${tipoReporte === 'inventario' ? 'bg-blue-700 text-white' : 'bg-white text-gray-700 border'}`}>
            📦 Inventario
          </button>
          <button onClick={() => setTipoReporte('cierre')}
            className={`px-4 py-2 rounded-lg font-semibold text-sm ${tipoReporte === 'cierre' ? 'bg-blue-700 text-white' : 'bg-white text-gray-700 border'}`}>
            🏧 Cierre de caja
          </button>
        </div>

        {/* Reporte de Ventas */}
        {tipoReporte === 'ventas' && (
          <div>
            <div className="bg-white rounded-xl shadow p-6 mb-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Filtrar por período</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fecha inicio</label>
                  <input type="date" value={fechaInicio}
                    onChange={(e) => setFechaInicio(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fecha fin</label>
                  <input type="date" value={fechaFin}
                    onChange={(e) => setFechaFin(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div className="flex items-end">
                  <button onClick={cargarReporteVentas}
                    className="w-full bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg font-semibold">
                    {cargando ? 'Cargando...' : '🔍 Generar reporte'}
                  </button>
                </div>
              </div>

              <div className="flex gap-2 mt-4">
                <button onClick={() => { setFechaInicio(hoy); setFechaFin(hoy); }}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded text-sm">
                  Hoy
                </button>
                <button onClick={() => {
                  const lunes = new Date();
                  lunes.setDate(lunes.getDate() - lunes.getDay() + 1);
                  setFechaInicio(lunes.toISOString().split('T')[0]);
                  setFechaFin(hoy);
                }} className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded text-sm">
                  Esta semana
                </button>
                <button onClick={() => { setFechaInicio(primerDiaMes); setFechaFin(hoy); }}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded text-sm">
                  Este mes
                </button>
                <button onClick={() => {
                  setFechaInicio(`${new Date().getFullYear()}-01-01`);
                  setFechaFin(hoy);
                }} className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded text-sm">
                  Este año
                </button>
              </div>
            </div>

            {reporte && (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-white rounded-xl shadow p-4 border-l-4 border-blue-500">
                    <p className="text-xs text-gray-400 uppercase">Total ventas</p>
                    <p className="text-2xl font-bold text-blue-700">{reporte.totales.total_ventas}</p>
                  </div>
                  <div className="bg-white rounded-xl shadow p-4 border-l-4 border-green-500">
                    <p className="text-xs text-gray-400 uppercase">Ingresos</p>
                    <p className="text-2xl font-bold text-green-700">${parseFloat(reporte.totales.total).toLocaleString()}</p>
                  </div>
                  <div className="bg-white rounded-xl shadow p-4 border-l-4 border-yellow-500">
                    <p className="text-xs text-gray-400 uppercase">Descuentos</p>
                    <p className="text-2xl font-bold text-yellow-700">${parseFloat(reporte.totales.descuentos).toLocaleString()}</p>
                  </div>
                  <div className="bg-white rounded-xl shadow p-4 border-l-4 border-purple-500">
                    <p className="text-xs text-gray-400 uppercase">IVA recaudado</p>
                    <p className="text-2xl font-bold text-purple-700">${parseFloat(reporte.totales.iva).toLocaleString()}</p>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-blue-800 text-white">
                      <tr>
                        <th className="px-4 py-3 text-left">Fecha</th>
                        <th className="px-4 py-3 text-center">Ventas</th>
                        <th className="px-4 py-3 text-right">Subtotal</th>
                        <th className="px-4 py-3 text-right">Descuentos</th>
                        <th className="px-4 py-3 text-right">IVA</th>
                        <th className="px-4 py-3 text-right">Total</th>
                        <th className="px-4 py-3 text-right">Efectivo</th>
                        <th className="px-4 py-3 text-right">Transferencia</th>
                        <th className="px-4 py-3 text-right">Crédito</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reporte.reporte.length === 0 ? (
                        <tr>
                          <td colSpan="9" className="text-center py-8 text-gray-400">
                            No hay ventas en este período
                          </td>
                        </tr>
                      ) : (
                        reporte.reporte.map((r, i) => (
                          <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                            <td className="px-4 py-3 font-medium">{formatFecha(r.fecha)}</td>
                            <td className="px-4 py-3 text-center text-blue-700 font-semibold">{r.total_ventas}</td>
                            <td className="px-4 py-3 text-right">${parseFloat(r.subtotal).toLocaleString()}</td>
                            <td className="px-4 py-3 text-right text-yellow-600">${parseFloat(r.descuentos).toLocaleString()}</td>
                            <td className="px-4 py-3 text-right text-purple-600">${parseFloat(r.iva).toLocaleString()}</td>
                            <td className="px-4 py-3 text-right font-bold text-green-700">${parseFloat(r.total).toLocaleString()}</td>
                            <td className="px-4 py-3 text-right">${parseFloat(r.efectivo).toLocaleString()}</td>
                            <td className="px-4 py-3 text-right">${parseFloat(r.transferencia).toLocaleString()}</td>
                            <td className="px-4 py-3 text-right">${parseFloat(r.credito).toLocaleString()}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* Reporte de Inventario */}
        {tipoReporte === 'inventario' && inventario && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white rounded-xl shadow p-4 border-l-4 border-blue-500">
                <p className="text-xs text-gray-400 uppercase">Total productos</p>
                <p className="text-2xl font-bold text-blue-700">{inventario.total_productos}</p>
              </div>
              <div className="bg-white rounded-xl shadow p-4 border-l-4 border-green-500">
                <p className="text-xs text-gray-400 uppercase">Valor inventario</p>
                <p className="text-2xl font-bold text-green-700">${parseFloat(inventario.valor_total_inventario).toLocaleString()}</p>
              </div>
              <div className="bg-white rounded-xl shadow p-4 border-l-4 border-red-500">
                <p className="text-xs text-gray-400 uppercase">Stock bajo</p>
                <p className="text-2xl font-bold text-red-700">{inventario.productos_stock_bajo}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow overflow-hidden">
              <table className="w-full">
                <thead className="bg-blue-800 text-white">
                  <tr>
                    <th className="px-4 py-3 text-left">Producto</th>
                    <th className="px-4 py-3 text-left">Categoría</th>
                    <th className="px-4 py-3 text-center">Tipo</th>
                    <th className="px-4 py-3 text-right">Stock</th>
                    <th className="px-4 py-3 text-right">Precio compra</th>
                    <th className="px-4 py-3 text-right">Precio venta</th>
                    <th className="px-4 py-3 text-right">Valor total</th>
                    <th className="px-4 py-3 text-center">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {inventario.inventario.map((p, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-4 py-3 font-medium">{p.nombre}</td>
                      <td className="px-4 py-3 text-gray-500">{p.categoria || '-'}</td>
                      <td className="px-4 py-3 text-center capitalize">{p.tipo}</td>
                      <td className="px-4 py-3 text-right font-semibold">{p.stock}</td>
                      <td className="px-4 py-3 text-right">${parseFloat(p.precio_compra).toLocaleString()}</td>
                      <td className="px-4 py-3 text-right">${parseFloat(p.precio_venta).toLocaleString()}</td>
                      <td className="px-4 py-3 text-right font-semibold text-green-700">${parseFloat(p.valor_inventario).toLocaleString()}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${p.estado_stock === 'STOCK BAJO' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {p.estado_stock}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Cierre de caja */}
        {tipoReporte === 'cierre' && cierre && (
          <div>
            <div className="bg-white rounded-xl shadow p-6 mb-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">
                🏧 Cierre de caja — {formatFecha(hoy)}
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <p className="text-xs text-gray-400 uppercase">Total ventas</p>
                  <p className="text-2xl font-bold text-blue-700">{cierre.total_ventas}</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <p className="text-xs text-gray-400 uppercase">Efectivo</p>
                  <p className="text-2xl font-bold text-green-700">${parseFloat(cierre.efectivo).toLocaleString()}</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <p className="text-xs text-gray-400 uppercase">Transferencia</p>
                  <p className="text-2xl font-bold text-blue-700">${parseFloat(cierre.transferencia).toLocaleString()}</p>
                </div>
                <div className="bg-yellow-50 rounded-lg p-4 text-center">
                  <p className="text-xs text-gray-400 uppercase">Crédito</p>
                  <p className="text-2xl font-bold text-yellow-700">${parseFloat(cierre.credito).toLocaleString()}</p>
                </div>
              </div>
              <div className="mt-4 p-4 bg-blue-800 rounded-lg text-white text-center">
                <p className="text-sm opacity-75">Total ingresos del día</p>
                <p className="text-3xl font-bold">${parseFloat(cierre.total_ingresos).toLocaleString()}</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}