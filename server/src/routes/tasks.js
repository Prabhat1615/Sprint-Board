import { Router } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { Task } from '../models/Task.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

// List tasks with pagination and optional filters
router.get('/', authRequired,
  query('page').optional().toInt().isInt({ min: 1 }),
  query('pageSize').optional().toInt().isInt({ min: 1, max: 100 }),
  query('assignedTo').optional().isString(),
  query('search').optional().isString(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const page = req.query.page || 1;
      const pageSize = req.query.pageSize || 10;
      const { assignedTo, search } = req.query;

      const filter = {};
      if (assignedTo) filter.assignedTo = assignedTo;
      if (search) {
        filter.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
        ];
      }

      const total = await Task.countDocuments(filter);
      const items = await Task.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .lean();
      res.json({ items, total, page, pageSize });
    } catch (e) { next(e); }
  }
);

// Get by id
router.get('/:id', authRequired, param('id').isMongoId(), async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
  } catch (e) { next(e); }
});

// Create
router.post('/', authRequired,
  body('title').isString().trim().notEmpty(),
  body('dueDate').isString().trim().notEmpty(),
  body('description').optional().isString(),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('status').optional().isIn(['pending', 'in_progress', 'completed']),
  body('assignedTo').optional().isMongoId(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const task = await Task.create(req.body);
      res.status(201).json(task);
    } catch (e) { next(e); }
  }
);

// Update
router.put('/:id', authRequired,
  param('id').isMongoId(),
  body('title').optional().isString().trim().notEmpty(),
  body('dueDate').optional().isString().trim().notEmpty(),
  body('description').optional().isString(),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('status').optional().isIn(['pending', 'in_progress', 'completed']),
  body('assignedTo').optional({ values: 'falsy' }).isMongoId().withMessage('assignedTo must be a valid user id'),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
      if (!task) return res.status(404).json({ error: 'Task not found' });
      res.json(task);
    } catch (e) { next(e); }
  }
);

// Delete
router.delete('/:id', authRequired, param('id').isMongoId(), async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const result = await Task.deleteOne({ _id: req.params.id });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Task not found' });
    res.status(204).end();
  } catch (e) { next(e); }
});

// Status update
router.patch('/:id/status', authRequired,
  param('id').isMongoId(),
  body('status').isIn(['pending', 'in_progress', 'completed']),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const task = await Task.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
      if (!task) return res.status(404).json({ error: 'Task not found' });
      res.json(task);
    } catch (e) { next(e); }
  }
);

// Priority move
router.patch('/:id/priority', authRequired,
  param('id').isMongoId(),
  body('priority').isIn(['low', 'medium', 'high']),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const task = await Task.findByIdAndUpdate(req.params.id, { priority: req.body.priority }, { new: true });
      if (!task) return res.status(404).json({ error: 'Task not found' });
      res.json(task);
    } catch (e) { next(e); }
  }
);

// Assign to user
router.patch('/:id/assign', authRequired,
  param('id').isMongoId(),
  body('assignedTo').optional({ values: 'falsy' }).isMongoId(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const assignedTo = req.body.assignedTo || null;
      const task = await Task.findByIdAndUpdate(req.params.id, { assignedTo }, { new: true });
      if (!task) return res.status(404).json({ error: 'Task not found' });
      res.json(task);
    } catch (e) { next(e); }
  }
);

export default router;
