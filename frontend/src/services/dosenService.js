import api from './api';
import { getMe } from './authService';
import { mockDb } from './mock/mockDb';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

function maybeMock(mockFn, realFn) {
  return USE_MOCK ? mockFn() : realFn();
}

export function getCurrentDosen() {
  return maybeMock(
    () => mockDb.getCurrentDosen(),
    () => getMe(),
  );
}

export function getKelasDosen() {
  return maybeMock(
    () => mockDb.getKelasDosen(),
    async () => {
      const { data } = await api.get('/dosen/kelas');
      return data;
    },
  );
}

export function buatKelas(payload) {
  return maybeMock(
    () => mockDb.buatKelas(payload),
    async () => {
      const { data } = await api.post('/dosen/kelas', payload);
      return data;
    },
  );
}

export function hapusKelas(id_kelas) {
  return maybeMock(
    () => mockDb.hapusKelas(id_kelas),
    async () => {
      const { data } = await api.delete(`/dosen/kelas/${id_kelas}`);
      return data;
    },
  );
}

export function getDetailKelas(id_kelas) {
  return maybeMock(
    () => mockDb.getDetailKelas(id_kelas),
    async () => {
      const { data } = await api.get(`/dosen/kelas/${id_kelas}`);
      return data;
    },
  );
}

export function getAnggotaKelas(id_kelas) {
  return maybeMock(
    () => mockDb.getAnggotaKelas(id_kelas),
    async () => {
      const { data } = await api.get(`/dosen/kelas/${id_kelas}/anggota`);
      return data;
    },
  );
}

export function keluarkanMahasiswa(id_kelas, id_mahasiswa) {
  return maybeMock(
    () => mockDb.keluarkanMahasiswa(id_kelas, id_mahasiswa),
    async () => {
      const { data } = await api.delete(`/dosen/kelas/${id_kelas}/anggota/${id_mahasiswa}`);
      return data;
    },
  );
}

export function getMateriKelas(id_kelas, tipe) {
  return maybeMock(
    () => mockDb.getMateriKelas(id_kelas, tipe),
    async () => {
      const { data } = await api.get(`/dosen/kelas/${id_kelas}/materi`, {
        params: tipe ? { tipe } : undefined,
      });
      return data;
    },
  );
}

export function getMateri(id_materi) {
  return maybeMock(
    () => mockDb.getMateri(id_materi),
    async () => {
      const { data } = await api.get(`/dosen/materi/${id_materi}`);
      return data;
    },
  );
}

export function simpanMateri(id_kelas, payload) {
  return maybeMock(
    () => mockDb.simpanMateri(id_kelas, payload),
    async () => {
      const formData = new FormData();
      formData.append('tipe', payload.tipe);
      formData.append('judul', payload.judul);
      formData.append('deskripsi', payload.deskripsi || '');
      if (payload.tipe === 'tugas') {
        if (payload.deadline) formData.append('deadline', payload.deadline);
        if (payload.bobot_nilai !== '' && payload.bobot_nilai != null) {
          formData.append('bobot_nilai', String(payload.bobot_nilai));
        }
      }
      if (payload.hapus_lampiran?.length) {
        formData.append('hapus_lampiran', JSON.stringify(payload.hapus_lampiran));
      }
      for (const item of payload.lampiran || []) {
        const berkas = item instanceof File ? item : item?.file;
        if (berkas instanceof File) {
          formData.append('lampiran', berkas);
        }
      }

      if (payload.id_materi) {
        const { data } = await api.put(`/dosen/materi/${payload.id_materi}`, formData);
        return data;
      }
      const { data } = await api.post(`/dosen/kelas/${id_kelas}/materi`, formData);
      return data;
    },
  );
}

export function hapusMateri(id_materi) {
  return maybeMock(
    () => mockDb.hapusMateri(id_materi),
    async () => {
      const { data } = await api.delete(`/dosen/materi/${id_materi}`);
      return data;
    },
  );
}

export function getTugasKelas(id_kelas) {
  return maybeMock(
    () => mockDb.getTugasKelas(id_kelas),
    async () => {
      const { data } = await api.get(`/dosen/kelas/${id_kelas}/tugas`);
      return data;
    },
  );
}

export function getPengumpulanTugas(id_kelas, id_materi) {
  return maybeMock(
    () => mockDb.getPengumpulanTugas(id_kelas, id_materi),
    async () => {
      const { data } = await api.get(`/dosen/materi/${id_materi}/pengumpulan`);
      return data;
    },
  );
}

export function getDetailPengumpulan(id_materi, id_mahasiswa) {
  return maybeMock(
    () => mockDb.getDetailPengumpulan(id_materi, id_mahasiswa),
    async () => {
      const { data } = await api.get(`/dosen/materi/${id_materi}/pengumpulan/${id_mahasiswa}`);
      return data;
    },
  );
}

export function simpanPenilaian(id_pengumpulan, payload) {
  return maybeMock(
    () => mockDb.simpanPenilaian(id_pengumpulan, payload),
    async () => {
      const { data } = await api.put(`/dosen/pengumpulan/${id_pengumpulan}/nilai`, payload);
      return data;
    },
  );
}

export function getKomentarPribadi(id_materi, id_mahasiswa) {
  return maybeMock(
    () => mockDb.getKomentarPribadi(id_materi, id_mahasiswa),
    async () => {
      const { data } = await api.get(`/materi/${id_materi}/komentar`, {
        params: { id_mahasiswa },
      });
      return data;
    },
  );
}

export function kirimKomentarPribadi(id_materi, id_mahasiswa, isi_komentar) {
  return maybeMock(
    () => mockDb.kirimKomentarPribadi(id_materi, id_mahasiswa, isi_komentar),
    async () => {
      const { data } = await api.post(`/materi/${id_materi}/komentar`, {
        id_mahasiswa,
        isi_komentar,
      });
      return data;
    },
  );
}

// Dipisahkan agar nanti penerimaan pesan real-time lewat Socket.IO cukup ditambahkan di sini.
export function getPesanForum(id_kelas) {
  return maybeMock(
    () => mockDb.getPesanForum(id_kelas),
    async () => {
      const { data } = await api.get(`/kelas/${id_kelas}/forum`);
      return data;
    },
  );
}

export function kirimPesanForum(id_kelas, isi_pesan) {
  return maybeMock(
    () => mockDb.kirimPesanForum(id_kelas, isi_pesan),
    async () => {
      const { data } = await api.post(`/kelas/${id_kelas}/forum`, { isi_pesan });
      return data;
    },
  );
}
