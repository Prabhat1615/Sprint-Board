import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { User } from '../models/User.js';
import { adminOnly, authRequired } from '../middleware/auth.js';

const router = Router();

// List users (admin only)
router.get('/', authRequired, adminOnly, async (req, res, next) => {
  try {
    const users = await User.find({}, { username: 1, role: 1 }).sort({ createdAt: -1 });
    res.json(users.map(u => ({ id: u._id, username: u.username, role: u.role })));
  } catch (e) { next(e); }
});

// Create user (admin only)
router.post('/', authRequired, adminOnly,
  body('username').isString().trim().notEmpty(),
  body('password').isString().isLength({ min: 6 }),
  body('role').optional().isIn(['user', 'admin']),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const { username, password, role = 'user' } = req.body;
      const exists = await User.findOne({ username });
      if (exists) return res.status(400).json({ error: 'Username already exists' });
      const user = await User.create({ username, password, role });
      res.status(201).json({ id: user._id, username: user.username, role: user.role });
    } catch (e) { next(e); }
  }
);

// Delete user (admin only, prevent deleting self)
router.delete('/:id', authRequired, adminOnly, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (id === req.user.id) return res.status(400).json({ error: 'Cannot delete your own user' });
    await User.deleteOne({ _id: id });
    res.status(204).end();
  } catch (e) { next(e); }
});

export default router;
