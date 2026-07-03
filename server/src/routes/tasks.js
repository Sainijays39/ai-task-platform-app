const express = require('express');
const Task = require('../models/Task');
const { OPERATIONS } = require('../models/Task');
const requireAuth = require('../middleware/auth');
const { enqueueTask } = require('../queue/producer');

const router = express.Router();
router.use(requireAuth);

router.post('/', async (req, res, next) => {
  try {
    const { title, inputText, operationType } = req.body;

    if (!title || !inputText || !operationType) {
      return res.status(400).json({ message: 'title, inputText and operationType are required' });
    }
    if (!OPERATIONS.includes(operationType)) {
      return res.status(400).json({ message: `operationType must be one of: ${OPERATIONS.join(', ')}` });
    }

    const task = await Task.create({
      user: req.userId,
      title,
      inputText,
      operationType,
      status: 'PENDING',
      logs: ['Task created'],
    });

    await enqueueTask(task._id);

    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const tasks = await Task.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
