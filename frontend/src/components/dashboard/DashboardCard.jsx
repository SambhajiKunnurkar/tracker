import { Link } from 'react-router-dom';

export default function DashboardCard({
  title,
  value,
  icon: Icon,
  accentClass = 'bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400',
  to,
  subtitle,
}) {
  const inner = (
    <div className="card-surface group flex items-center justify-between p-5 transition-all hover:border-slate-300 hover:shadow-md dark:hover:border-slate-700">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {title}
        </p>
        <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {value ?? 0}
        </p>
        {subtitle && (
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            {subtitle}
          </p>
        )}
      </div>
      {Icon && (
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${accentClass}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
  );

  if (to) {
    return <Link to={to}>{inner}</Link>;
  }
  return inner;
}
