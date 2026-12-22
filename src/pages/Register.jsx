import React, { useState } from 'react';

export default function Register({ onNavigate }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Cuenta creada para ${name}`);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border p-6 space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Crear cuenta</h1>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nombre completo"
          className="w-full border rounded-lg px-3 py-2"
        />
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
          Registrarme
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
