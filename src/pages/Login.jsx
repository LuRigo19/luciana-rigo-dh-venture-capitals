import React, { useState } from 'react';
import { resetPassword } from '../services/authApi';

export default function Login({ onNavigate, onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Estado para recuperación de contraseña
  const [isResetting, setIsResetting] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetMsg, setResetMsg] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes('@') || password.length < 6) {
      setError('Ingresá un correo válido y tu contraseña (mínimo 6 caracteres).');
      return;
    }

    setLoading(true);
    try {
      await onLogin({ email: cleanEmail, password });
      onNavigate('home');
    } catch (err) {
      setError(err?.message || 'No se pudo iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setResetMsg('');
    setResetError('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes('@') || newPassword.length < 6) {
      setResetError('Ingresá un correo válido y una nueva contraseña de al menos 6 caracteres.');
      return;
    }

    setResetLoading(true);
    try {
      const data = await resetPassword({ email: cleanEmail, newPassword });
      setResetMsg(data?.message || 'Contraseña actualizada con éxito. Ya podés iniciar sesión.');
      setPassword('');
      setNewPassword('');
    } catch (err) {
      setResetError(err?.message || 'Error al restablecer la contraseña.');
    } finally {
      setResetLoading(false);
    }
  };

  const toggleResetMode = () => {
    setIsResetting((prev) => !prev);
    setError('');
    setResetMsg('');
    setResetError('');
  };

  return (
    <section className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900 text-center mb-6">
          {isResetting ? 'Recuperar contraseña' : 'Iniciar sesión'}
        </h1>

        {!isResetting ? (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Correo electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                maxLength={120}
                placeholder="nombre@correo.com"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Contraseña
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  maxLength={128}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 pr-16 text-sm outline-none focus:border-orange-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-slate-800"
                >
                  {showPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition"
            >
              {loading ? 'Ingresando...' : 'Ingresar'}
            </button>

            <button
              type="button"
              onClick={toggleResetMode}
              className="text-xs text-orange-600 hover:underline pt-1 block mx-auto"
            >
              ¿Olvidaste tu contraseña?
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetSubmit} className="space-y-4" noValidate>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Correo electrónico de tu cuenta
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (resetError) setResetError('');
                }}
                maxLength={120}
                placeholder="nombre@correo.com"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Nueva contraseña
              </label>
              <div className="relative">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (resetError) setResetError('');
                  }}
                  maxLength={128}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 pr-16 text-sm outline-none focus:border-orange-500"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-slate-800"
                >
                  {showNewPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            {resetError && (
              <p
                role="alert"
                className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
              >
                {resetError}
              </p>
            )}

            {resetMsg && (
              <div className="text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 space-y-2">
                <p>{resetMsg}</p>
                <button
                  type="button"
                  onClick={toggleResetMode}
                  className="text-xs font-semibold text-emerald-900 underline"
                >
                  Ir a iniciar sesión
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={resetLoading}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition"
            >
              {resetLoading ? 'Actualizando...' : 'Guardar nueva contraseña'}
            </button>

            <button
              type="button"
              onClick={toggleResetMode}
              className="text-xs text-slate-600 hover:underline pt-1 block mx-auto"
            >
              Volver a iniciar sesión
            </button>
          </form>
        )}

        <p className="text-sm text-slate-600 text-center mt-5">
          ¿No tenés cuenta?{' '}
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="text-orange-600 font-semibold hover:underline"
          >
            Registrate
          </button>
        </p>
      </div>
    </section>
  );
}
