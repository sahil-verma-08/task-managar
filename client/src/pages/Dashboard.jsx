import { AlertTriangle, CheckCircle2, Clock3, ListChecks } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../lib/api';
import { Card } from '../components/ui/Card';
import { Skeleton } from '../components/ui/Skeleton';

const cards = [
  { key: 'total', label: 'Total tasks', icon: ListChecks },
  { key: 'completed', label: 'Completed', icon: CheckCircle2 },
  { key: 'pending', label: 'Pending', icon: Clock3 },
  { key: 'overdue', label: 'Overdue', icon: AlertTriangle }
];

const colors = ['#0f766e', '#f59e0b', '#2563eb', '#dc2626'];

export function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/tasks/dashboard/stats').then(({ data }) => setStats(data.stats)).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-4">{cards.map((card) => <Skeleton key={card.key} className="h-32" />)}</div>
        <Skeleton className="h-80" />
      </div>
    );
  }

  const statusData = ['Todo', 'In Progress', 'Completed'].map((name) => ({
    name,
    count: stats.byStatus.find((item) => item._id === name)?.count || 0
  }));
  const priorityData = ['Low', 'Medium', 'High', 'Urgent'].map((name) => ({
    name,
    count: stats.byPriority.find((item) => item._id === name)?.count || 0
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">A live read on team workload and risk.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.key} className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-muted-foreground">{card.label}</p>
              <card.icon size={19} className="text-primary" />
            </div>
            <p className="mt-5 text-4xl font-black">{stats[card.key]}</p>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-5">
          <h2 className="mb-5 text-base font-bold">Status breakdown</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} fill="#0f766e" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="mb-5 text-base font-bold">Priority mix</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={priorityData} dataKey="count" nameKey="name" innerRadius={58} outerRadius={96} paddingAngle={3}>
                  {priorityData.map((entry, index) => (
                    <Cell key={entry.name} fill={colors[index]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
