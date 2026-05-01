import createError from 'http-errors';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function assertProjectAccess(user, projectId) {
  const project = await Project.findById(projectId);
  if (!project) throw createError(404, 'Project not found');
  const isMember = project.members.some((member) => member.user.toString() === user._id.toString());
  if (user.role !== 'Admin' && !isMember) throw createError(403, 'No access to this project');
  return project;
}

export const listTasks = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.projectId) filter.projectId = req.query.projectId;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.priority) filter.priority = req.query.priority;
  if (req.query.search) filter.$text = { $search: req.query.search };

  if (req.user.role !== 'Admin') {
    const projects = await Project.find({ 'members.user': req.user._id }).select('_id');
    filter.projectId = req.query.projectId ? req.query.projectId : { $in: projects.map((project) => project._id) };
  }

  const tasks = await Task.find(filter)
    .populate('assignedTo', 'name email role')
    .populate('projectId', 'name')
    .sort({ dueDate: 1 });

  res.json({ tasks });
});

export const createTask = asyncHandler(async (req, res) => {
  const project = await assertProjectAccess(req.user, req.body.projectId);
  const assigneeIsMember = project.members.some((member) => member.user.toString() === req.body.assignedTo);
  if (!assigneeIsMember) throw createError(422, 'Assignee must be a project member');

  const task = await Task.create(req.body);
  await task.populate('assignedTo', 'name email role');
  await task.populate('projectId', 'name');
  res.status(201).json({ task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw createError(404, 'Task not found');

  const project = await assertProjectAccess(req.user, task.projectId);
  if (req.body.assignedTo) {
    const assigneeIsMember = project.members.some((member) => member.user.toString() === req.body.assignedTo);
    if (!assigneeIsMember) throw createError(422, 'Assignee must be a project member');
  }

  Object.assign(task, req.body);
  await task.save();
  await task.populate('assignedTo', 'name email role');
  await task.populate('projectId', 'name');
  res.json({ task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw createError(404, 'Task not found');
  await assertProjectAccess(req.user, task.projectId);
  await task.deleteOne();
  res.status(204).send();
});

export const dashboardStats = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role !== 'Admin') {
    const projects = await Project.find({ 'members.user': req.user._id }).select('_id');
    filter.projectId = { $in: projects.map((project) => project._id) };
  }

  const now = new Date();
  const [total, completed, overdue, byPriority, byStatus] = await Promise.all([
    Task.countDocuments(filter),
    Task.countDocuments({ ...filter, status: 'Completed' }),
    Task.countDocuments({ ...filter, status: { $ne: 'Completed' }, dueDate: { $lt: now } }),
    Task.aggregate([{ $match: filter }, { $group: { _id: '$priority', count: { $sum: 1 } } }]),
    Task.aggregate([{ $match: filter }, { $group: { _id: '$status', count: { $sum: 1 } } }])
  ]);

  res.json({
    stats: {
      total,
      completed,
      pending: total - completed,
      overdue,
      byPriority,
      byStatus
    }
  });
});
