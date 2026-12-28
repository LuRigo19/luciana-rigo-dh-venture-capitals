import React, { useState } from 'react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register({ onNavigate, onRegister }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};
    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName) {
      newErrors.name = 'Ingresá tu nombre completo.';
    } else if (cleanName.length < 2) {
      newErrors.name = 'El nombre debe tener al menos 2 caracteres.';
    }

    if (!cleanEmail) {
      newErrors.email = 'Ingresá tu correo electrónico.';
    } else if (!EMAIL_REGEX.test(cleanEmail)) {
      newErrors.email = 'Ingresá un correo electrónico válido.';
    }

    if (!password) {
      newErrors.password = 'Ingresá una contraseña.';
    } else if (password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres.';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Confirmá tu contraseña.';
    } else if (confirmPassword !== password) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const clearError = (field) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (formError) setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccess('');

    if (!validate()) return;

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    setSubmitting(true);
    try {
      if (onRegister) {
        await onRegister({ name: cleanName, email: cleanEmail, password });
      }
      setSuccess(`Cuenta creada correctamente para ${cleanName}`);
      setName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setFormError(
        err?.message || 'No pudimos crear tu cuenta. Intentá nuevamente.'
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
        <h1 className="text-2xl font-bold text-slate-900">Crear cuenta</h1>

        <div className="space-y-1">
          <label htmlFor="registerName" className="block text-sm font-medium text-slate-700">
            Nombre completo
          </label>
          <input
            id="registerName"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearError('name');
            }}
            placeholder="Tu nombre y apellido"
            autoComplete="name"
            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
              errors.name
                ? 'border-red-400 focus:ring-red-400'
                : 'border-slate-300 focus:ring-orange-500'
            }`}
          />
          {errors.name && (
            <p className="text-xs text-red-600">{errors.name}</p>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="registerEmail" className="block text-sm font-medium text-slate-700">
            Correo electrónico
          </label>
          <input
            id="registerEmail"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearError('email');
            }}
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
          <label htmlFor="registerPassword" className="block text-sm font-medium text-slate-700">
            Contraseña
          </label>
          <div className="relative">
            <input
              id="registerPassword"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearError('password');
              }}
              placeholder="Mínimo 6 caracteres"
              autoComplete="new-password"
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

        <div className="space-y-1">
          <label htmlFor="registerConfirmPassword" className="block text-sm font-medium text-slate-700">
            Confirmar contraseña
          </label>
          <input
            id="registerConfirmPassword"
            type={showPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              clearError('confirmPassword');
            }}
            placeholder="Repetí tu contraseña"
            autoComplete="new-password"
            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
              errors.confirmPassword
                ? 'border-red-400 focus:ring-red-400'
                : 'border-slate-300 focus:ring-orange-500'
            }`}
          />
          {errors.confirmPassword && (
            <p className="text-xs text-red-600">{errors.confirmPassword}</p>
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
          {submitting ? 'Creando cuenta...' : 'Registrarme'}
        </button>

        <p className="text-sm text-center text-slate-600">
          ¿Ya tenés cuenta?{' '}
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="text-orange-600 font-semibold hover:underline"
          >
            Iniciá sesión
          </button>
        </p>
      </form>
    </div>
  );
}
