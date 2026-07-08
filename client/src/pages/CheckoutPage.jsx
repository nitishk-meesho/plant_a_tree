import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { checkout } from '../api/client';

export default function CheckoutPage() {
  const { items, total, requiresPrescription, clearCart } = useCart();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState('');
  const [address, setAddress] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [prescriptionFile, setPrescriptionFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (items.length === 0) {
    return (
      <div className="page">
        <h2 className="page-title">Checkout</h2>
        <p>Your cart is empty.</p>
        <Link to="/" className="btn btn-primary">
          Browse products
        </Link>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (requiresPrescription && !prescriptionFile) {
      setError('Please upload a prescription for the medicine(s) in your cart.');
      return;
    }

    const formData = new FormData();
    formData.append('customerName', customerName);
    formData.append('address', address);
    formData.append('cardNumber', cardNumber);
    formData.append('expiry', expiry);
    formData.append('cvv', cvv);
    formData.append(
      'items',
      JSON.stringify(items.map((i) => ({ productId: i.product.id, quantity: i.quantity })))
    );
    if (prescriptionFile) formData.append('prescription', prescriptionFile);

    setSubmitting(true);
    try {
      const result = await checkout(formData);
      clearCart();
      navigate('/order-confirmation', { state: { order: result.order, items: result.items } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page">
      <h2 className="page-title">Checkout</h2>
      <form className="checkout-form" onSubmit={handleSubmit}>
        <section className="form-section">
          <h3>Shipping details</h3>
          <label>
            Full name
            <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
          </label>
          <label>
            Delivery address
            <textarea value={address} onChange={(e) => setAddress(e.target.value)} required />
          </label>
        </section>

        {requiresPrescription && (
          <section className="form-section">
            <h3>💊 Prescription upload (required)</h3>
            <p className="pharmacy-notice">
              One or more medicines in your cart require a valid prescription. Please upload a photo or PDF.
            </p>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => setPrescriptionFile(e.target.files[0] || null)}
              required
            />
            {prescriptionFile && <p className="file-selected">Selected: {prescriptionFile.name}</p>}
          </section>
        )}

        <section className="form-section">
          <h3>Payment (mock)</h3>
          <p className="mock-notice">This is a simulated payment — no real charge will be made.</p>
          <label>
            Card number
            <input
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              placeholder="4242 4242 4242 4242"
              maxLength={19}
              required
            />
          </label>
          <div className="form-row">
            <label>
              Expiry (MM/YY)
              <input value={expiry} onChange={(e) => setExpiry(e.target.value)} placeholder="12/30" required />
            </label>
            <label>
              CVV
              <input value={cvv} onChange={(e) => setCvv(e.target.value)} placeholder="123" maxLength={4} required />
            </label>
          </div>
        </section>

        {error && <p className="error-text">{error}</p>}

        <div className="checkout-summary">
          <span>Total</span>
          <span className="cart-total">₹{total.toFixed(2)}</span>
        </div>

        <button className="btn btn-primary btn-lg" type="submit" disabled={submitting}>
          {submitting ? 'Processing payment…' : `Pay ₹${total.toFixed(2)}`}
        </button>
      </form>
    </div>
  );
}
