import { initRouter, registerRoute } from './router.js';
import { renderLogin } from './views/login.js';
import { renderReservations, renderAdmin } from './views/reservations.js';

const app = document.getElementById('app');

registerRoute('/login', renderLogin);
registerRoute('/reservations', renderReservations, { auth: true });
registerRoute('/admin', renderAdmin, { auth: true, admin: true });

initRouter(app);
