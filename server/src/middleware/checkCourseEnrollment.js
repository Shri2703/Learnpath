import { Enrollment } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ROLES } from '../constants/index.js';

// Ensures the authenticated student is enrolled in the course referenced by
// req.params.courseId. Admins bypass the check. Attaches req.enrollment.
export const checkCourseEnrollment = asyncHandler(async (req, res, next) => {
  if (req.user.role === ROLES.ADMIN) return next();

  const courseId = req.params.courseId || req.params.id;
  const enrollment = await Enrollment.findOne({ student: req.user._id, course: courseId });

  if (!enrollment) {
    throw ApiError.forbidden('You must purchase this course to access its content.');
  }

  req.enrollment = enrollment;
  next();
});
