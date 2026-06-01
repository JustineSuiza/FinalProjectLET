import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { useAuth } from '../../../lib/auth';
import { dbOperations, QuizAttempt, Question } from '../../../lib/db';
import { CheckCircle2, XCircle, Award, Clock, TrendingUp, Home } from 'lucide-react';
import confetti from 'canvas-confetti';

export function QuizResult() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const { user } = useAuth();
  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadResults();
  }, [attemptId]);

  const loadResults = async () => {
    if (!user || !attemptId) return;

    const attempts = await dbOperations.getQuizAttempts(user.id);
    const foundAttempt = attempts.find((a) => a.id === attemptId);

    if (foundAttempt) {
      setAttempt(foundAttempt);

      const allQuestions = await dbOperations.getAllQuestions();
      const attemptQuestions = foundAttempt.questions
        .map((q) => allQuestions.find((aq) => aq.id === q.questionId))
        .filter((q): q is Question => q !== undefined);

      setQuestions(attemptQuestions);

      if (foundAttempt.score >= 80) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
    }

    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading results...</p>
        </div>
      </div>
    );
  }

  if (!attempt) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-xl text-slate-600">Results not found</p>
          <Link to="/student/dashboard" className="text-blue-600 hover:underline mt-4 inline-block">
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const correctAnswers = attempt.questions.filter((q) => q.isCorrect).length;
  const isPassing = attempt.score >= 70;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto w-full">
        {/* Score Card */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-5 sm:p-8 text-white mb-6 sm:mb-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-white/20 rounded-full mb-4">
              <Award className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold mb-2">{attempt.score.toFixed(1)}%</h1>
            <p className="text-blue-100 mb-6">
              {correctAnswers} out of {attempt.totalQuestions} correct
            </p>
            <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-full ${isPassing ? 'bg-emerald-500' : 'bg-orange-500'}`}>
              {isPassing ? (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="font-medium">Passing Score!</span>
                </>
              ) : (
                <>
                  <TrendingUp className="w-5 h-5" />
                  <span className="font-medium">Keep practicing!</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{correctAnswers}</p>
                <p className="text-sm text-slate-600">Correct</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">
                  {attempt.totalQuestions - correctAnswers}
                </p>
                <p className="text-sm text-slate-600">Incorrect</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{attempt.mode === 'timed' ? 'Timed' : 'Practice'}</p>
                <p className="text-sm text-slate-600">Mode</p>
              </div>
            </div>
          </div>
        </div>

        {/* Question Review */}
        <div className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200 mb-6 sm:mb-8">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-4 sm:mb-6">Answer Review</h2>
          <div className="space-y-6">
            {questions.map((question, index) => {
              const result = attempt.questions[index];
              const isCorrect = result.isCorrect;
              const userAnswer = result.selectedAnswer;

              return (
                <div key={question.id} className="border-b border-slate-200 pb-6 last:border-0">
                  <div className="flex items-start gap-3 mb-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${isCorrect ? 'bg-emerald-100' : 'bg-red-100'}`}>
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm sm:text-base text-slate-900 mb-3 break-words">
                        {index + 1}. {question.question}
                      </p>

                      <div className="space-y-2 mb-3">
                        {question.options.map((option, optIndex) => {
                          const isUserAnswer = optIndex === userAnswer;
                          const isCorrectAnswer = optIndex === question.correctAnswer;

                          return (
                            <div
                              key={optIndex}
                              className={`p-3 rounded-lg border ${
                                isCorrectAnswer
                                  ? 'bg-emerald-50 border-emerald-200'
                                  : isUserAnswer
                                  ? 'bg-red-50 border-red-200'
                                  : 'bg-slate-50 border-slate-200'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                {isCorrectAnswer && (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                                )}
                                {isUserAnswer && !isCorrectAnswer && (
                                  <XCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                                )}
                                <span className={isCorrectAnswer || isUserAnswer ? 'font-medium' : ''}>
                                  {option}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {question.explanation?.trim() && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                          <p className="text-sm text-blue-900">
                            <span className="font-medium">Explanation:</span> {question.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <Link
            to="/student/dashboard"
            className="flex-1 flex items-center justify-center gap-2 px-4 sm:px-6 py-3 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-all text-sm sm:text-base"
          >
            <Home className="w-5 h-5" />
            Dashboard
          </Link>
          <Link
            to={`/student/quiz/${attempt.category}`}
            className="flex-1 px-4 sm:px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all text-center text-sm sm:text-base font-medium"
          >
            Try Again
          </Link>
        </div>
    </div>
  );
}
