import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const courseIdParamSchema = {
  params: z.object({ courseId: objectId }),
};

export const progressSchema = {
  params: z.object({ courseId: objectId }),
  body: z.object({
    lessonId: objectId,
    completed: z.boolean().default(true),
  }),
};
