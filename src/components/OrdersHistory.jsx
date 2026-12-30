import React from 'react';

export default function OrdersHistory({ orders = [], loading = false, error = '' }) {
  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 text-sm text-slate-600">
        Cargando historial de pedidos...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-sm text-red-700">
        {error}
      </div>
    );
  }

  if (!orders.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 text-sm text-slate-600">
        Todavía no hay pedidos registrados.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <article
          key={order.id}
          className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-semibold text-slate-900">{order.orderCode}</p>
              <p className="text-xs text-slate-500">
                {order.user?.email || 'Invitado'} · Estado: {order.status}
              </p>
            </div>
            <p className="font-semibold text-slate-900">
              ${Number(order.totalAmount || 0).toLocaleString('es-AR')}
            </p>
          </div>

          {Array.isArray(order.items) && order.items.length > 0 && (
            <ul className="mt-3 pt-3 border-t border-slate-100 text-sm text-slate-700 space-y-1">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-2">
                  <span>
                    {item.product?.name || `Producto #${item.productId}`} × {item.quantity}
                  </span>
                  <span className="text-slate-500">
                    ${Number(item.unitPrice || 0).toLocaleString('es-AR')} c/u
                  </span>
                </li>
              ))}
            </ul>
          )}
        </article>
      ))}
    </div>
  );
}
