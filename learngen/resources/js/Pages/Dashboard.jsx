import { Head, usePage } from '@inertiajs/react';
import AuthenticatedLayout from '@/Components/AuthenticatedLayout';
import { ClockIcon, TrendingUpIcon, BookOpenIcon, TargetIcon } from 'lucide-react';

function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-violet-200 bg-white p-6 
                 transition-all hover:border-violet-300 hover:shadow-sm"
    >
      {/* Subtle purple glow */}
      <div 
        className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full" 
        style={{ background: 'radial-gradient(circle, rgba(167,139,250,0.15) 0%, transparent 70%)' }} 
      />

      {/* Icon - Purple accent for all cards */}
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100">
        <Icon className="h-5 w-5 text-violet-600" />
      </div>

      {/* Label */}
      <p className="text-xs uppercase tracking-widest text-gray-500">{label}</p>
      
      {/* Value */}
      <p className="mt-2 text-4xl font-semibold text-gray-900">{value}</p>
      
      {/* Subtitle */}
      <p className="mt-1 text-sm text-gray-500">{sub}</p>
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
        <div className="min-h-screen bg-white">
          <div className="space-y-8 p-8">
            
            {/* Header */}
            <div>
              <p className="text-xs uppercase tracking-[3px] text-violet-600">Welcome</p>
              <h1 className="font-display mt-2 text-4xl text-gray-900">
                {user?.first_name ? `Hi, ${user.first_name}` : 'Hi there'}
              </h1>
              <p className="mt-2 text-sm text-gray-600">
                Your learning progress at a glance.
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
              <StatCard
                icon={ClockIcon}
                label="Study Time"
                value="0h"
                sub="This week"
              />
              <StatCard
                icon={TrendingUpIcon}
                label="Streak"
                value="0"
                sub="Days in a row"
              />
              <StatCard
                icon={BookOpenIcon}
                label="Materials"
                value="0"
                sub="In your library"
              />
              <StatCard
                icon={TargetIcon}
                label="Goals"
                value="0"
                sub="Active targets"
              />
            </div>
          </div>
        </div>
      </AuthenticatedLayout>
    </>
  );
}