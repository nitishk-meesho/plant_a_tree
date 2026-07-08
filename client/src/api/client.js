// In dev, Vite proxies relative /api to localhost:4000 (see vite.config.js).
// In production there's no proxy, so the deployed backend's absolute URL must
// be supplied via VITE_API_URL (e.g. https://your-backend.fly.dev/api).
const BASE = import.meta.env.VITE_API_URL || '/api';

async function handle(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export function getCategories() {
  return fetch(`${BASE}/categories`).then(handle);
}

export function getProducts(category) {
  const query = category ? `?category=${encodeURIComponent(category)}` : '';
  return fetch(`${BASE}/products${query}`).then(handle);
}

export function checkout(formData) {
  return fetch(`${BASE}/checkout`, { method: 'POST', body: formData }).then(handle);
}

export function getSapling(userId) {
  return fetch(`${BASE}/sapling?userId=${userId}`).then(handle);
}

export function waterSapling(userId) {
  return fetch(`${BASE}/sapling/water`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId }),
  }).then(handle);
}

export function getSaplingUsers() {
  return fetch(`${BASE}/sapling/users`).then(handle);
}
