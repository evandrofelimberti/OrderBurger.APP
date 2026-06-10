import api from './axiosConfig';

const INVENTORY_BASE = '/api/v1/inventorytransactions';

export const inventoryService = {
  getAll: () => api.get(INVENTORY_BASE),
  getById: (id) => api.get(`${INVENTORY_BASE}/${id}`),
  create: (data) => api.post(INVENTORY_BASE, data),
};
