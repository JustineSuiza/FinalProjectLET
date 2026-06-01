import { useEffect, useState } from 'react';
import { Account, QuizAttempt, dbOperations } from '../../../lib/db';
import { formatLastActive } from '../../../lib/accountActivity';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../ui/dialog';
import { UserStatusBadge } from '../admin/UserStatusBadge';
import { BookOpen, Clock, Calendar, TrendingUp, AlertCircle } from 'lucide-react';
import { isAccountServerAvailable } from '../../../lib/accountSync';

const categoryNames: Record<string, string> = {
  'general-education': 'General Education',
  'professional-education': 'Professional Education',
  'major-specialization': 'Major/Specialization',
};

type StudentQuizPanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: Account | null;
};

function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function averageScore(attempts: QuizAttempt[]) {
  if (attempts.length === 0) return 0;
  return attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length;
}

export function StudentQuizPanel({ open, onOpenChange, student }: StudentQuizPanelProps) {
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [serverOnline, setServerOnline] = useState(true);

  useEffect(() => {
    if (!open || !student) return;

    setIsLoading(true);
    isAccountServerAvailable().then(setServerOnline);
    dbOperations.getStudentQuizAttempts(student.id).then((data) => {
      setAttempts(data);
      setIsLoading(false);
    });
  }, [open, student?.id]);

  if (!student) return null;

  const practiceAttempts = attempts.filter((a) => a.mode === 'practice');
  const mockAttempts = attempts.filter((a) => a.mode === 'timed');
  const practiceAvg = averageScore(practiceAttempts);
  const mockAvg = averageScore(mockAttempts);
  const overallAvg = averageScore(attempts);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{student.name}</DialogTitle>
          <DialogDescription>Quiz and mock exam activity</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg bg-slate-50 p-3 text-sm space-y-1">
            <p className="text-slate-600">{student.email}</p>
            <div className="flex items-center gap-2 flex-wrap">
              <UserStatusBadge account={student} />
              <span className="text-xs text-slate-500">
                Last active: {formatLastActive(student.lastActiveAt)}
              </span>
            </div>
          </div>

          {isLoading ? (
            <div className="text-center py-8">
              <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-slate-600">Loading scores...</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-center">
                  <BookOpen className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                  <p className="text-xl font-bold text-slate-900">{practiceAttempts.length}</p>
                  <p className="text-xs text-slate-600">Quiz</p>
                  <p className="text-xs font-medium text-blue-700 mt-1">
                    Avg {practiceAvg.toFixed(1)}%
                  </p>
                </div>
                <div className="rounded-xl border border-orange-200 bg-orange-50 p-3 text-center">
                  <Clock className="w-5 h-5 text-orange-600 mx-auto mb-1" />
                  <p className="text-xl font-bold text-slate-900">{mockAttempts.length}</p>
                  <p className="text-xs text-slate-600">Mock Exam</p>
                  <p className="text-xs font-medium text-orange-700 mt-1">
                    Avg {mockAvg.toFixed(1)}%
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center">
                  <TrendingUp className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                  <p className="text-xl font-bold text-slate-900">{attempts.length}</p>
                  <p className="text-xs text-slate-600">Total</p>
                  <p className="text-xs font-medium text-emerald-700 mt-1">
                    Avg {overallAvg.toFixed(1)}%
                  </p>
                </div>
              </div>

              {attempts.length === 0 ? (
                <div className="text-center py-8 rounded-xl border border-slate-200 bg-white space-y-2">
                  <p className="text-slate-600">No quizzes taken yet</p>
                  {!serverOnline && (
                    <p className="text-xs text-amber-700 flex items-start gap-2 justify-center px-4">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        Sync server is offline. Run <strong>npm run dev:all</strong>, then have the
                        student open the mobile app again after finishing a quiz.
                      </span>
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-slate-700">Recent attempts</p>
                  {attempts.map((attempt) => {
                    const isPassing = attempt.score >= 70;
                    const correct = attempt.questions.filter((q) => q.isCorrect).length;
                    const isMock = attempt.mode === 'timed';

                    return (
                      <div
                        key={attempt.id}
                        className="rounded-lg border border-slate-200 p-3 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <p className="font-medium text-sm text-slate-900">
                              {categoryNames[attempt.category] || attempt.category}
                            </p>
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                isMock
                                  ? 'bg-orange-100 text-orange-700'
                                  : 'bg-blue-100 text-blue-700'
                              }`}
                            >
                              {isMock ? 'Mock Exam' : 'Quiz'}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              {formatDate(attempt.completedAt)}
                            </span>
                            <span>
                              {correct}/{attempt.totalQuestions} correct
                            </span>
                          </div>
                        </div>
                        <p
                          className={`text-lg font-bold shrink-0 ${
                            isPassing ? 'text-emerald-600' : 'text-orange-600'
                          }`}
                        >
                          {attempt.score.toFixed(1)}%
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
