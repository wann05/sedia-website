import { MessageSquare, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Button from '../ui/Button';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';
import { formatJam, formatTanggalPemisah, formatTanggalWaktu, isSameDay } from '../../utils/format';

function idPesan(item) {
  return item?.id_komentar ?? item?.id_pesan;
}

// Komponen chat bersama untuk forum kelas dan komentar pribadi.
export default function ChatThread({
  messages = [],
  currentUserId,
  onSend,
  sending = false,
  error = '',
  header,
  icon: Icon = MessageSquare,
  title,
  description,
  fieldId,
  fieldLabel,
  hideFieldLabel = false,
  placeholder = 'Tulis pesan...',
  sendLabel = 'Kirim',
  showSendIcon = false,
  kirimDenganEnter = false,
  showDateSeparator = true,
  emptyTitle = 'Belum ada pesan',
  emptyDescription = 'Mulai percakapan.',
  className = 'flex min-h-[520px] flex-col p-6 sm:p-8',
  listClassName = 'mt-5 max-h-[420px] flex-1 space-y-4 overflow-y-auto pr-1',
  headerClassName = 'pb-5',
  footerClassName = 'mt-5 border-t border-neutral-200 pt-5',
  bubbleClassName = 'max-w-[85%] sm:max-w-[82%]',
  errorPlacement = 'before-footer',
}) {
  const [draft, setDraft] = useState('');
  const [riwayatAwalIds] = useState(() => new Set(messages.map(idPesan)));
  const sudahGulirAwalRef = useRef(false);
  const areaRef = useRef(null);

  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;

    if (!sudahGulirAwalRef.current) {
      sudahGulirAwalRef.current = true;
      el.scrollTop = el.scrollHeight;
      return;
    }

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  }, [messages.length]);

  const handleKirim = async () => {
    const isi = draft.trim();
    if (!isi || sending) return;
    try {
      await onSend(isi);
      setDraft('');
    } catch {
      // Kesalahan ditampilkan oleh halaman pemanggil melalui prop error.
    }
  };

  let tanggalTerakhir = null;

  return (
    <Card className={className}>
      {header ? (
        <div className={headerClassName}>{header}</div>
      ) : (
        <div className={headerClassName}>
          <div className="flex items-center gap-2">
            <Icon size={18} className="text-neutral-700" aria-hidden="true" />
            <h2 className="text-2xl font-semibold text-neutral-900">{title}</h2>
          </div>
          {description ? <p className="mt-1 text-sm text-neutral-500">{description}</p> : null}
        </div>
      )}

      <div ref={areaRef} className={listClassName}>
        {messages.length === 0 ? (
          <EmptyState icon={Icon} title={emptyTitle} description={emptyDescription} />
        ) : (
          messages.map((item) => {
            const tampilPemisah = showDateSeparator && (!tanggalTerakhir || !isSameDay(tanggalTerakhir, item.created_at));
            tanggalTerakhir = item.created_at;
            const milikSaya = item.id_user === currentUserId;
            const pesanBaru = !riwayatAwalIds.has(idPesan(item));
            const animClass = pesanBaru ? (milikSaya ? 'chat-anim-kanan' : 'chat-anim-kiri') : '';
            const bubbleClass = milikSaya
              ? 'bg-neutral-900 text-white'
              : 'border border-neutral-200 bg-white text-neutral-900';
            const namaClass = milikSaya ? 'text-neutral-300' : 'text-neutral-600';
            const waktuClass = milikSaya ? 'text-neutral-400' : 'text-neutral-400';

            return (
              <div key={idPesan(item)} className="space-y-4">
                {tampilPemisah ? (
                  <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-neutral-200" />
                    <span className="text-xs font-medium text-neutral-500">{formatTanggalPemisah(item.created_at)}</span>
                    <div className="h-px flex-1 bg-neutral-200" />
                  </div>
                ) : null}
                <div className={`flex ${milikSaya ? 'justify-end' : 'justify-start'}`}>
                  <div className={`${bubbleClassName} ${animClass} rounded-2xl px-4 py-3 ${bubbleClass}`}>
                    <p className={`text-xs font-medium ${namaClass}`}>{item.nama}</p>
                    <p className="mt-1.5 whitespace-pre-wrap text-sm leading-6">{item.isi_komentar || item.isi_pesan}</p>
                    <p className={`mt-1.5 text-right text-[11px] ${waktuClass}`} title={formatTanggalWaktu(item.created_at)}>
                      {formatJam(item.created_at)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {error && errorPlacement === 'after-list' ? (
        <p className="anim-fade mt-4 rounded-xl border border-neutral-900 bg-neutral-50 px-3 py-2 text-sm text-neutral-900">{error}</p>
      ) : null}
      {error && errorPlacement === 'before-footer' ? (
        <p className="anim-fade mb-3 rounded-xl border border-neutral-900 bg-neutral-50 px-3 py-2 text-sm text-neutral-900">{error}</p>
      ) : null}

      <div className={footerClassName}>
        {hideFieldLabel ? (
          <label htmlFor={fieldId} className="sr-only">{fieldLabel || 'Tulis pesan'}</label>
        ) : (
          <label htmlFor={fieldId} className="mb-1.5 block text-sm font-medium text-neutral-800">{fieldLabel}</label>
        )}
        <div className="flex items-end gap-3">
          <textarea
            id={fieldId}
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (kirimDenganEnter && e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleKirim().catch(() => {});
              }
            }}
            placeholder={placeholder}
            className="w-full resize-none rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors duration-200 focus:border-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/5"
          />
          <Button onClick={handleKirim} disabled={!draft.trim() || sending} aria-label={sendLabel}>
            {showSendIcon ? <Send size={16} aria-hidden="true" /> : null}
            {sendLabel}
          </Button>
        </div>
      </div>
    </Card>
  );
}
