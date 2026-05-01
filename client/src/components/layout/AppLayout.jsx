import {
  BarChart3,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Moon,
  PanelLeftClose,
  Shield,
  Sun,
  UserCircle
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { initials } from '../../lib/utils';
import { useAuth } from '../../state/AuthContext';
import { useTheme } from '../../state/ThemeContext';

const nav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/tasks', label: 'Task board', icon: BarChart3 },
  { to: '/admin', label: 'Admin panel', icon: Shield, admin: true },
  { to: '/profile', label: 'Profile', icon: UserCircle }
];

export function AppLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const signOut = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 border-r bg-card p-4 transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="grid h-10 w-10 place-items-center rounded-md bg-primary text-sm font-black text-primary-foreground">
              TT
            </div>
            <div>
              <p className="text-sm font-bold">Team Task Manager</p>
              <p className="text-xs text-muted-foreground">Role-based workspace</p>
            </div>
          </div>

          <nav className="mt-8 space-y-1">
            {nav
              .filter((item) => !item.admin || isAdmin)
              .map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition ${
                      isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`
                  }
                >
                  <item.icon size={18} />
                  {item.label}
                </NavLink>
              ))}
          </nav>

          <div className="mt-auto rounded-lg border bg-background p-3">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-accent font-bold text-accent-foreground">
                {initials(user?.name)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{user?.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <Badge tone={isAdmin ? 'teal' : 'gray'}>{user?.role}</Badge>
              <Button variant="ghost" size="icon" onClick={signOut} aria-label="Sign out">
                <LogOut size={17} />
              </Button>
            </div>
          </div>
        </div>
      </aside>

      {open && <button className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-background/90 px-4 backdrop-blur md:px-8">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open sidebar">
            <PanelLeftClose size={19} />
          </Button>
          <div className="hidden text-sm text-muted-foreground md:block">Plan, assign, ship, repeat.</div>
          <Button variant="outline" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </Button>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
