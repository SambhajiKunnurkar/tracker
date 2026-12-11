import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  HiBookmark,
  HiOutlineArchiveBox,
  HiOutlineArrowLeft,
  HiOutlineArrowTopRightOnSquare,
  HiOutlineArrowUturnLeft,
  HiOutlineBookmark,
  HiOutlineCalendarDays,
  HiOutlineClock,
  HiOutlineDocumentText,
  HiOutlineEnvelope,
  HiOutlineMapPin,
  HiOutlinePencilSquare,
  HiOutlinePlus,
  HiOutlineStar,
  HiOutlineTrash,
  HiOutlineUser,
  HiStar,
} from 'react-icons/hi2';
import {
  applicationsApi,
  followUpsApi,
  updatesApi,
} from '../api/services';
import { PriorityBadge, StatusBadge } from '../components/common/StatusBadge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import ApplicationFormModal from '../components/applications/ApplicationFormModal';
import UpdateTimeline from '../components/updates/UpdateTimeline';
import UpdateFormModal from '../components/updates/UpdateFormModal';
import FollowUpList from '../components/followups/FollowUpList';
import FollowUpFormModal from '../components/followups/FollowUpFormModal';
import { STATUSES } from '../utils/constants';
import {
  formatDate,
  formatDateTime,
  getErrorMessage,
} from '../utils/formatters';

const NOTE_SECTIONS = [
  { label: 'Interview Questions', heading: '\n\n### Interview Questions\n- ' },
  { label: 'Salary Discussion', heading: '\n\n### Salary Discussion\n- ' },
  { label: 'Company Info', heading: '\n\n### Company Information\n- ' },
  { label: 'Preparation Notes', heading: '\n\n### Preparation Notes\n- ' },
  { label: 'Things to Remember', heading: '\n\n### Things to Remember\n- ' },
];

export default function ApplicationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { triggerRefresh } = useOutletContext();

  const [application, setApplication] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState('updates');
  const [timelineOrder, setTimelineOrder] = useState('asc');

  // Notes editor state
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  // Modals
  const [editAppOpen, setEditAppOpen] = useState(false);
  const [updateModal, setUpdateModal] = useState({ open: false, data: null });
  const [followUpModal, setFollowUpModal] = useState({ open: false, data: null });
  const [confirmState, setConfirmState] = useState({
    open: false,
    type: null,
    target: null,
    loading: false,
  });

  const loadDetail = useCallback(async () => {
    try {
      const res = await applicationsApi.getById(id);
      setApplication(res.data.application);
      setUpdates(res.data.updates);
      setFollowUps(res.data.followUps);
      setActivities(res.data.activities);
      setNotesDraft(res.data.application.notes || '');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load application'));
      navigate('/applications', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleStatusChange = async (nextStatus) => {
    if (!application || application.currentStatus === nextStatus) return;
    try {
      await applicationsApi.updateStatus(application._id, nextStatus);
      toast.success(`Status updated to ${nextStatus}`);
      loadDetail();
      triggerRefresh();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update status'));
    }
  };

  const handleTogglePin = async () => {
    try {
      const res = await applicationsApi.togglePin(application._id);
      setApplication(res.data.application);
      toast.success(res.message);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to toggle pin'));
    }
  };

  const handleToggleFavorite = async () => {
    try {
      const res = await applicationsApi.toggleFavorite(application._id);
      setApplication(res.data.application);
      toast.success(res.message);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to toggle favorite'));
    }
  };

  const handleSaveNotes = async () => {
    setSavingNotes(true);
    try {
      await applicationsApi.updateNotes(application._id, notesDraft);
      toast.success('Notes saved');
      loadDetail();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save notes'));
    } finally {
      setSavingNotes(false);
    }
  };

  const insertNoteSection = (heading) => {
    setNotesDraft((prev) => (prev ? `${prev}${heading}` : heading.trimStart()));
  };

  const handleToggleFollowUpComplete = async (followUp) => {
    try {
      await followUpsApi.update(followUp._id, {
        completed: !followUp.completed,
      });
      toast.success(
        followUp.completed ? 'Follow-up reopened' : 'Follow-up marked completed'
      );
      loadDetail();
      triggerRefresh();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update follow-up'));
    }
  };

  const handleConfirmAction = async () => {
    setConfirmState((prev) => ({ ...prev, loading: true }));
    try {
      const { type, target } = confirmState;
      if (type === 'archive') {
        await applicationsApi.archive(application._id);
        toast.success('Application archived');
        loadDetail();
        triggerRefresh();
      } else if (type === 'restore') {
        await applicationsApi.restore(application._id);
        toast.success('Application restored');
        loadDetail();
        triggerRefresh();
      } else if (type === 'deleteApp') {
        await applicationsApi.remove(application._id);
        toast.success('Application deleted permanently');
        triggerRefresh();
        navigate('/applications', { replace: true });
        return;
      } else if (type === 'deleteUpdate' && target) {
        await updatesApi.remove(target._id);
        toast.success('Update removed');
        loadDetail();
      } else if (type === 'deleteFollowUp' && target) {
        await followUpsApi.remove(target._id);
        toast.success('Follow-up deleted');
        loadDetail();
        triggerRefresh();
      }
      setConfirmState({ open: false, type: null, target: null, loading: false });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Action failed'));
      setConfirmState((prev) => ({ ...prev, loading: false }));
    }
  };

  if (loading || !application) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-40 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="card-surface h-48 p-6" />
        <div className="card-surface h-72 p-6" />
      </div>
    );
  }

  const notesDirty = notesDraft !== (application.notes || '');

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={application.isArchived ? '/archive' : '/applications'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <HiOutlineArrowLeft className="h-4 w-4" />
          Back to {application.isArchived ? 'Archive' : 'Applications'}
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePin}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            {application.isPinned ? (
              <HiBookmark className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            ) : (
              <HiOutlineBookmark className="h-4 w-4" />
            )}
            {application.isPinned ? 'Pinned' : 'Pin'}
          </button>

          <button
            type="button"
            onClick={handleToggleFavorite}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            {application.isFavorite ? (
              <HiStar className="h-4 w-4 text-amber-500" />
            ) : (
              <HiOutlineStar className="h-4 w-4" />
            )}
            {application.isFavorite ? 'Favorited' : 'Favorite'}
          </button>

          <button
            type="button"
            onClick={() => setEditAppOpen(true)}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            <HiOutlinePencilSquare className="h-4 w-4" />
            Edit
          </button>

          {application.isArchived ? (
            <button
              type="button"
              onClick={() =>
                setConfirmState({
                  open: true,
                  type: 'restore',
                  target: null,
                  loading: false,
                })
              }
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              <HiOutlineArrowUturnLeft className="h-4 w-4" />
              Restore
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                setConfirmState({
                  open: true,
                  type: 'archive',
                  target: null,
                  loading: false,
                })
              }
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              <HiOutlineArchiveBox className="h-4 w-4" />
              Archive
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              setConfirmState({
                open: true,
                type: 'deleteApp',
                target: null,
                loading: false,
              })
            }
            className="btn-danger px-3 py-1.5 text-xs"
          >
            <HiOutlineTrash className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Main Header Overview Card */}
      <div className="card-surface p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 md:flex-row md:items-start dark:border-slate-800">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-md bg-brand-50 px-2 py-0.5 font-mono text-xs font-semibold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
                {application.applicationId}
              </span>
              {application.jobId && (
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  Job ID: {application.jobId}
                </span>
              )}
              {application.isArchived && (
                <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                  Archived
                </span>
              )}
              <StatusBadge status={application.currentStatus} />
              <PriorityBadge priority={application.priority} />
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {application.companyName}
            </h1>
            <p className="mt-0.5 text-base font-medium text-slate-600 dark:text-slate-300">
              {application.jobTitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {application.jobUrl && (
              <a
                href={application.jobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                <HiOutlineArrowTopRightOnSquare className="h-4 w-4" />
                Job Posting
              </a>
            )}
            <select
              value={application.currentStatus}
              onChange={(e) => handleStatusChange(e.target.value)}
              aria-label="Current Status"
              className="input-field w-auto py-1.5 text-xs font-medium"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  Status: {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Metadata Grid */}
        <div className="mt-5 grid grid-cols-2 gap-4 text-xs sm:grid-cols-3 lg:grid-cols-6">
          <div>
            <p className="text-slate-400 dark:text-slate-500">Applied Date</p>
            <p className="mt-1 inline-flex items-center gap-1 font-medium text-slate-800 dark:text-slate-200">
              <HiOutlineCalendarDays className="h-3.5 w-3.5 text-slate-400" />
              {formatDate(application.appliedDate)}
            </p>
          </div>
          <div>
            <p className="text-slate-400 dark:text-slate-500">Source</p>
            <p className="mt-1 font-medium text-slate-800 dark:text-slate-200">
              {application.source}
            </p>
          </div>
          <div>
            <p className="text-slate-400 dark:text-slate-500">Work Mode</p>
            <p className="mt-1 font-medium text-slate-800 dark:text-slate-200">
              {application.workMode} • {application.employmentType}
            </p>
          </div>
          <div>
            <p className="text-slate-400 dark:text-slate-500">Location</p>
            <p className="mt-1 inline-flex items-center gap-1 font-medium text-slate-800 dark:text-slate-200">
              <HiOutlineMapPin className="h-3.5 w-3.5 text-slate-400" />
              {application.location || '—'}
            </p>
          </div>
          <div>
            <p className="text-slate-400 dark:text-slate-500">Salary</p>
            <p className="mt-1 font-medium text-slate-800 dark:text-slate-200">
              {application.salary || '—'}
            </p>
          </div>
          <div>
            <p className="text-slate-400 dark:text-slate-500">Recruiter</p>
            <div className="mt-1 space-y-0.5 font-medium text-slate-800 dark:text-slate-200">
              {application.recruiterName || application.recruiterEmail ? (
                <>
                  {application.recruiterName && (
                    <p className="inline-flex items-center gap-1">
                      <HiOutlineUser className="h-3.5 w-3.5 text-slate-400" />
                      {application.recruiterName}
                    </p>
                  )}
                  {application.recruiterEmail && (
                    <p className="flex items-center gap-1 truncate text-slate-500 dark:text-slate-400">
                      <HiOutlineEnvelope className="h-3.5 w-3.5 shrink-0" />
                      <a
                        href={`mailto:${application.recruiterEmail}`}
                        className="truncate hover:underline"
                      >
                        {application.recruiterEmail}
                      </a>
                    </p>
                  )}
                </>
              ) : (
                <span>—</span>
              )}
            </div>
          </div>
        </div>

        {application.tags?.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <span className="mr-1 text-xs text-slate-400">Tags:</span>
            {application.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-slate-200 dark:border-slate-800">
        <nav className="-mb-px flex gap-6 overflow-x-auto">
          {[
            {
              key: 'updates',
              label: 'Updates Timeline',
              count: updates.length,
              icon: HiOutlineClock,
            },
            {
              key: 'followups',
              label: 'Follow-ups',
              count: followUps.filter((f) => !f.completed).length,
              icon: HiOutlineCalendarDays,
            },
            {
              key: 'notes',
              label: 'Notes',
              icon: HiOutlineDocumentText,
            },
            {
              key: 'activity',
              label: 'Activity',
              count: activities.length,
              icon: HiOutlineClock,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 pb-3 text-sm font-medium transition ${
                  active
                    ? 'border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400'
                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
                {typeof tab.count === 'number' && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      active
                        ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'updates' && (
        <UpdateTimeline
          updates={updates}
          order={timelineOrder}
          onToggleOrder={() =>
            setTimelineOrder((o) => (o === 'asc' ? 'desc' : 'asc'))
          }
          onAddClick={() => setUpdateModal({ open: true, data: null })}
          onEditClick={(item) => setUpdateModal({ open: true, data: item })}
          onDeleteClick={(item) =>
            setConfirmState({
              open: true,
              type: 'deleteUpdate',
              target: item,
              loading: false,
            })
          }
        />
      )}

      {activeTab === 'followups' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Follow-ups
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manual follow-up reminders for {application.companyName}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFollowUpModal({ open: true, data: null })}
              className="btn-primary px-3 py-1.5 text-xs"
            >
              <HiOutlinePlus className="h-4 w-4" />
              Add Follow-up
            </button>
          </div>

          <FollowUpList
            followUps={followUps}
            onToggleComplete={handleToggleFollowUpComplete}
            onEdit={(item) => setFollowUpModal({ open: true, data: item })}
            onDelete={(item) =>
              setConfirmState({
                open: true,
                type: 'deleteFollowUp',
                target: item,
                loading: false,
              })
            }
            emptyAction={
              <button
                type="button"
                onClick={() => setFollowUpModal({ open: true, data: null })}
                className="btn-primary"
              >
                <HiOutlinePlus className="h-4 w-4" />
                Add First Follow-up
              </button>
            }
          />
        </div>
      )}

      {activeTab === 'notes' && (
        <div className="card-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Dedicated Notes
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Store interview questions, salary expectations, company research,
                and prep notes.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveNotes}
              disabled={savingNotes || !notesDirty}
              className="btn-primary px-3.5 py-1.5 text-xs"
            >
              {savingNotes ? 'Saving...' : notesDirty ? 'Save Notes' : 'Saved'}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {NOTE_SECTIONS.map((sec) => (
              <button
                key={sec.label}
                type="button"
                onClick={() => insertNoteSection(sec.heading)}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-brand-950/50 dark:hover:text-brand-300"
              >
                + {sec.label}
              </button>
            ))}
          </div>

          <textarea
            rows={12}
            value={notesDraft}
            onChange={(e) => setNotesDraft(e.target.value)}
            placeholder="Write interview questions, salary discussion details, company information, preparation notes, or things to remember..."
            className="input-field mt-4 font-mono text-sm leading-relaxed"
          />

          <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
            <span>Last updated: {formatDateTime(application.updatedAt)}</span>
            {notesDirty && (
              <span className="font-medium text-amber-600 dark:text-amber-400">
                Unsaved changes
              </span>
            )}
          </div>
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="card-surface p-5">
          <h3 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
            Application Activity History
          </h3>
          {activities.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No activity recorded for this application yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {activities.map((act) => (
                <div
                  key={act._id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {act.action}
                    </span>
                    {act.details && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {act.details}
                      </p>
                    )}
                  </div>
                  <span className="text-xs text-slate-400">
                    {formatDateTime(act.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <ApplicationFormModal
        isOpen={editAppOpen}
        onClose={() => setEditAppOpen(false)}
        initialData={application}
        onSuccess={() => {
          setEditAppOpen(false);
          loadDetail();
          triggerRefresh();
        }}
      />

      <UpdateFormModal
        isOpen={updateModal.open}
        onClose={() => setUpdateModal({ open: false, data: null })}
        applicationId={application._id}
        defaultStatus={application.currentStatus}
        initialData={updateModal.data}
        onSuccess={() => {
          setUpdateModal({ open: false, data: null });
          loadDetail();
          triggerRefresh();
        }}
      />

      <FollowUpFormModal
        isOpen={followUpModal.open}
        onClose={() => setFollowUpModal({ open: false, data: null })}
        applicationId={application._id}
        initialData={followUpModal.data}
        onSuccess={() => {
          setFollowUpModal({ open: false, data: null });
          loadDetail();
          triggerRefresh();
        }}
      />

      <ConfirmDialog
        isOpen={confirmState.open}
        onClose={() =>
          setConfirmState({ open: false, type: null, target: null, loading: false })
        }
        onConfirm={handleConfirmAction}
        loading={confirmState.loading}
        variant={confirmState.type?.startsWith('delete') ? 'danger' : 'warning'}
        title={
          confirmState.type === 'archive'
            ? 'Archive Application'
            : confirmState.type === 'restore'
              ? 'Restore Application'
              : confirmState.type === 'deleteApp'
                ? 'Delete Application'
                : confirmState.type === 'deleteUpdate'
                  ? 'Delete Timeline Update'
                  : 'Delete Follow-up'
        }
        confirmText={
          confirmState.type === 'archive'
            ? 'Archive'
            : confirmState.type === 'restore'
              ? 'Restore'
              : 'Delete'
        }
        message={
          confirmState.type === 'archive'
            ? `Archive ${application.applicationId} (${application.companyName})?`
            : confirmState.type === 'restore'
              ? `Restore ${application.applicationId} (${application.companyName}) back to active applications?`
              : confirmState.type === 'deleteApp'
                ? `Permanently delete ${application.applicationId} (${application.companyName}) and all its updates and follow-ups?`
                : 'Are you sure you want to permanently remove this entry?'
        }
      />
    </div>
  );
}
