import { useState, useEffect } from 'react';
import API from '../api';
import Sidebar from '../components/Sidebar';

export default function Creditos() {
  const [creditos, setCreditos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState('');
  const [filtro, setFiltro] = useState('pendiente');
  const [pagoModal, setPagoModal] = useState(null);
  const [montoPago, setMontoPago] = useState('');
  const [metodoPago, setMetodoPago] = useState('efectivo');

  useEffect(() => {
    cargarCreditos();
  }, [filtro]);

  const cargarCreditos = async () => {
    setCargando(true);
    try {
      const res = await API.get(`/creditos?estado=${filtro}`);
      setCreditos(res.data.creditos);
    } catch (err) {
      console.error(err);
    } finally {
      setCargando(false);
    }
  };

  const handlePago = async () => {
    if (!montoPago || montoPago <= 0) {
      setMensaje('❌ Ingresa un monto válido');
      setTimeout(() => setMensaje(''), 3000);
      return;
    }
    try {
      await API.post(`/creditos/${pagoModal.id}/pago`, {
        monto: parseFloat(montoPago),
        metodo_pago: metodoPago
      });
      setMensaje('✅ Pago registrado exitosamente');
      setPagoModal(null);
      setMontoPago('');
      cargarCreditos();
    } catch (err) {
      setMensaje('❌ ' + (err.response?.data?.error || 'Error al registrar pago'));
    }
    setTimeout(() => setMensaje(''), 3000);
  };

  const formatFecha = (fecha) => {
    if (!fecha) return 'Sin fecha';
    return new Date(fecha).toLocaleDateString('es-CO', {
      day: '2-digit', month: '2-digit', year: 'numeric'
    });
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="ml-64 flex-1 overflow-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">💳 Créditos</h2>
          <div className="flex gap-2">
            <button onClick={() => setFiltro('pendiente')}
              className={`px-4 py-2 rounded-lg font-semibold text-sm ${filtro === 'pendiente' ? 'bg-blue-700 text-white' : 'bg-white text-gray-700 border'}`}>
              Pendientes
            </button>
            <button onClick={() => setFiltro('pagado')}
              className={`px-4 py-2 rounded-lg font-semibold text-sm ${filtro === 'pagado' ? 'bg-green-700 text-white' : 'bg-white text-gray-700 border'}`}>
              Pagados
            </button>
            <button onClick={() => setFiltro('vencido')}
              className={`px-4 py-2 rounded-lg font-semibold text-sm ${filtro === 'vencido' ? 'bg-red-700 text-white' : 'bg-white text-gray-700 border'}`}>
              Vencidos
            </button>
          </div>
        </div>

        {mensaje && (
          <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800">
            {mensaje}
          </div>
        )}

        {/* Modal de pago */}
        {pagoModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md">
              <h3 className="text-lg font-bold text-gray-800 mb-4">
                Registrar pago — {pagoModal.cliente}
              </h3>
              <p className="text-gray-600 mb-1">
                Saldo pendiente: <span className="font-bold text-red-600">
                  ${parseFloat(pagoModal.saldo_pendiente).toLocaleString()}
                </span>
              </p>
              <p className="text-gray-500 text-sm mb-4">
                Fecha límite: {formatFecha(pagoModal.fecha_limite)}
              </p>
              <input
                type="number"
                placeholder="Monto del pago"
                value={montoPago}
                onChange={(e) => setMontoPago(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={metodoPago}
                onChange={(e) => setMetodoPago(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="efectivo">Efectivo</option>
                <option value="transferencia">Transferencia</option>
              </select>
              <div className="flex gap-3">
                <button onClick={handlePago}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold">
                  Confirmar pago
                </button>
                <button onClick={() => setPagoModal(null)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg font-semibold">
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow overflow-hidden">
          {cargando ? (
            <p className="text-center py-8 text-gray-500">Cargando créditos...</p>
          ) : creditos.length === 0 ? (
            <p className="text-center py-8 text-gray-400">No hay créditos {filtro}s</p>
          ) : (
            <table className="w-full">
              <thead className="bg-blue-800 text-white">
                <tr>
                  <th className="px-4 py-3 text-left">Cliente</th>
                  <th className="px-4 py-3 text-left">Teléfono</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3 text-right">Saldo pendiente</th>
                  <th className="px-4 py-3 text-center">Fecha registro</th>
                  <th className="px-4 py-3 text-center">Fecha límite</th>
                  <th className="px-4 py-3 text-center">Estado</th>
                  <th className="px-4 py-3 text-center">Acción</th>
                </tr>
              </thead>
              <tbody>
                {creditos.map((c, i) => (
                  <tr key={c.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-4 py-3 font-medium">{c.cliente}</td>
                    <td className="px-4 py-3 text-gray-500">{c.telefono || '-'}</td>
                    <td className="px-4 py-3 text-right">${parseFloat(c.total).toLocaleString()}</td>
                    <td className="px-4 py-3 text-right font-bold text-red-600">
                      ${parseFloat(c.saldo_pendiente).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center text-gray-500 text-sm">
                      {formatFecha(c.created_at)}
                    </td>
                    <td className="px-4 py-3 text-center text-sm">
                      <span className={c.fecha_limite && new Date(c.fecha_limite) < new Date() && c.estado === 'pendiente' ? 'text-red-600 font-semibold' : 'text-gray-500'}>
                        {formatFecha(c.fecha_limite)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        c.estado === 'pagado' ? 'bg-green-100 text-green-700' :
                        c.estado === 'vencido' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {c.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {c.estado === 'pendiente' && (
                        <button onClick={() => setPagoModal(c)}
                          className="bg-green-100 hover:bg-green-200 text-green-700 px-3 py-1 rounded-lg text-sm font-semibold">
                          💵 Registrar pago
                        </button>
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