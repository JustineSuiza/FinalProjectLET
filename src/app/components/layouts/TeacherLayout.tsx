import { Outlet, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../../lib/auth';
import { useEffect } from 'react';
import { LayoutDashboard, FileQuestion, LogOut, GraduationCap } from 'lucide-react';

export function TeacherLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role === 'student' || user?.role === 'super-admin') {
      navigate(user.role === 'super-admin' ? '/admin/users' : '/', { replace: true });
      return;
    }
    if (!user || user.role !== 'teacher') {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  if (!user) return null;

  const navItems = [
    { to: '/teacher/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/teacher/questions', icon: FileQuestion, label: 'Manage Questions' },
    { to: '/teacher/students', icon: GraduationCap, label: 'Students Enrolled' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 h-screen sticky top-0 flex flex-col shrink-0 bg-blue-600 border-r border-blue-700">
        <div className="shrink-0 p-6 border-b border-blue-500/40">
          <h1 className="text-2xl font-bold text-white">LET Review</h1>
          <p className="text-sm text-blue-100 mt-1">Teacher Portal</p>
        </div>

        <nav className="flex-1 min-h-0 overflow-y-auto p-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-white text-blue-600'
                    : 'text-blue-50 hover:bg-blue-500'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="shrink-0 p-4 border-t border-blue-500/40 bg-blue-600">
          <div className="px-4 py-3 bg-blue-500/50 rounded-lg mb-3">
            <p className="text-xs text-blue-100">Logged in as</p>
            <p className="font-medium text-white truncate">{user.name}</p>
            <p className="text-sm text-blue-100 truncate">{user.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-4 py-2 text-red-100 hover:bg-blue-500 hover:text-white rounded-lg transition-colors"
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
