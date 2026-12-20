import { RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { buatKelas, getKelasDosen } from '../../services/dosenService';
import { useKelas } from '../../context/useKelas';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import ToggleTabs from '../ui/ToggleTabs';

const EMPTY_FORM = { nama_kelas: '', semester: 'Ganjil', tahun_ajaran: '', kode_kelas: '' };

function acakKode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i += 1) result += chars[Math.floor(Math.random() * chars.length)];
  return result;
}

export default function FormKelasModal({ open, onClose }) {
  const { refresh } = useKelas();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleClose = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setServerError('');
    onClose();
  };

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = async () => {
    const next = {};
    if (!form.nama_kelas.trim()) next.nama_kelas = 'Nama kelas wajib diisi.';
    else if (form.nama_kelas.trim().length > 100) next.nama_kelas = 'Maksimal 100 karakter.';
    if (!/^\d{4}\/\d{4}$/.test(form.tahun_ajaran.trim())) next.tahun_ajaran = 'Gunakan format 2026/2027.';
    const kode = form.kode_kelas.trim().toUpperCase();
    if (!kode) next.kode_kelas = 'Kode kelas wajib diisi.';
    else if (!/^[A-Z0-9]+$/.test(kode)) next.kode_kelas = 'Hanya huruf besar dan angka.';
    else if (kode.length > 10) next.kode_kelas = 'Maksimal 10 karakter.';
    else {
      const existing = await getKelasDosen();
      if (existing.some((k) => k.kode_kelas.toLowerCase() === kode.toLowerCase())) {
        next.kode_kelas = 'Kode kelas sudah digunakan.';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!(await validate())) return;
    setLoading(true);
    setServerError('');
    try {
      await buatKelas({
        ...form,
        nama_kelas: form.nama_kelas.trim(),
        kode_kelas: form.kode_kelas.trim().toUpperCase(),
        tahun_ajaran: form.tahun_ajaran.trim(),
      });
      await refresh();
      handleClose();
    } catch (err) {
      setServerError(err.message || 'Gagal menyimpan kelas.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (hasError) =>
    `w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-neutral-900/5 ${
      hasError ? 'border-neutral-900' : 'border-neutral-200 focus:border-neutral-400'
    }`;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Buat Kelas"
      footer={
        <>
          <Button variant="secondary" onClick={handleClose} disabled={loading}>Batal</Button>
          <Button onClick={handleSubmit} className="min-w-[118px]" disabled={loading}>{loading ? 'Menyimpan...' : 'Simpan'}</Button>
        </>
      }
    >
      <div className="space-y-5">
        <div>
          <label htmlFor="nama_kelas" className="mb-1.5 block text-sm font-medium text-neutral-800">Nama Kelas</label>
          <input
            id="nama_kelas"
            value={form.nama_kelas}
            onChange={(e) => setField('nama_kelas', e.target.value)}
            maxLength={100}
            className={inputClass(errors.nama_kelas)}
            placeholder="Contoh: Basis Data A"
          />
          {errors.nama_kelas ? <p className="anim-fade mt-1 text-xs text-neutral-900">{errors.nama_kelas}</p> : null}
        </div>

        <div>
          <p className="mb-1.5 text-sm font-medium text-neutral-800">Semester</p>
          <ToggleTabs
            tabs={[{ value: 'Ganjil', label: 'Ganjil' }, { value: 'Genap', label: 'Genap' }]}
            value={form.semester}
            onChange={(v) => setField('semester', v)}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="tahun_ajaran" className="mb-1.5 block text-sm font-medium text-neutral-800">Tahun Ajaran</label>
            <input
              id="tahun_ajaran"
              value={form.tahun_ajaran}
              onChange={(e) => setField('tahun_ajaran', e.target.value)}
              placeholder="2026/2027"
              className={inputClass(errors.tahun_ajaran)}
            />
            {errors.tahun_ajaran ? <p className="anim-fade mt-1 text-xs text-neutral-900">{errors.tahun_ajaran}</p> : null}
          </div>
          <div>
            <label htmlFor="kode_kelas" className="mb-1.5 block text-sm font-medium text-neutral-800">Kode Kelas</label>
            <div className="flex gap-2">
              <input
                id="kode_kelas"
                value={form.kode_kelas}
                onChange={(e) => setField('kode_kelas', e.target.value.toUpperCase())}
                maxLength={10}
                placeholder="BD24A1"
                className={inputClass(errors.kode_kelas)}
              />
              <Button variant="secondary" onClick={() => setField('kode_kelas', acakKode())} aria-label="Acak kode kelas" title="Acak kode kelas">
                <RefreshCw size={16} />
              </Button>
            </div>
            {errors.kode_kelas ? <p className="anim-fade mt-1 text-xs text-neutral-900">{errors.kode_kelas}</p> : null}
          </div>
        </div>

        {serverError ? <p className="anim-fade rounded-xl border border-neutral-900 bg-neutral-50 px-3 py-2 text-sm text-neutral-900">{serverError}</p> : null}
      </div>
    </Modal>
  );
}
