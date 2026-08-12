import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

const resourceSchema = z.object({
  title: z.string().trim().min(1),
  url: z.string().trim().url(),
});

export const createLessonSchema = {
  params: z.object({ moduleId: objectId }),
  body: z.object({
    title: z.string().trim().min(2).max(150),
    description: z.string().trim().optional().default(''),
    videoUrl: z.string().trim().optional().default(''),
    content: z.string().trim().optional().default(''),
    duration: z.number().min(0).optional().default(0),
    resources: z.array(resourceSchema).optional().default([]),
    order: z.number().int().min(0).optional(),
    isPreview: z.boolean().optional().default(false),
  }),
};

export const updateLessonSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    title: z.string().trim().min(2).max(150).optional(),
    description: z.string().trim().optional(),
    videoUrl: z.string().trim().optional(),
    content: z.string().trim().optional(),
    duration: z.number().min(0).optional(),
    resources: z.array(resourceSchema).optional(),
    order: z.number().int().min(0).optional(),
    isPreview: z.boolean().optional(),
  }),
};

export const idParamSchema = {
  params: z.object({ id: objectId }),
};

export const reorderLessonsSchema = {
  params: z.object({ moduleId: objectId }),
  body: z.object({
    orderedIds: z.array(objectId).min(1),
  }),
};
