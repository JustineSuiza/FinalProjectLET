import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { dbOperations } from '../../../lib/db';
import { FileQuestion, Users, BookOpen, TrendingUp, Plus } from 'lucide-react';

export function TeacherDashboard() {
  const [stats, setStats] = useState({
    totalQuestions: 0,
    generalEducation: 0,
    professionalEducation: 0,
    majorSpecialization: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const allQuestions = await dbOperations.getAllQuestions();

    setStats({
      totalQuestions: allQuestions.length,
      generalEducation: allQuestions.filter(q => q.category === 'general-education').length,
      professionalEducation: allQuestions.filter(q => q.category === 'professional-education').length,
      majorSpecialization: allQuestions.filter(q => q.category === 'major-specialization').length,
    });
  };

  const categories = [
    {
      id: 'general-education',
      name: 'General Education',
      count: stats.generalEducation,
      color: 'blue',
    },
    {
      id: 'professional-education',
      name: 'Professional Education',
      count: stats.professionalEducation,
      color: 'purple',
    },
    {
      id: 'major-specialization',
      name: 'Major/Specialization',
      count: stats.majorSpecialization,
      color: 'emerald',
    },
  ];

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Teacher Dashboard</h1>
            <p className="text-slate-600 mt-2">Manage questions and monitor content</p>
          </div>
          <Link
            to="/teacher/questions"
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all"
          >
            <Plus className="w-5 h-5" />
            Add Question
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                <FileQuestion className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{stats.totalQuestions}</p>
                <p className="text-sm text-slate-600">Total Questions</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{stats.generalEducation}</p>
                <p className="text-sm text-slate-600">General Ed</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{stats.professionalEducation}</p>
                <p className="text-sm text-slate-600">Professional Ed</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{stats.majorSpecialization}</p>
                <p className="text-sm text-slate-600">Major/Spec</p>
              </div>
            </div>
          </div>
        </div>

        {/* Categories Overview */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 mb-8">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Question Distribution</h2>
          <div className="space-y-4">
            {categories.map((category) => {
              const percentage = stats.totalQuestions > 0
                ? (category.count / stats.totalQuestions) * 100
                : 0;

              const colorClasses = {
                blue: 'bg-blue-500',
                purple: 'bg-purple-500',
                emerald: 'bg-emerald-500',
              };

              return (
                <div key={category.id}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-slate-900">{category.name}</span>
                    <span className="text-sm text-slate-600">{category.count} questions ({percentage.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${colorClasses[category.color as keyof typeof colorClasses]} transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            to="/teacher/questions"
            className="bg-white rounded-xl p-6 border border-slate-200 hover:border-slate-300 transition-all group"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 mb-1">Manage Questions</h3>
                <p className="text-sm text-slate-600">Add, edit, or delete quiz questions</p>
              </div>
              <FileQuestion className="w-8 h-8 text-slate-400 group-hover:text-emerald-600 transition-colors" />
            </div>
          </Link>

          <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-400 mb-1">Sync & Deploy</h3>
                <p className="text-sm text-slate-500">Available with Supabase integration</p>
              </div>
              <div className="px-3 py-1 bg-slate-200 text-slate-600 rounded text-xs font-medium">
                Coming Soon
              </div>
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="font-bold text-blue-900 mb-2">💡 Connect Supabase for Full Features</h3>
          <p className="text-blue-800 text-sm mb-3">
            This is a frontend prototype with local data storage. To enable full functionality including:
          </p>
          <ul className="text-sm text-blue-800 space-y-1 ml-4">
            <li>• Real-time content synchronization between teachers and students</li>
            <li>• Student performance monitoring and analytics</li>
            <li>• User authentication and role-based access control</li>
            <li>• Bulk question uploads via CSV/Excel</li>
          </ul>
          <p className="text-blue-800 text-sm mt-3">
            Connect a Supabase project from the Make settings page.
          </p>
        </div>
      </div>
    </div>
  );
}
