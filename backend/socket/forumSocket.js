import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { pastikanAksesForumKelas } from '../services/forumService.js';

function namaRoomKelas(idKelas) {
  return `kelas:${idKelas}`;
}

function validPayload(payload) {
  if (!payload || !payload.id_user || !['dosen', 'mahasiswa'].includes(payload.role)) {
    return false;
  }
  if (payload.role === 'dosen' && !payload.id_dosen) return false;
  if (payload.role === 'mahasiswa' && !payload.id_mahasiswa) return false;
  return true;
}

export function autentikasiSocket(socket, next) {
  const token = socket.handshake.auth?.token;
  if (!token || typeof token !== 'string') {
    next(new Error('Token tidak ditemukan'));
    return;
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    if (!validPayload(payload)) {
      next(new Error('Token tidak valid'));
      return;
    }
    socket.data.user = payload;
    next();
  } catch (err) {
    const pesan = err.name === 'TokenExpiredError' ? 'Token kedaluwarsa' : 'Token tidak valid';
    next(new Error(pesan));
  }
}

export function keluarkanUserDariRoomKelas(io, idKelas, idUser) {
  if (!io) return;
  const room = namaRoomKelas(Number(idKelas));
  const socketsDiRoom = io.sockets.adapter.rooms.get(room);
  if (!socketsDiRoom) return;

  for (const socketId of socketsDiRoom) {
    const client = io.sockets.sockets.get(socketId);
    if (client && client.data.user?.id_user === Number(idUser)) {
      client.leave(room);
    }
  }
}

export function hapusRoomForumKelas(io, idKelas) {
  if (!io) return;
  io.in(namaRoomKelas(Number(idKelas))).socketsLeave(namaRoomKelas(Number(idKelas)));
}

export default function pasangForumSocket(io) {
  io.on('connection', (socket) => {
    socket.on('forum:gabung', async (idKelas, callback) => {
      try {
        const kelasId = await pastikanAksesForumKelas(socket.data.user, idKelas);
        await socket.join(namaRoomKelas(kelasId));
        if (typeof callback === 'function') callback({ ok: true });
      } catch (err) {
        if (typeof callback === 'function') {
          callback({ ok: false, pesan: err.pesan || 'Kelas tidak ditemukan' });
        }
      }
    });

    socket.on('forum:keluar', (idKelas) => {
      const angka = Number(String(idKelas ?? '').trim());
      if (Number.isSafeInteger(angka) && angka > 0) {
        socket.leave(namaRoomKelas(angka));
      }
    });
  });
}
