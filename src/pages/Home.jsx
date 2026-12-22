import React, { useState } from 'react';
import ProductCard from '../components/ProductCard';

export default function Home({ products, searchQuery, onViewDetail, onAddToCart }) {
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const categories = ['Todos', 'Embalaje', 'Insumos'];

  const filtered = products.filter((p) => {
    const matchCategory = selectedCategory === 'Todos' || p.category === selectedCategory;
    const q = (searchQuery || '').toLowerCase();
    const matchQuery =
      p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    return matchCategory && matchQuery;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <section className="bg-slate-900 text-white rounded-2xl p-8">
        <span className="text-xs uppercase tracking-wider bg-orange-500/20 text-orange-300 px-3 py-1 rounded-full">
          Logística B2B y E-Commerce
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold mt-4">
          Soluciones logísticas <span className="text-orange-400">a tu alcance</span>
        </h1>
        <p className="text-slate-300 mt-2 max-w-xl">
          Envíos rápidos, embalaje profesional y seguimiento 24/7 para tu operación.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900">Productos destacados</h2>
          <div className="flex gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-300 text-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onViewDetail={onViewDetail}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
