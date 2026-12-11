import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import Modal from '../common/Modal';
import { followUpsApi } from '../../api/services';
import { getErrorMessage, toInputDate } from '../../utils/formatters';

export default function FollowUpFormModal({
  isOpen,
  onClose,
  applicationId,
  initialData = null,
  onSuccess,
}) {
  const isEdit = Boolean(initialData?._id);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      reset({
        date: toInputDate(initialData.date),
        title: initialData.title || '',
        notes: initialData.notes || '',
        completed: Boolean(initialData.completed),
      });
    } else {
      reset({
        date: toInputDate(),
        title: '',
        notes: '',
        completed: false,
      });
    }
  }, [isOpen, initialData, reset]);

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      if (isEdit) {
        const res = await followUpsApi.update(initialData._id, values);
        toast.success('Follow-up updated');
        onSuccess?.(res.data.followUp);
      } else {
        const res = await followUpsApi.create(applicationId, values);
        toast.success('Follow-up scheduled');
        onSuccess?.(res.data.followUp);
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save follow-up'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Follow-up' : 'Add Manual Follow-up'}
      subtitle="Track a reminder to reach out to a recruiter or check status."
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Title *
          </label>
          <input
            type="text"
            placeholder="e.g. Follow up with HR on Technical Round 2 feedback"
            className="input-field"
            {...register('title', { required: 'Follow-up title is required' })}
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
            Notes
          </label>
          <textarea
            rows={3}
            placeholder="Email template idea, recruiter contact details..."
            className="input-field resize-y"
            {...register('notes')}
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            {...register('completed')}
          />
          Mark as completed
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
            {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Follow-up'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
