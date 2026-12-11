import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { HiOutlineExclamationTriangle } from 'react-icons/hi2';
import Modal from '../common/Modal';
import { applicationsApi } from '../../api/services';
import {
  EMPLOYMENT_TYPES,
  PRIORITIES,
  SOURCES,
  STATUSES,
  WORK_MODES,
} from '../../utils/constants';
import { getErrorMessage, toInputDate } from '../../utils/formatters';

export default function ApplicationFormModal({
  isOpen,
  onClose,
  onSuccess,
  initialData = null,
}) {
  const isEdit = Boolean(initialData?._id);
  const [submitting, setSubmitting] = useState(false);
  const [duplicateMatches, setDuplicateMatches] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm();

  const watchedCompany = watch('companyName', '');
  const watchedTitle = watch('jobTitle', '');
  const watchedUrl = watch('jobUrl', '');

  useEffect(() => {
    if (!isOpen) return;
    setDuplicateMatches([]);
    if (initialData) {
      reset({
        companyName: initialData.companyName || '',
        jobTitle: initialData.jobTitle || '',
        jobUrl: initialData.jobUrl || '',
        jobId: initialData.jobId || '',
        source: initialData.source || 'LinkedIn',
        workMode: initialData.workMode || 'Remote',
        employmentType: initialData.employmentType || 'Full Time',
        location: initialData.location || '',
        salary: initialData.salary || '',
        appliedDate: toInputDate(initialData.appliedDate),
        currentStatus: initialData.currentStatus || 'Applied',
        priority: initialData.priority || 'Medium',
        recruiterName: initialData.recruiterName || '',
        recruiterEmail: initialData.recruiterEmail || '',
        tags: Array.isArray(initialData.tags) ? initialData.tags.join(', ') : '',
        notes: initialData.notes || '',
        isPinned: Boolean(initialData.isPinned),
        isFavorite: Boolean(initialData.isFavorite),
      });
    } else {
      reset({
        companyName: '',
        jobTitle: '',
        jobUrl: '',
        jobId: '',
        source: 'LinkedIn',
        workMode: 'Remote',
        employmentType: 'Full Time',
        location: '',
        salary: '',
        appliedDate: toInputDate(),
        currentStatus: 'Applied',
        priority: 'Medium',
        recruiterName: '',
        recruiterEmail: '',
        tags: '',
        notes: '',
        isPinned: false,
        isFavorite: false,
      });
    }
  }, [isOpen, initialData, reset]);

  // Duplicate application warning check (debounced)
  useEffect(() => {
    if (!isOpen) return;
    const hasCompanyAndTitle =
      watchedCompany?.trim().length >= 2 && watchedTitle?.trim().length >= 2;
    const hasUrl = watchedUrl?.trim().length >= 8;

    if (!hasCompanyAndTitle && !hasUrl) {
      setDuplicateMatches([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await applicationsApi.checkDuplicate({
          companyName: watchedCompany?.trim() || '',
          jobTitle: watchedTitle?.trim() || '',
          jobUrl: watchedUrl?.trim() || '',
          excludeId: initialData?._id,
        });
        setDuplicateMatches(res.data?.matches || []);
      } catch {
        // Ignore silent check errors
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [isOpen, watchedCompany, watchedTitle, watchedUrl, initialData?._id]);

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        tags: values.tags
          ? values.tags
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
      };

      if (isEdit) {
        const res = await applicationsApi.update(initialData._id, payload);
        toast.success('Application updated');
        onSuccess?.(res.data.application);
      } else {
        const res = await applicationsApi.create(payload);
        toast.success(`Created ${res.data.application.applicationId}`);
        onSuccess?.(res.data.application);
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save application'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Edit ${initialData.applicationId}` : 'Add Job Application'}
      subtitle={
        isEdit
          ? 'Update job details, recruiter info, or status.'
          : 'Manually log a new job application. An ID like JOB-0001 will be generated automatically.'
      }
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {duplicateMatches.length > 0 && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-800/80 dark:bg-amber-950/40 dark:text-amber-200">
            <div className="flex items-start gap-2.5">
              <HiOutlineExclamationTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
              <div className="space-y-1">
                <p className="font-semibold">Possible duplicate application detected</p>
                <p className="text-xs text-amber-800 dark:text-amber-300">
                  You already have {duplicateMatches.length} matching{' '}
                  {duplicateMatches.length === 1 ? 'entry' : 'entries'}:
                </p>
                <ul className="space-y-1 pt-1">
                  {duplicateMatches.map((m) => (
                    <li key={m._id} className="text-xs">
                      <Link
                        to={`/applications/${m._id}`}
                        onClick={onClose}
                        className="font-medium underline hover:text-amber-700 dark:hover:text-amber-100"
                      >
                        {m.applicationId}: {m.companyName} — {m.jobTitle} ({m.currentStatus}
                        {m.isArchived ? ', Archived' : ''})
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Company Name *
            </label>
            <input
              type="text"
              placeholder="e.g. Stripe"
              className="input-field"
              {...register('companyName', {
                required: 'Company name is required',
              })}
            />
            {errors.companyName && (
              <p className="mt-1 text-xs text-rose-500">
                {errors.companyName.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Job Title *
            </label>
            <input
              type="text"
              placeholder="e.g. Senior Frontend Engineer"
              className="input-field"
              {...register('jobTitle', { required: 'Job title is required' })}
            />
            {errors.jobTitle && (
              <p className="mt-1 text-xs text-rose-500">
                {errors.jobTitle.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Job URL
            </label>
            <input
              type="url"
              placeholder="https://company.com/careers/..."
              className="input-field"
              {...register('jobUrl', {
                pattern: {
                  value: /^(https?:\/\/.+)?$/,
                  message: 'Must start with http:// or https://',
                },
              })}
            />
            {errors.jobUrl && (
              <p className="mt-1 text-xs text-rose-500">{errors.jobUrl.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Job / Requisition ID (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. REQ-4821"
              className="input-field"
              {...register('jobId')}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Source
            </label>
            <select className="input-field" {...register('source')}>
              {SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Work Mode
            </label>
            <select className="input-field" {...register('workMode')}>
              {WORK_MODES.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Employment Type
            </label>
            <select className="input-field" {...register('employmentType')}>
              {EMPLOYMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Location
            </label>
            <input
              type="text"
              placeholder="e.g. Bengaluru, India"
              className="input-field"
              {...register('location')}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Salary / Compensation (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. $140k - $160k or 24 LPA"
              className="input-field"
              {...register('salary')}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Applied Date
            </label>
            <input type="date" className="input-field" {...register('appliedDate')} />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Current Status
            </label>
            <select className="input-field" {...register('currentStatus')}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Priority
            </label>
            <select className="input-field" {...register('priority')}>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Recruiter Name (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Alex Morgan"
              className="input-field"
              {...register('recruiterName')}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Recruiter Email (Optional)
            </label>
            <input
              type="email"
              placeholder="recruiter@company.com"
              className="input-field"
              {...register('recruiterEmail', {
                pattern: {
                  value: /^(\S+@\S+\.\S+)?$/,
                  message: 'Enter a valid email address',
                },
              })}
            />
            {errors.recruiterEmail && (
              <p className="mt-1 text-xs text-rose-500">
                {errors.recruiterEmail.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Tags (comma-separated)
          </label>
          <input
            type="text"
            placeholder="e.g. React, FinTech, Dream Company"
            className="input-field"
            {...register('tags')}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Notes
          </label>
          <textarea
            rows={3}
            placeholder="Company info, interview prep, salary discussion, or key reminders..."
            className="input-field resize-y"
            {...register('notes')}
          />
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-1">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              {...register('isPinned')}
            />
            Pin important application
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              {...register('isFavorite')}
            />
            Mark company as favorite
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting
              ? 'Saving...'
              : isEdit
                ? 'Save Changes'
                : 'Create Application'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
