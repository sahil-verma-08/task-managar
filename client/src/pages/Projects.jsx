import { Plus, Search, Trash2, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Select, Textarea } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { api, messageFromError } from '../lib/api';
import { initials } from '../lib/utils';
import { useAuth } from '../state/AuthContext';

export function Projects() {
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [form, setForm] = useState({ name: '', description: '', members: [] });
  const { isAdmin } = useAuth();

  const load = async () => {
    setLoading(true);
    const [{ data: projectData }, { data: userData }] = await Promise.all([
      api.get('/projects'),
      api.get('/users/search')
    ]);
    setProjects(projectData.projects);
    setUsers(userData.users);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(
    () => projects.filter((project) => `${project.name} ${project.description}`.toLowerCase().includes(query.toLowerCase())),
    [projects, query]
  );

  const addMember = () => {
    const available = users.find((user) => !form.members.some((member) => member.user === user._id));
    if (available) setForm((current) => ({ ...current, members: [...current.members, { user: available._id, projectRole: 'Contributor' }] }));
  };

  const updateMember = (index, key, value) => {
    setForm((current) => ({
      ...current,
      members: current.members.map((member, memberIndex) => (memberIndex === index ? { ...member, [key]: value } : member))
    }));
  };

  const createProject = async (event) => {
    event.preventDefault();
    try {
      const { data } = await api.post('/projects', form);
      setProjects((current) => [data.project, ...current]);
      setForm({ name: '', description: '', members: [] });
      setOpen(false);
      toast.success('Project created');
    } catch (error) {
      toast.error(messageFromError(error));
    }
  };

  const deleteProject = async (id) => {
    if (!confirm('Delete this project and its tasks?')) return;
    try {
      await api.delete(`/projects/${id}`);
      setProjects((current) => current.filter((project) => project._id !== id));
      toast.success('Project deleted');
    } catch (error) {
      toast.error(messageFromError(error));
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-56" />
        <div className="grid gap-4 lg:grid-cols-2">{[1, 2, 3, 4].map((item) => <Skeleton key={item} className="h-56" />)}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-black">Projects</h1>
          <p className="mt-1 text-muted-foreground">Create workspaces and assign project-level roles.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus size={18} />
          New project
        </Button>
      </div>
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-2.5 text-muted-foreground" size={18} />
        <Input className="pl-10" placeholder="Search projects" value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {filtered.map((project) => (
          <Card key={project._id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-black">{project.name}</h2>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{project.description || 'No description yet.'}</p>
              </div>
              {isAdmin && (
                <Button variant="ghost" size="icon" onClick={() => deleteProject(project._id)} aria-label="Delete project">
                  <Trash2 size={18} className="text-destructive" />
                </Button>
              )}
            </div>
            <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
              <Users size={17} />
              {project.members.length} members
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {project.members.map((member) => (
                <div key={member.user._id} className="flex items-center gap-2 rounded-full border bg-background px-2 py-1">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-muted text-xs font-bold">{initials(member.user.name)}</span>
                  <span className="text-sm font-semibold">{member.user.name}</span>
                  <Badge tone={member.projectRole === 'Manager' ? 'teal' : 'gray'}>{member.projectRole}</Badge>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <Modal title="Create project" open={open} onClose={() => setOpen(false)}>
        <form className="space-y-4" onSubmit={createProject}>
          <label className="space-y-2 text-sm font-semibold">
            Project name
            <Input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required />
          </label>
          <label className="space-y-2 text-sm font-semibold">
            Description
            <Textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
          </label>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Members</p>
              <Button type="button" variant="secondary" size="sm" onClick={addMember}>
                Add member
              </Button>
            </div>
            {form.members.map((member, index) => (
              <div key={`${member.user}-${index}`} className="grid gap-2 rounded-md border p-3 md:grid-cols-2">
                <Select value={member.user} onChange={(event) => updateMember(index, 'user', event.target.value)}>
                  {users.map((user) => (
                    <option key={user._id} value={user._id}>
                      {user.name}
                    </option>
                  ))}
                </Select>
                <Select value={member.projectRole} onChange={(event) => updateMember(index, 'projectRole', event.target.value)}>
                  <option>Manager</option>
                  <option>Contributor</option>
                  <option>Viewer</option>
                </Select>
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button>Create project</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
