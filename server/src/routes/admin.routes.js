import { Router } from 'express';
import * as adminController from '../controllers/admin.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { ROLES } from '../constants/index.js';

const router = Router();

router.use(authenticate, authorize(ROLES.ADMIN));

router.get('/dashboard', adminController.getDashboard);
router.get('/students', adminController.listStudents);
router.patch('/students/:id/status', adminController.setStudentActiveState);
router.get('/payments', adminController.listPayments);
router.get('/courses', adminController.listCourses);

export default router;
