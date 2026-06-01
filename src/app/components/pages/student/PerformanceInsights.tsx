import { useEffect, useState } from 'react';
import { useAuth } from '../../../lib/auth';
import { dbOperations, UserProgress } from '../../../lib/db';
import { TrendingUp, TrendingDown, Award, Target, BookOpen, Lightbulb } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export function PerformanceInsights() {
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading insights...</p>
        </div>
      </div>
    );
  }

  if (!progress || Object.keys(progress.categoryStats).length === 0) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto w-full">
          <div className="text-center py-10 sm:py-12 bg-white rounded-xl border border-slate-200">
            <TrendingUp className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-xl text-slate-600 mb-2">No performance data yet</p>
            <p className="text-slate-500 mb-6">Take some quizzes to see your insights</p>
          </div>
      </div>
    );
  }

  const categoryNames: Record<string, string> = {
    'general-education': 'General Ed',
    'professional-education': 'Professional Ed',
    'major-specialization': 'Major/Spec',
  };

  const chartData = Object.entries(progress.categoryStats).map(([category, stats]) => ({
    category: categoryNames[category] || category,
    score: stats.averageScore,
    attempts: stats.totalAttempts,
  }));

  const pieData = Object.entries(progress.categoryStats).map(([category, stats]) => ({
    name: categoryNames[category] || category,
    value: stats.totalAttempts,
  }));

  const COLORS = ['#3b82f6', '#8b5cf6', '#10b981'];

  // Performance analysis
  const strongCategories = Object.entries(progress.categoryStats)
    .filter(([_, stats]) => stats.averageScore >= 80)
    .map(([category]) => categoryNames[category] || category);

  const weakCategories = Object.entries(progress.categoryStats)
    .filter(([_, stats]) => stats.averageScore < 70)
    .map(([category]) => categoryNames[category] || category);

  const totalQuestions = Object.values(progress.categoryStats).reduce(
    (sum, stat) => sum + stat.totalQuestions,
    0
  );

  const totalCorrect = Object.values(progress.categoryStats).reduce(
    (sum, stat) => sum + stat.correctAnswers,
    0
  );

  const overallAccuracy = totalQuestions > 0 ? (totalCorrect / totalQuestions) * 100 : 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Performance Insights</h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1 sm:mt-2">Track your progress and identify areas for improvement</p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200">
            <div className="flex items-center gap-2 sm:gap-3 mb-2">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
                <Target className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
              </div>
              <div className="min-w-0">
                <p className="text-lg sm:text-2xl font-bold text-slate-900">{overallAccuracy.toFixed(1)}%</p>
                <p className="text-xs sm:text-sm text-slate-600">Overall Accuracy</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200">
            <div className="flex items-center gap-2 sm:gap-3 mb-2">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-emerald-100 rounded-lg flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
              </div>
              <div className="min-w-0">
                <p className="text-lg sm:text-2xl font-bold text-slate-900">{totalQuestions}</p>
                <p className="text-xs sm:text-sm text-slate-600">Total Questions</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200">
            <div className="flex items-center gap-2 sm:gap-3 mb-2">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-purple-100 rounded-lg flex items-center justify-center shrink-0">
                <Award className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
              </div>
              <div className="min-w-0">
                <p className="text-lg sm:text-2xl font-bold text-slate-900">{progress.badges.length}</p>
                <p className="text-xs sm:text-sm text-slate-600">Badges Earned</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200">
            <div className="flex items-center gap-2 sm:gap-3 mb-2">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-orange-100 rounded-lg flex items-center justify-center shrink-0">
                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600" />
              </div>
              <div className="min-w-0">
                <p className="text-lg sm:text-2xl font-bold text-slate-900">{progress.dailyStreak}</p>
                <p className="text-xs sm:text-sm text-slate-600">Day Streak</p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {/* Bar Chart */}
          <div className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200 min-w-0">
            <h3 className="font-bold text-slate-900 mb-4 text-sm sm:text-base">Average Score by Category</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData} margin={{ left: -10, right: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={50} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} width={30} />
                <Tooltip />
                <Bar dataKey="score" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Chart */}
          <div className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200 min-w-0">
            <h3 className="font-bold text-slate-900 mb-4 text-sm sm:text-base">Quiz Distribution</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={70}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Strengths and Weaknesses */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {/* Strengths */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 sm:p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
              </div>
              <h3 className="font-bold text-emerald-900">Strong Areas</h3>
            </div>
            {strongCategories.length > 0 ? (
              <ul className="space-y-2">
                {strongCategories.map((category) => (
                  <li key={category} className="flex items-center gap-2 text-emerald-800">
                    <div className="w-1.5 h-1.5 bg-emerald-600 rounded-full"></div>
                    {category}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-emerald-700">Keep practicing to identify your strengths!</p>
            )}
          </div>

          {/* Weaknesses */}
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 sm:p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-orange-600" />
              </div>
              <h3 className="font-bold text-orange-900">Areas for Improvement</h3>
            </div>
            {weakCategories.length > 0 ? (
              <ul className="space-y-2">
                {weakCategories.map((category) => (
                  <li key={category} className="flex items-center gap-2 text-orange-800">
                    <div className="w-1.5 h-1.5 bg-orange-600 rounded-full"></div>
                    {category}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-orange-700">Great job! You're doing well in all areas!</p>
            )}
          </div>
        </div>

        {/* Recommendations */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-blue-100 rounded-lg flex items-center justify-center shrink-0">
              <Lightbulb className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-blue-900 mb-3 text-sm sm:text-base">Recommendations</h3>
              <ul className="space-y-2 text-sm sm:text-base text-blue-800">
                {weakCategories.length > 0 && (
                  <li className="flex items-start gap-2">
                    <span className="text-blue-600 mt-1">•</span>
                    <span>Focus more practice on {weakCategories.join(', ')} to improve your scores.</span>
                  </li>
                )}
                {progress.dailyStreak < 7 && (
                  <li className="flex items-start gap-2">
                    <span className="text-blue-600 mt-1">•</span>
                    <span>Try to maintain a daily streak by taking at least one quiz per day.</span>
                  </li>
                )}
                {Object.values(progress.categoryStats).some(stat => stat.totalAttempts < 5) && (
                  <li className="flex items-start gap-2">
                    <span className="text-blue-600 mt-1">•</span>
                    <span>Take more quizzes in all categories for a more balanced preparation.</span>
                  </li>
                )}
                {overallAccuracy >= 80 && (
                  <li className="flex items-start gap-2">
                    <span className="text-blue-600 mt-1">•</span>
                    <span>Excellent work! Try the timed exam mode to practice under pressure.</span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
    </div>
  );
}
