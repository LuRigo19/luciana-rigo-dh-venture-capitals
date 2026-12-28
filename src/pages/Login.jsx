import React, { useState } from 'react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login({ onNavigate, onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      newErrors.email = 'Ingresá tu correo electrónico.';
    } else if (!EMAIL_REGEX.test(cleanEmail)) {
      newErrors.email = 'Ingresá un correo electrónico válido.';
    }

    if (!password) {
      newErrors.password = 'Ingresá tu contraseña.';
    } else if (password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
    if (formError) setFormError('');
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
    if (formError) setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccess('');

    if (!validate()) return;

    const cleanEmail = email.trim();
    setSubmitting(true);
    try {
      if (onLogin) {
        await onLogin({ email: cleanEmail, password });
      }
      setSuccess(`Sesión iniciada correctamente para ${cleanEmail}`);
      setPassword('');
    } catch (err) {
      setFormError(
        err?.message || 'No pudimos iniciar sesión. Revisá tus credenciales.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
      >
        <h1 className="text-2xl font-bold text-slate-900">Iniciar sesión</h1>

        <div className="space-y-1">
          <label htmlFor="loginEmail" className="block text-sm font-medium text-slate-700">
            Correo electrónico
          </label>
          <input
            id="loginEmail"
            type="email"
            value={email}
            onChange={handleEmailChange}
            placeholder="tu@email.com"
            autoComplete="email"
            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
              errors.email
                ? 'border-red-400 focus:ring-red-400'
                : 'border-slate-300 focus:ring-orange-500'
            }`}
          />
          {errors.email && (
            <p className="text-xs text-red-600">{errors.email}</p>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="loginPassword" className="block text-sm font-medium text-slate-700">
            Contraseña
          </label>
          <div className="relative">
            <input
              id="loginPassword"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={handlePasswordChange}
              placeholder="Mínimo 6 caracteres"
              autoComplete="current-password"
              className={`w-full border rounded-lg px-3 py-2 pr-20 text-sm focus:outline-none focus:ring-2 ${
                errors.password
                  ? 'border-red-400 focus:ring-red-400'
                  : 'border-slate-300 focus:ring-orange-500'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              {showPassword ? 'Ocultar' : 'Mostrar'}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-red-600">{errors.password}</p>
          )}
        </div>

        {formError && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-2.5">
            {formError}
          </p>
        )}

        {success && (
          <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5">
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors"
        >
          {submitting ? 'Ingresando...' : 'Ingresar'}
        </button>

        <p className="text-sm text-center text-slate-600">
          ¿No tenés cuenta?{' '}
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="text-orange-600 font-semibold hover:underline"
          >
            Registrate
          </button>
        </p>
      </form>
    </div>
  );
}
