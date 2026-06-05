const API = 'http://localhost:3000';

async function request(url, options = {}) {
  const res = await fetch(`${API}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    throw new Error('Error en la petición');
  }

  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  login(email, password) {
    return request(`/users?email=${email}&password=${password}`);
  },

  getReservations() {
    return request('/reservations');
  },

  getSpaces() {
    return request('/spaces');
  },

  createReservation(data) {
    return request('/reservations', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateReservation(id, data) {
    return request(`/reservations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  deleteReservation(id) {
    return request(`/reservations/${id}`, { method: 'DELETE' });
  },
};
