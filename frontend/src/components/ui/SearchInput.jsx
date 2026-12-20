import { Search } from 'lucide-react';

export default function SearchInput({ value, onChange, placeholder = 'Cari...', className = '', ariaLabel }) {
  return (
    <label className={`relative block ${className}`}>
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" aria-hidden="true" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel || placeholder}
        className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-9 pr-3 text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors duration-200 focus:border-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/5"
      />
    </label>
  );
}
