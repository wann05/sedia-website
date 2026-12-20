import { Outlet } from 'react-router-dom';
import MahasiswaTopbar from '../components/layout/MahasiswaTopbar';

export default function MahasiswaLayout() {
  return (
    <div className="min-h-screen bg-neutral-100">
      <div className="mx-auto min-h-screen max-w-6xl p-4 lg:p-6">
        <MahasiswaTopbar />
        <main className="mt-5 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
