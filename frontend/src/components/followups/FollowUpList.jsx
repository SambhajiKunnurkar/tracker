import { Link } from 'react-router-dom';
import {
  HiOutlineCalendarDays,
  HiOutlineCheck,
  HiOutlinePencilSquare,
  HiOutlineTrash,
} from 'react-icons/hi2';
import EmptyState from '../common/EmptyState';
import { formatDate, getFollowUpUrgency } from '../../utils/formatters';

export default function FollowUpList({
  followUps = [],
  showApplicationLink = false,
  onToggleComplete,
  onEdit,
  onDelete,
  emptyAction,
}) {
  if (followUps.length === 0) {
    return (
      <EmptyState
        icon={HiOutlineCalendarDays}
        title="No follow-ups found"
        description="Add manual follow-up dates so you never lose track of recruiter check-ins."
        action={emptyAction}
      />
    );
  }

  return (
    <div className="space-y-2.5">
      {followUps.map((item) => {
        const urgency = getFollowUpUrgency(item.date, item.completed);
        return (
          <div
            key={item._id}
            className={`card-surface flex items-start justify-between gap-3 p-4 transition ${
              item.completed ? 'opacity-70' : ''
            }`}
          >
            <div className="flex min-w-0 items-start gap-3">
              <button
                type="button"
                onClick={() => onToggleComplete(item)}
                title={item.completed ? 'Mark incomplete' : 'Mark completed'}
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                  item.completed
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-slate-300 bg-white hover:border-brand-500 dark:border-slate-600 dark:bg-slate-800'
                }`}
              >
                {item.completed && <HiOutlineCheck className="h-3.5 w-3.5" />}
              </button>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p
                    className={`text-sm font-semibold ${
                      item.completed
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {item.title}
                  </p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${urgency.classes}`}
                  >
                    {urgency.label}
                  </span>
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <HiOutlineCalendarDays className="h-3.5 w-3.5" />
                    {formatDate(item.date)}
                  </span>
                  {showApplicationLink && item.application && (
                    <Link
                      to={`/applications/${item.application._id}`}
                      className="font-medium text-brand-600 hover:underline dark:text-brand-400"
                    >
                      {item.application.applicationId} — {item.application.companyName} (
                      {item.application.jobTitle})
                    </Link>
                  )}
                </div>

                {item.notes && (
                  <p className="mt-2 whitespace-pre-line text-xs text-slate-600 dark:text-slate-300">
                    {item.notes}
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  title="Edit follow-up"
                  className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <HiOutlinePencilSquare className="h-4 w-4" />
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(item)}
                  title="Delete follow-up"
                  className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                >
                  <HiOutlineTrash className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
