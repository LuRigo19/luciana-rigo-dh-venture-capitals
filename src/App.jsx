import React, { useEffect, useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Register from './pages/Register';
import { PRODUCTS } from './data/products';

const API_URL = 'http://localhost:4000';

export default function App() {
  const [page, setPage] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [products, setProducts] = useState(PRODUCTS);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [apiError, setApiError] = useState('');
  const [lastOrder, setLastOrder] = useState(null);
  const [orderError, setOrderError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setLoadingProducts(true);
      setApiError('');
      try {
        const res = await fetch(`${API_URL}/api/products`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : PRODUCTS);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setProducts(PRODUCTS);
        setApiError('Mostrando catálogo local (no se pudo conectar al backend).');
      } finally {
        setLoadingProducts(false);
      }
    }

    loadProducts();
    return () => controller.abort();
  }, []);

  const handleAddToCart = (product, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + qty } : i));
      }
      return [...prev, { ...product, qty }];
    });
  };

  const handleUpdateQty = (id, nextQty) => {
    if (nextQty <= 0) {
      handleRemove(id);
      return;
    }
    setCart((prev) => prev.map((i) => (i.id === id ? { ...i, qty: nextQty } : i)));
  };

  const handleRemove = (id) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const handleCheckout = async (customerEmail = '') => {
    setOrderError('');
    try {
      const res = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cart, customerEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'No se pudo registrar el pedido');
      }
      setLastOrder(data);
      setCart([]);
      return data;
    } catch (err) {
      setOrderError(err.message || 'Error al enviar el pedido');
      return null;
    }
  };

  const totalItems = cart.reduce((acc, i) => acc + i.qty, 0);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header
        cartCount={totalItems}
        onNavigate={setPage}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <main className="flex-1">
        {page === 'home' && (
          <>
            {apiError && (
              <div className="max-w-6xl mx-auto px-4 pt-4 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded">
                {apiError}
              </div>
            )}
            <Home
              products={products}
              loading={loadingProducts}
              searchQuery={searchQuery}
              onViewDetail={(p) => {
                setSelectedProduct(p);
                setPage('detail');
              }}
              onAddToCart={handleAddToCart}
            />
          </>
        )}
        {page === 'detail' && (
          <ProductDetail
            product={selectedProduct}
            onBack={() => setPage('home')}
            onAddToCart={handleAddToCart}
          />
        )}
        {page === 'cart' && (
          <Cart
            items={cart}
            onUpdateQty={handleUpdateQty}
            onRemove={handleRemove}
            onNavigate={setPage}
            onCheckout={handleCheckout}
            lastOrder={lastOrder}
            orderError={orderError}
          />
        )}
        {page === 'login' && <Login onNavigate={setPage} />}
        {page === 'register' && <Register onNavigate={setPage} />}
      </main>
      <Footer />
    </div>
  );
}
