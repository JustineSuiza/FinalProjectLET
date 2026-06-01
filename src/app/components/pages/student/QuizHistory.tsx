import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../../../lib/auth';
import { dbOperations, QuizAttempt } from '../../../lib/db';
import { Clock, Calendar, TrendingUp, FileText } from 'lucide-react';

export function QuizHistory() {
  const { user } = useAuth();
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    loadHistory();
  }, [user]);

  const loadHistory = async () => {
    if (!user) return;

    const userAttempts = await dbOperations.getQuizAttempts(user.id);
    setAttempts(userAttempts);
    setIsLoading(false);
  };

  const categoryNames: Record<string, string> = {
    'general-education': 'General Education',
    'professional-education': 'Professional Education',
    'major-specialization': 'Major/Specialization',
  };

  const filteredAttempts = filter === 'all'
    ? attempts
    : attempts.filter((a) => a.category === filter);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto w-full">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Quiz History</h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1 sm:mt-2">Review your past quiz attempts</p>
        </div>

        {/* Filter */}
        <div className="mb-4 sm:mb-6 flex flex-wrap gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-sm transition-all ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            All Categories
          </button>
          <button
            onClick={() => setFilter('general-education')}
            className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-sm transition-all ${
              filter === 'general-education'
                ? 'bg-blue-600 text-white'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            General Ed
          </button>
          <button
            onClick={() => setFilter('professional-education')}
            className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-sm transition-all ${
              filter === 'professional-education'
                ? 'bg-blue-600 text-white'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Professional Ed
          </button>
          <button
            onClick={() => setFilter('major-specialization')}
            className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-sm transition-all ${
              filter === 'major-specialization'
                ? 'bg-blue-600 text-white'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Major
          </button>
        </div>

        {/* History List */}
        {filteredAttempts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
            <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-xl text-slate-600 mb-2">No quiz attempts yet</p>
            <p className="text-slate-500 mb-6">Start taking quizzes to see your history here</p>
            <Link
              to="/student/quiz"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
            >
              Take a Quiz
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAttempts.map((attempt) => {
              const isPassing = attempt.score >= 70;

              return (
                <Link
                  key={attempt.id}
                  to={`/student/result/${attempt.id}`}
                  className="block bg-white rounded-xl p-4 sm:p-6 border border-slate-200 hover:border-slate-300 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                        <h3 className="font-bold text-base sm:text-lg text-slate-900">
                          {categoryNames[attempt.category] || attempt.category}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          attempt.mode === 'timed'
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {attempt.mode === 'timed' ? 'Exam Mode' : 'Quiz'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(attempt.completedAt)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4" />
                          <span>{attempt.totalQuestions} questions</span>
                        </div>
                        {attempt.duration && (
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            <span>{Math.floor(attempt.duration / 60)}m {attempt.duration % 60}s</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex sm:block items-center justify-between sm:text-right shrink-0">
                      <div className={`text-2xl sm:text-3xl font-bold mb-0 sm:mb-1 ${isPassing ? 'text-emerald-600' : 'text-orange-600'}`}>
                        {attempt.score.toFixed(1)}%
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600">
                        {attempt.questions.filter((q) => q.isCorrect).length}/{attempt.totalQuestions} correct
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
    </div>
  );
}
