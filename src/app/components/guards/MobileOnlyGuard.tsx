import { ReactNode } from 'react';
import { Link } from 'react-router';
import { Smartphone } from 'lucide-react';
import { isStudentAppAccess } from '../../lib/device';

export function MobileOnlyGuard({ children }: { children: ReactNode }) {
  if (isStudentAppAccess()) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-2xl mb-4">
          <Smartphone className="w-8 h-8 text-blue-600" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Mobile app only</h1>
        <p className="text-slate-600 mb-6">
          Quizzes and student features are available on the mobile app only. Open this site on
          your phone or install the LET Review app to continue.
        </p>
        <p className="text-sm text-slate-500 mb-6">
          Teachers can manage questions from a desktop browser.
        </p>
        <Link
          to="/"
          className="inline-block px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
        >
          Go to teacher login
        </Link>
      </div>
    </div>
  );
}
