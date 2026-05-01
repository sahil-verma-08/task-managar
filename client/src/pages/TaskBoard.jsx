import { DndContext, PointerSensor, useDroppable, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { format } from 'date-fns';
import { CalendarDays, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { TaskForm } from '../components/forms/TaskForm';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Select } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { api, messageFromError } from '../lib/api';
import { cn, overdue } from '../lib/utils';

const statuses = ['Todo', 'In Progress', 'Completed'];

function priorityTone(priority) {
  return priority === 'Urgent' ? 'red' : priority === 'High' ? 'amber' : priority === 'Low' ? 'gray' : 'teal';
}

function TaskCard({ task, onEdit, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task._id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={cn('p-4 transition', isDragging && 'opacity-60 ring-2 ring-primary')}
      {...attributes}
      {...listeners}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold leading-6">{task.title}</h3>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{task.description || 'No description.'}</p>
        </div>
        <div className="flex shrink-0 gap-1">
          <Button variant="ghost" size="icon" onClick={onEdit} aria-label="Edit task">
            <Edit3 size={16} />
          </Button>
          <Button variant="ghost" size="icon" onClick={onDelete} aria-label="Delete task">
            <Trash2 size={16} className="text-destructive" />
          </Button>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Badge tone={priorityTone(task.priority)}>{task.priority}</Badge>
        {overdue(task) && <Badge tone="red">Overdue</Badge>}
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="truncate font-semibold">{task.assignedTo?.name || 'Unassigned'}</span>
        <span className="inline-flex items-center gap-1">
          <CalendarDays size={14} />
          {format(new Date(task.dueDate), 'MMM d')}
        </span>
      </div>
    </Card>
  );
}

function Column({ status, tasks, children }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section className="min-h-[32rem] rounded-lg border bg-muted/45 p-3">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-black">{status}</h2>
        <Badge>{tasks.length}</Badge>
      </div>
      <SortableContext items={tasks.map((task) => task._id)} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className={cn('space-y-3 rounded-md transition', isOver && 'bg-primary/5')}>
          {children}
        </div>
      </SortableContext>
    </section>
  );
}

export function TaskBoard() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filters, setFilters] = useState({ search: '', projectId: '', priority: '' });
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const load = async () => {
    setLoading(true);
    const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
    const [{ data: taskData }, { data: projectData }] = await Promise.all([
      api.get('/tasks', { params }),
      api.get('/projects')
    ]);
    setTasks(taskData.tasks);
    setProjects(projectData.projects);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const grouped = useMemo(
    () => Object.fromEntries(statuses.map((status) => [status, tasks.filter((task) => task.status === status)])),
    [tasks]
  );

  const submitTask = async (payload) => {
    setSaving(true);
    try {
      if (editing) {
        const updatePayload = { ...payload };
        delete updatePayload.projectId;
        const { data } = await api.patch(`/tasks/${editing._id}`, updatePayload);
        setTasks((current) => current.map((task) => (task._id === editing._id ? data.task : task)));
        toast.success('Task updated');
      } else {
        const { data } = await api.post('/tasks', payload);
        setTasks((current) => [data.task, ...current]);
        toast.success('Task created');
      }
      setModalOpen(false);
      setEditing(null);
    } catch (error) {
      toast.error(messageFromError(error));
    } finally {
      setSaving(false);
    }
  };

  const deleteTask = async (id) => {
    if (!confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((current) => current.filter((task) => task._id !== id));
      toast.success('Task deleted');
    } catch (error) {
      toast.error(messageFromError(error));
    }
  };

  const onDragEnd = async ({ active, over }) => {
    if (!over) return;
    const nextStatus = statuses.includes(over.id) ? over.id : tasks.find((task) => task._id === over.id)?.status;
    const task = tasks.find((item) => item._id === active.id);
    if (!task || !nextStatus || task.status === nextStatus) return;

    setTasks((current) => current.map((item) => (item._id === task._id ? { ...item, status: nextStatus } : item)));
    try {
      await api.patch(`/tasks/${task._id}`, { status: nextStatus });
    } catch (error) {
      setTasks((current) => current.map((item) => (item._id === task._id ? task : item)));
      toast.error(messageFromError(error));
    }
  };

  const applyFilters = async (event) => {
    event.preventDefault();
    await load();
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-60" />
        <div className="grid gap-4 xl:grid-cols-3">{statuses.map((status) => <Skeleton key={status} className="h-96" />)}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-black">Task board</h1>
          <p className="mt-1 text-muted-foreground">Drag cards between columns to update status.</p>
        </div>
        <Button onClick={() => { setEditing(null); setModalOpen(true); }}>
          <Plus size={18} />
          New task
        </Button>
      </div>

      <form className="grid gap-3 rounded-lg border bg-card p-3 md:grid-cols-[1fr_220px_180px_auto]" onSubmit={applyFilters}>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 text-muted-foreground" size={18} />
          <Input className="pl-10" placeholder="Search tasks" value={filters.search} onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))} />
        </div>
        <Select value={filters.projectId} onChange={(event) => setFilters((current) => ({ ...current, projectId: event.target.value }))}>
          <option value="">All projects</option>
          {projects.map((project) => (
            <option key={project._id} value={project._id}>
              {project.name}
            </option>
          ))}
        </Select>
        <Select value={filters.priority} onChange={(event) => setFilters((current) => ({ ...current, priority: event.target.value }))}>
          <option value="">All priorities</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
          <option>Urgent</option>
        </Select>
        <Button>Filter</Button>
      </form>

      <DndContext sensors={sensors} onDragEnd={onDragEnd}>
        <div className="grid gap-4 xl:grid-cols-3">
          {statuses.map((status) => (
            <Column key={status} status={status} tasks={grouped[status]}>
              {grouped[status].map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onEdit={() => {
                    setEditing(task);
                    setModalOpen(true);
                  }}
                  onDelete={() => deleteTask(task._id)}
                />
              ))}
            </Column>
          ))}
        </div>
      </DndContext>

      <Modal title={editing ? 'Edit task' : 'Create task'} open={modalOpen} onClose={() => setModalOpen(false)}>
        <TaskForm
          projects={projects}
          task={editing}
          defaultProjectId={filters.projectId}
          saving={saving}
          onSubmit={submitTask}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  );
}
