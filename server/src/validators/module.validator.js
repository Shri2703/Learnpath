import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const createModuleSchema = {
  params: z.object({ courseId: objectId }),
  body: z.object({
    title: z.string().trim().min(2).max(150),
    description: z.string().trim().optional().default(''),
    order: z.number().int().min(0).optional(),
  }),
};

export const updateModuleSchema = {
  params: z.object({ id: objectId }),
  body: z.object({
    title: z.string().trim().min(2).max(150).optional(),
    description: z.string().trim().optional(),
    order: z.number().int().min(0).optional(),
  }),
};

export const idParamSchema = {
  params: z.object({ id: objectId }),
};

export const reorderModulesSchema = {
  params: z.object({ courseId: objectId }),
  body: z.object({
    orderedIds: z.array(objectId).min(1),
  }),
};
