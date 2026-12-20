import { Download, FileText, Trash2, Upload } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import LoadingBlock from '../../components/ui/LoadingBlock';
import ToggleTabs from '../../components/ui/ToggleTabs';
import TombolKembali from '../../components/ui/TombolKembali';
import { unduhBerkas } from '../../services/api';
import { getDetailKelas, getMateri, simpanMateri } from '../../services/dosenService';
import { tanggalInputValue, waktuLokalInputSekarang } from '../../utils/format';

const TABS = [
  { value: 'materi', label: 'Materi' },
  { value: 'tugas', label: 'Tugas' },
];

const EMPTY_FORM = {
  tipe: 'materi',
  judul: '',
  deskripsi: '',
  deadline: '',
  bobot_nilai: '',
  lampiran: [],
};

export default function FormMateri() {
  const { idKelas, idMateri } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editing = Boolean(idMateri);

  const [kelas, setKelas] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deadlineAwal, setDeadlineAwal] = useState('');
  const [minDeadline, setMinDeadline] = useState(waktuLokalInputSekarang);
  const [hapusLampiran, setHapusLampiran] = useState([]);
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [downloadError, setDownloadError] = useState('');
  const [serverError, setServerError] = useState('');

  const handleUnduhLampiran = async (file) => {
    if (import.meta.env.VITE_USE_MOCK !== 'false' || !file.id_file) return;
    setDownloadError('');
    try {
      await unduhBerkas(`/lampiran/materi/${file.id_file}`, file.nama_file);
    } catch (err) {
      setDownloadError(err.message || 'Berkas tidak tersedia di server');
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setServerError('');
    try {
      const detail = await getDetailKelas(idKelas);
      setKelas(detail);
      setMinDeadline(waktuLokalInputSekarang());
      if (editing) {
        const item = await getMateri(idMateri);
        const nilaiDeadline = tanggalInputValue(item.deadline);
        setForm({
          tipe: item.tipe,
          judul: item.judul || '',
          deskripsi: item.deskripsi || '',
          deadline: nilaiDeadline,
          bobot_nilai: item.bobot_nilai == null ? '' : String(item.bobot_nilai),
          lampiran: (item.lampiran || []).map((f) => ({
            id_file: f.id_file ?? f.id_lampiran,
            nama_file: f.nama_file,
          })),
        });
        setDeadlineAwal(nilaiDeadline);
        setHapusLampiran([]);
      } else {
        setForm({ ...EMPTY_FORM, tipe: searchParams.get('tipe') === 'tugas' ? 'tugas' : 'materi' });
        setDeadlineAwal('');
        setHapusLampiran([]);
      }
    } catch (err) {
      setServerError(err.message || 'Gagal memuat data.');
    } finally {
      setLoading(false);
    }
  }, [idKelas, idMateri, editing, searchParams]);

  useEffect(() => {
    queueMicrotask(() => {
      loadData().catch(() => {});
    });
  }, [loadData]);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const tambahBerkas = (event) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;
    const terlaluPanjang = files.find((f) => f.name.length > 100);
    if (terlaluPanjang) {
      setErrors((prev) => ({ ...prev, lampiran: 'Nama berkas maksimal 100 karakter.' }));
      event.target.value = '';
      return;
    }
    setForm((prev) => ({
      ...prev,
      lampiran: [...prev.lampiran, ...files.map((f) => ({ nama_file: f.name, file: f }))],
    }));
    setErrors((prev) => ({ ...prev, lampiran: undefined }));
    event.target.value = '';
  };

  const validate = () => {
    const next = {};
    const sekarangInput = waktuLokalInputSekarang();
    setMinDeadline(sekarangInput);

    if (!form.judul.trim()) next.judul = 'Judul wajib diisi.';
    else if (form.judul.trim().length > 150) next.judul = 'Maksimal 150 karakter.';
    if (form.tipe === 'tugas') {
      if (!form.deadline) {
        next.deadline = 'Deadline wajib diisi.';
      } else {
        const tanggalDeadline = new Date(form.deadline);
        const tanggalSekarang = new Date(sekarangInput);
        if (Number.isNaN(tanggalDeadline.getTime())) {
          next.deadline = 'Format deadline tidak valid.';
        } else {
          const tidakDiubah = editing && form.deadline === deadlineAwal;
          if (!tidakDiubah && tanggalDeadline.getTime() < tanggalSekarang.getTime()) {
            next.deadline = 'Batas waktu tidak boleh sebelum waktu sekarang';
          }
        }
      }
      if (form.bobot_nilai !== '') {
        const bobot = Number(form.bobot_nilai);
        if (Number.isNaN(bobot) || bobot < 0 || bobot > 100) next.bobot_nilai = 'Bobot harus antara 0 sampai 100.';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSimpan = async () => {
    if (!validate()) return;
    setSaving(true);
    setServerError('');
    try {
      await simpanMateri(idKelas, {
        ...(editing ? { id_materi: Number(idMateri) } : {}),
        tipe: form.tipe,
        judul: form.judul.trim(),
        deskripsi: form.deskripsi.trim(),
        deadline: form.tipe === 'tugas' ? new Date(form.deadline).toISOString() : null,
        bobot_nilai:
          form.tipe === 'tugas' && form.bobot_nilai !== '' ? Number(form.bobot_nilai) : null,
        lampiran: form.lampiran,
        hapus_lampiran: hapusLampiran,
      });
      navigate(`/dosen/materi/${idKelas}?tipe=${form.tipe}`);
    } catch (err) {
      setServerError(err.message || 'Gagal menyimpan data.');
    } finally {
      setSaving(false);
    }
  };

  const inputClass = (hasError) =>
    `w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-neutral-900/5 ${
      hasError ? 'border-neutral-900' : 'border-neutral-200 focus:border-neutral-400'
    }`;

  if (loading) {
    return <Card className="p-6 sm:p-8"><LoadingBlock label="Memuat formulir..." /></Card>;
  }

  if (serverError && !kelas) {
    return (
      <Card className="p-6 sm:p-8">
        <EmptyState title="Gagal memuat formulir" description={serverError} />
      </Card>
    );
  }

  return (
    <Card className="anim-fade p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <TombolKembali fallback={`/dosen/materi/${idKelas}`} />
          <div>
            <h1 className="text-2xl font-semibold text-neutral-900">
              {editing ? (form.tipe === 'tugas' ? 'Ubah Tugas' : 'Ubah Materi') : form.tipe === 'tugas' ? 'Tambah Tugas' : 'Tambah Materi'}
            </h1>
            <p className="mt-1 text-sm text-neutral-500">{kelas?.nama_kelas || ''}</p>
          </div>
        </div>
        <ToggleTabs tabs={TABS} value={form.tipe} onChange={(v) => setField('tipe', v)} disabled={editing} />
      </div>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          handleSimpan();
        }}
      >
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="min-w-0 space-y-5">
          <div>
            <label htmlFor="judul" className="mb-1.5 block text-sm font-medium text-neutral-800">Judul</label>
            <input
              id="judul"
              value={form.judul}
              onChange={(e) => setField('judul', e.target.value)}
              maxLength={150}
              placeholder="Judul materi atau tugas"
              className={inputClass(errors.judul)}
            />
            {errors.judul ? <p className="anim-fade mt-1 text-xs text-neutral-900">{errors.judul}</p> : null}
          </div>

          <div>
            <label htmlFor="deskripsi" className="mb-1.5 block text-sm font-medium text-neutral-800">Deskripsi</label>
            <textarea
              id="deskripsi"
              value={form.deskripsi}
              onChange={(e) => setField('deskripsi', e.target.value)}
              rows={6}
              placeholder="Deskripsi singkat (opsional)"
              className={`${inputClass(false)} resize-y`}
            />
          </div>

          {form.tipe === 'tugas' ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="deadline" className="mb-1.5 block text-sm font-medium text-neutral-800">Deadline</label>
                <input
                  id="deadline"
                  type="datetime-local"
                  min={minDeadline}
                  value={form.deadline}
                  onChange={(e) => setField('deadline', e.target.value)}
                  className={inputClass(errors.deadline)}
                />
                {errors.deadline ? <p className="anim-fade mt-1 text-xs text-neutral-900">{errors.deadline}</p> : null}
              </div>
              <div>
                <label htmlFor="bobot_nilai" className="mb-1.5 block text-sm font-medium text-neutral-800">Bobot Nilai</label>
                <input
                  id="bobot_nilai"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={form.bobot_nilai}
                  onChange={(e) => setField('bobot_nilai', e.target.value)}
                  placeholder="0 - 100"
                  className={inputClass(errors.bobot_nilai)}
                />
                {errors.bobot_nilai ? <p className="anim-fade mt-1 text-xs text-neutral-900">{errors.bobot_nilai}</p> : null}
              </div>
            </div>
          ) : null}
        </div>

        <div className="min-w-0">
          <p className="mb-1.5 text-sm font-medium text-neutral-800">Lampiran</p>
          <label
            htmlFor="lampiran"
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-medium text-neutral-900 transition-all duration-150 ease-in-out hover:bg-neutral-50 active:scale-[0.98] focus-within:outline-none focus-within:ring-2 focus-within:ring-neutral-900"
          >
            <Upload size={16} aria-hidden="true" />
            Pilih Berkas
          </label>
          <input
            id="lampiran"
            type="file"
            multiple
            onChange={tambahBerkas}
            className="hidden"
          />
          {errors.lampiran ? <p className="anim-fade mt-1 text-xs text-neutral-900">{errors.lampiran}</p> : null}

          <div className="mt-4 divide-y divide-neutral-200 rounded-2xl border border-neutral-200">
            {form.lampiran.length === 0 ? (
              <p className="px-4 py-5 text-sm text-neutral-500">Belum ada berkas dipilih.</p>
            ) : (
              form.lampiran.map((file, index) => (
                  <div key={`${file.nama_file}-${index}`} className="flex items-center gap-3 px-4 py-3">
                    <FileText size={16} className="shrink-0 text-neutral-400" aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate text-sm text-neutral-800">{file.nama_file}</span>
                    {file.id_file ? (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => handleUnduhLampiran(file)}
                        aria-label={`Unduh ${file.nama_file}`}
                      >
                        <Download size={14} aria-hidden="true" />
                        Unduh
                      </Button>
                    ) : null}
                    <button
                    type="button"
                    onClick={() => {
                      if (file.id_file) {
                        setHapusLampiran((prev) => (prev.includes(file.id_file) ? prev : [...prev, file.id_file]));
                      }
                      setForm((prev) => ({ ...prev, lampiran: prev.lampiran.filter((_, i) => i !== index) }));
                    }}
                    className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                    aria-label={`Hapus berkas ${file.nama_file}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))
            )}
            </div>
            {downloadError ? <p className="anim-fade mt-3 rounded-xl border border-neutral-900 bg-neutral-50 px-3 py-2 text-sm text-neutral-900">{downloadError}</p> : null}
          </div>
        </div>

      {serverError ? <p className="anim-fade mt-6 rounded-xl border border-neutral-900 bg-neutral-50 px-3 py-2 text-sm text-neutral-900">{serverError}</p> : null}

        <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-neutral-200 pt-6">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate(`/dosen/materi/${idKelas}?tipe=${form.tipe}`)}
            disabled={saving}
          >
            Batal
          </Button>
          <Button type="submit" className="min-w-[118px]" disabled={saving}>
            {saving ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
