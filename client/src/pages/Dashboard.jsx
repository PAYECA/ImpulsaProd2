import { useState, useEffect } from 'react';
import API from '../api';
import Sidebar from '../components/Sidebar';

export default function Dashboard() {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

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
        <h2 className="text-2xl font-bold text-gray-800 mb-6">📊 Dashboard</h2>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-blue-500">
            <p className="text-sm text-gray-500">Ventas hoy</p>
            <p className="text-3xl font-bold text-blue-700">
              {datos?.ventasHoy?.total_ventas || 0}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              ${parseFloat(datos?.ventasHoy?.ingresos || 0).toLocaleString()}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-green-500">
            <p className="text-sm text-gray-500">Ventas del mes</p>
            <p className="text-3xl font-bold text-green-700">
              {datos?.ventasMes?.total_ventas || 0}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              ${parseFloat(datos?.ventasMes?.ingresos || 0).toLocaleString()}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-yellow-500">
            <p className="text-sm text-gray-500">Stock bajo</p>
            <p className="text-3xl font-bold text-yellow-700">
              {datos?.stockBajo?.total || 0}
            </p>
            <p className="text-sm text-gray-600 mt-1">productos</p>
          </div>

          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-red-500">
            <p className="text-sm text-gray-500">Créditos pendientes</p>
            <p className="text-3xl font-bold text-red-700">
              {datos?.creditosPendientes?.total || 0}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              ${parseFloat(datos?.creditosPendientes?.monto || 0).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Top productos */}
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">
            🏆 Top productos del mes
          </h3>
          {datos?.topProductos?.length > 0 ? (
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-500 border-b">
                  <th className="pb-2">Producto</th>
                  <th className="pb-2">Unidades vendidas</th>
                  <th className="pb-2">Ingresos</th>
                </tr>
              </thead>
              <tbody>
                {datos.topProductos.map((p, i) => (
                  <tr key={i} className="border-b last:border-0">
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