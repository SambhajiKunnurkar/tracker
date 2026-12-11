import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import toast from 'react-hot-toast';
import { followUpsApi } from '../api/services';
import FollowUpList from '../components/followups/FollowUpList';
import FollowUpFormModal from '../components/followups/FollowUpFormModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { TableSkeleton } from '../components/common/Skeletons';
import { getErrorMessage } from '../utils/formatters';

export default function FollowUpsPage() {
  const { refreshTick, triggerRefresh } = useOutletContext();
  const [filter, setFilter] = useState('false'); // 'false' = Pending, 'true' = Completed, 'all' = All
  const [followUps, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editModal, setEditModal] = useState({ open: false, data: null });
  const [deleteConfirm, setDeleteConfirm] = useState({
    open: false,
    target: null,
    loading: false,
  });

  const loadFollowUps = useCallback(async () => {
    setLoading(true);
    try {
      const res = await followUpsApi.list({ completed: filter });
      setFollowUps(res.data.followUps);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load follow-ups'));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadFollowUps();
  }, [loadFollowUps, refreshTick]);

  const handleToggleComplete = async (item) => {
    try {
      await followUpsApi.update(item._id, { completed: !item.completed });
      toast.success(
        item.completed ? 'Follow-up reopened' : 'Follow-up marked completed'
      );
      loadFollowUps();
      triggerRefresh();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update follow-up'));
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm.target) return;
    setDeleteConfirm((prev) => ({ ...prev, loading: true }));
    try {
      await followUpsApi.remove(deleteConfirm.target._id);
      toast.success('Follow-up deleted');
      setDeleteConfirm({ open: false, target: null, loading: false });
      loadFollowUps();
      triggerRefresh();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete follow-up'));
      setDeleteConfirm((prev) => ({ ...prev, loading: false }));
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Follow-ups
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage all manual recruiter and interview follow-ups across applications.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800">
          {[
            { value: 'false', label: 'Pending' },
            { value: 'true', label: 'Completed' },
            { value: 'all', label: 'All' },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilter(tab.value)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition ${
                filter === tab.value
                  ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : (
        <FollowUpList
          followUps={followUps}
          showApplicationLink
          onToggleComplete={handleToggleComplete}
          onEdit={(item) => setEditModal({ open: true, data: item })}
          onDelete={(item) =>
            setDeleteConfirm({ open: true, target: item, loading: false })
          }
        />
      )}

      <FollowUpFormModal
        isOpen={editModal.open}
        onClose={() => setEditModal({ open: false, data: null })}
        applicationId={editModal.data?.application?._id}
        initialData={editModal.data}
        onSuccess={() => {
          setEditModal({ open: false, data: null });
          loadFollowUps();
          triggerRefresh();
        }}
      />

      <ConfirmDialog
        isOpen={deleteConfirm.open}
        onClose={() =>
          setDeleteConfirm({ open: false, target: null, loading: false })
        }
        onConfirm={handleDelete}
        loading={deleteConfirm.loading}
        title="Delete Follow-up"
        confirmText="Delete"
        message={`Are you sure you want to delete "${deleteConfirm.target?.title}"?`}
      />
    </div>
  );
}
