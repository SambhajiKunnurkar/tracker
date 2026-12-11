import { HiOutlineMagnifyingGlass, HiOutlineXMark } from 'react-icons/hi2';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search by company, job title, job ID, or recruiter...',
}) {
  return (
    <div className="relative flex-1">
      <HiOutlineMagnifyingGlass className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input-field pl-10 pr-9"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          aria-label="Clear search"
        >
          <HiOutlineXMark className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
