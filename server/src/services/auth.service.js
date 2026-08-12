import { User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { generateToken } from '../utils/generateToken.js';
import { ROLES } from '../constants/index.js';

export async function registerStudent({ name, email, password }) {
  const existing = await User.findOne({ email });
  if (existing) throw ApiError.conflict('An account with this email already exists.');

  const user = await User.create({ name, email, password, role: ROLES.STUDENT });
  const token = generateToken({ userId: user._id.toString(), role: user.role });
  return { user: user.toSafeObject(), token };
}

async function loginWithRole(email, password, expectedRole) {
  const user = await User.findOne({ email }).select('+password');
  if (!user) throw ApiError.unauthorized('Invalid email or password.');

  if (expectedRole && user.role !== expectedRole) {
    throw ApiError.unauthorized('Invalid email or password.');
  }

  if (!user.isActive) throw ApiError.forbidden('Your account has been deactivated.');

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw ApiError.unauthorized('Invalid email or password.');

  const token = generateToken({ userId: user._id.toString(), role: user.role });
  return { user: user.toSafeObject(), token };
}

export function loginStudent(email, password) {
  return loginWithRole(email, password, ROLES.STUDENT);
}

export function loginAdmin(email, password) {
  return loginWithRole(email, password, ROLES.ADMIN);
}

export async function getCurrentUser(userId) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found.');
  return user.toSafeObject();
}
