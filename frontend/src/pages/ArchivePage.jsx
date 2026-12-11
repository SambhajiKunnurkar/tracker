import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  HiOutlineArchiveBox,
  HiOutlineArrowUturnLeft,
  HiOutlineTrash,
} from 'react-icons/hi2';
import { applicationsApi } from '../api/services';
import SearchBar from '../components/applications/SearchBar';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import Pagination from '../components/common/Pagination';
import { StatusBadge } from '../components/common/StatusBadge';
import { TableSkeleton } from '../components/common/Skeletons';
import { formatDate, getErrorMessage } from '../utils/formatters';

export default function ArchivePage() {
  const { refreshTick, triggerRefresh } = useOutletContext();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [confirmState, setConfirmState] = useState({
    open: false,
    type: null,
    app: null,
    loading: false,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadArchived = useCallback(async () => {
    setLoading(true);
    try {
      const res = await applicationsApi.list({
        archived: 'true',
        search: debouncedSearch.trim() || undefined,
        page,
        limit: 12,
      });
      setApplications(res.data.applications);
      setPagination(res.data.pagination);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load archived applications'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page]);

  useEffect(() => {
    loadArchived();
  }, [loadArchived, refreshTick]);

  const handleConfirm = async () => {
    if (!confirmState.app) return;
    setConfirmState((prev) => ({ ...prev, loading: true }));
    try {
      if (confirmState.type === 'restore') {
        await applicationsApi.restore(confirmState.app._id);
        toast.success('Application restored to active list');
      } else {
        await applicationsApi.remove(confirmState.app._id);
        toast.success('Application deleted permanently');
      }
      setConfirmState({ open: false, type: null, app: null, loading: false });
      loadArchived();
      triggerRefresh();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Action failed'));
      setConfirmState((prev) => ({ ...prev, loading: false }));
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Archive
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Completed or closed applications kept out of your daily workspace.
          </p>
        </div>

        <div className="w-full sm:w-72">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search archived applications..."
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={HiOutlineArchiveBox}
          title="No archived applications"
          description="When you archive completed or closed applications, they will live safely here."
        />
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3.5">ID</th>
                  <th className="px-4 py-3.5">Company & Role</th>
                  <th className="px-4 py-3.5">Final Status</th>
                  <th className="px-4 py-3.5">Applied Date</th>
                  <th className="px-4 py-3.5">Archived On</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {applications.map((app) => (
                  <tr
                    key={app._id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <Link
                        to={`/applications/${app._id}`}
                        className="font-mono text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
                      >
                        {app.applicationId}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5">
                      <Link to={`/applications/${app._id}`}>
                        <p className="font-semibold text-slate-900 hover:text-brand-600 dark:text-slate-100">
                          {app.companyName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {app.jobTitle}
                        </p>
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <StatusBadge status={app.currentStatus} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                      {formatDate(app.appliedDate)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                      {formatDate(app.archivedAt || app.updatedAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmState({
                              open: true,
                              type: 'restore',
                              app,
                              loading: false,
                            })
                          }
                          className="btn-secondary px-2.5 py-1 text-xs"
                        >
                          <HiOutlineArrowUturnLeft className="h-3.5 w-3.5" />
                          Restore
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmState({
                              open: true,
                              type: 'delete',
                              app,
                              loading: false,
                            })
                          }
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                          title="Delete permanently"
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
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />

      <ConfirmDialog
        isOpen={confirmState.open}
        onClose={() =>
          setConfirmState({ open: false, type: null, app: null, loading: false })
        }
        onConfirm={handleConfirm}
        loading={confirmState.loading}
        variant={confirmState.type === 'delete' ? 'danger' : 'warning'}
        title={
          confirmState.type === 'restore'
            ? 'Restore Application'
            : 'Delete Permanently'
        }
        confirmText={
          confirmState.type === 'restore' ? 'Restore' : 'Delete Permanently'
        }
        message={
          confirmState.type === 'restore'
            ? `Restore ${confirmState.app?.applicationId} (${confirmState.app?.companyName}) to your active applications?`
            : `Permanently delete ${confirmState.app?.applicationId} (${confirmState.app?.companyName}) and all its updates and follow-ups?`
        }
      />
    </div>
  );
}
