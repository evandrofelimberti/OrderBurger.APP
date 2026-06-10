import api from './axiosConfig';

const BP_BASE = '/api/v1/businesspartners';

export const businessPartnersService = {
  getAll: () => api.get(BP_BASE),
  getById: (id) => api.get(`${BP_BASE}/${id}`),
  create: (data) => api.post(BP_BASE, data),
  update: (id, data) => api.put(`${BP_BASE}/${id}`, data),
  delete: (id) => api.delete(`${BP_BASE}/${id}`),
};
