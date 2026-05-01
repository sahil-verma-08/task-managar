import { z } from 'zod';

export const createUserSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().email().trim().toLowerCase(),
    password: z.string().min(8),
    role: z.enum(['Admin', 'Member']).default('Member')
  })
});

export const searchUsersSchema = z.object({
  query: z.object({
    q: z.string().trim().optional().default('')
  })
});
