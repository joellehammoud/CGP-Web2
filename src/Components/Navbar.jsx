import { Link, NavLink, useNavigate } from 'react-router-dom';
import '../style.css';

function Navbar({ user, count, onLogout }) {
  const navigate = useNavigate();

  function logout() {
    onLogout();
    navigate('/', { replace: true });
  }

  return (
    <header className="web-header">
      <div className="container d-flex justify-content-between align-items-center">
        <Link to="/" className="brand-name">
          J<span>&amp;</span>J
          <small> Candle &amp; Gypsum Art</small>
        </Link>

        {/* NavLink automatically adds the active class for the current page. */}
        <nav className="top-navbar" aria-label="Main Navigation">
          <NavLink className="top-nav-link" to="/" end>Home</NavLink>
          <NavLink className="top-nav-link" to="/about">About</NavLink>
          <NavLink className="top-nav-link" to="/products">Products</NavLink>
          <NavLink className="top-nav-link" to="/reviews">Reviews</NavLink>
          <NavLink className="top-nav-link" to="/contact">Contact</NavLink>
          <NavLink className="top-nav-link jj-cart-link" to="/cart">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M1 3h3l3 13h12l3-10H5" />
              <circle cx="9" cy="20" r="1.3" /><circle cx="18" cy="20" r="1.3" />
            </svg>
            Cart <span aria-live="polite">{count}</span>
          </NavLink>
          {user ? (
            <>
              {user.role === "admin" && <NavLink className="top-nav-link" to="/admin">Admin</NavLink>}
              <span className="jj-greeting">Hi, {user.name}</span>
              <button type="button" className="top-nav-link jj-action" onClick={logout}>Log out</button>
            </>
          ) : (
            <>
              <NavLink className="top-nav-link" to="/login">Log in</NavLink>
              <NavLink className="top-nav-link jj-action" to="/signup">Sign up</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;

