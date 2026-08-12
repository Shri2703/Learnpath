import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import * as lessonService from '../services/lesson.service.js';

export const createLesson = asyncHandler(async (req, res) => {
  const lesson = await lessonService.createLesson(req.params.moduleId, req.body);
  sendSuccess(res, 201, 'Lesson created successfully', { lesson });
});

export const updateLesson = asyncHandler(async (req, res) => {
  const lesson = await lessonService.updateLesson(req.params.id, req.body);
  sendSuccess(res, 200, 'Lesson updated successfully', { lesson });
});

export const deleteLesson = asyncHandler(async (req, res) => {
  await lessonService.deleteLesson(req.params.id);
  sendSuccess(res, 200, 'Lesson deleted successfully');
});

export const reorderLessons = asyncHandler(async (req, res) => {
  const lessons = await lessonService.reorderLessons(req.params.moduleId, req.body.orderedIds);
  sendSuccess(res, 200, 'Lessons reordered successfully', { lessons });
});
