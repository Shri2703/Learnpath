import { api } from './api.js';

export const paymentService = {
  createOrder: (courseId) => api.post('/payments/create-order', { courseId }).then((r) => r.data.data),
  verify: (payload) => api.post('/payments/verify', payload).then((r) => r.data.data),
  history: () => api.get('/payments/history').then((r) => r.data.data.payments),
};
