import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../lib/auth';
import { GraduationCap, Users } from 'lucide-react';

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if already logged in
  if (user) {
    navigate(user.role === 'student' ? '/student/dashboard' : '/teacher/dashboard', { replace: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await login(email, password, role);
      navigate(role === 'student' ? '/student/dashboard' : '/teacher/dashboard', { replace: true });
    } catch (error) {
      console.error('Login failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">LET Review System</h1>
          <p className="text-slate-600 mt-2">Offline-capable reviewer for Licensure Examination for Teachers</p>
        </div>

        {/* Role Selection */}
        <div className="flex gap-3 mb-6">
          <button
            type="button"
            onClick={() => setRole('student')}
            className={`flex-1 p-4 rounded-xl border-2 transition-all ${
              role === 'student'
                ? 'border-blue-600 bg-blue-50'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <GraduationCap className={`w-6 h-6 mx-auto mb-2 ${role === 'student' ? 'text-blue-600' : 'text-slate-400'}`} />
            <p className={`font-medium ${role === 'student' ? 'text-blue-600' : 'text-slate-600'}`}>Student</p>
          </button>
          <button
            type="button"
            onClick={() => setRole('teacher')}
            className={`flex-1 p-4 rounded-xl border-2 transition-all ${
              role === 'teacher'
                ? 'border-emerald-600 bg-emerald-50'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <Users className={`w-6 h-6 mx-auto mb-2 ${role === 'teacher' ? 'text-emerald-600' : 'text-slate-400'}`} />
            <p className={`font-medium ${role === 'teacher' ? 'text-emerald-600' : 'text-slate-600'}`}>Teacher</p>
          </button>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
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
                placeholder={role === 'student' ? 'student@example.com' : 'teacher@example.com'}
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

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 rounded-lg font-medium text-white transition-all ${
                role === 'student'
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {isLoading ? 'Logging in...' : `Login as ${role === 'student' ? 'Student' : 'Teacher'}`}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-6 p-4 bg-slate-50 rounded-lg">
            <p className="text-xs text-slate-500 mb-2">Demo credentials (any password works):</p>
            <p className="text-sm text-slate-700">Student: student@demo.com</p>
            <p className="text-sm text-slate-700">Teacher: teacher@demo.com</p>
          </div>
        </div>

        {/* Offline indicator */}
        <div className="mt-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full text-sm">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            Offline mode enabled
          </div>
        </div>
      </div>
    </div>
  );
}
