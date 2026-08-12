import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import * as adminService from '../services/admin.service.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const stats = await adminService.getDashboardStats();
  sendSuccess(res, 200, 'Dashboard data fetched successfully', stats);
});

export const listStudents = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search } = req.query;
  const result = await adminService.listStudents({ page: Number(page), limit: Number(limit), search });
  sendSuccess(res, 200, 'Students fetched successfully', result);
});

export const setStudentActiveState = asyncHandler(async (req, res) => {
  const student = await adminService.setStudentActiveState(req.params.id, req.body.isActive);
  const message = student.isActive ? 'Student activated successfully' : 'Student deactivated successfully';
  sendSuccess(res, 200, message, { student: student.toSafeObject() });
});

export const listPayments = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const result = await adminService.listPayments({ page: Number(page), limit: Number(limit), status });
  sendSuccess(res, 200, 'Payments fetched successfully', result);
});

export const listCourses = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50 } = req.query;
  const result = await adminService.listAdminCourses({ page: Number(page), limit: Number(limit) });
  sendSuccess(res, 200, 'Courses fetched successfully', result);
});
