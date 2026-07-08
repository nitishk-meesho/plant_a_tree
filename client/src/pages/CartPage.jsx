import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { items, updateQuantity, removeItem, total, requiresPrescription } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="page">
        <h2 className="page-title">Your Cart</h2>
        <p>Your cart is empty.</p>
        <Link to="/" className="btn btn-primary">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="page">
      <h2 className="page-title">Your Cart</h2>
      {requiresPrescription && (
        <p className="pharmacy-notice">
          💊 Your cart contains medicine that requires a prescription. You'll upload it during checkout.
        </p>
      )}
      <div className="cart-list">
        {items.map(({ product, quantity }) => (
          <div key={product.id} className="cart-row">
            <div className="cart-emoji">{product.image_emoji}</div>
            <div className="cart-info">
              <div className="cart-name">
                {product.name}
                {product.requires_prescription ? <span className="rx-badge inline">Rx</span> : null}
              </div>
              <div className="cart-price">₹{product.price.toFixed(2)} each</div>
            </div>
            <div className="cart-qty">
              <button className="btn btn-sm" onClick={() => updateQuantity(product.id, quantity - 1)}>
                −
              </button>
              <span>{quantity}</span>
              <button className="btn btn-sm" onClick={() => updateQuantity(product.id, quantity + 1)}>
                +
              </button>
            </div>
            <div className="cart-line-total">₹{(product.price * quantity).toFixed(2)}</div>
            <button className="btn btn-link" onClick={() => removeItem(product.id)}>
              Remove
            </button>
          </div>
        ))}
      </div>
      <div className="cart-summary">
        <span>Subtotal</span>
        <span className="cart-total">₹{total.toFixed(2)}</span>
      </div>
      <button className="btn btn-primary btn-lg" onClick={() => navigate('/checkout')}>
        Proceed to Checkout
      </button>
    </div>
  );
}
