import { Router } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { createTask, deleteTask, getTask, listTasks, updatePriority, updateStatus, updateTask } from '../controllers/task.controller.js';

const router = Router();

router.use(authenticateToken);

router.post('/', createTask);
router.get('/', listTasks);
router.get('/:id', getTask);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);
router.patch('/:id/status', updateStatus);
router.patch('/:id/priority', updatePriority);

export default router;


