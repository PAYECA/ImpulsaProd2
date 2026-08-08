import { useState, useEffect } from 'react';
import API from '../api';

export default function Superadmin() {
  const [negocios, setNegocios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState('');
  const [mostrarForm, setMostrarForm] = useState(false);
  const [form, setForm] = useState({
    nombreNegocio: '', nit: '', nombre: '', email: '', password: '', plan: 'gratis'
  });
  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

  useEffect(() => {
    if (usuario.rol !== 'superadmin') {
      window.location.href = '/dashboard';
      return;
    }
    cargarNegocios();
  }, []);

  const cargarNegocios = async () => {
    try {
      const res = await API.get('/auth/negocios');
      setNegocios(res.data.negocios);
    } catch (err) {
      setMensaje('❌ Error al cargar negocios');
    } finally {
      setCargando(false);
    }
  };

  const crearNegocio = async () => {
    if (!form.nombreNegocio || !form.nombre || !form.email || !form.password) {
      setMensaje('❌ Todos los campos marcados con * son obligatorios');
      setTimeout(() => setMensaje(''), 3000);
      return;
    }
    try {
      await API.post('/auth/registro', form);
      setMensaje('✅ Negocio creado exitosamente');
      setMostrarForm(false);
      setForm({ nombreNegocio: '', nit: '', nombre: '', email: '', password: '', plan: 'gratis' });
      cargarNegocios();
    } catch (err) {
      setMensaje('❌ Error: ' + (err.response?.data?.error || 'Error al crear negocio'));
    }
    setTimeout(() => setMensaje(''), 3000);
  };

  const cerrarSesion = () => {
    localStorage.clear();
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <nav className="bg-gray-800 px-6 py-4 flex justify-between items-center shadow-lg">
        <div>
          <h1 className="text-2xl font-bold">🚀 ImpulsaProd</h1>
          <p className="text-gray-400 text-sm">Panel Superadmin</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-gray-300">👑 {usuario.nombre}</span>
          <button onClick={cerrarSesion} className="bg-red-700 hover:bg-red-600 px-4 py-2 rounded-lg text-sm">
            Cerrar sesión
          </button>
        </div>
      </nav>

      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">📊 Todos los negocios registrados</h2>
          <button onClick={() => setMostrarForm(true)}
            className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg font-semibold">
            + Nuevo negocio
          </button>
        </div>

        {mensaje && (
          <div className="mb-4 p-3 rounded-lg bg-red-900 border border-red-700 text-red-200">
            {mensaje}
          </div>
        )}

        {mostrarForm && (
          <div className="bg-gray-800 rounded-xl p-6 mb-6">
            <h3 className="text-lg font-bold mb-4">Crear nuevo negocio</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input placeholder="Nombre del negocio *" value={form.nombreNegocio}
                onChange={(e) => setForm({...form, nombreNegocio: e.target.value})}
                className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" />
              <input placeholder="NIT (opcional)" value={form.nit}
                onChange={(e) => setForm({...form, nit: e.target.value})}
                className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" />
              <input placeholder="Nombre del administrador *" value={form.nombre}
                onChange={(e) => setForm({...form, nombre: e.target.value})}
                className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" />
              <input placeholder="Email del administrador *" value={form.email}
                onChange={(e) => setForm({...form, email: e.target.value})}
                className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" />
              <input placeholder="Contraseña *" type="password" value={form.password}
                onChange={(e) => setForm({...form, password: e.target.value})}
                className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" />
              <select value={form.plan}
                onChange={(e) => setForm({...form, plan: e.target.value})}
                className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white">
                <option value="gratis">Plan Gratis</option>
                <option value="emprendedor">Plan Emprendedor</option>
                <option value="pro">Plan Pro</option>
              </select>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={crearNegocio}
                className="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded-lg font-semibold">
                Crear negocio
              </button>
              <button onClick={() => setMostrarForm(false)}
                className="bg-gray-600 hover:bg-gray-500 text-white px-6 py-2 rounded-lg font-semibold">
                Cancelar
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gray-800 rounded-xl p-6 border-l-4 border-blue-500">
            <p className="text-gray-400 text-sm">Total negocios</p>
            <p className="text-4xl font-bold text-blue-400">{negocios.length}</p>
          </div>
          <div className="bg-gray-800 rounded-xl p-6 border-l-4 border-green-500">
            <p className="text-gray-400 text-sm">Ingresos totales plataforma</p>
            <p className="text-4xl font-bold text-green-400">
              ${negocios.reduce((acc, n) => acc + parseFloat(n.ingresos_totales || 0), 0).toLocaleString()}
            </p>
          </div>
          <div className="bg-gray-800 rounded-xl p-6 border-l-4 border-yellow-500">
            <p className="text-gray-400 text-sm">Total usuarios</p>
            <p className="text-4xl font-bold text-yellow-400">
              {negocios.reduce((acc, n) => acc + parseInt(n.total_usuarios || 0), 0)}
            </p>
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl shadow overflow-hidden">
          {cargando ? (
            <p className="text-center py-8 text-gray-400">Cargando negocios...</p>
          ) : negocios.length === 0 ? (
            <p className="text-center py-8 text-gray-400">No hay negocios registrados</p>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-700">
                <tr>
                  <th className="px-4 py-3 text-left text-gray-300">Negocio</th>
                  <th className="px-4 py-3 text-left text-gray-300">NIT</th>
                  <th className="px-4 py-3 text-center text-gray-300">Plan</th>
                  <th className="px-4 py-3 text-center text-gray-300">Usuarios</th>
                  <th className="px-4 py-3 text-right text-gray-300">Ventas</th>
                  <th className="px-4 py-3 text-right text-gray-300">Ingresos</th>
                  <th className="px-4 py-3 text-center text-gray-300">Registro</th>
                </tr>
              </thead>
              <tbody>
                {negocios.map((n, i) => (
                  <tr key={n.id} className={i % 2 === 0 ? 'bg-gray-800' : 'bg-gray-750'}>
                    <td className="px-4 py-3 font-medium">{n.nombre}</td>
                    <td className="px-4 py-3 text-gray-400">{n.nit || '-'}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        n.plan === 'pro' ? 'bg-purple-900 text-purple-300' :
                        n.plan === 'emprendedor' ? 'bg-blue-900 text-blue-300' :
                        'bg-gray-700 text-gray-300'
                      }`}>
                        {n.plan}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-yellow-400 font-semibold">{n.total_usuarios}</td>
                    <td className="px-4 py-3 text-right text-blue-400 font-semibold">{n.total_ventas}</td>
                    <td className="px-4 py-3 text-right text-green-400 font-semibold">
                      ${parseFloat(n.ingresos_totales || 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center text-gray-400 text-sm">
                      {new Date(n.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}