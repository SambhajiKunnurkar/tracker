import {
  HiOutlineArrowsUpDown,
  HiOutlineClock,
  HiOutlinePencilSquare,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineUser,
  HiStar,
} from 'react-icons/hi2';
import { StatusBadge } from '../common/StatusBadge';
import EmptyState from '../common/EmptyState';
import { STATUS_META } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';

export default function UpdateTimeline({
  updates = [],
  order = 'asc',
  onToggleOrder,
  onAddClick,
  onEditClick,
  onDeleteClick,
}) {
  const sortedUpdates =
    order === 'asc'
      ? [...updates].sort(
          (a, b) =>
            new Date(a.date) - new Date(b.date) ||
            new Date(a.createdAt) - new Date(b.createdAt)
        )
      : [...updates].sort(
          (a, b) =>
            new Date(b.date) - new Date(a.date) ||
            new Date(b.createdAt) - new Date(a.createdAt)
        );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Manual Application Timeline
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            All milestones and interview rounds you manually recorded.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleOrder}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            <HiOutlineArrowsUpDown className="h-3.5 w-3.5" />
            {order === 'asc' ? 'Chronological (Oldest First)' : 'Newest First'}
          </button>
          <button
            type="button"
            onClick={onAddClick}
            className="btn-primary px-3 py-1.5 text-xs"
          >
            <HiOutlinePlus className="h-4 w-4" />
            Add Update
          </button>
        </div>
      </div>

      {sortedUpdates.length === 0 ? (
        <EmptyState
          icon={HiOutlineClock}
          title="No manual updates yet"
          description="Record your first milestone — such as Applied, Online Assessment, or Technical Round 1."
          action={
            <button type="button" onClick={onAddClick} className="btn-primary">
              <HiOutlinePlus className="h-4 w-4" />
              Add First Update
            </button>
          }
        />
      ) : (
        <div className="relative pl-6 before:absolute before:bottom-3 before:left-[11px] before:top-3 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
          <div className="space-y-4">
            {sortedUpdates.map((item) => {
              const dotClass =
                STATUS_META[item.currentStatus]?.dot || 'bg-brand-500';
              return (
                <div key={item._id} className="relative">
                  <span
                    className={`absolute -left-6 top-5 h-3 w-3 rounded-full ring-4 ring-slate-50 dark:ring-slate-950 ${dotClass}`}
                  />

                  <div className="card-surface p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {formatDate(item.date)}
                          </span>
                          <StatusBadge status={item.currentStatus} size="xs" />
                        </div>
                        <h4 className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                          {item.title}
                        </h4>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditClick(item)}
                          title="Edit update"
                          className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        >
                          <HiOutlinePencilSquare className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteClick(item)}
                          title="Delete update"
                          className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                        >
                          <HiOutlineTrash className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {(item.interviewerName || item.rating) && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                        {item.interviewerName && (
                          <span className="inline-flex items-center gap-1.5">
                            <HiOutlineUser className="h-3.5 w-3.5 text-slate-400" />
                            {item.interviewerName}
                          </span>
                        )}
                        {item.rating && (
                          <span className="inline-flex items-center gap-0.5 text-amber-500">
                            {Array.from({ length: 5 }).map((_, idx) => (
                              <HiStar
                                key={idx}
                                className={`h-3.5 w-3.5 ${
                                  idx < item.rating
                                    ? 'text-amber-500'
                                    : 'text-slate-200 dark:text-slate-700'
                                }`}
                              />
                            ))}
                            <span className="ml-1 text-slate-500 dark:text-slate-400">
                              ({item.rating}/5)
                            </span>
                          </span>
                        )}
                      </div>
                    )}

                    {item.description && (
                      <p className="mt-2.5 whitespace-pre-line text-sm text-slate-700 dark:text-slate-300">
                        {item.description}
                      </p>
                    )}

                    {item.notes && (
                      <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                        <span className="mb-1 block font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          Notes
                        </span>
                        <p className="whitespace-pre-line">{item.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
