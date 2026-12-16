import { Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-riwi-dark">Riwi Social</h1>
          <p className="mt-1 text-sm text-slate-500">
            Plataforma académica y de empleabilidad
          </p>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
