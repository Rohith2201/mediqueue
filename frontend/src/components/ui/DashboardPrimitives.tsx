import type { ReactNode } from 'react';

interface DashboardCardProps {
  children: ReactNode;
  className?: string;
}

interface SectionHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

interface MetricCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: 'teal' | 'orange' | 'slate' | 'emerald' | 'blue' | 'purple' | 'red';
}

interface StatusPillProps {
  label: string;
  tone?: 'teal' | 'orange' | 'slate' | 'red';
}

const toneClassMap = {
  teal: 'text-teal-700 bg-teal-50 border-teal-200 dark:text-cyan-200 dark:bg-cyan-900/30 dark:border-cyan-800/70',
  emerald: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800/70',
  blue: 'text-blue-700 bg-blue-50 border-blue-200 dark:text-blue-200 dark:bg-blue-900/30 dark:border-blue-800/70',
  purple: 'text-purple-700 bg-purple-50 border-purple-200 dark:text-purple-200 dark:bg-purple-900/30 dark:border-purple-800/70',
  orange: 'text-orange-700 bg-orange-50 border-orange-200 dark:text-amber-200 dark:bg-amber-900/30 dark:border-amber-800/70',
  slate: 'text-slate-700 bg-slate-100 border-slate-200 dark:text-slate-200 dark:bg-slate-800/70 dark:border-slate-700',
  red: 'text-red-700 bg-red-50 border-red-200 dark:text-red-200 dark:bg-red-900/25 dark:border-red-800/70',
} as const;

export function DashboardCard({ children, className = '' }: DashboardCardProps) {
  return (
    <article
      className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-700 dark:bg-slate-900/70 ${className}`}
    >
      {children}
    </article>
  );
}

export function SectionHeader({ title, description, action }: SectionHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
        {description ? <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function MetricCard({ label, value, hint, tone = 'slate' }: MetricCardProps) {
  const toneClasses = toneClassMap[tone];
  return (
    <DashboardCard className="relative overflow-hidden">
      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/60 blur-2xl dark:bg-slate-800/60" />
      <p className="text-xs uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">{value}</p>
      {hint ? (
        <span className={`mt-3 inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${toneClasses}`}>
          {hint}
        </span>
      ) : null}
    </DashboardCard>
  );
}

export function StatusPill({ label, tone = 'slate' }: StatusPillProps) {
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${toneClassMap[tone]}`}>
      {label}
    </span>
  );
}
