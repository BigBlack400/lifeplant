const Task = require('../models/Task');
const User = require('../models/User');
const memoryStore = require('../config/memoryStore');

// @desc    Get all tasks for logged in user
// @route   GET /api/tasks
// @access  Private
exports.getTasks = async (req, res, next) => {
  try {
    const { status, category, priority } = req.query;
    let query = { user: req.user._id || req.user.id };

    if (status) query.status = status;
    if (category) query.category = category;
    if (priority) query.priority = priority;
    
    let tasks;
    if (process.env.USE_MEMORY_STORE === 'true') {
      tasks = await memoryStore.findTasks(query);
    } else {
      tasks = await Task.find(query).sort({ createdAt: -1 });
    }

    res.status(200).json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
exports.getTask = async (req, res, next) => {
  try {
    let task;
    if (process.env.USE_MEMORY_STORE === 'true') {
      task = await memoryStore.findTaskById(req.params.id);
    } else {
      task = await Task.findById(req.params.id);
    }

    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }

    const userId = req.user._id || req.user.id;
    const hasAccess = task.user.toString() === userId;
    if (!hasAccess) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

// @desc    Create task
// @route   POST /api/tasks
// @access  Private
exports.createTask = async (req, res, next) => {
  try {
    req.body.user = req.user._id || req.user.id;
    let task;
    if (process.env.USE_MEMORY_STORE === 'true') {
      task = await memoryStore.createTask(req.body);
    } else {
      task = await Task.create(req.body);
    }
    res.status(201).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = async (req, res, next) => {
  try {
    let task;
    if (process.env.USE_MEMORY_STORE === 'true') {
      task = await memoryStore.findTaskById(req.params.id);
    } else {
      task = await Task.findById(req.params.id);
    }

    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }

    const userId = req.user._id || req.user.id;
    if (task.user.toString() !== userId) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    if (process.env.USE_MEMORY_STORE === 'true') {
      task = await memoryStore.updateTask(req.params.id, req.body);
    } else {
      task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    }

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
exports.deleteTask = async (req, res, next) => {
  try {
    let task;
    if (process.env.USE_MEMORY_STORE === 'true') {
      task = await memoryStore.findTaskById(req.params.id);
    } else {
      task = await Task.findById(req.params.id);
    }

    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }

    const userId = req.user._id || req.user.id;
    if (task.user.toString() !== userId) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    if (process.env.USE_MEMORY_STORE === 'true') {
      await memoryStore.deleteTask(req.params.id);
    } else {
      await task.deleteOne();
    }

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

// @desc    Get task analytics
// @route   GET /api/tasks/analytics
// @access  Private
exports.getTaskAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    
    if (process.env.USE_MEMORY_STORE === 'true') {
      const stats = await memoryStore.getTaskStats(userId);
      return res.status(200).json({ success: true, data: stats });
    }
    
    const totalTasks = await Task.countDocuments({ user: userId });
    const completedTasks = await Task.countDocuments({ user: userId, status: 'completed' });
    const pendingTasks = await Task.countDocuments({ user: userId, status: 'pending' });
    const inProgressTasks = await Task.countDocuments({ user: userId, status: 'in-progress' });
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    res.status(200).json({
      success: true,
      data: { totalTasks, completedTasks, pendingTasks, inProgressTasks, completionRate }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Share task
// @route   POST /api/tasks/:id/share
// @access  Private
exports.shareTask = async (req, res, next) => {
  try {
    const { userId, permission } = req.body;
    let task;
    if (process.env.USE_MEMORY_STORE === 'true') {
      task = await memoryStore.findTaskById(req.params.id);
    } else {
      task = await Task.findById(req.params.id);
    }

    if (!task) {
      return res.status(404).json({ success: false, error: 'Task not found' });
    }

    const currentUserId = req.user._id || req.user.id;
    if (task.user.toString() !== currentUserId) {
      return res.status(403).json({ success: false, error: 'Only owner can share' });
    }

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};
