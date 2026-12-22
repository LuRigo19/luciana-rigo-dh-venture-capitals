import React from 'react';

export default function ProductCard({ product, onViewDetail, onAddToCart }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col justify-between">
      <div>
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-40 object-cover rounded-lg bg-slate-100"
        />
        <span className="inline-block mt-3 text-xs font-semibold text-orange-600 bg-orange-50 px-2 py-0.5 rounded">
          {product.category}
        </span>
        <h3 className="font-bold text-slate-800 mt-1.5">{product.name}</h3>
        <p className="text-slate-900 font-bold text-lg mt-1">
          ${product.price.toLocaleString('es-AR')}
        </p>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => onViewDetail(product)}
          className="flex-1 border border-slate-300 text-slate-700 py-2 rounded-lg text-sm font-medium hover:bg-slate-50"
        >
          Ver detalle
        </button>
        <button
          type="button"
          onClick={() => onAddToCart(product, 1)}
          className="flex-1 bg-orange-500 text-white py-2 rounded-lg text-sm font-semibold hover:bg-orange-600"
        >
          Agregar
        </button>
      </div>
    </div>
  );
}
