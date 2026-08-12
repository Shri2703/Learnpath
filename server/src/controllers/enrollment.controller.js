import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import * as enrollmentService from '../services/enrollment.service.js';

export const listMyEnrollments = asyncHandler(async (req, res) => {
  const enrollments = await enrollmentService.listMyEnrollments(req.user._id);
  sendSuccess(res, 200, 'Enrollments fetched successfully', { enrollments });
});

export const getLearningData = asyncHandler(async (req, res) => {
  const data = await enrollmentService.getCourseLearningData(req.user._id, req.params.courseId);
  sendSuccess(res, 200, 'Course learning data fetched successfully', data);
});

export const updateProgress = asyncHandler(async (req, res) => {
  const { lessonId, completed } = req.body;
  const enrollment = await enrollmentService.updateProgress(
    req.user._id,
    req.params.courseId,
    lessonId,
    completed
  );
  sendSuccess(res, 200, 'Progress updated successfully', { enrollment });
});
