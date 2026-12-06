import { auth } from './firebase';

const rawApi = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const API_BASE = rawApi.endsWith('/api') ? rawApi : `${rawApi}/api`;

async function tokenHeader() {
  const user = auth?.currentUser;
  return user ? { Authorization: `Bearer ${await user.getIdToken()}` } : {};
}

export async function request(path, options = {}) {
  const headers = { ...(await tokenHeader()), ...options.headers };
  if (options.body && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'That request could not be completed.');
  return data;
}

export const api = {
  syncProfile: (displayName) => request('/auth/sync', { method: 'POST', body: JSON.stringify({ displayName }) }),
  me: () => request('/auth/me'),
  categories: () => request('/categories'),
  products: (params = '') => request(`/products${params}`),
  wishlist: () => request('/wishlist'),
  toggleWishlist: (id) => request(`/wishlist/${id}`, { method: 'POST' }),
  orders: () => request('/orders'),
  createOrder: (payload) => request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  adminSummary: () => request('/admin/dashboard'),
  adminProducts: () => request('/products?includeInactive=true'),
  saveProduct: (product) => request(product._id ? `/products/${product._id}` : '/products', { method: product._id ? 'PATCH' : 'POST', body: JSON.stringify(product) }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),
  saveCategory: (category) => request(category._id ? `/categories/${category._id}` : '/categories', { method: category._id ? 'PATCH' : 'POST', body: JSON.stringify(category) }),
  deleteCategory: (id) => request(`/categories/${id}`, { method: 'DELETE' }),
  adminOrders: () => request('/orders?all=true'),
  updateOrder: (id, status) => request(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })
};
