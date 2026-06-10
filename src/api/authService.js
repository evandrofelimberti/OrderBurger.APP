import api from './axiosConfig';

const AUTH_BASE = '/api/v1/user';

export const authService = {
  register: (data) => api.post(`${AUTH_BASE}/register`, data),
  login: (data) => api.post(`${AUTH_BASE}/login`, data),
};
