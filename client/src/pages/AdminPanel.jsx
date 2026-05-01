import { ShieldPlus, UserPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Navigate } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input, Select } from '../components/ui/Input';
import { Skeleton } from '../components/ui/Skeleton';
import { api, messageFromError } from '../lib/api';
import { useAuth } from '../state/AuthContext';

export function AdminPanel() {
  const { isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'Member' });

  useEffect(() => {
    if (!isAdmin) return;
    api.get('/users').then(({ data }) => setUsers(data.users)).finally(() => setLoading(false));
  }, [isAdmin]);

  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const createUser = async (event) => {
    event.preventDefault();
    try {
      const { data } = await api.post('/users', form);
      setUsers((current) => [data.user, ...current]);
      setForm({ name: '', email: '', password: '', role: 'Member' });
      toast.success(`${data.user.role} created`);
    } catch (error) {
      toast.error(messageFromError(error));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black">Admin panel</h1>
        <p className="mt-1 text-muted-foreground">Create users, including Admins, from a protected route.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-[420px_1fr]">
        <Card className="p-5">
          <div className="mb-5 flex items-center gap-2">
            <ShieldPlus size={20} className="text-primary" />
            <h2 className="font-black">Create user</h2>
          </div>
          <form className="space-y-4" onSubmit={createUser}>
            <Input name="name" placeholder="Full name" value={form.name} onChange={update} required />
            <Input name="email" type="email" placeholder="Email" value={form.email} onChange={update} required />
            <Input name="password" type="password" placeholder="Temporary password" value={form.password} onChange={update} minLength={8} required />
            <Select name="role" value={form.role} onChange={update}>
              <option>Member</option>
              <option>Admin</option>
            </Select>
            <Button className="w-full">
              <UserPlus size={18} />
              Create user
            </Button>
          </form>
        </Card>
        <Card className="overflow-hidden">
          <div className="border-b p-5">
            <h2 className="font-black">Users</h2>
          </div>
          {loading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3].map((item) => <Skeleton key={item} className="h-14" />)}
            </div>
          ) : (
            <div className="divide-y">
              {users.map((user) => (
                <div key={user._id || user.id} className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="truncate font-bold">{user.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                  </div>
                  <Badge tone={user.role === 'Admin' ? 'teal' : 'gray'}>{user.role}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
