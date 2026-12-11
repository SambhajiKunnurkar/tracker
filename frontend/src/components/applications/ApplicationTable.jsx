import { Link } from 'react-router-dom';
import {
  HiBookmark,
  HiOutlineArchiveBox,
  HiOutlineArrowTopRightOnSquare,
  HiOutlineBookmark,
  HiOutlinePencilSquare,
  HiOutlineStar,
  HiOutlineTrash,
  HiStar,
} from 'react-icons/hi2';
import { PriorityBadge } from '../common/StatusBadge';
import { STATUSES } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';

export default function ApplicationTable({
  applications,
  onEdit,
  onArchive,
  onDelete,
  onTogglePin,
  onToggleFavorite,
  onStatusChange,
}) {
  return (
    <div className="card-surface overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
          <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3.5">ID</th>
              <th className="px-4 py-3.5">Company & Role</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Priority</th>
              <th className="px-4 py-3.5">Mode / Source</th>
              <th className="px-4 py-3.5">Applied</th>
              <th className="px-4 py-3.5 text-center">Updates</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {applications.map((app) => (
              <tr
                key={app._id}
                className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
              >
                <td className="whitespace-nowrap px-4 py-3.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onTogglePin(app)}
                      title={app.isPinned ? 'Unpin' : 'Pin'}
                      className={`rounded p-0.5 ${
                        app.isPinned
                          ? 'text-brand-600 dark:text-brand-400'
                          : 'text-slate-300 hover:text-slate-500 dark:text-slate-600 dark:hover:text-slate-400'
                      }`}
                    >
                      {app.isPinned ? (
                        <HiBookmark className="h-3.5 w-3.5" />
                      ) : (
                        <HiOutlineBookmark className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(app)}
                      title={app.isFavorite ? 'Unfavorite' : 'Favorite'}
                      className={`rounded p-0.5 ${
                        app.isFavorite
                          ? 'text-amber-500'
                          : 'text-slate-300 hover:text-slate-500 dark:text-slate-600 dark:hover:text-slate-400'
                      }`}
                    >
                      {app.isFavorite ? (
                        <HiStar className="h-3.5 w-3.5" />
                      ) : (
                        <HiOutlineStar className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <Link
                      to={`/applications/${app._id}`}
                      className="ml-1 font-mono text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
                    >
                      {app.applicationId}
                    </Link>
                  </div>
                </td>

                <td className="px-4 py-3.5">
                  <Link
                    to={`/applications/${app._id}`}
                    className="block max-w-xs"
                  >
                    <p className="truncate font-semibold text-slate-900 hover:text-brand-600 dark:text-slate-100 dark:hover:text-brand-400">
                      {app.companyName}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {app.jobTitle}
                      {app.location ? ` • ${app.location}` : ''}
                    </p>
                  </Link>
                </td>

                <td className="whitespace-nowrap px-4 py-3.5">
                  <select
                    value={app.currentStatus}
                    onChange={(e) => onStatusChange(app, e.target.value)}
                    aria-label={`Change status for ${app.companyName}`}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>

                <td className="whitespace-nowrap px-4 py-3.5">
                  <PriorityBadge priority={app.priority} />
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                  <div>{app.workMode}</div>
                  <div className="text-slate-400">{app.source}</div>
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                  {formatDate(app.appliedDate)}
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 text-center">
                  <Link
                    to={`/applications/${app._id}`}
                    className="inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-slate-100 px-2 text-xs font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-brand-950 dark:hover:text-brand-300"
                  >
                    {app.updatesCount || 0}
                  </Link>
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 text-right">
                  <div className="inline-flex items-center justify-end gap-1">
                    {app.jobUrl && (
                      <a
                        href={app.jobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open Job URL"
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
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
