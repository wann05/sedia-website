import { useEffect, useState } from 'react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import { gabungKelas } from '../../services/mahasiswaService';

export default function GabungKelasModal({ open, onClose, onJoined }) {
  const [kode, setKode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    queueMicrotask(() => {
      setKode('');
      setError('');
      setLoading(false);
    });
  }, [open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const value = kode.trim();
    if (!value || loading) return;
    setLoading(true);
    setError('');
    try {
      const kelas = await gabungKelas(value);
      onJoined?.(kelas);
      onClose?.();
    } catch (err) {
      setError(err.message || 'Gagal bergabung ke kelas.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Gabung Kelas"
      footer={(
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>Batal</Button>
          <Button type="submit" form="form-gabung-kelas" className="min-w-[138px]" disabled={!kode.trim() || loading}>
            {loading ? 'Menghubungkan...' : 'Gabung'}
          </Button>
        </>
      )}
    >
      <form id="form-gabung-kelas" onSubmit={handleSubmit}>
        <label htmlFor="kode_kelas" className="mb-1.5 block text-sm font-medium text-neutral-800">
          Kode Kelas
        </label>
        <input
          id="kode_kelas"
          value={kode}
          onChange={(e) => setKode(e.target.value)}
          placeholder="Contoh: BD24B2"
          autoFocus
          className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors duration-200 focus:border-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/5"
        />
        <p className="mt-2 text-xs leading-5 text-neutral-500">Masukkan kode yang dibagikan dosen pengampu.</p>
        {error ? <p className="anim-fade mt-4 rounded-xl border border-neutral-900 bg-neutral-50 px-3 py-2 text-sm text-neutral-900">{error}</p> : null}
      </form>
    </Modal>
  );
}
