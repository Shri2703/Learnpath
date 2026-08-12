import { z } from 'zod';

export const registerSchema = {
  body: z
    .object({
      name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
      email: z.string().trim().email('Please provide a valid email').toLowerCase(),
      password: z.string().min(8, 'Password must be at least 8 characters').max(72),
      confirmPassword: z.string().min(8),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    }),
};

export const loginSchema = {
  body: z.object({
    email: z.string().trim().email('Please provide a valid email').toLowerCase(),
    password: z.string().min(1, 'Password is required'),
  }),
};
