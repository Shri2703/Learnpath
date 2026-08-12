import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import * as paymentService from '../services/payment.service.js';

export const createOrder = asyncHandler(async (req, res) => {
  const order = await paymentService.createOrder(req.user._id, req.body.courseId);
  sendSuccess(res, 201, 'Order created successfully', order);
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const result = await paymentService.verifyPayment(req.user._id, req.body);
  sendSuccess(res, 200, 'Payment verified successfully', result);
});

export const getPaymentHistory = asyncHandler(async (req, res) => {
  const payments = await paymentService.getPaymentHistory(req.user._id);
  sendSuccess(res, 200, 'Payment history fetched successfully', { payments });
});
