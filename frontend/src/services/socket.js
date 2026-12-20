import { io } from 'socket.io-client';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

function alamatSocket() {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
  try {
    return new URL(apiUrl).origin;
  } catch {
    return 'http://localhost:3000';
  }
}

export function buatSocket() {
  if (USE_MOCK) return null;
  const token = localStorage.getItem('token');
  if (!token) return null;

  return io(alamatSocket(), {
    auth: { token },
    autoConnect: true,
  });
}

export const buatSocketForum = buatSocket;

export function tambahPesanUnik(daftar, pesanBaru, kunciId = 'id_pesan') {
  if (!pesanBaru) return daftar;
  if (daftar.some((item) => item[kunciId] === pesanBaru[kunciId])) {
    return daftar;
  }
  return [...daftar, pesanBaru];
}
