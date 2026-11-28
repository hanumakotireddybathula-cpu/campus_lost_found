const API = '/api';
export const getToken = () => localStorage.getItem('foundry_token');
export const setSession = (data) => { localStorage.setItem('foundry_token', data.token); localStorage.setItem('foundry_user', JSON.stringify(data.user)); };
export const clearSession = () => { localStorage.removeItem('foundry_token'); localStorage.removeItem('foundry_user'); };
export const getUser = () => { try { return JSON.parse(localStorage.getItem('foundry_user')); } catch { return null; } };
export async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (getToken()) headers.Authorization = `Bearer ${getToken()}`;
  if (!(options.body instanceof FormData) && options.body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}
