import { Link } from 'react-router';
import { Clock } from 'lucide-react';

export function MockExam() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto w-full">
      <div className="mb-6 sm:mb-8">
        <div className="flex items-start sm:items-center gap-3 mb-2">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 rounded-xl flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600" />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Mock Exam</h1>
            <p className="text-sm sm:text-base text-slate-600 mt-1">Start the full mock exam: 150 questions, 3 hours, auto-submit on expiry.</p>
          </div>
        </div>
      </div>

      <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 sm:p-6 mb-6 sm:mb-8">
        <p className="text-sm text-orange-900">A single full mock exam is available here. You will receive 150 randomized questions and the exam will auto-submit after 3 hours.</p>
      </div>

      <div className="flex justify-center">
        <Link
          to="/student/quiz/mock-full?mode=timed&count=150"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-orange-600 text-white hover:bg-orange-700"
        >
          Start Full Mock Exam
        </Link>
      </div>
    </div>
  );
}
