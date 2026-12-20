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

export function buatSocketForum() {
  if (USE_MOCK) return null;
  const token = localStorage.getItem('token');
  if (!token) return null;

  return io(alamatSocket(), {
    auth: { token },
    autoConnect: true,
  });
}

export function tambahPesanUnik(daftar, pesanBaru) {
  if (!pesanBaru) return daftar;
  if (daftar.some((item) => item.id_pesan === pesanBaru.id_pesan)) {
    return daftar;
  }
  return [...daftar, pesanBaru];
}
