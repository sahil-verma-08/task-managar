import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { useAuth } from '../state/AuthContext';

export function AuthPage({ mode }) {
  const isSignup = mode === 'signup';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [saving, setSaving] = useState(false);
  const { user, login, signup } = useAuth();
  const navigate = useNavigate();

  if (user) return <Navigate to="/dashboard" replace />;

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    const ok = isSignup ? await signup(form) : await login({ email: form.email, password: form.password });
    setSaving(false);
    if (ok) navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-4 py-10 lg:grid-cols-[1fr_420px]">
        <section className="space-y-8">
          <div className="inline-flex items-center rounded-full border bg-card px-3 py-1 text-sm font-semibold text-muted-foreground">
            Built for project teams with real permissions
          </div>
          <div className="max-w-2xl space-y-5">
            <h1 className="text-4xl font-black tracking-normal md:text-6xl">Team Task Manager</h1>
            <p className="text-lg leading-8 text-muted-foreground">
              A focused workspace for Admins and Members to plan projects, assign work, and keep overdue tasks visible.
            </p>
          </div>
          <div className="grid max-w-2xl gap-3 sm:grid-cols-3">
            {['Secure cookies', 'Kanban workflows', 'Admin controls'].map((item) => (
              <div key={item} className="flex items-center gap-2 rounded-md border bg-card p-3 text-sm font-semibold">
                <CheckCircle2 size={18} className="text-primary" />
                {item}
              </div>
            ))}
          </div>
        </section>

        <Card className="p-6">
          <div className="mb-6">
            <h2 className="text-2xl font-black">{isSignup ? 'Create account' : 'Welcome back'}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {isSignup ? 'Signup creates a Member account.' : 'Use your workspace credentials.'}
            </p>
          </div>
          <form className="space-y-4" onSubmit={submit}>
            {isSignup && (
              <label className="space-y-2 text-sm font-semibold">
                Name
                <Input name="name" value={form.name} onChange={update} minLength={2} required />
              </label>
            )}
            <label className="space-y-2 text-sm font-semibold">
              Email
              <Input name="email" type="email" value={form.email} onChange={update} required />
            </label>
            <label className="space-y-2 text-sm font-semibold">
              Password
              <Input name="password" type="password" value={form.password} onChange={update} minLength={8} required />
            </label>
            <Button className="w-full" disabled={saving}>
              {saving ? 'Please wait...' : isSignup ? 'Create account' : 'Sign in'}
              <ArrowRight size={18} />
            </Button>
          </form>
          <p className="mt-5 text-center text-sm text-muted-foreground">
            {isSignup ? 'Already have an account?' : 'Need an account?'}{' '}
            <Link className="font-bold text-primary" to={isSignup ? '/login' : '/signup'}>
              {isSignup ? 'Sign in' : 'Sign up'}
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
