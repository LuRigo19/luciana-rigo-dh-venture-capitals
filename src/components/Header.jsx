import React from 'react';
import { ShoppingCart, Package, LogOut, User, ClipboardList } from 'lucide-react';

export default function Header({
  cartCount,
  onNavigate,
  searchQuery,
  onSearchChange,
  user,
  onLogout,
  currentPage = 'home',
}) {
  return (
    <header className="bg-slate-900 text-white sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 text-left"
        >
          <span className="bg-orange-500 p-2 rounded-lg">
            <Package className="w-5 h-5 text-white" />
          </span>
          <div>
            <span className="font-bold tracking-tight block leading-none">DH Venture</span>
            <span className="text-[11px] text-slate-300 tracking-widest">CAPITALS</span>
          </div>
        </button>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar productos o SKU..."
          className="w-full sm:w-72 px-3 py-1.5 rounded-lg text-slate-900 text-sm outline-none"
        />

        <nav className="flex items-center gap-2 text-sm">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`px-3 py-1.5 rounded-lg ${
              currentPage === 'home' ? 'bg-slate-800 text-orange-400 font-medium' : 'hover:bg-slate-800'
            }`}
          >
            Inicio
          </button>

          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${
              currentPage === 'orders'
                ? 'bg-slate-800 text-orange-400 font-medium'
                : 'hover:bg-slate-800'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>Pedidos</span>
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 text-xs">
                <User className="w-3.5 h-3.5 text-orange-400" />
                {user.name || user.email}
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-slate-800 text-slate-200"
                title="Cerrar sesión"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className={`px-3 py-1.5 rounded-lg ${
                currentPage === 'login'
                  ? 'bg-slate-800 text-orange-400 font-medium'
                  : 'hover:bg-slate-800'
              }`}
            >
              Ingresar
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('cart')}
            className="flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 px-3 py-1.5 rounded-lg font-semibold"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>{cartCount}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
