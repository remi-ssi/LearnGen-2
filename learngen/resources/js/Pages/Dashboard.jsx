import { Head, usePage } from '@inertiajs/react';
import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { ClockIcon, TrendingUpIcon, BookOpenIcon, TargetIcon } from 'lucide-react';

function StatCard({ icon: Icon, label, value, sub, accent = false }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-6 transition-colors 
        ${accent ? 'border-accent/30 bg-accent/10 hover:border-accent/40': 'border-border-default bg-purple-950/20 hover:border-accent/30'
      }`}
    >
      {accent && (
        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full" style={{ background: 'radial-gradient(circle, rgba(155,111,212,0.2) 0%, transparent 70%)' }}/>
      )}

      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-purple-900/30">
        <Icon className="h-5 w-5 text-accent" />
      </div>
      <p className="text-xs uppercase tracking-[2px] text-text-faint">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-text-primary">{value}</p>
      <p className="mt-1 text-sm text-text-muted">{sub}</p>
    </div>
  );
}

export default function Dashboard() {
  const { auth } = usePage().props;
  const user = auth?.user;

  return (
    <>
      <Head title="Dashboard" />

      <AuthenticatedLayout>
        <div className="space-y-8 p-8">
          <div>
            <p className="text-xs uppercase tracking-[3px] text-accent">Welcome</p>
            <h1 className="font-display mt-2 text-4xl text-text-primary">{user?.first_name ? `Hi, ${user.first_name}` : 'Hi there'}</h1>
            <p className="mt-2 text-sm text-text-muted">Your learning progress at a glance.</p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={ClockIcon} label="Study Time" value="0h" sub="This week" accent
            />
            <StatCard icon={TrendingUpIcon} label="Streak" value="0" sub="Days in a row"
            />
            <StatCard icon={BookOpenIcon} label="Materials" value="0" sub="In your library"
            />
            <StatCard icon={TargetIcon} label="Goals" value="0" sub="Active targets"/>
          </div>
        </div>
      </AuthenticatedLayout>
    </>
  );
}
