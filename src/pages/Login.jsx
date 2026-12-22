import React, { useState } from 'react';

export default function Login({ onNavigate }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Sesión iniciada para ${email}`);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border p-6 space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Iniciar sesión</h1>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Correo electrónico"
          className="w-full border rounded-lg px-3 py-2"
        />
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Contraseña"
          className="w-full border rounded-lg px-3 py-2"
        />
        <button
          type="submit"
          className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-lg"
        >
          Ingresar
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
