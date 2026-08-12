import { api } from './api.js';

export const adminService = {
  dashboard: () => api.get('/admin/dashboard').then((r) => r.data.data),
  students: (params) => api.get('/admin/students', { params }).then((r) => r.data.data),
  setStudentStatus: (id, isActive) =>
    api.patch(`/admin/students/${id}/status`, { isActive }).then((r) => r.data.data.student),
  payments: (params) => api.get('/admin/payments', { params }).then((r) => r.data.data),
  courses: (params) => api.get('/admin/courses', { params }).then((r) => r.data.data),
};
