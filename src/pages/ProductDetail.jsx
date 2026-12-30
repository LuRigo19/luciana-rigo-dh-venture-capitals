import React, { useEffect, useState } from 'react';

export default function ProductDetail({ product, onBack, onAddToCart }) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const maxStock = Math.max(0, Number(product?.stock) || 0);
  const isOutOfStock = maxStock <= 0;
  const imageSrc = product?.image_url || product?.image || '';

  useEffect(() => {
    setQty(1);
    setAdded(false);
  }, [product?.sku, product?.id]);

  useEffect(() => {
    if (!isOutOfStock && qty > maxStock) {
      setQty(maxStock);
    }
  }, [maxStock, isOutOfStock, qty]);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 2000);
    return () => clearTimeout(timer);
  }, [added]);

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

  const handleQtyChange = (e) => {
    const parsed = Number(e.target.value);
    const clamped = Number.isNaN(parsed)
      ? 1
      : Math.max(1, Math.min(maxStock || 1, parsed));
    setQty(clamped);
  };

  const handleAdd = () => {
    if (isOutOfStock) return;
    onAddToCart(product, Math.max(1, Math.min(maxStock, qty)));
    setAdded(true);
  };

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
          src={imageSrc}
          alt={product.name}
          className="w-full h-72 object-cover rounded-xl bg-slate-100"
        />

        <div className="space-y-4">
          <p className="text-xs text-slate-500">
            SKU: {product.sku} · Stock: {maxStock}
          </p>
          <h1 className="text-2xl font-bold text-slate-900">{product.name}</h1>
          <p className="text-3xl font-bold text-orange-500">
            ${Number(product.price || 0).toLocaleString('es-AR')}
          </p>
          <p className="text-slate-600 text-sm leading-relaxed">
            {product.description}
          </p>

          <div className="flex items-center gap-3 pt-2">
            <input
              type="number"
              min={1}
              max={maxStock}
              value={isOutOfStock ? 0 : qty}
              disabled={isOutOfStock}
              onChange={handleQtyChange}
              className="w-20 border border-slate-300 rounded-lg px-3 py-2 text-center disabled:bg-slate-100 disabled:text-slate-400"
            />
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAdd}
              className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 text-white font-semibold py-2.5 rounded-lg transition-colors"
            >
              {isOutOfStock
                ? 'Sin stock'
                : added
                ? '¡Agregado al carrito!'
                : 'Agregar al carrito'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
