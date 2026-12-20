import api from './api';
import { getMe } from './authService';
import { mockDb } from './mock/mockDb';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

function maybeMock(mockFn, realFn) {
  return USE_MOCK ? mockFn() : realFn();
}

export function getCurrentMahasiswa() {
  return maybeMock(() => mockDb.getCurrentMahasiswa(), () => getMe());
}

export function getKelasMahasiswa() {
  return maybeMock(
    () => mockDb.getKelasMahasiswa(),
    async () => {
      const { data } = await api.get('/mahasiswa/kelas');
      return data;
    },
  );
}

export function gabungKelas(kodeKelas) {
  return maybeMock(
    () => mockDb.gabungKelas(kodeKelas),
    async () => {
      const { data } = await api.post('/mahasiswa/kelas/gabung', { kode_kelas: kodeKelas });
      return data;
    },
  );
}

export function getDetailKelasMahasiswa(id_kelas) {
  return maybeMock(
    () => mockDb.getDetailKelasMahasiswa(id_kelas),
    async () => {
      const { data } = await api.get(`/mahasiswa/kelas/${id_kelas}`);
      return data;
    },
  );
}

export function getAnggotaKelasMahasiswa(id_kelas) {
  return maybeMock(
    () => mockDb.getAnggotaKelasMahasiswa(id_kelas),
    async () => {
      const { data } = await api.get(`/mahasiswa/kelas/${id_kelas}/anggota`);
      return data;
    },
  );
}

export function getDaftarMateriMahasiswa(id_kelas) {
  return maybeMock(
    () => mockDb.getDaftarMateriMahasiswa(id_kelas),
    async () => {
      const { data } = await api.get(`/mahasiswa/kelas/${id_kelas}/materi`);
      return data;
    },
  );
}

export function getMateriMahasiswa(id_materi) {
  return maybeMock(
    () => mockDb.getMateriMahasiswa(id_materi),
    async () => {
      const { data } = await api.get(`/mahasiswa/materi/${id_materi}`);
      return data;
    },
  );
}

export function getPengumpulanSayaMahasiswa(id_materi) {
  return maybeMock(
    () => mockDb.getPengumpulanSayaMahasiswa(id_materi),
    async () => {
      const { data } = await api.get(`/mahasiswa/materi/${id_materi}/pengumpulan`);
      return data;
    },
  );
}

export function kumpulkanTugasMahasiswa(id_materi, payload) {
  return maybeMock(
    () => mockDb.kumpulkanTugasMahasiswa(id_materi, payload),
    async () => {
      const formData = new FormData();
      formData.append('catatan_mahasiswa', payload.catatan_mahasiswa || '');
      if (payload.hapus_lampiran?.length) {
        formData.append('hapus_lampiran', JSON.stringify(payload.hapus_lampiran));
      }
      for (const item of payload.berkas || []) {
        const file = item instanceof File ? item : item?.file;
        if (file instanceof File) {
          formData.append('berkas', file);
        }
      }
      const { data } = await api.post(`/mahasiswa/materi/${id_materi}/pengumpulan`, formData);
      return data;
    },
  );
}

export function batalkanPengumpulanMahasiswa(id_materi) {
  return maybeMock(
    () => mockDb.batalkanPengumpulanMahasiswa(id_materi),
    async () => {
      const { data } = await api.post(`/mahasiswa/materi/${id_materi}/pengumpulan/batalkan`);
      return data;
    },
  );
}

export function getKomentarPribadiMahasiswa(id_materi) {
  return maybeMock(
    () => mockDb.getKomentarPribadiMahasiswa(id_materi),
    async () => {
      const { data } = await api.get(`/materi/${id_materi}/komentar`);
      return data;
    },
  );
}

export function kirimKomentarPribadiMahasiswa(id_materi, isi_komentar) {
  return maybeMock(
    () => mockDb.kirimKomentarPribadiMahasiswa(id_materi, isi_komentar),
    async () => {
      const { data } = await api.post(`/materi/${id_materi}/komentar`, { isi_komentar });
      return data;
    },
  );
}

// Dipisahkan agar nanti penerimaan pesan real-time lewat Socket.IO cukup ditambahkan di sini.
export function getPesanForumMahasiswa(id_kelas) {
  return maybeMock(
    () => mockDb.getPesanForumMahasiswa(id_kelas),
    async () => {
      const { data } = await api.get(`/kelas/${id_kelas}/forum`);
      return data;
    },
  );
}

export function kirimPesanForumMahasiswa(id_kelas, isi_pesan) {
  return maybeMock(
    () => mockDb.kirimPesanForumMahasiswa(id_kelas, isi_pesan),
    async () => {
      const { data } = await api.post(`/kelas/${id_kelas}/forum`, { isi_pesan });
      return data;
    },
  );
}
