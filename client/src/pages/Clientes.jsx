import { useState, useEffect } from 'react';
import API from '../api';
import Sidebar from '../components/Sidebar';

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [form, setForm] = useState({
    nombre: '', tipo_id: 'CC', numero_id: '',
    telefono: '', email: '', direccion: ''
  });

  useEffect(() => {
    cargarClientes();
  }, []);

  const cargarClientes = async () => {
    try {
      const res = await API.get('/clientes');
      setClientes(res.data.clientes);
    } catch (err) {
      console.error(err);
    } finally {
      setCargando(false);
    }
  };

  const handleGuardar = async () => {
    if (!form.nombre) {
      setMensaje('❌ El nombre es obligatorio');
      setTimeout(() => setMensaje(''), 3000);
      return;
    }
    try {
      await API.post('/clientes', form);
      setMensaje('✅ Cliente creado exitosamente');
      setMostrarForm(false);
      setForm({ nombre: '', tipo_id: 'CC', numero_id: '', telefono: '', email: '', direccion: '' });
      cargarClientes();
    } catch (err) {
      setMensaje('❌ Error al crear el cliente');
    }
    setTimeout(() => setMensaje(''), 3000);
  };

  const clientesFiltrados = clientes.filter(c =>
    c.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="ml-64 flex-1 overflow-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">👥 Clientes</h2>
          <button
            onClick={() => setMostrarForm(true)}
            className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg font-semibold"
          >
            + Nuevo cliente
          </button>
        </div>

        {mensaje && (
          <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800">
            {mensaje}
          </div>
        )}

        <input
          type="text"
          placeholder="Buscar cliente..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-4 py-3 mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {mostrarForm && (
          <div className="bg-white rounded-xl shadow p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Nuevo Cliente</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input placeholder="Nombre completo *" value={form.nombre}
                onChange={(e) => setForm({...form, nombre: e.target.value})}
                className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <select value={form.tipo_id}
                onChange={(e) => setForm({...form, tipo_id: e.target.value})}
                className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="CC">Cédula (CC)</option>
                <option value="CE">Cédula Extranjería (CE)</option>
                <option value="TI">Tarjeta Identidad (TI)</option>
                <option value="NIT">NIT</option>
                <option value="PPN">Pasaporte</option>
              </select>
              <input placeholder="Número de documento" value={form.numero_id}
                onChange={(e) => setForm({...form, numero_id: e.target.value})}
                className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <input placeholder="Teléfono" value={form.telefono}
                onChange={(e) => setForm({...form, telefono: e.target.value})}
                className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <input placeholder="Email" value={form.email}
                onChange={(e) => setForm({...form, email: e.target.value})}
                className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <input placeholder="Dirección" value={form.direccion}
                onChange={(e) => setForm({...form, direccion: e.target.value})}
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
            <p className="text-center py-8 text-gray-500">Cargando clientes...</p>
          ) : clientesFiltrados.length === 0 ? (
            <p className="text-center py-8 text-gray-400">No hay clientes registrados</p>
          ) : (
            <table className="w-full">
              <thead className="bg-blue-800 text-white">
                <tr>
                  <th className="px-4 py-3 text-left">Nombre</th>
                  <th className="px-4 py-3 text-left">Documento</th>
                  <th className="px-4 py-3 text-left">Teléfono</th>
                  <th className="px-4 py-3 text-left">Email</th>
                  <th className="px-4 py-3 text-right">Deuda total</th>
                  <th className="px-4 py-3 text-center">Créditos activos</th>
                </tr>
              </thead>
              <tbody>
                {clientesFiltrados.map((c, i) => (
                  <tr key={c.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-4 py-3 font-medium">{c.nombre}</td>
                    <td className="px-4 py-3 text-gray-500">{c.tipo_id} {c.numero_id || '-'}</td>
                    <td className="px-4 py-3">{c.telefono || '-'}</td>
                    <td className="px-4 py-3">{c.email || '-'}</td>
                    <td className="px-4 py-3 text-right font-semibold text-red-600">
                      ${parseFloat(c.deuda_total || 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {c.creditos_activos > 0 ? (
                        <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-xs font-semibold">
                          {c.creditos_activos} activos
                        </span>
                      ) : (
                        <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-semibold">
                          Al día
                        </span>
                      )}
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