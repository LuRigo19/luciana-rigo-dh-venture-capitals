import React, { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Register from './pages/Register';
import { PRODUCTS } from './data/products';

export default function App() {
  const [page, setPage] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);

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
          <Home
            products={PRODUCTS}
            searchQuery={searchQuery}
            onViewDetail={(p) => {
              setSelectedProduct(p);
              setPage('detail');
            }}
            onAddToCart={handleAddToCart}
          />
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
          />
        )}
        {page === 'login' && <Login onNavigate={setPage} />}
        {page === 'register' && <Register onNavigate={setPage} />}
      </main>
      <Footer />
    </div>
  );
}
