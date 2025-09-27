import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { User } from '../models/User.js';

const router = Router();

function sign(user) {
  const payload = { id: user._id.toString(), username: user.username, role: user.role };
  const token = jwt.sign(payload, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '7d' });
  return { token, user: payload };
}

router.post('/register',
  body('username').isString().trim().notEmpty(),
  body('password').isString().isLength({ min: 6 }),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const { username, password } = req.body;
      const exists = await User.findOne({ username });
      if (exists) return res.status(400).json({ error: 'Username already exists' });
      const user = await User.create({ username, password, role: 'user' });
      res.status(201).json({ id: user._id, username: user.username, role: user.role });
    } catch (e) { next(e); }
  }
);

router.post('/login',
  body('username').isString().trim().notEmpty(),
  body('password').isString().notEmpty(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const { username, password } = req.body;
      const user = await User.findOne({ username });
      if (!user) return res.status(401).json({ error: 'Invalid credentials' });
      const match = await user.comparePassword(password);
      if (!match) return res.status(401).json({ error: 'Invalid credentials' });
      const { token, user: payload } = sign(user);
      res.json({ token, user: payload });
    } catch (e) { next(e); }
  }
);

export default router;
