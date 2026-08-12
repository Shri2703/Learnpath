import { Router } from 'express';
import * as paymentController from '../controllers/payment.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { paymentLimiter } from '../middleware/rateLimiters.js';
import { ROLES } from '../constants/index.js';
import { createOrderSchema, verifyPaymentSchema } from '../validators/payment.validator.js';

const router = Router();

router.use(authenticate, authorize(ROLES.STUDENT));

router.post('/create-order', paymentLimiter, validate(createOrderSchema), paymentController.createOrder);
router.post('/verify', paymentLimiter, validate(verifyPaymentSchema), paymentController.verifyPayment);
router.get('/history', paymentController.getPaymentHistory);

export default router;
