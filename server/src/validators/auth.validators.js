import { z } from 'zod';

const email = z.string().email().trim().toLowerCase();
const password = z.string().min(8, 'Password must be at least 8 characters');

export const signupSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
    email,
    password
  })
});

export const loginSchema = z.object({
  body: z.object({
    email,
    password: z.string().min(1)
  })
});
