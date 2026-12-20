import { pastikanAksesKomentar } from '../services/komentarService.js';

export function namaRoomKomentar(idMateri, idMahasiswa) {
  return `komentar:${idMateri}:${idMahasiswa}`;
}

export function keluarkanUserDariRoomKomentar(io, daftarIdMateri = [], idMahasiswa, idUser) {
  if (!io || !daftarIdMateri.length) return;

  for (const idMateri of daftarIdMateri) {
    const room = namaRoomKomentar(Number(idMateri), Number(idMahasiswa));
    const socketsDiRoom = io.sockets.adapter.rooms.get(room);
    if (!socketsDiRoom) continue;

    for (const socketId of socketsDiRoom) {
      const client = io.sockets.sockets.get(socketId);
      if (client && client.data.user?.id_user === Number(idUser)) {
        client.leave(room);
      }
    }
  }
}

export function hapusRoomKomentarKelas(io, daftarIdMateri = []) {
  if (!io || !daftarIdMateri.length) return;
  const awalan = daftarIdMateri.map((id) => `komentar:${Number(id)}:`);

  for (const room of io.sockets.adapter.rooms.keys()) {
    if (awalan.some((prefix) => room.startsWith(prefix))) {
      io.in(room).socketsLeave(room);
    }
  }
}

export default function pasangKomentarSocket(io) {
  io.on('connection', (socket) => {
    socket.on('komentar:gabung', async (payload = {}, callback) => {
      try {
        // Untuk mahasiswa, idMahasiswa diambil dari token di pastikanAksesKomentar, bukan dari klien.
        const { idMateri, idMahasiswa } = await pastikanAksesKomentar(
          socket.data.user,
          payload?.idMateri,
          payload?.idMahasiswa,
        );
        await socket.join(namaRoomKomentar(idMateri, idMahasiswa));
        if (typeof callback === 'function') callback({ ok: true });
      } catch (err) {
        if (typeof callback === 'function') {
          callback({ ok: false, pesan: err.pesan || 'Tugas tidak ditemukan' });
        }
      }
    });

    socket.on('komentar:keluar', (payload = {}) => {
      const idMateri = Number(String(payload?.idMateri ?? '').trim());
      const idMahasiswa = socket.data.user?.role === 'mahasiswa'
        ? socket.data.user.id_mahasiswa
        : Number(String(payload?.idMahasiswa ?? '').trim());

      if (
        Number.isSafeInteger(idMateri) && idMateri > 0 &&
        Number.isSafeInteger(idMahasiswa) && idMahasiswa > 0
      ) {
        socket.leave(namaRoomKomentar(idMateri, idMahasiswa));
      }
    });
  });
}
