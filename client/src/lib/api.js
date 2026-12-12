const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

/** Small fetch wrapper: JSON in/out, bearer token, readable errors. */
export async function api(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(`${BASE}/api${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // A stored session that the server rejects (expired / user removed) → sign out globally
    if (res.status === 401 && token) window.dispatchEvent(new Event('kartly:unauthorized'));
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const money = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n || 0);

export const thumb = (p) => p?.thumbnail || p?.images?.[0] || '';

export const titleCase = (s = '') => s.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export const FREE_SHIPPING_OVER = 100;
export const SHIPPING_FEE = 9.99;
export const TAX_RATE = 0.05;

export function estimateTotals(items) {
  const itemsPrice = Math.round(items.reduce((s, i) => s + i.price * i.qty, 0) * 100) / 100;
  const shippingPrice = itemsPrice === 0 || itemsPrice >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;
  const taxPrice = Math.round(itemsPrice * TAX_RATE * 100) / 100;
  return { itemsPrice, shippingPrice, taxPrice, totalPrice: Math.round((itemsPrice + shippingPrice + taxPrice) * 100) / 100 };
}
