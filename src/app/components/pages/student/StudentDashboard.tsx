import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../../../lib/auth';
import { dbOperations, UserProgress } from '../../../lib/db';
import { BookOpen, Award, Flame, Clock, TrendingUp, ChevronRight } from 'lucide-react';

export function StudentDashboard() {
  const { user } = useAuth();
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProgress();
  }, [user]);

  const loadProgress = async () => {
    if (!user) return;

    const userProgress = await dbOperations.getUserProgress(user.id);
    setProgress(userProgress || null);
    setIsLoading(false);
  };

  const categories = [
    {
      id: 'general-education',
      name: 'General Education',
      description: 'English, Math, Science, Filipino, Social Studies',
      color: 'blue',
      icon: '📚'
    },
    {
      id: 'professional-education',
      name: 'Professional Education',
      description: 'Educational Psychology, Teaching Methods, Assessment',
      color: 'purple',
      icon: '🎓'
    },
    {
      id: 'major-specialization',
      name: 'Major/Specialization',
      description: 'Subject-specific expertise and knowledge',
      color: 'emerald',
      icon: '⭐'
    },
  ];

  const totalAttempts = progress
    ? Object.values(progress.categoryStats).reduce((sum, stat) => sum + stat.totalAttempts, 0)
    : 0;

  const averageScore = progress && totalAttempts > 0
    ? Object.values(progress.categoryStats).reduce((sum, stat) => sum + (stat.averageScore * stat.totalAttempts), 0) / totalAttempts
    : 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto w-full">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 break-words">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-1 sm:mt-2">Continue your LET preparation journey</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-slate-900">{totalAttempts}</p>
          <p className="text-xs sm:text-sm text-slate-600">Quizzes Taken</p>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-slate-900">{averageScore.toFixed(1)}%</p>
          <p className="text-xs sm:text-sm text-slate-600">Average Score</p>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Flame className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-slate-900">{progress?.dailyStreak || 0}</p>
          <p className="text-xs sm:text-sm text-slate-600">Day Streak</p>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Award className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-slate-900">{progress?.badges.length || 0}</p>
          <p className="text-xs sm:text-sm text-slate-600">Badges Earned</p>
        </div>
      </div>

      {/* Categories */}
      <div className="mb-6 sm:mb-8">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-3 sm:mb-4">Review by Category</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {categories.map((category) => {
            const stats = progress?.categoryStats[category.id];
            const colorClasses = {
              blue: 'from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700',
              purple: 'from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700',
              emerald: 'from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700',
            };

            return (
              <Link
                key={category.id}
                to={`/student/quiz/${category.id}`}
                className={`bg-gradient-to-br ${colorClasses[category.color as keyof typeof colorClasses]} text-white rounded-xl p-4 sm:p-6 transition-all hover:shadow-lg group`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="text-4xl">{category.icon}</div>
                  <ChevronRight className="w-6 h-6 opacity-70 group-hover:translate-x-1 transition-transform" />
                </div>
                <h3 className="font-bold text-lg mb-2">{category.name}</h3>
                <p className="text-sm text-white/80 mb-4">{category.description}</p>
                {stats && (
                  <div className="flex items-center gap-4 text-sm">
                    <div>
                      <p className="text-white/70">Attempts</p>
                      <p className="font-medium">{stats.totalAttempts}</p>
                    </div>
                    <div>
                      <p className="text-white/70">Avg Score</p>
                      <p className="font-medium">{stats.averageScore.toFixed(1)}%</p>
                    </div>
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <Link
          to="/student/history"
          className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200 hover:border-slate-300 transition-all group"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-bold text-slate-900 mb-1">Quiz History</h3>
              <p className="text-sm text-slate-600">View your past attempts and scores</p>
            </div>
            <ChevronRight className="w-6 h-6 text-slate-400 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        <Link
          to="/student/performance"
          className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200 hover:border-slate-300 transition-all group"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-bold text-slate-900 mb-1">Performance Insights</h3>
              <p className="text-sm text-slate-600">Analyze your strengths and weaknesses</p>
            </div>
            <ChevronRight className="w-6 h-6 text-slate-400 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>
      </div>

      {/* Badges Section */}
      {progress && progress.badges.length > 0 && (
        <div className="mt-8">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Your Badges</h2>
          <div className="bg-white rounded-xl p-6 border border-slate-200">
            <div className="flex flex-wrap gap-3">
              {progress.badges.map((badge) => (
                <div
                  key={badge}
                  className="px-4 py-2 bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 rounded-full text-sm font-medium flex items-center gap-2"
                >
                  <Award className="w-4 h-4" />
                  {badge.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
