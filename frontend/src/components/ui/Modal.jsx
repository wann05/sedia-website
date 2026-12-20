import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export default function Modal({ open, onClose, title, children, footer, width = 'max-w-lg' }) {
  const [tampil, setTampil] = useState(open);
  const [menutup, setMenutup] = useState(false);

  useEffect(() => {
    if (open) {
      const raf = window.requestAnimationFrame(() => {
        setTampil(true);
        setMenutup(false);
      });
      return () => window.cancelAnimationFrame(raf);
    }

    if (!tampil) return undefined;
    const raf = window.requestAnimationFrame(() => setMenutup(true));
    const timer = window.setTimeout(() => {
      setTampil(false);
      setMenutup(false);
    }, 180);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [open, tampil]);

  useEffect(() => {
    if (!tampil) return undefined;
    const overflowSebelumnya = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape' && open) {
        e.stopPropagation();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflowSebelumnya;
    };
  }, [tampil, open, onClose]);

  if (!tampil) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className={`absolute inset-0 bg-neutral-900/20 ${menutup ? 'anim-backdrop-keluar' : 'anim-backdrop-masuk'}`}
        onClick={() => {
          if (open) onClose?.();
        }}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        data-modal-aktif="true"
        aria-label={title}
        className={`relative w-full ${width} rounded-3xl border border-neutral-200 bg-white shadow-sm ${
          menutup ? 'anim-modal-keluar' : 'anim-modal-masuk'
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-neutral-200 px-6 py-5">
          <h2 className="text-xl font-semibold text-neutral-900">{title}</h2>
          <button
            type="button"
            onClick={() => {
              if (open) onClose?.();
            }}
            className="rounded-lg p-1.5 text-neutral-500 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
            aria-label="Tutup"
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
        {footer ? <div className="flex items-center justify-end gap-3 border-t border-neutral-200 px-6 py-4">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}
