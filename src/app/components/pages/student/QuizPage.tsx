import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { useAuth } from '../../../lib/auth';
import { dbOperations, Question, QuizAttempt } from '../../../lib/db';
import { Clock, AlertCircle, CheckCircle2 } from 'lucide-react';

export function QuizPage() {
  const { category } = useParams<{ category: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Map<string, number>>(new Map());
  const [startTime] = useState(Date.now());
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [timeLeft, setTimeLeft] = useState(1800); // 30 minutes in seconds
  const [mode, setMode] = useState<'practice' | 'timed' | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadQuestions();
  }, [category]);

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

  const loadQuestions = async () => {
    if (!category) return;

    const randomQuestions = await dbOperations.getRandomQuestions(category, 10);
    setQuestions(randomQuestions);
    setIsLoading(false);
  };

  const handleModeSelect = (selectedMode: 'practice' | 'timed') => {
    setMode(selectedMode);
    setQuestionStartTime(Date.now());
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
      duration: mode === 'timed' ? 1800 - timeLeft : undefined,
      completedAt: Date.now(),
    };

    await dbOperations.saveQuizAttempt(attempt);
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
      <div className="min-h-screen flex items-center justify-center p-8 bg-slate-50">
        <div className="max-w-2xl w-full">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Choose Quiz Mode</h1>
            <p className="text-slate-600">Select how you want to take this quiz</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <button
              onClick={() => handleModeSelect('practice')}
              className="bg-white rounded-xl p-8 border-2 border-slate-200 hover:border-blue-500 transition-all text-left group"
            >
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <CheckCircle2 className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Practice Mode</h3>
              <p className="text-slate-600 mb-4">Take your time to learn and understand each question</p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>• No time limit</li>
                <li>• {questions.length} questions</li>
                <li>• Review answers after submission</li>
              </ul>
            </button>

            <button
              onClick={() => handleModeSelect('timed')}
              className="bg-white rounded-xl p-8 border-2 border-slate-200 hover:border-orange-500 transition-all text-left group"
            >
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Exam Simulation</h3>
              <p className="text-slate-600 mb-4">Practice under exam conditions with time pressure</p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>• 30-minute time limit</li>
                <li>• {questions.length} questions</li>
                <li>• Auto-submit when time ends</li>
              </ul>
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
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-8 py-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm text-slate-600">
                Question {currentIndex + 1} of {questions.length}
              </p>
              <p className="text-xs text-slate-500 mt-1">{currentQuestion.subcategory}</p>
            </div>
            {mode === 'timed' && (
              <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${timeLeft < 300 ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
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
      <div className="max-w-4xl mx-auto px-8 py-8">
        <div className="bg-white rounded-xl p-8 shadow-sm border border-slate-200 mb-6">
          <h2 className="text-xl text-slate-900 mb-6">{currentQuestion.question}</h2>

          {currentQuestion.image && (
            <img
              src={currentQuestion.image}
              alt="Question illustration"
              className="max-w-md mx-auto mb-6 rounded-lg"
            />
          )}

          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswer(index)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  currentAnswer === index
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                      currentAnswer === index
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-slate-300'
                    }`}
                  >
                    {currentAnswer === index && (
                      <div className="w-2 h-2 bg-white rounded-full" />
                    )}
                  </div>
                  <span className={currentAnswer === index ? 'text-blue-900' : 'text-slate-700'}>
                    {option}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="px-6 py-3 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Previous
          </button>

          <div className="flex gap-2">
            {questions.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setCurrentIndex(index);
                  setQuestionStartTime(Date.now());
                }}
                className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${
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

          {currentIndex === questions.length - 1 ? (
            <button
              onClick={handleSubmit}
              className="px-6 py-3 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-all"
            >
              Submit Quiz
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="px-6 py-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-all"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
