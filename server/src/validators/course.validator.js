import { z } from 'zod';
import { COURSE_CATEGORIES, COURSE_LEVELS, COURSE_LANGUAGES } from '../constants/index.js';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const createCourseSchema = {
  body: z.object({
    title: z.string().trim().min(3).max(150),
    description: z.string().trim().min(10),
    shortDescription: z.string().trim().min(10).max(300),
    thumbnail: z.string().trim().url('Thumbnail must be a valid URL'),
    category: z.enum(COURSE_CATEGORIES),
    level: z.enum(COURSE_LEVELS).default('BEGINNER'),
    language: z.enum(COURSE_LANGUAGES).default('English'),
    price: z.number().min(0),
    originalPrice: z.number().min(0),
    instructor: z.object({
      name: z.string().trim().min(2),
      bio: z.string().trim().optional().default(''),
      avatar: z.string().trim().optional().default(''),
    }),
    learningObjectives: z.array(z.string().trim()).default([]),
    requirements: z.array(z.string().trim()).default([]),
    duration: z.number().min(0).default(0),
  }),
};

export const updateCourseSchema = {
  params: z.object({ id: objectId }),
  body: createCourseSchema.body.partial(),
};

export const idParamSchema = {
  params: z.object({ id: objectId }),
};

export const courseIdParamSchema = {
  params: z.object({ courseId: objectId }),
};

export const listCoursesQuerySchema = {
  query: z.object({
    search: z.string().trim().optional(),
    category: z.string().trim().optional(),
    level: z.string().trim().optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    rating: z.coerce.number().min(0).max(5).optional(),
    sort: z.enum(['newest', 'price_asc', 'price_desc', 'rating', 'popular']).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  }),
};
