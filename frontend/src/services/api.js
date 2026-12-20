import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

async function ekstrakPesanError(error) {
  const data = error.response?.data;
  if (data instanceof Blob && data.type?.includes('application/json')) {
    try {
      const parsed = JSON.parse(await data.text());
      if (parsed?.pesan) return parsed.pesan;
    } catch {
      // Abaikan kegagalan parsing blob galat.
    }
  }
  return data?.pesan || error.message || 'Terjadi kesalahan pada server.';
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const url = String(error.config?.url || '');
    const isLoginRequest = url.endsWith('/auth/login');

    if (status === 401 && !isLoginRequest) {
      localStorage.removeItem('token');
      localStorage.removeItem('sedia_user');
      if (window.location.pathname !== '/login') {
        window.location.replace('/login');
      }
    }

    const pesan = await ekstrakPesanError(error);
    const wrapped = new Error(pesan);
    wrapped.status = status;
    return Promise.reject(wrapped);
  },
);

export async function unduhBerkas(url, namaFile = 'berkas') {
  const response = await api.get(url, { responseType: 'blob' });
  const blobUrl = window.URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = namaFile;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
}

export default api;
