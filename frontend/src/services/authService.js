import api from './api';
import { mockDb } from './mock/mockDb';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

export async function login({ email, password, role }) {
  const emailValue = String(email || '').trim().toLowerCase();
  const passwordValue = String(password || '');

  if (!emailValue) throw new Error('Email wajib diisi.');
  if (!passwordValue.trim()) throw new Error('Kata sandi wajib diisi.');
  if (role !== 'dosen' && role !== 'mahasiswa') {
    throw new Error('Peran tidak valid.');
  }

  if (USE_MOCK) {
    const user = await mockDb.getAkunLogin(role, emailValue);
    return { token: 'dummy-token', user };
  }

  const { data } = await api.post('/auth/login', {
    email: emailValue,
    password: passwordValue,
    role,
  });
  return data;
}

export async function getMe() {
  const { data } = await api.get('/auth/me');
  return data;
}
