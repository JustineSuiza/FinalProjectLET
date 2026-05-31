import { Link } from 'react-router';
import { BookOpen, Brain, Star } from 'lucide-react';
import { QUESTION_CATEGORIES, SUBJECTS_BY_CATEGORY } from '../../../lib/subjects';

const categoryMeta: Record<
  (typeof QUESTION_CATEGORIES)[number]['id'],
  { description: string; icon: typeof BookOpen; color: 'blue' | 'purple' | 'emerald' }
> = {
  'general-education': {
    description: 'English, Math, Science, Filipino, and Social Studies',
    icon: BookOpen,
    color: 'blue',
  },
  'professional-education': {
    description: 'Educational Psychology, Teaching Methods, Assessment, and more',
    icon: Brain,
    color: 'purple',
  },
  'major-specialization': {
    description: 'Subject-specific knowledge for your teaching major',
    icon: Star,
    color: 'emerald',
  },
};

export function QuizCategories() {
  return (
    <div className="p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Choose a Category</h1>
          <p className="text-slate-600 mt-2">Select a category to start your quiz</p>
        </div>

        <div className="space-y-6">
          {QUESTION_CATEGORIES.map((category) => {
            const meta = categoryMeta[category.id];
            const Icon = meta.icon;
            const colorClasses = {
              blue: {
                bg: 'bg-blue-100',
                text: 'text-blue-600',
                border: 'border-blue-200',
                hover: 'hover:border-blue-400',
              },
              purple: {
                bg: 'bg-purple-100',
                text: 'text-purple-600',
                border: 'border-purple-200',
                hover: 'hover:border-purple-400',
              },
              emerald: {
                bg: 'bg-emerald-100',
                text: 'text-emerald-600',
                border: 'border-emerald-200',
                hover: 'hover:border-emerald-400',
              },
            };

            const colors = colorClasses[meta.color];
            const topics = SUBJECTS_BY_CATEGORY[category.id];

            return (
              <Link
                key={category.id}
                to={`/student/quiz/${category.id}`}
                className={`block bg-white rounded-xl p-6 border-2 ${colors.border} ${colors.hover} transition-all hover:shadow-lg`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-16 h-16 ${colors.bg} rounded-xl flex items-center justify-center flex-shrink-0`}
                  >
                    <Icon className={`w-8 h-8 ${colors.text}`} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{category.label}</h3>
                    <p className="text-slate-600 mb-4">{meta.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {topics.map((topic) => (
                        <span
                          key={topic}
                          className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
