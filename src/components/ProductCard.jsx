import React, { useEffect, useRef, useState } from 'react';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80';

function getCategoryLabel(category) {
  if (!category) return 'Sin categoría';
  if (typeof category === 'string') return category;
  return category.name ?? 'Sin categoría';
}

export default function ProductCard({ product, onViewDetail, onAddToCart }) {
  const [added, setAdded] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  if (!product) return null;

  const hasStockInfo = product.stock !== undefined && product.stock !== null;
  const isOutOfStock = hasStockInfo && Number(product.stock) <= 0;
  const categoryLabel = getCategoryLabel(product.category);
  const imageSrc = product.imageUrl || product.image_url || product.image || FALLBACK_IMAGE;


  const handleAdd = () => {
    if (isOutOfStock) return;
    onAddToCart(product, 1);
    setAdded(true);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setAdded(false);
    }, 1500);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col justify-between">
      <div>
        <img
          src={imageSrc}
          alt={product.name}
          className="w-full h-40 object-cover rounded-lg bg-slate-100"
        />
        <span className="inline-block mt-3 text-xs font-semibold text-orange-600 bg-orange-50 px-2 py-0.5 rounded">
          {categoryLabel}
        </span>
        <h3 className="font-bold text-slate-800 mt-1.5">{product.name}</h3>
        <p className="text-slate-900 font-bold text-lg mt-1">
          ${Number(product.price || 0).toLocaleString('es-AR')}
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
          disabled={isOutOfStock}
          onClick={handleAdd}
          className="flex-1 bg-orange-500 text-white py-2 rounded-lg text-sm font-semibold hover:bg-orange-600 disabled:bg-slate-300 transition-colors"
        >
          {isOutOfStock ? 'Sin stock' : added ? '¡Agregado!' : 'Agregar'}
        </button>
      </div>
    </div>
  );
}
