const KEY = 'session';

export const auth = {
  save(user) {
    const session = { user, token: Date.now() };
    localStorage.setItem(KEY, JSON.stringify(session));
    sessionStorage.setItem(KEY, JSON.stringify(session));
  },

  getUser() {
    const data = localStorage.getItem(KEY) || sessionStorage.getItem(KEY);
    if (!data) return null;
    return JSON.parse(data).user;
  },

  isAdmin() {
    return this.getUser()?.role === 'admin';
  },

  logout() {
    localStorage.removeItem(KEY);
    sessionStorage.removeItem(KEY);
  },
};
