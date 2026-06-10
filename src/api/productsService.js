import api from './axiosConfig';

const PRODUCTS_BASE = '/api/v1/product';

export const productsService = {
  getAll: () => api.get(PRODUCTS_BASE),
  getById: (id) => api.get(`${PRODUCTS_BASE}/${id}`),
  create: (data) => api.post(PRODUCTS_BASE, data),
  update: (id, data) => api.put(`${PRODUCTS_BASE}/${id}`, data),
  delete: (id) => api.delete(`${PRODUCTS_BASE}/${id}`),
};
