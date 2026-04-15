import { Link } from 'react-router';
import { BookOpen, Brain, Star } from 'lucide-react';

export function QuizCategories() {
  const categories = [
    {
      id: 'general-education',
      name: 'General Education',
      description: 'Test your knowledge in English, Math, Science, Filipino, and Social Studies',
      icon: BookOpen,
      color: 'blue',
      topics: ['English', 'Mathematics', 'Science', 'Filipino', 'Social Studies'],
    },
    {
      id: 'professional-education',
      name: 'Professional Education',
      description: 'Educational Psychology, Teaching Methods, Curriculum Development, and Assessment',
      icon: Brain,
      color: 'purple',
      topics: ['Educational Psychology', 'Teaching Methods', 'Curriculum Development', 'Assessment', 'Classroom Management'],
    },
    {
      id: 'major-specialization',
      name: 'Major/Specialization',
      description: 'Subject-specific knowledge for your teaching major',
      icon: Star,
      color: 'emerald',
      topics: ['Secondary Education', 'Elementary Education', 'Values Education', 'Special Education', 'Educational Technology'],
    },
  ];

  return (
    <div className="p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Choose a Category</h1>
          <p className="text-slate-600 mt-2">Select a category to start your quiz</p>
        </div>

        {/* Categories */}
        <div className="space-y-6">
          {categories.map((category) => {
            const Icon = category.icon;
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

            const colors = colorClasses[category.color as keyof typeof colorClasses];

            return (
              <Link
                key={category.id}
                to={`/student/quiz/${category.id}`}
                className={`block bg-white rounded-xl p-6 border-2 ${colors.border} ${colors.hover} transition-all hover:shadow-lg`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-16 h-16 ${colors.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-8 h-8 ${colors.text}`} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{category.name}</h3>
                    <p className="text-slate-600 mb-4">{category.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {category.topics.map((topic) => (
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
