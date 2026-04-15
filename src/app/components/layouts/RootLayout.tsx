import { Outlet } from 'react-router';
import { AuthProvider } from '../../lib/auth';

export function RootLayout() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-slate-50">
        <Outlet />
      </div>
    </AuthProvider>
  );
}
