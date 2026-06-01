import { useEffect, useState } from 'react';
import { useAuth } from '../../../lib/auth';
import { dbOperations, UserProgress } from '../../../lib/db';
import { Award, Lock } from 'lucide-react';

const BADGE_DEFINITIONS = [
  {
    id: 'general-education-master',
    title: 'General Education Master',
    description: 'Score 90% or higher average in General Education',
    category: 'Mastery',
  },
  {
    id: 'professional-education-master',
    title: 'Professional Education Master',
    description: 'Score 90% or higher average in Professional Education',
    category: 'Mastery',
  },
  {
    id: 'major-specialization-master',
    title: 'Major Specialization Master',
    description: 'Score 90% or higher average in Major/Specialization',
    category: 'Mastery',
  },
  {
    id: 'general-education-dedicated',
    title: 'General Education Dedicated',
    description: 'Complete 10 quizzes in General Education',
    category: 'Dedication',
  },
  {
    id: 'professional-education-dedicated',
    title: 'Professional Education Dedicated',
    description: 'Complete 10 quizzes in Professional Education',
    category: 'Dedication',
  },
  {
    id: 'major-specialization-dedicated',
    title: 'Major Specialization Dedicated',
    description: 'Complete 10 quizzes in Major/Specialization',
    category: 'Dedication',
  },
  {
    id: 'week-warrior',
    title: 'Week Warrior',
    description: 'Maintain a 7-day study streak',
    category: 'Streak',
  },
  {
    id: 'month-master',
    title: 'Month Master',
    description: 'Maintain a 30-day study streak',
    category: 'Streak',
  },
  {
    id: 'quiz-enthusiast',
    title: 'Quiz Enthusiast',
    description: 'Complete 50 total quiz attempts',
    category: 'Milestone',
  },
  {
    id: 'quiz-legend',
    title: 'Quiz Legend',
    description: 'Complete 100 total quiz attempts',
    category: 'Milestone',
  },
] as const;

export function StudentBadges() {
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

  const earnedSet = new Set(progress?.badges ?? []);
  const earnedCount = earnedSet.size;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Loading badges...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto w-full">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Your Badges</h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            {earnedCount} of {BADGE_DEFINITIONS.length} badges earned
          </p>
        </div>

        <div className="grid gap-3">
          {BADGE_DEFINITIONS.map((badge) => {
            const earned = earnedSet.has(badge.id);

            return (
              <div
                key={badge.id}
                className={`flex items-start gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl border ${
                  earned
                    ? 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200'
                    : 'bg-white border-slate-200 opacity-80'
                }`}
              >
                <div
                  className={`shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center ${
                    earned
                      ? 'bg-gradient-to-br from-yellow-400 to-amber-500 text-yellow-900'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {earned ? <Award className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-sm sm:text-base text-slate-900">{badge.title}</h3>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        earned ? 'bg-yellow-200 text-yellow-900' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {badge.category}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-1">{badge.description}</p>
                  {earned && (
                    <p className="text-xs text-amber-700 font-medium mt-2">Earned</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
    </div>
  );
}
