import { Link, Navigate, useLocation } from 'react-router-dom';

export default function OrderConfirmationPage() {
  const { state } = useLocation();

  if (!state?.order) {
    return <Navigate to="/" replace />;
  }

  const { order, items } = state;

  return (
    <div className="page">
      <div className="confirmation">
        <div className="confirmation-icon">✅</div>
        <h2>Order placed successfully!</h2>
        <p>
          Order <strong>#{order.id}</strong> has been confirmed and paid with card ending in{' '}
          <strong>{order.card_last4}</strong>.
        </p>
        <div className="cart-list">
          {items.map((item) => (
            <div key={item.id} className="cart-row confirmation-row">
              <div className="cart-info">
                <div className="cart-name">{item.name}</div>
                <div className="cart-price">
                  {item.quantity} × ₹{item.price.toFixed(2)}
                </div>
              </div>
              <div className="cart-line-total">₹{(item.price * item.quantity).toFixed(2)}</div>
            </div>
          ))}
        </div>
        <div className="cart-summary">
          <span>Total paid</span>
          <span className="cart-total">₹{order.total.toFixed(2)}</span>
        </div>
        {order.prescription_file && <p className="pharmacy-notice">💊 Prescription received and attached to your order.</p>}
        <p>Shipping to: {order.address}</p>
        <Link to="/" className="btn btn-primary btn-lg">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
