import '../css/main.css';
import { getProducts, subscribeToNewsletter } from './services/api.js';
import { addToCart, itemCount } from './utils/cart.js';
import { renderProducts } from './components/productGrid.js';

const grid = document.querySelector('#product-grid'); const status = document.querySelector('#product-status'); const cartCount = document.querySelector('.cart-count');
let currentCategory = 'all';
const setCartCount = () => { const count = itemCount(); cartCount.textContent = count; document.querySelector('.cart-button').setAttribute('aria-label', `Shopping bag, ${count} items`); };
async function loadProducts(category = currentCategory, search = '') { currentCategory = category; status.textContent = 'Gathering our plants…'; grid.innerHTML = ''; try { const { data } = await getProducts(category, search); renderProducts(grid, data, (product) => { addToCart({ id: product._id, name: product.name, price: product.price, image: product.image }); setCartCount(); }); status.textContent = data.length ? '' : 'No plants match that selection.'; } catch (error) { status.textContent = `We could not load plants right now. ${error.message}`; } }
document.querySelectorAll('.tab').forEach((tab) => tab.addEventListener('click', () => { document.querySelectorAll('.tab').forEach((item) => { item.classList.remove('is-active'); item.setAttribute('aria-selected', 'false'); }); tab.classList.add('is-active'); tab.setAttribute('aria-selected', 'true'); loadProducts(tab.dataset.category); }));
const searchToggle = document.querySelector('#search-toggle'); const searchForm = document.querySelector('#search-form');
searchToggle.addEventListener('click', () => { searchForm.hidden = !searchForm.hidden; if (!searchForm.hidden) document.querySelector('#product-search').focus(); });
searchForm.addEventListener('submit', (event) => { event.preventDefault(); const term = document.querySelector('#product-search').value.trim(); document.querySelector('#collections').scrollIntoView(); loadProducts('all', term); });
const menuToggle = document.querySelector('.menu-toggle'); const primaryNav = document.querySelector('.primary-nav');
menuToggle.addEventListener('click', () => { const open = primaryNav.classList.toggle('is-open'); menuToggle.setAttribute('aria-expanded', String(open)); });
primaryNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => { primaryNav.classList.remove('is-open'); menuToggle.setAttribute('aria-expanded', 'false'); }));
document.querySelector('#newsletter-form').addEventListener('submit', async (event) => { event.preventDefault(); const input = document.querySelector('#email'); const feedback = document.querySelector('#newsletter-feedback'); if (!input.checkValidity()) { feedback.textContent = 'Please enter a valid email address.'; feedback.className = 'form-feedback is-error'; return; } feedback.textContent = 'Subscribing…'; feedback.className = 'form-feedback'; try { const result = await subscribeToNewsletter(input.value); feedback.textContent = result.message; input.value = ''; } catch (error) { feedback.textContent = error.message; feedback.className = 'form-feedback is-error'; } });
document.querySelector('#year').textContent = new Date().getFullYear(); setCartCount(); loadProducts();
