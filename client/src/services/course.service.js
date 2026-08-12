import { api } from './api.js';

export const courseService = {
  list: (params) => api.get('/courses', { params }).then((r) => r.data.data),
  getById: (id) => api.get(`/courses/${id}`).then((r) => r.data.data),
  create: (payload) => api.post('/courses', payload).then((r) => r.data.data.course),
  update: (id, payload) => api.put(`/courses/${id}`, payload).then((r) => r.data.data.course),
  remove: (id) => api.delete(`/courses/${id}`).then((r) => r.data),
  setPublish: (id, isPublished) =>
    api.patch(`/courses/${id}/publish`, { isPublished }).then((r) => r.data.data.course),

  createModule: (courseId, payload) =>
    api.post(`/courses/${courseId}/modules`, payload).then((r) => r.data.data.module),
  updateModule: (id, payload) => api.put(`/modules/${id}`, payload).then((r) => r.data.data.module),
  deleteModule: (id) => api.delete(`/modules/${id}`).then((r) => r.data),
  reorderModules: (courseId, orderedIds) =>
    api.patch(`/courses/${courseId}/modules/reorder`, { orderedIds }).then((r) => r.data.data.modules),

  createLesson: (moduleId, payload) =>
    api.post(`/modules/${moduleId}/lessons`, payload).then((r) => r.data.data.lesson),
  updateLesson: (id, payload) => api.put(`/lessons/${id}`, payload).then((r) => r.data.data.lesson),
  deleteLesson: (id) => api.delete(`/lessons/${id}`).then((r) => r.data),
  reorderLessons: (moduleId, orderedIds) =>
    api.patch(`/modules/${moduleId}/lessons/reorder`, { orderedIds }).then((r) => r.data.data.lessons),
};
