import { z } from 'zod';

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

export const taskIdParams = z.object({
  params: z.object({ id: objectId })
});

export const taskQuerySchema = z.object({
  query: z.object({
    projectId: objectId.optional(),
    search: z.string().trim().optional().default(''),
    status: z.enum(['Todo', 'In Progress', 'Completed']).optional(),
    priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).optional()
  })
});

export const createTaskSchema = z.object({
  body: z.object({
    title: z.string().trim().min(2).max(160),
    description: z.string().trim().max(2000).optional().default(''),
    status: z.enum(['Todo', 'In Progress', 'Completed']).optional().default('Todo'),
    assignedTo: objectId,
    dueDate: z.coerce.date(),
    projectId: objectId,
    priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).default('Medium')
  })
});

export const updateTaskSchema = z.object({
  params: z.object({ id: objectId }),
  body: z
    .object({
      title: z.string().trim().min(2).max(160).optional(),
      description: z.string().trim().max(2000).optional(),
      status: z.enum(['Todo', 'In Progress', 'Completed']).optional(),
      assignedTo: objectId.optional(),
      dueDate: z.coerce.date().optional(),
      priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).optional()
    })
    .refine((value) => Object.keys(value).length > 0, 'At least one field is required')
});
