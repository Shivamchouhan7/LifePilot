import { HAS_REFRESH_SESSION_KEY, http, setAccessToken } from './http';

function sessionData(response) {
  const session = response.data.data;
  setAccessToken(session.accessToken);
  localStorage.setItem(HAS_REFRESH_SESSION_KEY, 'true');
  return session;
}

export const authService = {
  async login(credentials) {
    return sessionData(await http.post('/auth/login', credentials));
  },

  async register(user) {
    return sessionData(await http.post('/auth/register', user));
  },

  async getCurrentUser() {
    const response = await http.get('/auth/me');
    return response.data.data.user;
  },

  async logout() {
    await http.post('/auth/logout');
  },
};
