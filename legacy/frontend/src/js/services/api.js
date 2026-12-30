const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, { headers: { 'Content-Type': 'application/json', ...options.headers }, ...options });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || 'Unable to complete that request.');
  return payload;
}
export const getProducts = (category = 'all', search = '') => {
  const params = new URLSearchParams();
  if (category !== 'all') params.set('category', category);
  if (search) params.set('search', search);
  return request(`/products${params.size ? `?${params}` : ''}`);
};
export const subscribeToNewsletter = (email) => request('/newsletter/subscribe', { method: 'POST', body: JSON.stringify({ email }) });
export const signUp = (details) => request('/auth/signup', { method: 'POST', body: JSON.stringify(details) });
export const login = (details) => request('/auth/login', { method: 'POST', body: JSON.stringify(details) });
