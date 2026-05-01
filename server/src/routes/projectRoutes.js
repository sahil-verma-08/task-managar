import { Router } from 'express';
import {
  createProject,
  deleteProject,
  listProjects,
  updateProjectMembers
} from '../controllers/projectController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import {
  createProjectSchema,
  projectIdParams,
  updateProjectMembersSchema
} from '../validators/project.validators.js';

const router = Router();

router.use(authMiddleware);
router.get('/', listProjects);
router.post('/', validate(createProjectSchema), createProject);
router.patch('/:id/members', validate(updateProjectMembersSchema), updateProjectMembers);
router.delete('/:id', requireRole('Admin'), validate(projectIdParams), deleteProject);

export default router;
