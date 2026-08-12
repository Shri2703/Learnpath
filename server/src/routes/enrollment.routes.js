import { Router } from 'express';
import * as enrollmentController from '../controllers/enrollment.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../constants/index.js';
import { courseIdParamSchema, progressSchema } from '../validators/enrollment.validator.js';

const router = Router();

router.use(authenticate, authorize(ROLES.STUDENT));

router.get('/', enrollmentController.listMyEnrollments);
router.get('/:courseId', validate(courseIdParamSchema), enrollmentController.getLearningData);
router.post('/:courseId/progress', validate(progressSchema), enrollmentController.updateProgress);

export default router;
