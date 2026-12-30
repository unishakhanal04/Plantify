const key = 'plantify-cart';
export function getCart() { return JSON.parse(localStorage.getItem(key) || '[]'); }
export function addToCart(product) { const cart = getCart(); const found = cart.find((item) => item.id === product.id); if (found) found.quantity += 1; else cart.push({ ...product, quantity: 1 }); localStorage.setItem(key, JSON.stringify(cart)); return cart; }
export function itemCount() { return getCart().reduce((total, item) => total + item.quantity, 0); }
