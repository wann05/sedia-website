import Modal from './Modal';
import Button from './Button';

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Hapus',
  cancelLabel = 'Batal',
  confirmDisabled = false,
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant="primary" className="min-w-[118px]" onClick={onConfirm} disabled={confirmDisabled || loading}>
            {loading ? 'Memproses...' : confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-sm leading-6 text-neutral-600">{message}</p>
    </Modal>
  );
}
