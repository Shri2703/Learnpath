import { Router } from 'express';
import * as moduleController from '../controllers/module.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../constants/index.js';
import {
  createModuleSchema,
  updateModuleSchema,
  idParamSchema,
  reorderModulesSchema,
} from '../validators/module.validator.js';

const router = Router();
const adminOnly = [authenticate, authorize(ROLES.ADMIN)];

router.post(
  '/courses/:courseId/modules',
  ...adminOnly,
  validate(createModuleSchema),
  moduleController.createModule
);
router.patch(
  '/courses/:courseId/modules/reorder',
  ...adminOnly,
  validate(reorderModulesSchema),
  moduleController.reorderModules
);
router.put('/modules/:id', ...adminOnly, validate(updateModuleSchema), moduleController.updateModule);
router.delete('/modules/:id', ...adminOnly, validate(idParamSchema), moduleController.deleteModule);

export default router;
