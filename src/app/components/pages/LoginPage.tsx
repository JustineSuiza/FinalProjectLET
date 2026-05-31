import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth, getRoleHomePath } from '../../lib/auth';
import { GraduationCap, Users, Monitor } from 'lucide-react';
import { isStudentAppAccess, isTeacherWebAccess } from '../../lib/device';

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const studentApp = isStudentAppAccess();
  const teacherWeb = isTeacherWebAccess();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Redirect if already logged in
  if (user) {
    if (user.role === 'student' && !studentApp) {
      return null;
    }
    navigate(getRoleHomePath(user.role), { replace: true });
    return null;
  }

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentApp) {
      setError('Student login is only available on the mobile app.');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      const loggedIn = await login(email, password, { requireRole: 'student' });
      navigate(getRoleHomePath(loggedIn.role), { replace: true });
    } catch (err) {
      console.error('Login failed:', err);
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleWebSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const loggedIn = await login(email, password);
      if (loggedIn.role === 'student') {
        setError('Students must use the mobile app to log in.');
        return;
      }
      navigate(getRoleHomePath(loggedIn.role), { replace: true });
    } catch (err) {
      console.error('Login failed:', err);
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Mobile: student quiz app
  if (studentApp && !teacherWeb) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900">LET Review</h1>
            <p className="text-slate-600 mt-2">Student mobile app — practice and take quizzes offline</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8">
            <form onSubmit={handleStudentSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="student@example.com"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                />
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-lg font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isLoading ? 'Logging in...' : 'Login as Student'}
              </button>
            </form>

            <div className="mt-6 p-4 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500 mb-2">Demo accounts:</p>
              <p className="text-sm text-slate-700">student@demo.com / student123</p>
            </div>
          </div>

          <div className="mt-6 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Offline mode enabled
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Desktop / web: teacher & super admin
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4">
            <Monitor className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">LET Review Admin</h1>
          <p className="text-slate-600 mt-2">Web portal for teachers and super admins</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex items-center gap-2 mb-6 p-3 bg-blue-50 rounded-lg text-blue-800 text-sm">
            <Users className="w-5 h-5 shrink-0" />
            <span>Teachers manage questions. Super admins manage users. Students use the mobile app.</span>
          </div>

          <form onSubmit={handleWebSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="teacher@example.com"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-lg font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isLoading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="mt-6 p-4 bg-slate-50 rounded-lg space-y-1">
            <p className="text-xs text-slate-500 mb-2">Demo accounts:</p>
            <p className="text-sm text-slate-700"><span className="font-medium">Super Admin:</span> superadmin@demo.com / admin123</p>
            <p className="text-sm text-slate-700"><span className="font-medium">Teacher:</span> teacher@demo.com / teacher123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
