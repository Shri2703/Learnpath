import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { cookieOptions, COOKIE_NAME } from '../utils/generateToken.js';
import * as authService from '../services/auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const { user, token } = await authService.registerStudent({ name, email, password });
  res.cookie(COOKIE_NAME, token, cookieOptions());
  sendSuccess(res, 201, 'Registration successful', { user, token });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, token } = await authService.loginStudent(email, password);
  res.cookie(COOKIE_NAME, token, cookieOptions());
  sendSuccess(res, 200, 'Login successful', { user, token });
});

export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, token } = await authService.loginAdmin(email, password);
  res.cookie(COOKIE_NAME, token, cookieOptions());
  sendSuccess(res, 200, 'Login successful', { user, token });
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions());
  sendSuccess(res, 200, 'Logged out successfully');
});

export const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, 200, 'Current user fetched', { user: req.user.toSafeObject() });
});
