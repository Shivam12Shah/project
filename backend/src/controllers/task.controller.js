import Task from '../models/Task.js';

export async function createTask(req, res) {
  const payload = { ...req.body, createdBy: req.user.id };
  const task = await Task.create(payload);
  res.status(201).json(task);
}

export async function listTasks(req, res) {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '10', 10);
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.user.role !== 'admin') {
    filter.$or = [{ createdBy: req.user.id }, { assignedUser: req.user.id }];
  }

  const [items, total] = await Promise.all([
    Task.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('assignedUser', 'name email'),
    Task.countDocuments(filter)
  ]);

  res.json({ items, total, page, pages: Math.ceil(total / limit) });
}

export async function getTask(req, res) {
  const task = await Task.findById(req.params.id).populate('assignedUser', 'name email');
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (req.user.role !== 'admin' && ![task.createdBy?.toString(), task.assignedUser?._id?.toString()].includes(req.user.id)) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  res.json(task);
}

export async function updateTask(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (req.user.role !== 'admin' && task.createdBy.toString() !== req.user.id) {
    return res.status(403).json({ message: 'Only creator or admin can update' });
  }
  Object.assign(task, req.body);
  await task.save();
  res.json(task);
}

export async function deleteTask(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (req.user.role !== 'admin' && task.createdBy.toString() !== req.user.id) {
    return res.status(403).json({ message: 'Only creator or admin can delete' });
  }
  await task.deleteOne();
  res.json({ message: 'Deleted' });
}

export async function updateStatus(req, res) {
  const { status } = req.body; // 'pending' | 'completed'
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (req.user.role !== 'admin' && ![task.createdBy.toString(), task.assignedUser?.toString()].includes(req.user.id)) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  task.status = status;
  await task.save();
  res.json(task);
}

export async function updatePriority(req, res) {
  const { priority } = req.body; // 'low' | 'medium' | 'high'
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (req.user.role !== 'admin' && task.createdBy.toString() !== req.user.id) {
    return res.status(403).json({ message: 'Only creator or admin can set priority' });
  }
  task.priority = priority;
  await task.save();
  res.json(task);
}


