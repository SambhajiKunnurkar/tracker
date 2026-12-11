import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import toast from 'react-hot-toast';
import { HiOutlineClock } from 'react-icons/hi2';
import { activitiesApi } from '../api/services';
import EmptyState from '../components/common/EmptyState';
import Pagination from '../components/common/Pagination';
import { TableSkeleton } from '../components/common/Skeletons';
import { formatDateTime, getErrorMessage } from '../utils/formatters';

const ACTION_FILTERS = [
  'All Actions',
  'Application Created',
  'Application Updated',
  'Application Archived',
  'Application Restored',
  'Application Deleted',
  'Update Added',
  'Update Updated',
  'Update Deleted',
  'Follow-up Added',
  'Follow-up Updated',
  'Follow-up Deleted',
  'Notes Updated',
];

const ACTION_BADGE_MAP = {
  'Application Created':
    'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  'Application Updated':
    'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
  'Application Archived':
    'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  'Application Restored':
    'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  'Application Deleted':
    'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
  'Update Added':
    'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
  'Follow-up Added':
    'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
};

export default function ActivityLogPage() {
  const { refreshTick } = useOutletContext();
  const [actionFilter, setActionFilter] = useState('All Actions');
  const [page, setPage] = useState(1);
  const [activities, setActivities] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 25,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const loadActivities = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 25 };
      if (actionFilter !== 'All Actions') params.action = actionFilter;
      const res = await activitiesApi.list(params);
      setActivities(res.data.activities);
      setPagination(res.data.pagination);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load activity log'));
    } finally {
      setLoading(false);
    }
  }, [page, actionFilter]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities, refreshTick]);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Activity Log
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Audit trail of actions performed inside your workspace.
          </p>
        </div>

        <select
          value={actionFilter}
          onChange={(e) => {
            setActionFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by action type"
          className="input-field w-auto"
        >
          {ACTION_FILTERS.map((act) => (
            <option key={act} value={act}>
              {act}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={8} />
      ) : activities.length === 0 ? (
        <EmptyState
          icon={HiOutlineClock}
          title="No activity recorded yet"
          description="Actions such as creating, updating, archiving, or adding timeline updates will appear here."
        />
      ) : (
        <div className="card-surface divide-y divide-slate-100 overflow-hidden dark:divide-slate-800">
          {activities.map((item) => {
            const badgeClass =
              ACTION_BADGE_MAP[item.action] ||
              'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
            return (
              <div
                key={item._id}
                className="flex flex-col justify-between gap-2 px-5 py-3.5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-medium ${badgeClass}`}
                    >
                      {item.action}
                    </span>
                    {item.applicationCode && (
                      <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {item.applicationCode}
                      </span>
                    )}
                    {item.application ? (
                      <Link
                        to={`/applications/${item.application}`}
                        className="text-sm font-semibold text-slate-900 hover:text-brand-600 dark:text-slate-100 dark:hover:text-brand-400"
                      >
                        {item.companyName}
                        {item.jobTitle ? ` — ${item.jobTitle}` : ''}
                      </Link>
                    ) : (
                      item.companyName && (
                        <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                          {item.companyName}
                          {item.jobTitle ? ` — ${item.jobTitle}` : ''}
                        </span>
                      )
                    )}
                  </div>
                  {item.details && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.details}
                    </p>
                  )}
                </div>

                <span className="shrink-0 text-xs text-slate-400">
                  {formatDateTime(item.createdAt)}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
