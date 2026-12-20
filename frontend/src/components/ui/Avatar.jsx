import { inisialNama } from '../../utils/format';

export default function Avatar({ nama, size = 'md', className = '' }) {
  const sizes = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
  };
  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-neutral-100 font-medium text-neutral-800 ring-1 ring-neutral-200 ${sizes[size]} ${className}`}
      aria-hidden="true"
    >
      {inisialNama(nama)}
    </div>
  );
}
