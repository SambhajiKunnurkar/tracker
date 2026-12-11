import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HiBookmark,
  HiOutlineCalendarDays,
  HiStar,
} from 'react-icons/hi2';
import { PriorityBadge } from '../common/StatusBadge';
import { STATUSES, STATUS_META } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';

export default function KanbanBoard({ applications, onStatusChange }) {
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  const grouped = STATUSES.reduce((acc, status) => {
    acc[status] = [];
    return acc;
  }, {});

  for (const app of applications) {
    const bucket = grouped[app.currentStatus] ? app.currentStatus : 'Applied';
    grouped[bucket].push(app);
  }

  const handleDragStart = (e, app) => {
    setDraggedId(app._id);
    e.dataTransfer.setData('text/plain', app._id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDragOverColumn(null);
  };

  const handleDragOver = (e, status) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== status) {
      setDragOverColumn(status);
    }
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    const appId = e.dataTransfer.getData('text/plain') || draggedId;
    setDragOverColumn(null);
    setDraggedId(null);
    if (!appId) return;

    const app = applications.find((a) => a._id === appId);
    if (app && app.currentStatus !== targetStatus) {
      onStatusChange(app, targetStatus);
    }
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {STATUSES.map((status) => {
        const meta = STATUS_META[status];
        const columnApps = grouped[status] || [];
        const isDropTarget = dragOverColumn === status;

        return (
          <div
            key={status}
            onDragOver={(e) => handleDragOver(e, status)}
            onDragLeave={() => setDragOverColumn(null)}
            onDrop={(e) => handleDrop(e, status)}
            className={`flex min-h-[480px] w-72 shrink-0 flex-col rounded-xl border border-t-4 bg-slate-100/70 transition-colors dark:bg-slate-900/60 ${
              meta.columnAccent
            } ${
              isDropTarget
                ? 'border-brand-500 bg-brand-50/60 dark:border-brand-400 dark:bg-brand-950/30'
                : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between px-3.5 py-3">
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  {status}
                </h3>
              </div>
              <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 shadow-2xs dark:bg-slate-800 dark:text-slate-300">
                {columnApps.length}
              </span>
            </div>

            {/* Cards */}
            <div className="flex-1 space-y-2.5 px-2.5 pb-3">
              {columnApps.length === 0 ? (
                <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-slate-300/80 text-xs text-slate-400 dark:border-slate-700 dark:text-slate-500">
                  Drop card here
                </div>
              ) : (
                columnApps.map((app) => (
                  <div
                    key={app._id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, app)}
                    onDragEnd={handleDragEnd}
                    className={`cursor-grab rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs transition hover:border-slate-300 hover:shadow-md active:cursor-grabbing dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 ${
                      draggedId === app._id ? 'opacity-50 ring-2 ring-brand-500' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        to={`/applications/${app._id}`}
                        className="font-mono text-[11px] font-semibold text-brand-600 hover:underline dark:text-brand-400"
                      >
                        {app.applicationId}
                      </Link>
                      <div className="flex items-center gap-1">
                        {app.isPinned && (
                          <HiBookmark className="h-3.5 w-3.5 text-brand-500" />
                        )}
                        {app.isFavorite && (
                          <HiStar className="h-3.5 w-3.5 text-amber-500" />
                        )}
                        <PriorityBadge priority={app.priority} />
                      </div>
                    </div>

                    <Link to={`/applications/${app._id}`} className="mt-2 block">
                      <p className="text-sm font-semibold text-slate-900 hover:text-brand-600 dark:text-slate-100 dark:hover:text-brand-400">
                        {app.companyName}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                        {app.jobTitle}
                      </p>
                    </Link>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 dark:border-slate-800">
                      <span className="inline-flex items-center gap-1">
                        <HiOutlineCalendarDays className="h-3.5 w-3.5" />
                        {formatDate(app.appliedDate)}
                      </span>
                      <select
                        value={app.currentStatus}
                        onChange={(e) => onStatusChange(app, e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`Move ${app.companyName} status`}
                        className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
