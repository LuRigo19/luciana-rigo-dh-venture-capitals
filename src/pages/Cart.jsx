import React from 'react';

export default function Cart({ items, onUpdateQty, onRemove, onNavigate }) {
  const subtotal = items.reduce((acc, item) => acc + item.price * item.qty, 0);
  const shipping = items.length > 0 ? 3500 : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Tu carrito de compras</h1>

      {items.length === 0 ? (
        <div className="bg-white rounded-xl border p-8 text-center space-y-3">
          <p className="text-slate-600">Todavía no agregaste productos.</p>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="bg-orange-500 text-white px-4 py-2 rounded-lg font-semibold"
          >
            Ir al catálogo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <h3 className="font-semibold text-slate-900">{item.name}</h3>
                  <p className="text-sm text-slate-500">
                    ${item.price.toLocaleString('es-AR')} c/u
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.id, item.qty - 1)}
                    className="px-2.5 py-1 border rounded"
                  >
                    -
                  </button>
                  <span className="px-2 font-medium">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.id, item.qty + 1)}
                    className="px-2.5 py-1 border rounded"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    className="ml-2 text-sm text-red-600 hover:underline"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border p-5 h-fit space-y-3">
            <h2 className="font-bold text-slate-900">Resumen</h2>
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span>${subtotal.toLocaleString('es-AR')}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Envío</span>
              <span>${shipping.toLocaleString('es-AR')}</span>
            </div>
            <div className="border-t pt-3 flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>${(subtotal + shipping).toLocaleString('es-AR')}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
