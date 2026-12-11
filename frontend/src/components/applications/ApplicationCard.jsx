import { Link } from 'react-router-dom';
import {
  HiOutlineArchiveBox,
  HiOutlineArrowTopRightOnSquare,
  HiOutlineBookmark,
  HiBookmark,
  HiOutlineCalendarDays,
  HiOutlineMapPin,
  HiOutlinePencilSquare,
  HiOutlineStar,
  HiStar,
  HiOutlineTrash,
  HiOutlineClock,
} from 'react-icons/hi2';
import { PriorityBadge, StatusBadge } from '../common/StatusBadge';
import { formatDate } from '../../utils/formatters';

export default function ApplicationCard({
  app,
  onEdit,
  onArchive,
  onDelete,
  onTogglePin,
  onToggleFavorite,
}) {
  return (
    <div
      className={`card-surface group relative flex flex-col justify-between p-5 transition-all hover:border-slate-300 hover:shadow-md dark:hover:border-slate-700 ${
        app.isPinned ? 'ring-1 ring-brand-500/40' : ''
      }`}
    >
      <div>
        {/* Top Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link
              to={`/applications/${app._id}`}
              className="font-mono text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              {app.applicationId}
            </Link>
            {app.jobId && (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                {app.jobId}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onTogglePin(app)}
              title={app.isPinned ? 'Unpin' : 'Pin application'}
              className={`rounded-md p-1 transition ${
                app.isPinned
                  ? 'text-brand-600 dark:text-brand-400'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {app.isPinned ? (
                <HiBookmark className="h-4 w-4" />
              ) : (
                <HiOutlineBookmark className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(app)}
              title={app.isFavorite ? 'Remove favorite' : 'Favorite company'}
              className={`rounded-md p-1 transition ${
                app.isFavorite
                  ? 'text-amber-500'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {app.isFavorite ? (
                <HiStar className="h-4 w-4" />
              ) : (
                <HiOutlineStar className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Company & Role */}
        <Link to={`/applications/${app._id}`} className="mt-2.5 block">
          <h3 className="text-base font-semibold text-slate-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
            {app.companyName}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-sm text-slate-600 dark:text-slate-300">
            {app.jobTitle}
          </p>
        </Link>

        {/* Badges */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <StatusBadge status={app.currentStatus} />
          <PriorityBadge priority={app.priority} />
        </div>

        {/* Meta details */}
        <div className="mt-4 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{app.workMode}</span>
            <span>•</span>
            <span>{app.employmentType}</span>
            <span>•</span>
            <span>{app.source}</span>
          </div>
          {(app.location || app.salary) && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {app.location && (
                <span className="inline-flex items-center gap-1">
                  <HiOutlineMapPin className="h-3.5 w-3.5" />
                  {app.location}
                </span>
              )}
              {app.salary && (
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {app.salary}
                </span>
              )}
            </div>
          )}
          <div className="flex items-center gap-3 pt-0.5">
            <span className="inline-flex items-center gap-1">
              <HiOutlineCalendarDays className="h-3.5 w-3.5" />
              Applied {formatDate(app.appliedDate)}
            </span>
            {app.updatesCount > 0 && (
              <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                <HiOutlineClock className="h-3.5 w-3.5" />
                {app.updatesCount} {app.updatesCount === 1 ? 'update' : 'updates'}
              </span>
            )}
          </div>
        </div>

        {/* Tags */}
        {app.tags?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {app.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              >
                {tag}
              </span>
            ))}
            {app.tags.length > 3 && (
              <span className="text-[11px] text-slate-400">
                +{app.tags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
        <Link
          to={`/applications/${app._id}`}
          className="text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
        >
          Open Details →
        </Link>

        <div className="flex items-center gap-1">
          {app.jobUrl && (
            <a
              href={app.jobUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Open job posting"
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <HiOutlineArrowTopRightOnSquare className="h-4 w-4" />
            </a>
          )}
          <button
            type="button"
            onClick={() => onEdit(app)}
            title="Edit"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <HiOutlinePencilSquare className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onArchive(app)}
            title="Archive"
            className="rounded-md p-1.5 text-slate-400 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-950/50 dark:hover:text-amber-400"
          >
            <HiOutlineArchiveBox className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(app)}
            title="Delete"
            className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
          >
            <HiOutlineTrash className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
