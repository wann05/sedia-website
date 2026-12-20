import { Eye, EyeOff, LockKeyhole, LogIn, Mail, School, Sun, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import ToggleTabs from '../components/ui/ToggleTabs';
import { useAuth } from '../context/useAuth';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const tabs = [
  { value: 'dosen', label: 'Dosen' },
  { value: 'mahasiswa', label: 'Mahasiswa' },
];

const akunDummy = {
  dosen: { email: 'budi@sedia.ac.id', nama: 'Dr. Budi Santoso, M.Kom.' },
  mahasiswa: { email: 'ahmad@sedia.ac.id', nama: 'Ahmad Fauzi' },
};

function peranAwal() {
  if (!USE_MOCK) return 'dosen';
  const role = String(import.meta.env.VITE_DUMMY_ROLE || 'dosen').toLowerCase();
  return role === 'mahasiswa' ? 'mahasiswa' : 'dosen';
}

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState(peranAwal);
  const [email, setEmail] = useState(() => (USE_MOCK ? akunDummy[peranAwal()].email : ''));
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (user) {
    return <Navigate to={user.role === 'mahasiswa' ? '/mahasiswa/kelas' : '/dosen/kelas'} replace />;
  }

  const handleGantiRole = (nextRole) => {
    setRole(nextRole);
    if (USE_MOCK) {
      setEmail(akunDummy[nextRole].email);
    }
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await login({ email, password, role });
      navigate(data.role === 'mahasiswa' ? '/mahasiswa/kelas' : '/dosen/kelas', { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal masuk. Periksa kembali data Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-100 p-4 sm:p-6">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-3">
          <Sun size={30} strokeWidth={1.25} className="text-neutral-900" aria-hidden="true" />
          <div>
            <p className="text-2xl font-bold tracking-tight text-neutral-900">SEDIA</p>
            <p className="text-xs text-neutral-500">Sistem Evaluasi Dosen dan Informasi Akademik</p>
          </div>
        </div>

        <Card className="p-6 sm:p-8">
          <h1 className="text-2xl font-semibold text-neutral-900">Masuk</h1>
          <p className="mt-1 text-sm text-neutral-500">Pilih peran, lalu masukkan kredensial Anda.</p>

          <div className="mt-6">
            <ToggleTabs tabs={tabs} value={role} onChange={handleGantiRole} className="w-full" />
          </div>

          <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-neutral-800">Email</label>
              <div className="relative">
                <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" aria-hidden="true" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  placeholder="nama@sedia.ac.id"
                  className="w-full rounded-xl border border-neutral-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors duration-200 focus:border-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/5"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-neutral-800">Kata Sandi</label>
              <div className="relative">
                <LockKeyhole size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" aria-hidden="true" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Masukkan kata sandi"
                  className="w-full rounded-xl border border-neutral-200 bg-white py-2.5 pl-10 pr-11 text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors duration-200 focus:border-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/5"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                >
                  {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                </button>
              </div>
            </div>

            {error ? <p className="anim-fade rounded-xl border border-neutral-900 bg-neutral-50 px-3 py-2 text-sm text-neutral-900">{error}</p> : null}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Memeriksa...' : 'Masuk'}
              {!loading ? <LogIn size={16} aria-hidden="true" /> : null}
            </Button>
          </form>

          {USE_MOCK ? (
            <div className="mt-6 rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-4">
              <div className="flex items-center gap-2 text-sm font-medium text-neutral-900">
                {role === 'dosen' ? <School size={15} aria-hidden="true" /> : <UserRound size={15} aria-hidden="true" />}
                Akun dummy {role === 'dosen' ? 'dosen' : 'mahasiswa'}
              </div>
              <p className="mt-2 text-xs leading-5 text-neutral-600">{akunDummy[role].nama}</p>
              <p className="text-xs leading-5 text-neutral-600">{akunDummy[role].email}</p>
              <p className="mt-1 text-xs leading-5 text-neutral-500">Kata sandi bebas selama tidak kosong.</p>
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
