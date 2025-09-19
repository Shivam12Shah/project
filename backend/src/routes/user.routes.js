import { Router } from 'express';
import { authenticateToken, requireAdmin } from '../middleware/authMiddleware.js';
import { createUser, listUsers, removeUser } from '../controllers/user.controller.js';

const router = Router();

router.use(authenticateToken, requireAdmin);

router.get('/', listUsers);
router.post('/', createUser);
router.delete('/:id', removeUser);

export default router;


