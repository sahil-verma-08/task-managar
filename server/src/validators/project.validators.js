import { z } from 'zod';

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

export const projectIdParams = z.object({
  params: z.object({ id: objectId })
});

export const createProjectSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(120),
    description: z.string().trim().max(1200).optional().default(''),
    members: z
      .array(
        z.object({
          user: objectId,
          projectRole: z.enum(['Manager', 'Contributor', 'Viewer']).default('Contributor')
        })
      )
      .optional()
      .default([])
  })
});

export const updateProjectMembersSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    members: z.array(
      z.object({
        user: objectId,
        projectRole: z.enum(['Manager', 'Contributor', 'Viewer']).default('Contributor')
      })
    )
  })
});
