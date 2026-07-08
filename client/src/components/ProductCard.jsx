import { useCart } from '../context/CartContext';

// Deterministic per-product flair (discount/rating) so the demo has variety
// without needing extra backend fields — same product always looks the same.
function flairFor(id) {
  const discountPct = 15 + (id % 4) * 5;
  const rating = (3.5 + (id % 14) / 10).toFixed(1);
  const reviews = 200 + ((id * 137) % 9800);
  return { discountPct, rating, reviews };
}

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { discountPct, rating, reviews } = flairFor(product.id);
  const mrp = product.price / (1 - discountPct / 100);
  const payLater = product.price * 0.9;

  return (
    <div className="product-card">
      {product.requires_prescription ? (
        <span className="rx-badge" title="Requires a valid prescription">
          Rx required
        </span>
      ) : (
        <span className="verified-badge">✓ Verified</span>
      )}
      <div className="product-emoji">{product.image_emoji}</div>
      <h3 className="product-name">{product.name}</h3>
      <p className="product-desc">{product.description}</p>
      <div className="product-pricing">
        <span className="product-price">₹{product.price.toFixed(0)}</span>
        <span className="product-mrp">₹{mrp.toFixed(0)}</span>
        <span className="product-discount">{discountPct}% off</span>
      </div>
      <div className="product-paylater">₹{payLater.toFixed(0)} with Pay Later</div>
      <div className="product-rating-row">
        <span className="rating-pill">{rating} ★</span>
        <span className="review-count">({reviews.toLocaleString('en-IN')})</span>
      </div>
      <div className="product-footer">
        <button className="btn btn-primary" onClick={() => addItem(product, 1)}>
          Add to cart
        </button>
      </div>
    </div>
  );
}
