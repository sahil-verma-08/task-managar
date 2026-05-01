import createError from 'http-errors';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function normalizeMembers(members, currentUserId) {
  const map = new Map();
  map.set(currentUserId.toString(), { user: currentUserId, projectRole: 'Manager' });
  members.forEach((member) => {
    map.set(member.user.toString(), member);
  });
  return Array.from(map.values());
}

export const listProjects = asyncHandler(async (req, res) => {
  const filter =
    req.user.role === 'Admin'
      ? {}
      : {
          'members.user': req.user._id
        };

  const projects = await Project.find(filter)
    .populate('createdBy', 'name email role')
    .populate('members.user', 'name email role')
    .sort({ updatedAt: -1 });

  res.json({ projects });
});

export const createProject = asyncHandler(async (req, res) => {
  const project = await Project.create({
    name: req.body.name,
    description: req.body.description,
    createdBy: req.user._id,
    members: normalizeMembers(req.body.members, req.user._id)
  });

  await project.populate('createdBy', 'name email role');
  await project.populate('members.user', 'name email role');
  res.status(201).json({ project });
});

export const updateProjectMembers = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw createError(404, 'Project not found');

  const isManager = project.members.some(
    (member) => member.user.toString() === req.user._id.toString() && member.projectRole === 'Manager'
  );
  if (req.user.role !== 'Admin' && !isManager) {
    throw createError(403, 'Only Admins or project managers can update members');
  }

  project.members = normalizeMembers(req.body.members, project.createdBy);
  await project.save();
  await project.populate('members.user', 'name email role');
  res.json({ project });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw createError(404, 'Project not found');

  await Task.deleteMany({ projectId: project._id });
  await project.deleteOne();
  res.status(204).send();
});
