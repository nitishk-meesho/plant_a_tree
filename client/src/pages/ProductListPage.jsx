import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { getCategories, getProducts } from '../api/client';
import CategoryNav from '../components/CategoryNav';
import SortFilterBar from '../components/SortFilterBar';
import ProductCard from '../components/ProductCard';

export default function ProductListPage() {
  const { category } = useParams();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    getProducts(category)
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [category]);

  const visibleProducts = query
    ? products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
    : products;

  return (
    <div className="page">
      <CategoryNav categories={categories} />
      <SortFilterBar />
      <h2 className="page-title">{query ? `Results for "${query}"` : category || 'All Products'}</h2>
      {loading && <p>Loading products…</p>}
      {error && <p className="error-text">{error}</p>}
      {!loading && !error && visibleProducts.length === 0 && <p>No products found.</p>}
      <div className="product-grid">
        {visibleProducts.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
