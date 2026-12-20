export default function ToggleTabs({ tabs, value, onChange, className = '', disabled = false }) {
  return (
    <div className={`inline-flex max-w-full overflow-x-auto rounded-xl border border-neutral-200 bg-white p-1 ${className}`} role="tablist">
      {tabs.map((tab) => {
        const active = tab.value === value;
        const isDisabled = disabled || tab.disabled;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={isDisabled}
            onClick={() => onChange(tab.value)}
            className={`min-h-[40px] whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ease-in-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${
              active ? 'bg-neutral-900 text-white shadow-xs' : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
