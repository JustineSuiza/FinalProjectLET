import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { dbOperations, Question } from '../../../lib/db';
import { SUBJECTS_BY_CATEGORY } from '../../../lib/subjects';
import { FileQuestion, Users, BookOpen, TrendingUp, Plus } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export function TeacherDashboard() {
  const [stats, setStats] = useState({
    totalQuestions: 0,
    generalEducation: 0,
    professionalEducation: 0,
    majorSpecialization: 0,
  });
  const [subjectChartData, setSubjectChartData] = useState<{ name: string; count: number }[]>([]);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const allQuestions = await dbOperations.getAllQuestions();

    setStats({
      totalQuestions: allQuestions.length,
      generalEducation: allQuestions.filter((q) => q.category === 'general-education').length,
      professionalEducation: allQuestions.filter((q) => q.category === 'professional-education').length,
      majorSpecialization: allQuestions.filter((q) => q.category === 'major-specialization').length,
    });

    setSubjectChartData(buildSubjectChartData(allQuestions));
  };

  const buildSubjectChartData = (questions: Question[]) => {
    const counts = new Map<string, number>();

    for (const question of questions) {
      counts.set(question.subcategory, (counts.get(question.subcategory) ?? 0) + 1);
    }

    const allSubjects = Object.values(SUBJECTS_BY_CATEGORY).flat();
    return allSubjects
      .map((subject) => ({ name: subject, count: counts.get(subject) ?? 0 }))
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count);
  };

  const categories = [
    {
      id: 'general-education',
      name: 'General Education',
      shortName: 'General Ed',
      count: stats.generalEducation,
      color: '#3b82f6',
    },
    {
      id: 'professional-education',
      name: 'Professional Education',
      shortName: 'Professional Ed',
      count: stats.professionalEducation,
      color: '#a855f7',
    },
    {
      id: 'major-specialization',
      name: 'Major/Specialization',
      shortName: 'Major/Spec',
      count: stats.majorSpecialization,
      color: '#10b981',
    },
  ];

  const chartData = useMemo(
    () =>
      categories.map((category) => ({
        name: category.shortName,
        count: category.count,
        fill: category.color,
      })),
    [stats.generalEducation, stats.professionalEducation, stats.majorSpecialization],
  );

  const pieData = useMemo(
    () =>
      categories.map((category) => ({
        name: category.shortName,
        value: category.count,
        fill: category.color,
      })),
    [stats.generalEducation, stats.professionalEducation, stats.majorSpecialization],
  );

  const tooltipStyle = {
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    fontSize: '13px',
  };

  const emptyChart = (
    <div className="flex items-center justify-center h-[280px] text-sm text-slate-500">
      No questions yet. Add questions to see charts.
    </div>
  );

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

        {/* Charts */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Question Analytics</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-xl p-6 border border-slate-200">
              <h3 className="font-bold text-slate-900 mb-4">Questions by Category (Bar)</h3>
              {stats.totalQuestions > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <Tooltip
                      formatter={(value: number) => [`${value} questions`, 'Count']}
                      contentStyle={tooltipStyle}
                    />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                      {chartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                emptyChart
              )}
            </div>

            <div className="bg-white rounded-xl p-6 border border-slate-200">
              <h3 className="font-bold text-slate-900 mb-4">Category Share (Pie)</h3>
              {stats.totalQuestions > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={95}
                      paddingAngle={3}
                      dataKey="value"
                      label={({ name, percent }) =>
                        `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                      }
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => [`${value} questions`, 'Count']}
                      contentStyle={tooltipStyle}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                emptyChart
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200">
            <h3 className="font-bold text-slate-900 mb-4">Questions by Subject (Bar)</h3>
            {subjectChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={Math.max(280, subjectChartData.length * 36)}>
                <BarChart
                  data={subjectChartData}
                  layout="vertical"
                  margin={{ top: 8, right: 24, left: 8, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={140}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                  />
                  <Tooltip
                    formatter={(value: number) => [`${value} questions`, 'Count']}
                    contentStyle={tooltipStyle}
                  />
                  <Bar dataKey="count" fill="#059669" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              emptyChart
            )}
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

              return (
                <div key={category.id}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-slate-900">{category.name}</span>
                    <span className="text-sm text-slate-600">{category.count} questions ({percentage.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full transition-all duration-500"
                      style={{ width: `${percentage}%`, backgroundColor: category.color }}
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

          {/* Sync & Deploy (removed) */}
        </div>

        {/* Supabase info removed */}
      </div>
    </div>
  );
}
