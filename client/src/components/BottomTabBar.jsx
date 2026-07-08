import { NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function BottomTabBar() {
  const { itemCount } = useCart();

  return (
    <nav className="bottom-tab-bar">
      <NavLink to="/" end className={({ isActive }) => (isActive ? 'tab-item active' : 'tab-item')}>
        <span className="tab-icon">⌂</span>
        <span>Home</span>
      </NavLink>
      <NavLink
        to="/category/Electronics"
        className={({ isActive }) => (isActive ? 'tab-item active' : 'tab-item')}
      >
        <span className="tab-icon">▤</span>
        <span>Categories</span>
      </NavLink>
      <NavLink to="/cart" className={({ isActive }) => (isActive ? 'tab-item active' : 'tab-item')}>
        <span className="tab-icon">
          🛒{itemCount > 0 && <span className="tab-cart-badge">{itemCount}</span>}
        </span>
        <span>Cart</span>
      </NavLink>
    </nav>
  );
}
