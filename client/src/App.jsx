import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inventario from './pages/Inventario';
import Ventas from './pages/Ventas';
import Clientes from './pages/Clientes';
import Creditos from './pages/Creditos';
import Superadmin from './pages/Superadmin';
import Empleados from './pages/Empleados';
import Reportes from './pages/Reportes';
const RutaPrivada = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/" />;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<RutaPrivada><Dashboard /></RutaPrivada>} />
        <Route path="/inventario" element={<RutaPrivada><Inventario /></RutaPrivada>} />
        <Route path="/ventas" element={<RutaPrivada><Ventas /></RutaPrivada>} />
        <Route path="/clientes" element={<RutaPrivada><Clientes /></RutaPrivada>} />
        <Route path="/creditos" element={<RutaPrivada><Creditos /></RutaPrivada>} />
        <Route path="/superadmin" element={<RutaPrivada><Superadmin /></RutaPrivada>} />
        <Route path="/empleados" element={<RutaPrivada><Empleados /></RutaPrivada>} />
      <Route path="/reportes" element={<RutaPrivada><Reportes /></RutaPrivada>} /></Routes>
    </BrowserRouter>
  );
}