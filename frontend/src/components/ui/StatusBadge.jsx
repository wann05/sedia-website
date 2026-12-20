import { Check, Clock } from 'lucide-react';

export default function StatusBadge({ status, label }) {
  const base = 'anim-fade inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors duration-200';

  if (status === 'terlambat') {
    return (
      <span className={`${base} bg-neutral-900 text-white`}>
        <Clock size={12} aria-hidden="true" />
        {label || 'Terlambat'}
      </span>
    );
  }
  if (status === 'tepat_waktu') {
    return (
      <span className={`${base} border border-neutral-300 bg-white text-neutral-800`}>
        <Check size={12} aria-hidden="true" />
        {label || 'Tepat waktu'}
      </span>
    );
  }
  if (status === 'draft') {
    return (
      <span className={`${base} bg-neutral-100 text-neutral-600`}>
        {label || 'Draft'}
      </span>
    );
  }
  if (status === 'belum_dinilai') {
    return (
      <span className={`${base} bg-neutral-100 text-neutral-600`}>
        {label || 'Belum dinilai'}
      </span>
    );
  }
  if (status === 'belum_dikumpulkan') {
    return (
      <span className={`${base} bg-neutral-100 text-neutral-600`}>
        {label || 'Belum dikumpulkan'}
      </span>
    );
  }
  if (status === 'tenggat_lewat') {
    return (
      <span className={`${base} bg-neutral-900 text-white`}>
        <Clock size={12} aria-hidden="true" />
        {label || 'Tenggat lewat'}
      </span>
    );
  }
  if (status === 'dikumpulkan') {
    return (
      <span className={`${base} border border-neutral-300 bg-white text-neutral-800`}>
        <Check size={12} aria-hidden="true" />
        {label || 'Dikumpulkan'}
      </span>
    );
  }
  if (status === 'dinilai') {
    return (
      <span className={`${base} border border-neutral-300 bg-neutral-100 text-neutral-800`}>
        <Check size={12} aria-hidden="true" />
        {label || 'Dinilai'}
      </span>
    );
  }
  return (
    <span className={`${base} border border-neutral-300 bg-white text-neutral-800`}>
      {label || status}
    </span>
  );
}
