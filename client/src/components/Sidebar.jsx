import { useLocation } from 'react-router-dom';

export default function Sidebar() {
  const location = useLocation();
  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

  const cerrarSesion = () => {
    localStorage.clear();
    window.location.href = '/';
  };

  const esActivo = (path) =>
    location.pathname === path
      ? 'bg-blue-600 text-white'
      : 'text-blue-200 hover:bg-blue-800 hover:text-white';

  const esAdmin = ['admin', 'superadmin'].includes(usuario.rol);
  const esSuperadmin = usuario.rol === 'superadmin';

  return (
    <aside className="w-64 bg-blue-900 text-white flex flex-col fixed h-full z-10">
      <div className="p-6 border-b border-blue-700">
        <h1 className="text-2xl font-bold">ImpulsaProd</h1>
        <p className="text-blue-300 text-sm mt-1">v2.0</p>
      </div>

      <div className="p-4 border-b border-blue-700">
        <div className="bg-blue-800 rounded-lg p-3">
          <p className="font-semibold text-sm">{usuario.nombre}</p>
          <p className="text-blue-300 text-xs capitalize">{usuario.rol}</p>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        <a href="/dashboard" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition font-medium ${esActivo('/dashboard')}`}>
          <span>📊</span><span>Dashboard</span>
        </a>
        <a href="/inventario" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition font-medium ${esActivo('/inventario')}`}>
          <span>📦</span><span>Inventario</span>
        </a>
        <a href="/ventas" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition font-medium ${esActivo('/ventas')}`}>
          <span>💰</span><span>Ventas</span>
        </a>
        <a href="/clientes" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition font-medium ${esActivo('/clientes')}`}>
          <span>👥</span><span>Clientes</span>
        </a>
        <a href="/creditos" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition font-medium ${esActivo('/creditos')}`}>
          <span>💳</span><span>Créditos</span>
        </a>

        {/* Solo admin y superadmin */}
        {esAdmin && (
          <>
            <a href="/reportes" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition font-medium ${esActivo('/reportes')}`}>
              <span>📈</span><span>Reportes</span>
            </a>
            <a href="/empleados" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition font-medium ${esActivo('/empleados')}`}>
              <span>👤</span><span>Empleados</span>
            </a>
          </>
        )}

        {/* Solo superadmin */}
        {esSuperadmin && (
          <a href="/superadmin" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition font-medium ${esActivo('/superadmin')}`}>
            <span>👑</span><span>Panel Admin</span>
          </a>
        )}
      </nav>

      <div className="p-4 border-t border-blue-700">
        <button
          onClick={cerrarSesion}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-300 hover:bg-red-900 hover:text-white transition font-medium"
        >
          <span>🚪</span><span>Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
}