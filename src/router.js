import { auth } from './auth.js';

const routes = {};

export function registerRoute(path, view, options = {}) {
  routes[path] = { view, ...options };
}

export function navigate(path) {
  window.location.hash = path;
}

export function initRouter(container) {
  function render() {
    const hash = window.location.hash.slice(1) || '/login';
    const route = routes[hash];

    if (!route) {
      container.innerHTML = '<p class="error">Página no encontrada</p>';
      return;
    }

    // Sin sesión → login
    if (route.auth && !auth.getUser()) {
      navigate('/login');
      return;
    }

    // Con sesión en login → reservas
    if (hash === '/login' && auth.getUser()) {
      navigate('/reservations');
      return;
    }

    // Solo admin
    if (route.admin && !auth.isAdmin()) {
      container.innerHTML = `
        <div class="denied">
          <h2>Acceso denegado</h2>
          <p>No tienes permiso para ver esta página.</p>
          <button onclick="location.hash='/reservations'">Volver</button>
        </div>`;
      return;
    }

    route.view(container);
  }

  window.addEventListener('hashchange', render);
  render();
}
