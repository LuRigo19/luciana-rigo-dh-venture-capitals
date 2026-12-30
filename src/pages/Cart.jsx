import React, { useState } from 'react';

export default function Cart({
  items = [],
  onUpdateQty,
  onRemove,
  onNavigate,
  onCheckout,
  lastOrder,
  orderError,
}) {
  const [customerEmail, setCustomerEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const subtotal = items.reduce(
    (acc, item) => acc + Number(item.price || 0) * Number(item.qty || 0),
    0
  );
  const shipping = items.length > 0 ? 3500 : 0;
  const total = subtotal + shipping;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = customerEmail.trim();
    if (!onCheckout || items.length === 0 || !cleanEmail) return;

    setSubmitting(true);
    try {
      const result = await onCheckout(cleanEmail);
      if (result) {
        setCustomerEmail('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Tu carrito de compras</h1>
        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className="text-sm font-medium text-orange-600 hover:underline"
        >
          Ver historial de pedidos
        </button>
      </div>

      {lastOrder && items.length === 0 && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 mb-6 space-y-3">
          <h2 className="text-lg font-bold text-emerald-900">¡Pedido confirmado!</h2>
          <p className="text-sm text-emerald-800">
            Número de orden:{' '}
            <span className="font-mono font-semibold">
              {lastOrder.orderId || lastOrder.id || 'Registrado'}
            </span>
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-lg text-sm font-semibold"
            >
              Ver en historial
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-900 px-4 py-2 rounded-lg text-sm font-semibold"
            >
              Seguir comprando
            </button>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        !lastOrder && (
          <div className="bg-white rounded-xl border p-8 text-center space-y-3">
            <p className="text-slate-600">Todavía no agregaste productos.</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-semibold"
              >
                Ir al catálogo
              </button>
              <button
                type="button"
                onClick={() => onNavigate('orders')}
                className="border border-slate-300 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg font-medium"
              >
                Ver pedidos
              </button>
            </div>
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            {items.map((item) => {
              const hasStockInfo = item.stock !== undefined && item.stock !== null;
              const atMaxStock = hasStockInfo && item.qty >= Number(item.stock);

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl border p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-semibold text-slate-900">{item.name}</h3>
                    <p className="text-sm text-slate-500">
                      ${Number(item.price || 0).toLocaleString('es-AR')} c/u
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={submitting || item.qty <= 1}
                      onClick={() => onUpdateQty(item.id, item.qty - 1)}
                      className="px-2.5 py-1 border rounded disabled:opacity-40"
                    >
                      -
                    </button>
                    <span className="px-2 font-medium">{item.qty}</span>
                    <button
                      type="button"
                      disabled={submitting || atMaxStock}
                      onClick={() => onUpdateQty(item.id, item.qty + 1)}
                      className="px-2.5 py-1 border rounded disabled:opacity-40"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => onRemove(item.id)}
                      className="ml-2 text-sm text-red-600 hover:underline disabled:opacity-40"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl border p-5 h-fit space-y-3"
          >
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
              <span>${total.toLocaleString('es-AR')}</span>
            </div>

            <div className="pt-2 space-y-1">
              <label
                htmlFor="customerEmail"
                className="block text-sm font-medium text-slate-700"
              >
                Email de contacto
              </label>
              <input
                id="customerEmail"
                type="email"
                required
                disabled={submitting}
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="tu@email.com"
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 disabled:bg-slate-100"
              />
            </div>

            {orderError && (
              <p
                role="alert"
                className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-2"
              >
                {orderError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white py-2.5 rounded-lg font-semibold transition"
            >
              {submitting ? 'Enviando pedido...' : 'Confirmar pedido'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
