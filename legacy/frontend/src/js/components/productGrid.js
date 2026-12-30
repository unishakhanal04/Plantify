export function renderProducts(container, products, onAddToCart) {
  if (!products.length) { container.innerHTML = '<p>No plants matched this collection yet.</p>'; return; }
  container.innerHTML = products.map((product) => `<article class="product-card"><img src="${product.image}" alt="${product.name}" loading="lazy"><div class="product-info"><p class="product-price">NPR ${Number(product.price).toLocaleString('en-NP')}</p><p class="product-name">${product.name}</p><button class="add-cart" data-product-id="${product._id}" type="button">Add to bag</button></div></article>`).join('');
  container.querySelectorAll('[data-product-id]').forEach((button) => button.addEventListener('click', () => onAddToCart(products.find((product) => product._id === button.dataset.productId))));
}
