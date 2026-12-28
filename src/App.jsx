import React, { useEffect, useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Register from './pages/Register';
import { PRODUCTS } from './data/products';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

async function parseJsonSafe(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export default function App() {
  const [page, setPage] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [user, setUser] = useState(null);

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

  const handleNavigate = (nextPage) => {
    setOrderError('');
    setPage(nextPage);
  };

  const handleAddToCart = (product, qty = 1) => {
    setOrderError('');
    const hasStock = product.stock !== undefined && product.stock !== null;
    const maxStock = hasStock ? Math.max(0, Number(product.stock) || 0) : Infinity;
    if (maxStock <= 0) return;

    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        const nextQty = Math.min(maxStock, existing.qty + qty);
        return prev.map((i) => (i.id === product.id ? { ...i, qty: nextQty } : i));
      }
      return [...prev, { ...product, qty: Math.min(maxStock, qty) }];
    });
  };

  const handleUpdateQty = (id, nextQty) => {
    setOrderError('');
    if (nextQty <= 0) {
      handleRemove(id);
      return;
    }
    setCart((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i;
        const hasStock = i.stock !== undefined && i.stock !== null;
        const maxStock = hasStock ? Math.max(0, Number(i.stock) || 0) : Infinity;
        return { ...i, qty: Math.min(maxStock, nextQty) };
      })
    );
  };

  const handleRemove = (id) => {
    setOrderError('');
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const handleCheckout = async (customerEmail = '') => {
    setOrderError('');
    try {
      const res = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((i) => ({
            id: i.id,
            sku: i.sku,
            name: i.name,
            price: i.price,
            qty: i.qty,
          })),
          customerEmail,
        }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error(data?.error || `No se pudo registrar el pedido (HTTP ${res.status})`);
      }
      const orderPayload = data || { orderId: `ORD-${Date.now()}` };
      setLastOrder(orderPayload);
      setCart([]);
      return orderPayload;
    } catch (err) {
      const message = err?.message || 'Error al enviar el pedido';
      setOrderError(message);
      return null;
    }
  };

  const handleLogin = async (credentials) => {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    const data = await parseJsonSafe(res);
    if (!res.ok) {
      throw new Error(data?.error || 'Credenciales inválidas.');
    }
    setUser(data?.user || { email: credentials.email });
    return data;
  };

  const handleRegister = async (payload) => {
    const res = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await parseJsonSafe(res);
    if (!res.ok) {
      throw new Error(data?.error || 'No se pudo completar el registro.');
    }
    setUser(data?.user || { name: payload.name, email: payload.email });
    return data;
  };

  const handleLogout = () => {
    setUser(null);
    handleNavigate('home');
  };

  const totalItems = cart.reduce((acc, i) => acc + i.qty, 0);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header
        cartCount={totalItems}
        onNavigate={handleNavigate}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        user={user}
        onLogout={handleLogout}
      />
      <main className="flex-1">
        {page === 'home' && (
          <>
            {apiError && (
              <div className="max-w-6xl mx-auto px-4 pt-4">
                <div className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5">
                  {apiError}
                </div>
              </div>
            )}
            <Home
              products={products}
              loading={loadingProducts}
              searchQuery={searchQuery}
              onViewDetail={(p) => {
                setSelectedProduct(p);
                handleNavigate('detail');
              }}
              onAddToCart={handleAddToCart}
            />
          </>
        )}
        {page === 'detail' && (
          <ProductDetail
            product={selectedProduct}
            onBack={() => handleNavigate('home')}
            onAddToCart={handleAddToCart}
          />
        )}
        {page === 'cart' && (
          <Cart
            items={cart}
            onUpdateQty={handleUpdateQty}
            onRemove={handleRemove}
            onNavigate={handleNavigate}
            onCheckout={handleCheckout}
            lastOrder={lastOrder}
            orderError={orderError}
          />
        )}
        {page === 'login' && (
          <Login onNavigate={handleNavigate} onLogin={handleLogin} />
        )}
        {page === 'register' && (
          <Register onNavigate={handleNavigate} onRegister={handleRegister} />
        )}
      </main>
      <Footer />
    </div>
  );
}
