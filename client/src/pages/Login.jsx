import { useState } from 'react';
import API from '../api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [codigo, setCodigo] = useState('');
  const [usuarioId, setUsuarioId] = useState(null);
  const [requiereOtp, setRequiereOtp] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Por favor completa todos los campos');
      return;
    }
    setCargando(true);
    setError('');
    try {
      const res = await API.post('/auth/login', { email, password });
      if (res.data.requiere_otp) {
        setUsuarioId(res.data.usuario_id);
        setRequiereOtp(true);
      } else {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('usuario', JSON.stringify(res.data.usuario));
        window.location.href = '/dashboard';
      }
    } catch (err) {
      setError('Credenciales incorrectas. Verifica tu email y contraseña.');
    } finally {
      setCargando(false);
    }
  };

  const handleVerificarOtp = async () => {
    if (!codigo) {
      setError('Ingresa el código de verificación');
      return;
    }
    setCargando(true);
    setError('');
    try {
      const res = await API.post('/auth/verificar-otp', {
        usuario_id: usuarioId,
        codigo
      });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('usuario', JSON.stringify(res.data.usuario));
      window.location.href = '/dashboard';
    } catch (err) {
      setError('Código incorrecto o expirado. Intenta de nuevo.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-blue-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-800">ImpulsaProd</h1>
          <p className="text-gray-500 mt-2">Sistema de Gestión para Emprendedores</p>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {!requiereOtp ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Correo electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              />
            </div>
            <button
              onClick={handleLogin}
              disabled={cargando}
              className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-3 rounded-lg transition duration-200 disabled:opacity-50"
            >
              {cargando ? 'Iniciando sesión...' : 'Iniciar sesión'}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
              <p className="text-blue-800 font-semibold">📧 Código enviado a tu correo</p>
              <p className="text-blue-600 text-sm mt-1">Revisa tu bandeja de entrada y spam</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Código de verificación
              </label>
              <input
                type="text"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="000000"
                maxLength={6}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-center text-2xl font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyDown={(e) => e.key === 'Enter' && handleVerificarOtp()}
              />
            </div>
            <button
              onClick={handleVerificarOtp}
              disabled={cargando}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition duration-200 disabled:opacity-50"
            >
              {cargando ? 'Verificando...' : '✅ Verificar código'}
            </button>
            <button
              onClick={() => { setRequiereOtp(false); setError(''); setCodigo(''); }}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-lg transition"
            >
              ← Volver al login
            </button>
          </div>
        )}

        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">¿Quieres usar ImpulsaProd en tu negocio?</p>
          <a href="mailto:canonpaula201@gmail.com"
            className="text-blue-600 hover:text-blue-800 text-sm font-semibold">
            Contáctanos para obtener acceso
          </a>
        </div>
      </div>
    </div>
  );
}