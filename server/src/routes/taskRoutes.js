import { Router } from 'express';
import { createTask, dashboardStats, deleteTask, listTasks, updateTask } from '../controllers/taskController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import { createTaskSchema, taskIdParams, taskQuerySchema, updateTaskSchema } from '../validators/task.validators.js';

const router = Router();

router.use(authMiddleware);
router.get('/dashboard/stats', dashboardStats);
router.get('/', validate(taskQuerySchema), listTasks);
router.post('/', validate(createTaskSchema), createTask);
router.patch('/:id', validate(updateTaskSchema), updateTask);
router.delete('/:id', validate(taskIdParams), deleteTask);

export default router;
