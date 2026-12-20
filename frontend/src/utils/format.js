export function formatTanggal(value, options = {}) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...options,
  });
}

export function formatTanggalWaktu(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatJam(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatTanggalHeader(date = new Date()) {
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatTanggalHeaderRingkas(date = new Date()) {
  return date.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTanggalPemisah(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function tanggalInputValue(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function waktuLokalInputSekarang() {
  return tanggalInputValue(new Date());
}

export function isSameDay(a, b) {
  const da = new Date(a);
  const db = new Date(b);
  return da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth() && da.getDate() === db.getDate();
}

export function statusPengumpulan(waktuPengumpulan, deadline) {
  if (!waktuPengumpulan || !deadline) return 'tepat_waktu';
  return new Date(waktuPengumpulan) > new Date(deadline) ? 'terlambat' : 'tepat_waktu';
}

export function statusTugasMahasiswa(materi, pengumpulan, now = new Date()) {
  if (materi?.tipe !== 'tugas') return { status: 'materi', label: '-' };
  const deadline = materi.deadline ? new Date(materi.deadline) : null;
  const lewat = deadline && now > deadline;
  const p = pengumpulan;

  if (p?.nilai != null) {
    return { status: 'dinilai', label: 'Dinilai' };
  }
  if (p?.status === 'draft') {
    return lewat
      ? { status: 'tenggat_lewat', label: 'Tenggat lewat' }
      : { status: 'draft', label: 'Draft' };
  }
  if (p?.status === 'dikumpulkan') {
    const terlambat = deadline && new Date(p.waktu_pengumpulan) > deadline;
    if (terlambat) return { status: 'terlambat', label: 'Terlambat' };
    return lewat
      ? { status: 'dikumpulkan', label: 'Dikumpulkan' }
      : { status: 'dikumpulkan', label: 'Dikumpulkan' };
  }
  return lewat
    ? { status: 'tenggat_lewat', label: 'Tenggat lewat' }
    : { status: 'belum_dikumpulkan', label: 'Belum dikumpulkan' };
}

export function sisaWaktu(deadline, now = new Date()) {
  if (!deadline) return '';
  const diff = new Date(deadline).getTime() - now.getTime();
  if (diff <= 0) return 'Tenggat sudah lewat';
  const hari = Math.floor(diff / 86400000);
  const jam = Math.floor((diff % 86400000) / 3600000);
  const menit = Math.floor((diff % 3600000) / 60000);
  if (hari > 0) return `${hari} hari ${jam} jam lagi`;
  if (jam > 0) return `${jam} jam ${menit} menit lagi`;
  return `${menit} menit lagi`;
}

export function inisialNama(nama = '') {
  return nama
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || '?';
}
