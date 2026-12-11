import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  HiOutlineArrowDownTray,
  HiOutlineBriefcase,
  HiOutlineFunnel,
  HiOutlinePlus,
  HiOutlineSquares2X2,
  HiOutlineTableCells,
  HiOutlineViewColumns,
  HiOutlineXMark,
} from 'react-icons/hi2';
import { applicationsApi } from '../api/services';
import SearchBar from '../components/applications/SearchBar';
import FilterDrawer from '../components/applications/FilterDrawer';
import ApplicationTable from '../components/applications/ApplicationTable';
import ApplicationCard from '../components/applications/ApplicationCard';
import KanbanBoard from '../components/applications/KanbanBoard';
import ApplicationFormModal from '../components/applications/ApplicationFormModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import Pagination from '../components/common/Pagination';
import { CardGridSkeleton, TableSkeleton } from '../components/common/Skeletons';
import { SORT_OPTIONS } from '../utils/constants';
import { getErrorMessage } from '../utils/formatters';

const DEFAULT_FILTERS = {
  status: [],
  priority: [],
  source: [],
  workMode: [],
  employmentType: [],
  pinned: false,
  favorite: false,
};

export default function ApplicationsPage() {
  const { refreshTick, triggerRefresh } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState(
    () => localStorage.getItem('track_apps_view') || 'table'
  );
  const [searchInput, setSearchInput] = useState(
    () => searchParams.get('search') || ''
  );
  const [debouncedSearch, setDebouncedSearch] = useState(searchInput);
  const [sort, setSort] = useState('latest');
  const [page, setPage] = useState(1);

  const [filters, setFilters] = useState(() => {
    const initialStatus = searchParams.get('status');
    return {
      ...DEFAULT_FILTERS,
      status: initialStatus
        ? initialStatus
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
    };
  });

  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const [editingApp, setEditingApp] = useState(null);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [confirmState, setConfirmState] = useState({
    open: false,
    type: null,
    app: null,
    loading: false,
  });

  // Sync URL query params if user navigates from Dashboard or Navbar
  useEffect(() => {
    const urlSearch = searchParams.get('search');
    const urlStatus = searchParams.get('status');
    if (urlSearch !== null && urlSearch !== searchInput) {
      setSearchInput(urlSearch);
      setDebouncedSearch(urlSearch);
    }
    if (urlStatus) {
      setFilters((prev) => ({
        ...prev,
        status: urlStatus
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      }));
    }
  }, [searchParams]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    localStorage.setItem('track_apps_view', viewMode);
  }, [viewMode]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    count += filters.status.length;
    count += filters.priority.length;
    count += filters.source.length;
    count += filters.workMode.length;
    count += filters.employmentType.length;
    if (filters.pinned) count += 1;
    if (filters.favorite) count += 1;
    return count;
  }, [filters]);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        archived: 'false',
        sort,
        page,
        limit: 12,
        all: viewMode === 'kanban' ? 'true' : 'false',
      };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (filters.status.length) params.status = filters.status.join(',');
      if (filters.priority.length) params.priority = filters.priority.join(',');
      if (filters.source.length) params.source = filters.source.join(',');
      if (filters.workMode.length) params.workMode = filters.workMode.join(',');
      if (filters.employmentType.length) {
        params.employmentType = filters.employmentType.join(',');
      }
      if (filters.pinned) params.pinned = 'true';
      if (filters.favorite) params.favorite = 'true';

      const res = await applicationsApi.list(params);
      setApplications(res.data.applications);
      setPagination(res.data.pagination);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to fetch applications'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filters, sort, page, viewMode]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications, refreshTick]);

  const handleFiltersChange = (nextFilters) => {
    setFilters(nextFilters);
    setPage(1);
    if (searchParams.get('status')) {
      searchParams.delete('status');
      setSearchParams(searchParams, { replace: true });
    }
  };

  const clearAllFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSearchInput('');
    setDebouncedSearch('');
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const handleStatusChange = async (app, nextStatus) => {
    const previous = app.currentStatus;
    // Optimistic update for snappy Kanban drag & dropdown UX
    setApplications((prev) =>
      prev.map((item) =>
        item._id === app._id ? { ...item, currentStatus: nextStatus } : item
      )
    );
    try {
      await applicationsApi.updateStatus(app._id, nextStatus);
      toast.success(`${app.companyName} moved to ${nextStatus}`);
    } catch (err) {
      setApplications((prev) =>
        prev.map((item) =>
          item._id === app._id ? { ...item, currentStatus: previous } : item
        )
      );
      toast.error(getErrorMessage(err, 'Failed to update status'));
    }
  };

  const handleTogglePin = async (app) => {
    try {
      const res = await applicationsApi.togglePin(app._id);
      toast.success(res.message);
      fetchApplications();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update pin'));
    }
  };

  const handleToggleFavorite = async (app) => {
    try {
      const res = await applicationsApi.toggleFavorite(app._id);
      toast.success(res.message);
      setApplications((prev) =>
        prev.map((item) =>
          item._id === app._id
            ? { ...item, isFavorite: res.data.application.isFavorite }
            : item
        )
      );
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update favorite'));
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmState.app) return;
    setConfirmState((prev) => ({ ...prev, loading: true }));
    try {
      if (confirmState.type === 'archive') {
        await applicationsApi.archive(confirmState.app._id);
        toast.success('Application archived');
      } else if (confirmState.type === 'delete') {
        await applicationsApi.remove(confirmState.app._id);
        toast.success('Application deleted permanently');
      }
      setConfirmState({ open: false, type: null, app: null, loading: false });
      fetchApplications();
      triggerRefresh();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Action failed'));
      setConfirmState((prev) => ({ ...prev, loading: false }));
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const response = await applicationsApi.exportCsv('all');
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        `job-applications-${new Date().toISOString().split('T')[0]}.csv`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Exported applications to CSV');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to export CSV'));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Applications
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {pagination.total} active{' '}
            {pagination.total === 1 ? 'application' : 'applications'} tracked.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={exporting}
            className="btn-secondary"
          >
            <HiOutlineArrowDownTray className="h-4 w-4" />
            {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingApp(null);
              setFormModalOpen(true);
            }}
            className="btn-primary"
          >
            <HiOutlinePlus className="h-4 w-4" />
            Add Application
          </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="card-surface flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar value={searchInput} onChange={setSearchInput} />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterDrawerOpen(true)}
              className={`btn-secondary relative shrink-0 ${
                activeFilterCount > 0
                  ? 'border-brand-300 text-brand-700 dark:border-brand-700 dark:text-brand-300'
                  : ''
              }`}
            >
              <HiOutlineFunnel className="h-4 w-4" />
              Filters
              {activeFilterCount > 0 && (
                <span className="ml-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-brand-600 px-1.5 text-[11px] font-semibold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort applications"
              className="input-field w-auto shrink-0"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* View Switcher */}
        <div className="inline-flex self-start rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800 lg:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              viewMode === 'table'
                ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <HiOutlineTableCells className="h-4 w-4" />
            Table
          </button>
          <button
            type="button"
            onClick={() => setViewMode('card')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              viewMode === 'card'
                ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <HiOutlineSquares2X2 className="h-4 w-4" />
            Cards
          </button>
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              viewMode === 'kanban'
                ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <HiOutlineViewColumns className="h-4 w-4" />
            Kanban
          </button>
        </div>
      </div>

      {/* Active Filter Chips */}
      {(activeFilterCount > 0 || debouncedSearch) && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">Active:</span>
          {debouncedSearch && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/80 px-2.5 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              Search: &quot;{debouncedSearch}&quot;
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="hover:text-rose-500"
              >
                <HiOutlineXMark className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
          {['status', 'priority', 'source', 'workMode', 'employmentType'].map(
            (key) =>
              filters[key].map((val) => (
                <span
                  key={`${key}-${val}`}
                  className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 font-medium text-brand-700 dark:bg-brand-950/60 dark:text-brand-300"
                >
                  {val}
                  <button
                    type="button"
                    onClick={() =>
                      handleFiltersChange({
                        ...filters,
                        [key]: filters[key].filter((v) => v !== val),
                      })
                    }
                    className="hover:text-rose-500"
                  >
                    <HiOutlineXMark className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))
          )}
          {filters.pinned && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 font-medium text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
              Pinned Only
              <button
                type="button"
                onClick={() => handleFiltersChange({ ...filters, pinned: false })}
              >
                <HiOutlineXMark className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
          {filters.favorite && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 font-medium text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
              Favorites Only
              <button
                type="button"
                onClick={() =>
                  handleFiltersChange({ ...filters, favorite: false })
                }
              >
                <HiOutlineXMark className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
          <button
            type="button"
            onClick={clearAllFilters}
            className="font-medium text-slate-500 underline hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          >
            Reset all
          </button>
        </div>
      )}

      {/* Main Content View */}
      {loading ? (
        viewMode === 'table' ? (
          <TableSkeleton />
        ) : (
          <CardGridSkeleton />
        )
      ) : applications.length === 0 ? (
        <EmptyState
          icon={HiOutlineBriefcase}
          title={
            activeFilterCount > 0 || debouncedSearch
              ? 'No matching applications'
              : 'No job applications yet'
          }
          description={
            activeFilterCount > 0 || debouncedSearch
              ? 'Try adjusting your search keywords or clearing active filters.'
              : 'Start tracking your job hunt by adding your first application.'
          }
          action={
            activeFilterCount > 0 || debouncedSearch ? (
              <button type="button" onClick={clearAllFilters} className="btn-secondary">
                Clear Search & Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setEditingApp(null);
                  setFormModalOpen(true);
                }}
                className="btn-primary"
              >
                <HiOutlinePlus className="h-4 w-4" />
                Add Application
              </button>
            )
          }
        />
      ) : (
        <>
          {viewMode === 'table' && (
            <ApplicationTable
              applications={applications}
              onEdit={(app) => {
                setEditingApp(app);
                setFormModalOpen(true);
              }}
              onArchive={(app) =>
                setConfirmState({
                  open: true,
                  type: 'archive',
                  app,
                  loading: false,
                })
              }
              onDelete={(app) =>
                setConfirmState({
                  open: true,
                  type: 'delete',
                  app,
                  loading: false,
                })
              }
              onTogglePin={handleTogglePin}
              onToggleFavorite={handleToggleFavorite}
              onStatusChange={handleStatusChange}
            />
          )}

          {viewMode === 'card' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {applications.map((app) => (
                <ApplicationCard
                  key={app._id}
                  app={app}
                  onEdit={(item) => {
                    setEditingApp(item);
                    setFormModalOpen(true);
                  }}
                  onArchive={(item) =>
                    setConfirmState({
                      open: true,
                      type: 'archive',
                      app: item,
                      loading: false,
                    })
                  }
                  onDelete={(item) =>
                    setConfirmState({
                      open: true,
                      type: 'delete',
                      app: item,
                      loading: false,
                    })
                  }
                  onTogglePin={handleTogglePin}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          )}

          {viewMode === 'kanban' && (
            <KanbanBoard
              applications={applications}
              onStatusChange={handleStatusChange}
            />
          )}

          {viewMode !== 'kanban' && (
            <Pagination pagination={pagination} onPageChange={setPage} />
          )}
        </>
      )}

      {/* Drawers & Modals */}
      <FilterDrawer
        isOpen={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        filters={filters}
        onChange={handleFiltersChange}
        onClear={clearAllFilters}
      />

      <ApplicationFormModal
        isOpen={formModalOpen}
        onClose={() => {
          setFormModalOpen(false);
          setEditingApp(null);
        }}
        initialData={editingApp}
        onSuccess={() => {
          setFormModalOpen(false);
          setEditingApp(null);
          fetchApplications();
          triggerRefresh();
        }}
      />

      <ConfirmDialog
        isOpen={confirmState.open}
        onClose={() =>
          setConfirmState({ open: false, type: null, app: null, loading: false })
        }
        onConfirm={handleConfirmAction}
        loading={confirmState.loading}
        variant={confirmState.type === 'delete' ? 'danger' : 'warning'}
        title={
          confirmState.type === 'delete'
            ? 'Delete Application'
            : 'Archive Application'
        }
        confirmText={confirmState.type === 'delete' ? 'Delete Permanently' : 'Archive'}
        message={
          confirmState.type === 'delete'
            ? `Permanently delete ${confirmState.app?.applicationId} (${confirmState.app?.companyName}) along with all its updates and follow-ups? This cannot be undone.`
            : `Move ${confirmState.app?.applicationId} (${confirmState.app?.companyName}) to Archive? You can restore it later.`
        }
      />
    </div>
  );
}
