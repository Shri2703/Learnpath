import { Router } from 'express';
import * as courseController from '../controllers/course.controller.js';
import { authenticate, authorize, attachUserIfPresent } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../constants/index.js';
import {
  createCourseSchema,
  updateCourseSchema,
  idParamSchema,
  listCoursesQuerySchema,
} from '../validators/course.validator.js';

const router = Router();

router.get('/', validate(listCoursesQuerySchema), courseController.listCourses);
router.get('/:id', attachUserIfPresent, courseController.getCourse);

router.post(
  '/',
  authenticate,
  authorize(ROLES.ADMIN),
  validate(createCourseSchema),
  courseController.createCourse
);
router.put(
  '/:id',
  authenticate,
  authorize(ROLES.ADMIN),
  validate(updateCourseSchema),
  courseController.updateCourse
);
router.delete(
  '/:id',
  authenticate,
  authorize(ROLES.ADMIN),
  validate(idParamSchema),
  courseController.deleteCourse
);
router.patch(
  '/:id/publish',
  authenticate,
  authorize(ROLES.ADMIN),
  validate(idParamSchema),
  courseController.publishCourse
);

export default router;
