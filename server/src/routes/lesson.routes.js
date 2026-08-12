import { Router } from 'express';
import * as lessonController from '../controllers/lesson.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../constants/index.js';
import {
  createLessonSchema,
  updateLessonSchema,
  idParamSchema,
  reorderLessonsSchema,
} from '../validators/lesson.validator.js';

const router = Router();
const adminOnly = [authenticate, authorize(ROLES.ADMIN)];

router.post(
  '/modules/:moduleId/lessons',
  ...adminOnly,
  validate(createLessonSchema),
  lessonController.createLesson
);
router.patch(
  '/modules/:moduleId/lessons/reorder',
  ...adminOnly,
  validate(reorderLessonsSchema),
  lessonController.reorderLessons
);
router.put('/lessons/:id', ...adminOnly, validate(updateLessonSchema), lessonController.updateLesson);
router.delete('/lessons/:id', ...adminOnly, validate(idParamSchema), lessonController.deleteLesson);

export default router;
