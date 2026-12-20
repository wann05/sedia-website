export default function Badge({ children, className = '' }) {
  return (
    <span className={`anim-fade inline-flex items-center rounded-full bg-neutral-900 px-2 py-0.5 text-xs font-medium text-white transition-colors duration-200 ${className}`}>
      {children}
    </span>
  );
}
