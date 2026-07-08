import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import SaplingWidget from './sapling/SaplingWidget';
import UserSwitcher from './UserSwitcher';

export default function Header() {
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  function handleSearchChange(e) {
    const q = e.target.value;
    const params = new URLSearchParams(searchParams);
    if (q) params.set('q', q);
    else params.delete('q');
    navigate({ pathname: '/', search: params.toString() });
  }

  return (
    <header className="header">
      <div className="header-top">
        <UserSwitcher />
        <Link to="/" className="header-promo-pill">
          🚚 Free delivery
        </Link>
        <div className="header-icons">
          <SaplingWidget />
          <button type="button" className="header-icon-btn" aria-label="Wishlist">
            ♡
          </button>
          <Link to="/cart" className="header-icon-btn cart-link" aria-label="Cart">
            🛒{itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
          </Link>
        </div>
      </div>
      <div className="header-search-row">
        <span className="header-search-icon">🔍</span>
        <input
          type="text"
          className="header-search-input"
          placeholder="Search by product name"
          defaultValue={searchParams.get('q') || ''}
          onChange={handleSearchChange}
        />
      </div>
    </header>
  );
}
