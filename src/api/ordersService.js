import api from './axiosConfig';

const ORDERS_BASE = '/api/v1/orders';

export const ordersService = {
  getAll: () => api.get(ORDERS_BASE),
  getById: (id) => api.get(`${ORDERS_BASE}/${id}`),
  create: (data) => api.post(ORDERS_BASE, data),
  addItem: (orderId, data) => api.post(`${ORDERS_BASE}/${orderId}/items`, data),
  removeItem: (orderId, productId) =>
    api.delete(`${ORDERS_BASE}/${orderId}/items/${productId}`),
};
