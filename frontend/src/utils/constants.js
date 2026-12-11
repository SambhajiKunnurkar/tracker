export const SOURCES = [
  'LinkedIn',
  'Naukri',
  'Indeed',
  'Company Website',
  'Tap Academy',
  'Referral',
  'Other',
];

export const WORK_MODES = ['Remote', 'Hybrid', 'Onsite'];

export const EMPLOYMENT_TYPES = ['Full Time', 'Internship', 'Contract'];

export const STATUSES = [
  'Applied',
  'Assessment',
  'Interview',
  'HR',
  'Offer',
  'Rejected',
  'On Hold',
];

export const PRIORITIES = ['High', 'Medium', 'Low'];

export const UPDATE_TITLE_SUGGESTIONS = [
  { label: 'Applied', status: 'Applied' },
  { label: 'Received Online Assessment', status: 'Assessment' },
  { label: 'Completed Assessment', status: 'Assessment' },
  { label: 'Technical Round 1', status: 'Interview' },
  { label: 'Technical Round 2', status: 'Interview' },
  { label: 'Manager Round', status: 'Interview' },
  { label: 'HR Round', status: 'HR' },
  { label: 'Offer Received', status: 'Offer' },
  { label: 'Accepted Offer', status: 'Offer' },
  { label: 'Joined', status: 'Offer' },
  { label: 'Rejected', status: 'Rejected' },
];

export const STATUS_META = {
  Applied: {
    badge:
      'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/70',
    dot: 'bg-sky-500',
    columnAccent: 'border-t-sky-500',
  },
  Assessment: {
    badge:
      'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800/70',
    dot: 'bg-violet-500',
    columnAccent: 'border-t-violet-500',
  },
  Interview: {
    badge:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
    dot: 'bg-amber-500',
    columnAccent: 'border-t-amber-500',
  },
  HR: {
    badge:
      'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/70',
    dot: 'bg-indigo-500',
    columnAccent: 'border-t-indigo-500',
  },
  Offer: {
    badge:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
    dot: 'bg-emerald-500',
    columnAccent: 'border-t-emerald-500',
  },
  Rejected: {
    badge:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70',
    dot: 'bg-rose-500',
    columnAccent: 'border-t-rose-500',
  },
  'On Hold': {
    badge:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    dot: 'bg-slate-400',
    columnAccent: 'border-t-slate-400',
  },
};

export const PRIORITY_META = {
  High: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70',
  Medium:
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
  Low: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};

export const SORT_OPTIONS = [
  { value: 'latest', label: 'Latest Added' },
  { value: 'oldest', label: 'Oldest Added' },
  { value: 'company', label: 'Company Name (A–Z)' },
  { value: 'appliedDate', label: 'Applied Date (Newest)' },
];
