import { Router } from 'express';
import { createUser, listUsers, searchUsers } from '../controllers/userController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import { createUserSchema, searchUsersSchema } from '../validators/user.validators.js';

const router = Router();

router.use(authMiddleware);
router.get('/', requireRole('Admin'), listUsers);
router.post('/', requireRole('Admin'), validate(createUserSchema), createUser);
router.get('/search', validate(searchUsersSchema), searchUsers);

export default router;
