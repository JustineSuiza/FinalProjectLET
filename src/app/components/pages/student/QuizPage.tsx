import { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '../../../lib/auth';
import { dbOperations, Question, QuizAttempt } from '../../../lib/db';
import { Clock, AlertCircle, CheckCircle2 } from 'lucide-react';

export function QuizPage() {
  const { category } = useParams<{ category: string }>();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Map<string, number>>(new Map());
  const [startTime] = useState(Date.now());
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [mode, setMode] = useState<'practice' | 'timed' | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadQuestions();
  }, [category]);

  useEffect(() => {
    if (!category) return;

    if (category === 'mock-full' && questions.length > 0 && mode === null) {
      setMode('timed');
      setQuestionStartTime(Date.now());
      setTimeLeft(3 * 60 * 60);
      return;
    }

    if (
      searchParams.get('mode') === 'timed' &&
      questions.length > 0 &&
      mode === null
    ) {
      setMode('timed');
      setQuestionStartTime(Date.now());
      setTimeLeft(30 * 60);
    }
  }, [questions, searchParams, mode, category]);

  useEffect(() => {
    if (mode === 'timed' && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [mode, timeLeft]);

    const buildRandomSet = (source: Question[], targetCount: number) => {
    if (source.length === 0) return [];
    const result: Question[] = [];
    const pool = [...source];

    while (result.length < targetCount) {
      if (pool.length === 0) {
        pool.push(...source);
      }
      const index = Math.floor(Math.random() * pool.length);
      result.push(pool.splice(index, 1)[0]);
    } 
    return result;
  };

  const loadQuestions = async () => {
    if (!category) return;

    if (category === 'mock-full') {
      const count = Number(searchParams.get('count')) || 150;
      const allQuestions = await dbOperations.getAllQuestions();
      const questionsToUse = buildRandomSet(allQuestions, count);
      setQuestions(questionsToUse);
      setIsLoading(false);
      return;
    }

     if (category === 'random') {
      const allQuestions = await dbOperations.getAllQuestions();
      const questionsToUse = buildRandomSet(allQuestions, 10);
      setQuestions(questionsToUse);
      setIsLoading(false);
      return;
    }

    const randomQuestions = await dbOperations.getRandomQuestions(category, 10);
    setQuestions(randomQuestions);
    setIsLoading(false);
  };

  const handleModeSelect = (selectedMode: 'practice' | 'timed') => {
    setMode(selectedMode);
    setQuestionStartTime(Date.now());
    if (selectedMode === 'timed' && !timeLeft) {
      setTimeLeft(30 * 60);
    }
  };

  const handleAnswer = (optionIndex: number) => {
    const newAnswers = new Map(answers);
    newAnswers.set(questions[currentIndex].id, optionIndex);
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setQuestionStartTime(Date.now());
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setQuestionStartTime(Date.now());
    }
  };

  const handleSubmit = async () => {
    if (!user || !category) return;

    const attemptId = `attempt-${Date.now()}`;
    const questionResults = questions.map((q) => ({
      questionId: q.id,
      selectedAnswer: answers.get(q.id) ?? -1,
      isCorrect: answers.get(q.id) === q.correctAnswer,
      timeSpent: Math.floor((Date.now() - startTime) / questions.length),
    }));

    const score = (questionResults.filter((r) => r.isCorrect).length / questions.length) * 100;

    const attempt: QuizAttempt = {
      id: attemptId,
      userId: user.id,
      category,
      questions: questionResults,
      score,
      totalQuestions: questions.length,
      mode: mode || 'practice',
      duration: mode === 'timed' ? ((category === 'mock-full' ? 3 * 60 * 60 : 30 * 60) - (timeLeft ?? 0)) : undefined,
      completedAt: Date.now(),
    };

    await dbOperations.saveQuizAttempt(attempt);
    await dbOperations.uploadLocalQuizAttempts(user.id);
    navigate(`/student/result/${attemptId}`);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading questions...</p>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <p className="text-xl text-slate-600">No questions available for this category</p>
        </div>
      </div>
    );
  }

  // Mode selection screen
  if (!mode) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-2xl mx-auto w-full">
          <div className="text-center mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">Ready to take the quiz?</h1>
            <p className="text-sm sm:text-base text-slate-600">This quiz has no time limit.</p>
          </div>

          <div>
            <button
              onClick={() => handleModeSelect('practice')}
              className="bg-white w-full rounded-xl p-5 sm:p-8 border-2 border-slate-200 hover:border-blue-500 transition-all text-left group"
            >
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <CheckCircle2 className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Take Quiz</h3>
              <p className="text-slate-600 mb-4">No time limit · {questions.length} questions</p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const currentAnswer = answers.get(currentQuestion.id);
  const progress = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="min-w-0">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-start sm:items-center justify-between gap-2 mb-3">
            <div className="min-w-0">
              <p className="text-sm text-slate-600">
                Question {currentIndex + 1} of {questions.length}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 truncate">{currentQuestion.subcategory}</p>
            </div>
            {mode === 'timed' && (
              <div className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-sm ${timeLeft < 300 ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                <Clock className="w-4 h-4" />
                <span className="font-medium">{formatTime(timeLeft)}</span>
              </div>
            )}
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Question */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <div className="bg-white rounded-xl p-4 sm:p-6 lg:p-8 shadow-sm border border-slate-200 mb-4 sm:mb-6">
          <h2 className="text-base sm:text-lg lg:text-xl text-slate-900 mb-4 sm:mb-6 break-words">{currentQuestion.question}</h2>

          {currentQuestion.image && (
            <img
              src={currentQuestion.image}
              alt="Question illustration"
              className="w-full max-w-md mx-auto mb-4 sm:mb-6 rounded-lg"
            />
          )}

          <div className="space-y-2 sm:space-y-3">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswer(index)}
                className={`w-full text-left p-3 sm:p-4 rounded-lg border-2 transition-all ${
                  currentAnswer === index
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-5 h-5 sm:w-6 sm:h-6 mt-0.5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      currentAnswer === index
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-slate-300'
                    }`}
                  >
                    {currentAnswer === index && (
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full" />
                    )}
                  </div>
                  <span className={`text-sm sm:text-base break-words ${currentAnswer === index ? 'text-blue-900' : 'text-slate-700'}`}>
                    {option}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Question navigator */}
        <div className="overflow-x-auto -mx-1 px-1 pb-2 mb-4">
          <div className="flex gap-1.5 min-w-max sm:justify-center">
            {questions.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setCurrentIndex(index);
                  setQuestionStartTime(Date.now());
                }}
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-xs sm:text-sm font-medium transition-all shrink-0 ${
                  index === currentIndex
                    ? 'bg-blue-600 text-white'
                    : answers.has(questions[index].id)
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm sm:text-base"
          >
            Previous
          </button>

          {currentIndex === questions.length - 1 ? (
            <button
              onClick={handleSubmit}
              className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-all text-sm sm:text-base font-medium"
            >
              Submit Quiz
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-all text-sm sm:text-base font-medium"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
