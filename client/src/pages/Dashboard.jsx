import { useState, useEffect } from 'react';
import API from '../api';
import Sidebar from '../components/Sidebar';

export default function Dashboard() {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

  const hoy = new Date().toLocaleDateString('es-CO', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  const mesActual = new Date().toLocaleDateString('es-CO', {
    month: 'long', year: 'numeric'
  });

  useEffect(() => {
    cargarDashboard();
  }, []);

  const cargarDashboard = async () => {
    try {
      const res = await API.get('/reportes/dashboard');
      setDatos(res.data.dashboard);
    } catch (err) {
      console.error(err);
    } finally {
      setCargando(false);
    }
  };

  if (cargando) return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <p className="text-blue-700 text-xl font-semibold">Cargando dashboard...</p>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="ml-64 flex-1 overflow-auto p-6">

        {/* Encabezado con fecha */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">📊 Dashboard</h2>
            <p className="text-gray-500 text-sm capitalize">📅 {hoy}</p>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 text-right">
            <p className="text-xs text-gray-500">Período actual</p>
            <p className="text-blue-700 font-semibold capitalize">{mesActual}</p>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-blue-500">
            <p className="text-xs text-gray-400 uppercase mb-1">Ventas hoy</p>
            <p className="text-3xl font-bold text-blue-700">
              {datos?.ventasHoy?.total_ventas || 0}
            </p>
            <p className="text-sm text-gray-600 mt-1 font-semibold">
              ${parseFloat(datos?.ventasHoy?.ingresos || 0).toLocaleString()}
            </p>
            <p className="text-xs text-gray-400 mt-1 capitalize">📅 {hoy}</p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-green-500">
            <p className="text-xs text-gray-400 uppercase mb-1">Ventas del mes</p>
            <p className="text-3xl font-bold text-green-700">
              {datos?.ventasMes?.total_ventas || 0}
            </p>
            <p className="text-sm text-gray-600 mt-1 font-semibold">
              ${parseFloat(datos?.ventasMes?.ingresos || 0).toLocaleString()}
            </p>
            <p className="text-xs text-gray-400 mt-1 capitalize">📅 {mesActual}</p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-yellow-500">
            <p className="text-xs text-gray-400 uppercase mb-1">Stock bajo</p>
            <p className="text-3xl font-bold text-yellow-700">
              {datos?.stockBajo?.total || 0}
            </p>
            <p className="text-sm text-gray-600 mt-1">productos en alerta</p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-red-500">
            <p className="text-xs text-gray-400 uppercase mb-1">Créditos pendientes</p>
            <p className="text-3xl font-bold text-red-700">
              {datos?.creditosPendientes?.total || 0}
            </p>
            <p className="text-sm text-gray-600 mt-1 font-semibold">
              ${parseFloat(datos?.creditosPendientes?.monto || 0).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Ventas últimos 7 días */}
        {datos?.ventasSemana?.length > 0 && (
          <div className="bg-white rounded-xl shadow p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              📈 Ventas últimos 7 días
            </h3>
            <div className="space-y-2">
              {datos.ventasSemana.map((v, i) => (
                <div key={i} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm font-medium text-gray-700">
                    📅 {new Date(v.fecha).toLocaleDateString('es-CO', {
                      weekday: 'long', day: '2-digit', month: '2-digit'
                    })}
                  </p>
                  <div className="text-right">
                    <p className="text-sm font-bold text-green-700">
                      ${parseFloat(v.ingresos).toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-400">{v.total_ventas} ventas</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top productos */}
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">
            🏆 Top productos del mes
            <span className="text-sm text-gray-400 font-normal ml-2 capitalize">({mesActual})</span>
          </h3>
          {datos?.topProductos?.length > 0 ? (
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-500 border-b">
                  <th className="pb-2">#</th>
                  <th className="pb-2">Producto</th>
                  <th className="pb-2">Unidades vendidas</th>
                  <th className="pb-2">Ingresos</th>
                </tr>
              </thead>
              <tbody>
                {datos.topProductos.map((p, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-3 text-gray-400 font-bold">{i + 1}</td>
                    <td className="py-3 font-medium">{p.nombre}</td>
                    <td className="py-3 text-blue-700 font-semibold">{p.total_vendido}</td>
                    <td className="py-3 text-green-700 font-semibold">
                      ${parseFloat(p.total_ingresos).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-gray-400 text-center py-4">No hay ventas registradas este mes</p>
          )}
        </div>
      </main>
    </div>
  );
}