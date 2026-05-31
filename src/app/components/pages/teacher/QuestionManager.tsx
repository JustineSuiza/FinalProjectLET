import { useEffect, useMemo, useState } from 'react';
import { dbOperations, Question } from '../../../lib/db';
import {
  QUESTION_CATEGORIES,
  CATEGORY_LABELS,
  SUBJECTS_BY_CATEGORY,
  type QuestionCategoryId,
} from '../../../lib/subjects';
import { Plus, Pencil, Trash2, Search, Filter } from 'lucide-react';
import { QuestionEditPanel } from './QuestionEditPanel';

const filterSelectClass =
  'min-w-[11rem] px-4 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none text-sm';

export function QuestionManager() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [filteredQuestions, setFilteredQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');

  useEffect(() => {
    loadQuestions();
  }, []);

  useEffect(() => {
    filterQuestions();
  }, [questions, searchTerm, categoryFilter, subjectFilter]);

  const loadQuestions = async () => {
    const allQuestions = await dbOperations.getAllQuestions();
    setQuestions(allQuestions);
    setIsLoading(false);
  };

  const filterQuestions = () => {
    let filtered = questions;

    if (categoryFilter !== 'all') {
      filtered = filtered.filter((q) => q.category === categoryFilter);
    }

    if (subjectFilter !== 'all') {
      filtered = filtered.filter((q) => q.subcategory === subjectFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (q) =>
          q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
          q.subcategory.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    setFilteredQuestions(filtered);
  };

  const openAddPanel = () => {
    setEditingQuestion(null);
    setPanelOpen(true);
  };

  const handleEdit = (question: Question) => {
    setEditingQuestion(question);
    setPanelOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this question?')) {
      await dbOperations.deleteQuestion(id);
      loadQuestions();
    }
  };

  const questionsInCategoryScope = useMemo(() => {
    if (categoryFilter === 'all') return questions;
    return questions.filter((q) => q.category === categoryFilter);
  }, [questions, categoryFilter]);

  const questionsForSubjectTotals = useMemo(() => {
    let pool = questionsInCategoryScope;
    if (subjectFilter !== 'all') {
      pool = pool.filter((q) => q.subcategory === subjectFilter);
    }
    return pool;
  }, [questionsInCategoryScope, subjectFilter]);

  const totalQuestions = questionsForSubjectTotals.length;

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Question Manager</h1>
            <p className="text-slate-600 mt-2">Create and manage quiz questions</p>
          </div>
          <button
            type="button"
            onClick={openAddPanel}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all"
          >
            <Plus className="w-5 h-5" />
            Add Question
          </button>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 mb-6 space-y-3">
          <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search questions..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none"
              />
            </div>
            <div className="flex shrink-0 items-center gap-3 px-4 py-2 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-center">
                <p className="text-lg font-bold text-slate-900 leading-none">{totalQuestions}</p>
                <p className="text-xs text-slate-500 mt-0.5">Questions</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Filter className="w-5 h-5 text-slate-400 shrink-0" />
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setSubjectFilter('all');
                }}
                className={filterSelectClass}
              >
                <option value="all">All Categories</option>
                {QUESTION_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className={filterSelectClass}
              >
                <option value="all">All Subjects</option>
                {categoryFilter === 'all'
                  ? QUESTION_CATEGORIES.map((cat) => (
                      <optgroup key={cat.id} label={cat.label}>
                        {SUBJECTS_BY_CATEGORY[cat.id].map((subject) => (
                          <option key={`${cat.id}-${subject}`} value={subject}>
                            {subject}
                          </option>
                        ))}
                      </optgroup>
                    ))
                  : SUBJECTS_BY_CATEGORY[categoryFilter as QuestionCategoryId].map((subject) => (
                      <option key={subject} value={subject}>
                        {subject}
                      </option>
                    ))}
              </select>
            </div>
          </div>
          {(searchTerm || subjectFilter !== 'all' || categoryFilter !== 'all') && (
            <p className="text-sm text-slate-500">
              Showing {filteredQuestions.length} question{filteredQuestions.length === 1 ? '' : 's'}
              {categoryFilter !== 'all' && ` in ${CATEGORY_LABELS[categoryFilter as QuestionCategoryId]}`}
              {subjectFilter !== 'all' && ` · ${subjectFilter}`}
            </p>
          )}
        </div>

        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-slate-600">Loading questions...</p>
            </div>
          ) : filteredQuestions.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
              <p className="text-slate-600">No questions found</p>
            </div>
          ) : (
            filteredQuestions.map((question) => (
              <div key={question.id} className="bg-white rounded-xl p-6 border border-slate-200">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3 flex-wrap">
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                        {CATEGORY_LABELS[question.category]}
                      </span>
                      <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm">
                        {question.subcategory}
                      </span>
                    </div>
                    <p className="font-medium text-slate-900 mb-3">{question.question}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                      {question.options.map((option, index) => (
                        <div
                          key={index}
                          className={`px-3 py-2 rounded ${
                            index === question.correctAnswer
                              ? 'bg-emerald-50 border border-emerald-200 text-emerald-700 font-medium'
                              : 'bg-slate-50 text-slate-600'
                          }`}
                        >
                          {option}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEdit(question)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                      title="Edit"
                    >
                      <Pencil className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(question.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      title="Delete"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <QuestionEditPanel
        open={panelOpen}
        onOpenChange={setPanelOpen}
        editingQuestion={editingQuestion}
        onSaved={loadQuestions}
      />
    </div>
  );
}
