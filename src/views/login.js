import { api } from '../api.js';
import { auth } from '../auth.js';
import { navigate } from '../router.js';

export function renderLogin(container) {
  container.innerHTML = `
    <div class="login-box">
      <h1>Reservas de Espacios</h1>
      <p class="subtitle">Inicia sesión para continuar</p>
      <form id="login-form">
        <label>Email</label>
        <input type="email" id="email" required placeholder="admin@company.com" />
        <label>Contraseña</label>
        <input type="password" id="password" required placeholder="••••••••" />
        <p id="login-error" class="error hidden"></p>
        <button type="submit">Entrar</button>
      </form>
      <div class="hint">
        <p><strong>Admin:</strong> admin@company.com / admin123</p>
        <p><strong>User:</strong> user1@company.com / user123</p>
      </div>
    </div>`;

  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const errorEl = document.getElementById('login-error');

    try {
      const users = await api.login(email, password);

      if (users.length === 0) {
        errorEl.textContent = 'Email o contraseña incorrectos';
        errorEl.classList.remove('hidden');
        return;
      }

      const { password: _, ...user } = users[0];
      auth.save(user);
      navigate('/reservations');
    } catch {
      errorEl.textContent = 'No se pudo conectar con el servidor';
      errorEl.classList.remove('hidden');
    }
  });
}
