import React, { useEffect, useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Register from './pages/Register';
import OrdersHistory from './components/OrdersHistory';
import { PRODUCTS } from './data/products';
import { requestJson } from './services/api';
import { loginUser, registerUser } from './services/authApi';
import { fetchOrders } from './services/ordersApi';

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

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState('');

  const loadProducts = async (signal) => {
    setLoadingProducts(true);
    setApiError('');
    try {
      const data = await requestJson('/api/products', { signal });
      const nextProducts = Array.isArray(data) ? data : PRODUCTS;
      setProducts(nextProducts);
      setSelectedProduct((prev) =>
        prev ? nextProducts.find((p) => p.id === prev.id) || prev : null
      );
    } catch (err) {
      if (err.name === 'AbortError') return;
      setProducts(PRODUCTS);
      setApiError('Mostrando catálogo local (no se pudo conectar al backend).');
    } finally {
      setLoadingProducts(false);
    }
  };

  const loadOrders = async (signal) => {
    setLoadingOrders(true);
    setOrdersError('');
    try {
      const data = await fetchOrders({
        email: user?.role === 'admin' ? '' : user?.email || '',
        signal,
      });
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setOrders([]);
      setOrdersError(err?.message || 'No se pudo cargar el historial de pedidos.');
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    loadProducts(controller.signal);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (page !== 'orders') return;
    const controller = new AbortController();
    loadOrders(controller.signal);
    return () => controller.abort();
  }, [page, user]);

  const handleNavigate = (nextPage) => {
    setOrderError('');
    setPage(nextPage);
  };

  const handleAddToCart = (product, qty = 1) => {
    setOrderError('');
    const hasStock = product.stock !== undefined && product.stock !== null;
    const maxStock = hasStock ? Math.max(0, Number(product.stock) || 0) : Infinity;
    if (maxStock <= 0) return;

    const safeQty = Math.max(1, Math.floor(Number(qty) || 1));

    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        const nextQty = Math.min(maxStock, existing.qty + safeQty);
        return prev.map((i) => (i.id === product.id ? { ...i, qty: nextQty } : i));
      }
      return [...prev, { ...product, qty: Math.min(maxStock, safeQty) }];
    });
  };

  const handleUpdateQty = (id, nextQty) => {
    setOrderError('');
    const safeNextQty = Math.floor(Number(nextQty) || 0);
    if (safeNextQty <= 0) {
      handleRemove(id);
      return;
    }
    setCart((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i;
        const hasStock = i.stock !== undefined && i.stock !== null;
        const maxStock = hasStock ? Math.max(0, Number(i.stock) || 0) : Infinity;
        return { ...i, qty: Math.min(maxStock, safeNextQty) };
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
      const data = await requestJson('/api/orders', {
        method: 'POST',
        body: {
          items: cart.map((i) => ({
            productId: Number(i.productId ?? i.id),
            quantity: Number(i.quantity ?? i.qty),
          })),
          customerEmail: customerEmail.trim().toLowerCase(),
        },
      });
      const orderPayload = data || { orderId: `ORD-${Date.now()}` };
      setLastOrder(orderPayload);
      setCart([]);
      await Promise.all([loadProducts(), loadOrders()]);
      return orderPayload;
    } catch (err) {
      const message = err?.message || 'Error al enviar el pedido';
      setOrderError(message);
      return null;
    }
  };

  const handleLogin = async (credentials) => {
    const data = await loginUser(credentials);
    setUser(data?.user || { email: credentials.email });
    return data;
  };

  const handleRegister = async (payload) => {
    const data = await registerUser(payload);
    setUser(data?.user || { name: payload.name, email: payload.email });
    return data;
  };

  const handleLogout = () => {
    setUser(null);
    setOrders([]);
    setOrdersError('');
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
        currentPage={page}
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
        {page === 'orders' && (
          <section className="max-w-5xl mx-auto px-4 py-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Historial de pedidos</h1>
                <p className="text-sm text-slate-500">
                  {user
                    ? user.role === 'admin'
                      ? 'Vista administrador: todas las órdenes'
                      : `Sesión: ${user.email}`
                    : 'Mostrando pedidos registrados'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => loadOrders()}
                disabled={loadingOrders}
                className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
              >
                {loadingOrders ? 'Actualizando...' : 'Actualizar'}
              </button>
            </div>
            <OrdersHistory orders={orders} loading={loadingOrders} error={ordersError} />
          </section>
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
