import api from './api.js';

export async function getCustomers({
  search = '',
  status = '',
  sortBy = 'createdAt',
  order = 'desc',
  page = 1,
  limit = 10,
} = {}) {
  const params = { sortBy, order, page, limit };
  if (search.trim()) params.search = search.trim();
  if (status && status !== 'All') params.status = status;

  const response = await api.get('/customers', { params });
  return response.data;
}

export async function getCustomerStats() {
  const response = await api.get('/customers/stats');
  return response.data;
}

export async function getCustomerById(id) {
  const response = await api.get(`/customers/${id}`);
  return response.data;
}

export async function createCustomer(customerData) {
  const response = await api.post('/customers', customerData);
  return response.data;
}

export async function updateCustomer(id, customerData) {
  const response = await api.put(`/customers/${id}`, customerData);
  return response.data;
}

export async function deleteCustomer(id) {
  const response = await api.delete(`/customers/${id}`);
  return response.data;
}

export const customerService = {
  getCustomers,
  getCustomerStats,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
};
