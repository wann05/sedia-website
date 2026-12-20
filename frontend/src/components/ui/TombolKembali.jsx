import { ArrowLeft } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function TombolKembali({ fallback = '/', className = '' }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleKembali = () => {
    if (location.key !== 'default') {
      navigate(-1);
    } else {
      navigate(fallback);
    }
  };

  return (
    <button
      type="button"
      onClick={handleKembali}
      aria-label="Kembali"
      title="Kembali"
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition-all duration-150 ease-in-out hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-900 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 ${className}`}
    >
      <ArrowLeft size={18} aria-hidden="true" />
    </button>
  );
}
