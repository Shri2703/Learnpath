import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import * as courseService from '../services/course.service.js';

export const listCourses = asyncHandler(async (req, res) => {
  const result = await courseService.listCourses(req.query);
  sendSuccess(res, 200, 'Courses fetched successfully', result);
});

export const getCourse = asyncHandler(async (req, res) => {
  const result = await courseService.getCourseDetails(req.params.id, req.user);
  sendSuccess(res, 200, 'Course fetched successfully', result);
});

export const createCourse = asyncHandler(async (req, res) => {
  const course = await courseService.createCourse(req.body, req.user._id);
  sendSuccess(res, 201, 'Course created successfully', { course });
});

export const updateCourse = asyncHandler(async (req, res) => {
  const course = await courseService.updateCourse(req.params.id, req.body);
  sendSuccess(res, 200, 'Course updated successfully', { course });
});

export const deleteCourse = asyncHandler(async (req, res) => {
  await courseService.deleteCourse(req.params.id);
  sendSuccess(res, 200, 'Course deleted successfully');
});

export const publishCourse = asyncHandler(async (req, res) => {
  const course = await courseService.setPublishState(req.params.id, req.body.isPublished);
  const message = course.isPublished ? 'Course published successfully' : 'Course unpublished successfully';
  sendSuccess(res, 200, message, { course });
});

