import { useState, useEffect } from 'react';
import API from '../api';
import Sidebar from '../components/Sidebar';

export default function Empleados() {
  const [empleados, setEmpleados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [form, setForm] = useState({
    nombre: '', email: '', password: '', rol: 'vendedor'
  });
  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

  useEffect(() => {
    if (!['admin', 'superadmin'].includes(usuario.rol)) {
      window.location.href = '/dashboard';
      return;
    }
    cargarEmpleados();
  }, []);

  const cargarEmpleados = async () => {
    try {
      const res = await API.get('/auth/negocios');
      const negocio = res.data.negocios.find(n => n.id === usuario.negocioId);
      if (negocio) setEmpleados([]);
    } catch (err) {
      console.error(err);
    } finally {
      setCargando(false);
    }
  };

  const crearEmpleado = async () => {
    if (!form.nombre || !form.email || !form.password) {
      setMensaje('❌ Nombre, email y contraseña son obligatorios');
      setTimeout(() => setMensaje(''), 3000);
      return;
    }
    try {
      await API.post('/auth/empleado', form);
      setMensaje('✅ Empleado creado exitosamente');
      setMostrarForm(false);
      setForm({ nombre: '', email: '', password: '', rol: 'vendedor' });
    } catch (err) {
      setMensaje('❌ Error: ' + (err.response?.data?.error || 'Error al crear empleado'));
    }
    setTimeout(() => setMensaje(''), 3000);
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="ml-64 flex-1 overflow-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">👥 Gestión de Empleados</h2>
          <button
            onClick={() => setMostrarForm(true)}
            className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg font-semibold"
          >
            + Nuevo empleado
          </button>
        </div>

        {mensaje && (
          <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800">
            {mensaje}
          </div>
        )}

        {mostrarForm && (
          <div className="bg-white rounded-xl shadow p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Nuevo Empleado</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input placeholder="Nombre completo *" value={form.nombre}
                onChange={(e) => setForm({...form, nombre: e.target.value})}
                className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <input placeholder="Email *" value={form.email}
                onChange={(e) => setForm({...form, email: e.target.value})}
                className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <input placeholder="Contraseña *" type="password" value={form.password}
                onChange={(e) => setForm({...form, password: e.target.value})}
                className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <select value={form.rol}
                onChange={(e) => setForm({...form, rol: e.target.value})}
                className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="vendedor">Vendedor</option>
                <option value="lectura">Solo lectura</option>
              </select>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={crearEmpleado}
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

        {/* Info de roles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-blue-500">
            <h3 className="font-bold text-gray-800 mb-2">👤 Rol: Vendedor</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>✅ Registrar ventas</li>
              <li>✅ Ver productos e inventario</li>
              <li>✅ Ver clientes</li>
              <li>❌ No puede ver reportes financieros</li>
              <li>❌ No puede crear productos</li>
              <li>❌ No puede gestionar empleados</li>
            </ul>
          </div>
          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-gray-400">
            <h3 className="font-bold text-gray-800 mb-2">👁️ Rol: Solo lectura</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>✅ Ver productos e inventario</li>
              <li>✅ Ver ventas y clientes</li>
              <li>✅ Ver reportes</li>
              <li>❌ No puede registrar ventas</li>
              <li>❌ No puede modificar nada</li>
            </ul>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">
            Empleados creados en esta sesión
          </h3>
          <p className="text-gray-500 text-sm">
            Los empleados creados pueden iniciar sesión con su email y contraseña. 
            Tendrán acceso solo a los módulos permitidos según su rol.
          </p>
        </div>
      </main>
    </div>
  );
}