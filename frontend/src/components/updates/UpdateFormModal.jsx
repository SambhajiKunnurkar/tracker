import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { HiStar } from 'react-icons/hi2';
import Modal from '../common/Modal';
import { updatesApi } from '../../api/services';
import { STATUSES, UPDATE_TITLE_SUGGESTIONS } from '../../utils/constants';
import { getErrorMessage, toInputDate } from '../../utils/formatters';

export default function UpdateFormModal({
  isOpen,
  onClose,
  applicationId,
  defaultStatus = 'Applied',
  initialData = null,
  onSuccess,
}) {
  const isEdit = Boolean(initialData?._id);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm();

  const selectedRating = watch('rating');

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      reset({
        date: toInputDate(initialData.date),
        title: initialData.title || '',
        description: initialData.description || '',
        currentStatus: initialData.currentStatus || defaultStatus,
        interviewerName: initialData.interviewerName || '',
        rating: initialData.rating || null,
        notes: initialData.notes || '',
        syncApplicationStatus: true,
      });
    } else {
      reset({
        date: toInputDate(),
        title: '',
        description: '',
        currentStatus: defaultStatus,
        interviewerName: '',
        rating: null,
        notes: '',
        syncApplicationStatus: true,
      });
    }
  }, [isOpen, initialData, defaultStatus, reset]);

  const applySuggestion = (item) => {
    setValue('title', item.label, { shouldValidate: true });
    setValue('currentStatus', item.status);
  };

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        rating: values.rating ? Number(values.rating) : null,
      };
      if (isEdit) {
        const res = await updatesApi.edit(initialData._id, payload);
        toast.success('Update saved');
        onSuccess?.(res.data);
      } else {
        const res = await updatesApi.create(applicationId, payload);
        toast.success('Update added to timeline');
        onSuccess?.(res.data);
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save update'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Manual Update' : 'Add Manual Update'}
      subtitle="Manually record an interview round, assessment, or status milestone."
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {!isEdit && (
          <div>
            <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              Quick Fill Templates (optional):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {UPDATE_TITLE_SUGGESTIONS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => applySuggestion(item)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-brand-700 dark:hover:bg-brand-950/60 dark:hover:text-brand-300"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Title *
            </label>
            <input
              type="text"
              placeholder="e.g. Technical Round 1"
              className="input-field"
              {...register('title', { required: 'Update title is required' })}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-rose-500">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Date *
            </label>
            <input
              type="date"
              className="input-field"
              {...register('date', { required: 'Date is required' })}
            />
            {errors.date && (
              <p className="mt-1 text-xs text-rose-500">{errors.date.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Current Status *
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
              Interviewer Name (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Sarah Chen (Staff Engineer)"
              className="input-field"
              {...register('interviewerName')}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Self Rating / Experience (Optional)
          </label>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => {
              const active = Number(selectedRating) >= star;
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() =>
                    setValue('rating', Number(selectedRating) === star ? null : star)
                  }
                  className={`rounded-md p-1 transition ${
                    active
                      ? 'text-amber-500'
                      : 'text-slate-300 hover:text-amber-400 dark:text-slate-600'
                  }`}
                  title={`${star} out of 5`}
                >
                  <HiStar className="h-5 w-5" />
                </button>
              );
            })}
            {selectedRating && (
              <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                {selectedRating}/5
              </span>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Description
          </label>
          <textarea
            rows={2}
            placeholder="Summary of what happened in this stage..."
            className="input-field resize-y"
            {...register('description')}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Notes
          </label>
          <textarea
            rows={3}
            placeholder="Questions asked, feedback, next steps..."
            className="input-field resize-y"
            {...register('notes')}
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            {...register('syncApplicationStatus')}
          />
          Also update the application&apos;s current status to match
        </label>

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
            {submitting ? 'Saving...' : isEdit ? 'Save Update' : 'Add Update'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
