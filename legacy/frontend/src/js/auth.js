import '../css/auth.css';
import { login, signUp } from './services/api.js';

document.querySelector('#year').textContent = new Date().getFullYear();
document.querySelectorAll('.password-toggle').forEach((button) => button.addEventListener('click', () => {
  const input = button.parentElement.querySelector('input');
  const visible = input.type === 'text'; input.type = visible ? 'password' : 'text'; button.setAttribute('aria-label', visible ? 'Show password' : 'Hide password');
}));
const form = document.querySelector('form'); const feedback = document.querySelector('.auth-feedback');
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!form.checkValidity()) { feedback.textContent = 'Please complete the required fields correctly.'; feedback.className = 'auth-feedback error'; form.reportValidity(); return; }
  const fields = Object.fromEntries(new FormData(form));
  const isSignUp = form.id === 'signup-form';
  if (isSignUp && fields.password !== fields.confirmPassword) { feedback.textContent = 'Your passwords do not match.'; feedback.className = 'auth-feedback error'; return; }
  feedback.textContent = isSignUp ? 'Creating your account…' : 'Signing you in…'; feedback.className = 'auth-feedback';
  try {
    const result = isSignUp
      ? await signUp({ fullName: fields.fullName, email: fields.email, password: fields.password, dateOfBirth: fields.dateOfBirth, careNotes: fields.careNotes === 'on' })
      : await login({ email: fields.email, password: fields.password });
    localStorage.setItem('plantify-user', JSON.stringify(result.data.user));
    localStorage.setItem('plantify-token', result.data.token);
    feedback.textContent = `${result.message} Taking you to the shop…`;
    setTimeout(() => { window.location.href = '/'; }, 700);
  } catch (error) { feedback.textContent = error.message; feedback.className = 'auth-feedback error'; }
});
