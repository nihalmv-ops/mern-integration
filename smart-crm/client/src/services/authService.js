import api, { TOKEN_STORAGE_KEY } from './api.js';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  }
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export async function registerUser({ name, email, password }) {
  const response = await api.post('/auth/register', { name, email, password });
  return response.data;
}

export async function loginUser({ email, password }) {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
}

export async function getCurrentUser() {
  const response = await api.get('/auth/me');
  return response.data;
}

export function logoutUser() {
  clearStoredToken();
}

export const authService = {
  registerUser,
  loginUser,
  getCurrentUser,
  logoutUser,
  getStoredToken,
  setStoredToken,
  clearStoredToken,
};
