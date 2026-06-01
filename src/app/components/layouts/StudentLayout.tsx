import { Outlet, NavLink, useNavigate, useLocation } from 'react-router';
import { useAuth } from '../../lib/auth';
import { useEffect, useState } from 'react';
import { Home, BookOpen, History, BarChart3, LogOut, Clock, Menu, X, Award } from 'lucide-react';
import { dbOperations } from '../../lib/db';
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
  user: { id: string; name: string; email: string };
  logout: () => void;
  navigate: ReturnType<typeof useNavigate>;
}) {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [badgeCount, setBadgeCount] = useState(0);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    dbOperations.uploadLocalQuizAttempts(user.id);
  }, [user.id]);

  useEffect(() => {
    let cancelled = false;

    dbOperations.getUserProgress(user.id).then((progress) => {
      if (!cancelled) {
        setBadgeCount(progress?.badges.length ?? 0);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [user.id, location.pathname]);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [sidebarOpen]);

  const navItems = [
    { to: '/student/dashboard', icon: Home, label: 'Dashboard' },
    { to: '/student/quiz', icon: BookOpen, label: 'Take Quiz' },
    { to: '/student/mock-exam', icon: Clock, label: 'Mock Exam' },
    { to: '/student/history', icon: History, label: 'History' },
    { to: '/student/performance', icon: BarChart3, label: 'Performance' },
    { to: '/student/badges', icon: Award, label: 'Badges', badge: badgeCount },
  ];

  const handleLogout = () => {
    setSidebarOpen(false);
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] flex flex-col bg-white border-r border-slate-200 shadow-xl transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="shrink-0 p-5 border-b border-slate-200 flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-blue-600">LET Review</h1>
            <p className="text-sm text-slate-600 mt-1">Student Portal</p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 min-h-0 overflow-y-auto p-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label, badge }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-slate-700 hover:bg-slate-50'
                }`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="flex-1">{label}</span>
              {badge !== undefined && badge > 0 && (
                <span className="shrink-0 min-w-5 h-5 px-1.5 flex items-center justify-center rounded-full bg-amber-400 text-amber-950 text-xs font-bold">
                  {badge}
                </span>
              )}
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
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="flex flex-col min-h-screen min-w-0">
        <header className="sticky top-0 z-30 flex items-center gap-3 px-4 py-3 bg-white border-b border-slate-200 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="min-w-0">
            <p className="font-semibold text-slate-900 truncate">LET Review</p>
            <p className="text-xs text-slate-500 truncate">Student App</p>
          </div>
        </header>

        <main className="flex-1 min-w-0 overflow-x-hidden overflow-y-auto pb-[env(safe-area-inset-bottom)]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
