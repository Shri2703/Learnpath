import { api } from './api.js';

export const enrollmentService = {
  listMine: () => api.get('/enrollments').then((r) => r.data.data.enrollments),
  getLearningData: (courseId) => api.get(`/enrollments/${courseId}`).then((r) => r.data.data),
  updateProgress: (courseId, lessonId, completed = true) =>
    api.post(`/enrollments/${courseId}/progress`, { lessonId, completed }).then((r) => r.data.data.enrollment),
};
