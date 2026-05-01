import { useEffect, useState } from 'react';
import { Button } from '../ui/Button';
import { Input, Select, Textarea } from '../ui/Input';

const emptyTask = {
  title: '',
  description: '',
  status: 'Todo',
  assignedTo: '',
  dueDate: '',
  priority: 'Medium',
  projectId: ''
};

export function TaskForm({ projects, task, defaultProjectId, onSubmit, onCancel, saving }) {
  const [form, setForm] = useState(emptyTask);

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title,
        description: task.description || '',
        status: task.status,
        assignedTo: task.assignedTo?._id || task.assignedTo?.id || '',
        dueDate: task.dueDate?.slice(0, 10) || '',
        priority: task.priority,
        projectId: task.projectId?._id || task.projectId?.id || task.projectId || ''
      });
    } else {
      setForm({ ...emptyTask, projectId: defaultProjectId || projects[0]?._id || '' });
    }
  }, [task, projects, defaultProjectId]);

  const selectedProject = projects.find((project) => project._id === form.projectId);

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = (event) => {
    event.preventDefault();
    onSubmit(form);
  };

  return (
    <form className="space-y-4" onSubmit={submit}>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2 text-sm font-semibold">
          Title
          <Input name="title" value={form.title} onChange={update} required />
        </label>
        <label className="space-y-2 text-sm font-semibold">
          Project
          <Select name="projectId" value={form.projectId} onChange={update} required disabled={Boolean(task)}>
            <option value="">Select project</option>
            {projects.map((project) => (
              <option key={project._id} value={project._id}>
                {project.name}
              </option>
            ))}
          </Select>
        </label>
      </div>
      <label className="space-y-2 text-sm font-semibold">
        Description
        <Textarea name="description" value={form.description} onChange={update} />
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2 text-sm font-semibold">
          Assignee
          <Select name="assignedTo" value={form.assignedTo} onChange={update} required>
            <option value="">Select member</option>
            {selectedProject?.members?.map((member) => (
              <option key={member.user._id} value={member.user._id}>
                {member.user.name}
              </option>
            ))}
          </Select>
        </label>
        <label className="space-y-2 text-sm font-semibold">
          Due date
          <Input name="dueDate" type="date" value={form.dueDate} onChange={update} required />
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2 text-sm font-semibold">
          Status
          <Select name="status" value={form.status} onChange={update}>
            <option>Todo</option>
            <option>In Progress</option>
            <option>Completed</option>
          </Select>
        </label>
        <label className="space-y-2 text-sm font-semibold">
          Priority
          <Select name="priority" value={form.priority} onChange={update}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
            <option>Urgent</option>
          </Select>
        </label>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button disabled={saving}>{saving ? 'Saving...' : 'Save task'}</Button>
      </div>
    </form>
  );
}
