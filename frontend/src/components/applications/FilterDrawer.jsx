import { useEffect } from 'react';
import { HiOutlineXMark, HiOutlineFunnel } from 'react-icons/hi2';
import {
  EMPLOYMENT_TYPES,
  PRIORITIES,
  SOURCES,
  STATUSES,
  WORK_MODES,
} from '../../utils/constants';

function FilterGroup({ label, options, selected, onToggle }) {
  return (
    <div>
      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </h4>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = selected.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onToggle(opt)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? 'border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-500 dark:bg-brand-950/70 dark:text-brand-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function FilterDrawer({
  isOpen,
  onClose,
  filters,
  onChange,
  onClear,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onEsc);
    return () => document.removeEventListener('keydown', onEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleItem = (key, value) => {
    const current = filters[key] || [];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    onChange({ ...filters, [key]: next });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs animate-fade-in" onClick={onClose}>
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl animate-slide-left dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <HiOutlineFunnel className="h-5 w-5 text-brand-600 dark:text-brand-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Filter Applications
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <HiOutlineXMark className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <FilterGroup
            label="Status"
            options={STATUSES}
            selected={filters.status || []}
            onToggle={(v) => toggleItem('status', v)}
          />
          <FilterGroup
            label="Priority"
            options={PRIORITIES}
            selected={filters.priority || []}
            onToggle={(v) => toggleItem('priority', v)}
          />
          <FilterGroup
            label="Source"
            options={SOURCES}
            selected={filters.source || []}
            onToggle={(v) => toggleItem('source', v)}
          />
          <FilterGroup
            label="Work Mode"
            options={WORK_MODES}
            selected={filters.workMode || []}
            onToggle={(v) => toggleItem('workMode', v)}
          />
          <FilterGroup
            label="Employment Type"
            options={EMPLOYMENT_TYPES}
            selected={filters.employmentType || []}
            onToggle={(v) => toggleItem('employmentType', v)}
          />

          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Highlights
            </h4>
            <div className="space-y-2.5">
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm dark:border-slate-800">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Pinned applications only
                </span>
                <input
                  type="checkbox"
                  checked={Boolean(filters.pinned)}
                  onChange={(e) =>
                    onChange({ ...filters, pinned: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm dark:border-slate-800">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Favorite companies only
                </span>
                <input
                  type="checkbox"
                  checked={Boolean(filters.favorite)}
                  onChange={(e) =>
                    onChange({ ...filters, favorite: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4 dark:border-slate-800">
          <button type="button" onClick={onClear} className="btn-secondary">
            Clear All
          </button>
          <button type="button" onClick={onClose} className="btn-primary">
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
}
