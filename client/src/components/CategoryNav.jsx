import { NavLink } from 'react-router-dom';

const ICONS = {
  'Women Wear': '👗',
  'Men Wear': '👔',
  'Home Decor': '🏺',
  Beauty: '💄',
};

export default function CategoryNav({ categories }) {
  return (
    <div className="category-nav">
      <NavLink to="/" end className={({ isActive }) => (isActive ? 'category-circle active' : 'category-circle')}>
        <span className="category-circle-icon">🛍️</span>
        <span className="category-circle-label">All</span>
      </NavLink>
      {categories.map((cat) => (
        <NavLink
          key={cat}
          to={`/category/${encodeURIComponent(cat)}`}
          className={({ isActive }) => (isActive ? 'category-circle active' : 'category-circle')}
        >
          <span className="category-circle-icon">{ICONS[cat] || '🏷️'}</span>
          <span className="category-circle-label">{cat}</span>
        </NavLink>
      ))}
    </div>
  );
}
