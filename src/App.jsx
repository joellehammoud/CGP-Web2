import Admin from './Pages/Admin';
import { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './Components/Navbar';
import Footer from './Components/Footer';
import Home from './Pages/Home';
import About from './Pages/About';
import Products from './Pages/Products';
import Reviews from './Pages/Reviews';
import Contact from './Pages/Contact';
import Signup from './Pages/Signup';
import Login from './Pages/Login';
import './auth.css';
import Cart from './Pages/Cart';
import './cart.css';

function App() {
  // Keeping the session in App lets the navbar update on login and logout.
  const [session, setSession] = useState(null);

  // App stays mounted as the customer moves between pages.
  const [cart, setCart] = useState([]);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  function addProduct(product) {
    setCart(items => {
      const found = items.find(item => item.id === product.id);
      if (!found) return [...items, { ...product, quantity: 1 }];
      return items.map(item => item.id === product.id
        ? { ...product, quantity: Math.min(item.quantity + 1, product.stock) }
        : item);
    });
  }

  function logout() {
    setSession(null);
    setCart([]);
  }

  // Match the one-hour lifetime in server.js. Refreshing also clears the session.
  useEffect(() => {
    if (!session) return;
    const timer = setTimeout(logout, 60 * 60 * 1000);
    return () => clearTimeout(timer);
  }, [session]);

  return (
    <>
      <Navbar user={session?.user} count={count} onLogout={logout} />
      <Routes>
        <Route path="/admin" element={
          !session ? <Navigate to="/login" replace /> :
            session.user.role === "admin" ? <Admin token={session.token} /> :
              <Navigate to="/products" replace />
        } />
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/products" element={<Products cart={cart} addProduct={addProduct} />} />
        <Route path="/cart" element={
          <Cart cart={cart} setCart={setCart} token={session?.token} />
        } />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={
          session ? <Navigate to={count ? "/cart" : "/products"} replace /> : <Login onLogin={setSession} />
        } />
        <Route path="/signup" element={
          session ? <Navigate to="/products" replace /> : <Signup />
        } />
      </Routes>
      <Footer />
    </>
  );
}

export default App;



