import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  HiOutlineBriefcase,
  HiOutlineCheckBadge,
  HiOutlineClock,
  HiOutlinePauseCircle,
  HiOutlinePlus,
  HiOutlineSparkles,
  HiOutlineTrophy,
  HiOutlineXCircle,
  HiOutlineCalendarDays,
  HiOutlineCheck,
} from 'react-icons/hi2';
import { dashboardApi, followUpsApi } from '../api/services';
import DashboardCard from '../components/dashboard/DashboardCard';
import { DashboardSkeleton } from '../components/common/Skeletons';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  formatDate,
  getErrorMessage,
  getFollowUpUrgency,
} from '../utils/formatters';

export default function DashboardPage() {
  const { refreshTick, openNewAppModal } = useOutletContext();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await dashboardApi.getSummary();
      setData(res.data);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load dashboard'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard, refreshTick]);

  const handleToggleFollowUp = async (followUp) => {
    try {
      await followUpsApi.update(followUp._id, {
        completed: !followUp.completed,
      });
      toast.success('Follow-up marked completed');
      loadDashboard();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update follow-up'));
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Daily overview of your job search pipeline.
          </p>
        </div>
        <DashboardSkeleton />
      </div>
    );
  }

  const stats = data?.stats || {};

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track your applications, manual updates, and upcoming follow-ups.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link to="/applications" className="btn-secondary">
            View All Applications
          </Link>
          <button type="button" onClick={openNewAppModal} className="btn-primary">
            <HiOutlinePlus className="h-4 w-4" />
            Add Application
          </button>
        </div>
      </div>

      {/* 6 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <DashboardCard
          title="Total Applications"
          value={stats.totalApplications}
          icon={HiOutlineBriefcase}
          to="/applications"
          accentClass="bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400"
        />
        <DashboardCard
          title="Active Applications"
          value={stats.activeApplications}
          icon={HiOutlineSparkles}
          to="/applications?status=Applied,Assessment,Interview,HR,On%20Hold"
          accentClass="bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400"
        />
        <DashboardCard
          title="Interviews in Progress"
          value={stats.interviewsInProgress}
          icon={HiOutlineCheckBadge}
          to="/applications?status=Assessment,Interview,HR"
          accentClass="bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400"
        />
        <DashboardCard
          title="Offers"
          value={stats.offers}
          icon={HiOutlineTrophy}
          to="/applications?status=Offer"
          accentClass="bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
        />
        <DashboardCard
          title="Rejected"
          value={stats.rejected}
          icon={HiOutlineXCircle}
          to="/applications?status=Rejected"
          accentClass="bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400"
        />
        <DashboardCard
          title="On Hold"
          value={stats.onHold}
          icon={HiOutlinePauseCircle}
          to="/applications?status=On%20Hold"
          accentClass="bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
        />
      </div>

      {/* Three Main Dashboard Panels */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Updates */}
        <section className="card-surface flex flex-col p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HiOutlineClock className="h-4.5 w-4.5 text-brand-600 dark:text-brand-400" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Recent Updates
              </h2>
            </div>
            <Link
              to="/applications"
              className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
            >
              All apps
            </Link>
          </div>

          {data?.recentUpdates?.length ? (
            <div className="space-y-3">
              {data.recentUpdates.map((u) => (
                <Link
                  key={u._id}
                  to={`/applications/${u.application._id}`}
                  className="block rounded-lg border border-slate-100 p-3 transition hover:border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:border-slate-700 dark:hover:bg-slate-800/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {u.application.companyName}
                    </span>
                    <StatusBadge status={u.currentStatus} size="xs" />
                  </div>
                  <p className="mt-1 truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                    {u.title}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {u.application.applicationId} • {formatDate(u.date)}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No manual updates recorded yet.
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Open an application to log interview rounds or milestones.
              </p>
            </div>
          )}
        </section>

        {/* Upcoming Follow-ups */}
        <section className="card-surface flex flex-col p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HiOutlineCalendarDays className="h-4.5 w-4.5 text-amber-500" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Upcoming Follow-ups
              </h2>
            </div>
            <Link
              to="/follow-ups"
              className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
            >
              View all
            </Link>
          </div>

          {data?.upcomingFollowUps?.length ? (
            <div className="space-y-3">
              {data.upcomingFollowUps.map((f) => {
                const urgency = getFollowUpUrgency(f.date, f.completed);
                return (
                  <div
                    key={f._id}
                    className="flex items-start gap-2.5 rounded-lg border border-slate-100 p-3 dark:border-slate-800"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleFollowUp(f)}
                      title="Mark completed"
                      className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border border-slate-300 bg-white text-transparent transition hover:border-emerald-500 hover:text-emerald-500 dark:border-slate-600 dark:bg-slate-800"
                    >
                      <HiOutlineCheck className="h-3 w-3" />
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <Link
                          to={`/applications/${f.application._id}`}
                          className="truncate text-sm font-medium text-slate-900 hover:text-brand-600 dark:text-slate-100 dark:hover:text-brand-400"
                        >
                          {f.title}
                        </Link>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${urgency.classes}`}
                        >
                          {urgency.label}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                        {f.application.companyName} • {formatDate(f.date)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No pending follow-ups.
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Schedule manual follow-ups inside any application.
              </p>
            </div>
          )}
        </section>

        {/* Recently Added Applications */}
        <section className="card-surface flex flex-col p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HiOutlineBriefcase className="h-4.5 w-4.5 text-emerald-500" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Recently Added
              </h2>
            </div>
            <Link
              to="/applications"
              className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
            >
              Manage
            </Link>
          </div>

          {data?.recentlyAdded?.length ? (
            <div className="space-y-3">
              {data.recentlyAdded.map((app) => (
                <Link
                  key={app._id}
                  to={`/applications/${app._id}`}
                  className="block rounded-lg border border-slate-100 p-3 transition hover:border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:border-slate-700 dark:hover:bg-slate-800/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-brand-600 dark:text-brand-400">
                      {app.applicationId}
                    </span>
                    <StatusBadge status={app.currentStatus} size="xs" />
                  </div>
                  <p className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {app.companyName}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {app.jobTitle} • {formatDate(app.appliedDate)}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No applications added yet.
              </p>
              <button
                type="button"
                onClick={openNewAppModal}
                className="btn-primary mt-3 px-3 py-1.5 text-xs"
              >
                Add First Application
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
