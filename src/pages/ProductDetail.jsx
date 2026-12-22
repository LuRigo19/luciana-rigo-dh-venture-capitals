import React, { useState } from 'react';

export default function ProductDetail({ product, onBack, onAddToCart }) {
  const [qty, setQty] = useState(1);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <p className="text-slate-600">No hay producto seleccionado.</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 bg-slate-900 text-white px-4 py-2 rounded-lg"
        >
          Volver al inicio
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <button
        type="button"
        onClick={onBack}
        className="text-sm text-slate-600 hover:text-slate-900 mb-6"
      >
        ← Volver al catálogo
      </button>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-72 object-cover rounded-xl bg-slate-100"
        />
        <div className="space-y-4">
          <p className="text-xs text-slate-500">SKU: {product.sku} · Stock: {product.stock}</p>
          <h1 className="text-2xl font-bold text-slate-900">{product.name}</h1>
          <p className="text-3xl font-bold text-orange-500">
            ${product.price.toLocaleString('es-AR')}
          </p>
          <p className="text-slate-600 text-sm leading-relaxed">{product.description}</p>

          <div className="flex items-center gap-3 pt-2">
            <input
              type="number"
              min={1}
              max={product.stock}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
              className="w-20 border border-slate-300 rounded-lg px-3 py-2 text-center"
            />
            <button
              type="button"
              onClick={() => onAddToCart(product, qty)}
              className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-lg"
            >
              Agregar al carrito
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
