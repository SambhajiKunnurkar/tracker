import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import {
  HiOutlineKey,
  HiOutlineMoon,
  HiOutlineSun,
  HiOutlineUserCircle,
} from 'react-icons/hi2';
import { authApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { formatDate, getErrorMessage } from '../utils/formatters';

export default function ProfilePage() {
  const { user, updateUserState, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const profileForm = useForm();
  const passwordForm = useForm();

  useEffect(() => {
    if (user) {
      profileForm.reset({
        name: user.name || '',
        email: user.email || '',
        targetRole: user.targetRole || '',
        location: user.location || '',
      });
    }
  }, [user, profileForm]);

  const handleProfileSubmit = async (values) => {
    setSavingProfile(true);
    try {
      const res = await authApi.updateProfile({
        ...values,
        preferredTheme: theme,
      });
      updateUserState(res.data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (values) => {
    setChangingPassword(true);
    try {
      await authApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success('Password changed successfully');
      passwordForm.reset();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to change password'));
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Profile & Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your personal details, appearance, and account security.
        </p>
      </div>

      {/* Profile Info Card */}
      <div className="card-surface p-6">
        <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <HiOutlineUserCircle className="h-5 w-5 text-brand-600 dark:text-brand-400" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Account Details
            </h2>
          </div>
          <span className="text-xs text-slate-400">
            Member since {formatDate(user?.createdAt)}
          </span>
        </div>

        <form
          onSubmit={profileForm.handleSubmit(handleProfileSubmit)}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Full Name *
              </label>
              <input
                type="text"
                className="input-field"
                {...profileForm.register('name', {
                  required: 'Name is required',
                  minLength: {
                    value: 2,
                    message: 'Name must be at least 2 characters',
                  },
                })}
              />
              {profileForm.formState.errors.name && (
                <p className="mt-1 text-xs text-rose-500">
                  {profileForm.formState.errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Email Address *
              </label>
              <input
                type="email"
                className="input-field"
                {...profileForm.register('email', {
                  required: 'Email is required',
                })}
              />
              {profileForm.formState.errors.email && (
                <p className="mt-1 text-xs text-rose-500">
                  {profileForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Target Role
              </label>
              <input
                type="text"
                placeholder="e.g. Full Stack Developer"
                className="input-field"
                {...profileForm.register('targetRole')}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Preferred Location
              </label>
              <input
                type="text"
                placeholder="e.g. Remote / Bengaluru"
                className="input-field"
                {...profileForm.register('location')}
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="btn-primary"
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>

      {/* Appearance Card */}
      <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Appearance
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Choose between Light Mode and Dark Mode for comfortable daily tracking.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition ${
              theme === 'light'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
            }`}
          >
            <HiOutlineSun className="h-4 w-4 text-amber-500" />
            Light
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition ${
              theme === 'dark'
                ? 'bg-slate-900 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
            }`}
          >
            <HiOutlineMoon className="h-4 w-4 text-brand-400" />
            Dark
          </button>
        </div>
      </div>

      {/* Change Password Card */}
      <div className="card-surface p-6">
        <div className="mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-4 dark:border-slate-800">
          <HiOutlineKey className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Change Password
          </h2>
        </div>

        <form
          onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Current Password
              </label>
              <input
                type="password"
                className="input-field"
                {...passwordForm.register('currentPassword', {
                  required: 'Current password is required',
                })}
              />
              {passwordForm.formState.errors.currentPassword && (
                <p className="mt-1 text-xs text-rose-500">
                  {passwordForm.formState.errors.currentPassword.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                New Password
              </label>
              <input
                type="password"
                className="input-field"
                {...passwordForm.register('newPassword', {
                  required: 'New password is required',
                  minLength: {
                    value: 6,
                    message: 'At least 6 characters',
                  },
                })}
              />
              {passwordForm.formState.errors.newPassword && (
                <p className="mt-1 text-xs text-rose-500">
                  {passwordForm.formState.errors.newPassword.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Confirm New Password
              </label>
              <input
                type="password"
                className="input-field"
                {...passwordForm.register('confirmNewPassword', {
                  required: 'Please confirm new password',
                  validate: (val) =>
                    val === passwordForm.watch('newPassword') ||
                    'Passwords do not match',
                })}
              />
              {passwordForm.formState.errors.confirmNewPassword && (
                <p className="mt-1 text-xs text-rose-500">
                  {passwordForm.formState.errors.confirmNewPassword.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={logout}
              className="btn-secondary text-rose-600 dark:text-rose-400"
            >
              Sign Out
            </button>
            <button
              type="submit"
              disabled={changingPassword}
              className="btn-primary"
            >
              {changingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
