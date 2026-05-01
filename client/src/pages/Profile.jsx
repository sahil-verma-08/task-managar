import { Mail, Shield, User } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../state/AuthContext';
import { initials } from '../lib/utils';

export function Profile() {
  const { user } = useAuth();

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-black">Profile</h1>
        <p className="mt-1 text-muted-foreground">Your workspace identity and access level.</p>
      </div>
      <Card className="p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="grid h-20 w-20 place-items-center rounded-lg bg-accent text-2xl font-black text-accent-foreground">
            {initials(user.name)}
          </div>
          <div>
            <h2 className="text-2xl font-black">{user.name}</h2>
            <Badge tone={user.role === 'Admin' ? 'teal' : 'gray'} className="mt-2">
              {user.role}
            </Badge>
          </div>
        </div>
        <div className="mt-8 grid gap-3">
          <div className="flex items-center gap-3 rounded-md border p-4">
            <User size={18} className="text-primary" />
            <span className="font-semibold">{user.name}</span>
          </div>
          <div className="flex items-center gap-3 rounded-md border p-4">
            <Mail size={18} className="text-primary" />
            <span className="font-semibold">{user.email}</span>
          </div>
          <div className="flex items-center gap-3 rounded-md border p-4">
            <Shield size={18} className="text-primary" />
            <span className="font-semibold">{user.role}</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
