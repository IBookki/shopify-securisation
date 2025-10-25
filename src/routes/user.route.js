import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.js';
import { requirePermission } from '../middlewares/permissions.js';
import { query } from '../config/db.js';

const router = Router();

router.get('/my-user', authMiddleware, requirePermission('can_get_my_user'), async (req, res) => {
  res.json({ id: req.user.id, name: req.user.name, email: req.user.email, role: req.user.role });
});

router.get('/users', authMiddleware, requirePermission('can_get_users'), async (req, res) => {
  const result = await query('SELECT id, name, email, role_id FROM users');
  res.json(result.rows);
});

export default router;
