import { Outlet, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../../lib/auth';
import { useEffect } from 'react';
import { Home, BookOpen, History, BarChart3, LogOut } from 'lucide-react';
import { MobileOnlyGuard } from '../guards/MobileOnlyGuard';

export function StudentLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 'student') {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  if (!user) return null;

  return (
    <MobileOnlyGuard>
      <StudentLayoutContent user={user} logout={logout} navigate={navigate} />
    </MobileOnlyGuard>
  );
}

function StudentLayoutContent({
  user,
  logout,
  navigate,
}: {
  user: { name: string; email: string };
  logout: () => void;
  navigate: ReturnType<typeof useNavigate>;
}) {

  const navItems = [
    { to: '/student/dashboard', icon: Home, label: 'Dashboard' },
    { to: '/student/quiz', icon: BookOpen, label: 'Take Quiz' },
    { to: '/student/history', icon: History, label: 'History' },
    { to: '/student/performance', icon: BarChart3, label: 'Performance' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 h-screen sticky top-0 flex flex-col shrink-0 bg-white border-r border-slate-200">
        <div className="shrink-0 p-6 border-b border-slate-200">
          <h1 className="text-2xl font-bold text-blue-600">LET Review</h1>
          <p className="text-sm text-slate-600 mt-1">Student Portal</p>
        </div>

        <nav className="flex-1 min-h-0 overflow-y-auto p-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-slate-700 hover:bg-slate-50'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="shrink-0 p-4 border-t border-slate-200 bg-white">
          <div className="px-4 py-3 bg-slate-50 rounded-lg mb-3">
            <p className="text-xs text-slate-500">Logged in as</p>
            <p className="font-medium text-slate-900 truncate">{user.name}</p>
            <p className="text-sm text-slate-600 truncate">{user.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
