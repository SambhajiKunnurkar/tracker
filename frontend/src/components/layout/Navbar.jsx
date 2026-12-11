import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  HiOutlineBars3,
  HiOutlineMagnifyingGlass,
  HiOutlineMoon,
  HiOutlineSun,
  HiOutlinePlus,
} from 'react-icons/hi2';
import { useTheme } from '../../context/ThemeContext';

export default function Navbar({ onOpenSidebar, onOpenNewApp }) {
  const { theme, toggleTheme } = useTheme();
  const [quickSearch, setQuickSearch] = useState('');
  const navigate = useNavigate();

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = quickSearch.trim();
    if (q) {
      navigate(`/applications?search=${encodeURIComponent(q)}`);
    } else {
      navigate('/applications');
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          aria-label="Open navigation"
        >
          <HiOutlineBars3 className="h-5 w-5" />
        </button>

        <form
          onSubmit={handleQuickSearch}
          className="relative hidden w-full max-w-sm sm:block"
        >
          <HiOutlineMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={quickSearch}
            onChange={(e) => setQuickSearch(e.target.value)}
            placeholder="Search company, role, JOB-ID, recruiter..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 transition focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:bg-slate-900"
          />
        </form>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenNewApp}
          className="btn-primary px-3 py-1.5 text-xs sm:px-3.5 sm:py-2 sm:text-sm"
        >
          <HiOutlinePlus className="h-4 w-4" />
          <span className="hidden sm:inline">Add Application</span>
          <span className="sm:hidden">Add</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          aria-label="Toggle color theme"
        >
          {theme === 'dark' ? (
            <HiOutlineSun className="h-4.5 w-4.5 text-amber-400" />
          ) : (
            <HiOutlineMoon className="h-4.5 w-4.5" />
          )}
        </button>

        <Link
          to="/profile"
          className="hidden rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 md:inline-flex dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Profile
        </Link>
      </div>
    </header>
  );
}
