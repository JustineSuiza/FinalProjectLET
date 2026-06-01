import { useEffect, useMemo, useRef, useState } from 'react';
import { dbOperations, Question } from '../../../lib/db';
import {
  QUESTION_CATEGORIES,
  CATEGORY_LABELS,
  SUBJECTS_BY_CATEGORY,
  type QuestionCategoryId,
} from '../../../lib/subjects';
import { Plus, Pencil, Trash2, Search, Filter, UploadCloud } from 'lucide-react';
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
  const [bulkPreview, setBulkPreview] = useState<Question[]>([]);
  const [bulkErrors, setBulkErrors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  const resetBulkUpload = () => {
    setBulkPreview([]);
    setBulkErrors([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const [previewOpen, setPreviewOpen] = useState(false);
  const [expandedPreviewIds, setExpandedPreviewIds] = useState<string[]>([]);

  const toggleExpand = (id: string) => {
    setExpandedPreviewIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const normalizeHeaders = (headers: string[]) =>
    headers.map((header) => header.trim().toLowerCase());

  const parseCorrectAnswer = (value: string) => {
    const normalized = value.trim().toLowerCase();
    const numeric = Number(normalized);
    if (!Number.isNaN(numeric) && numeric >= 1 && numeric <= 4) {
      return numeric - 1;
    }
    const letterMap: Record<string, number> = { a: 0, b: 1, c: 2, d: 3 };
    return letterMap[normalized] ?? 0;
  };

  const parseRows = (rows: string[][]) => {
    if (rows.length < 2) {
      throw new Error('File must include a header row plus at least one data row.');
    }

    const headerRow = normalizeHeaders(rows[0]);
    const requiredHeaders = [
      'category',
      'subcategory',
      'question',
      'option1',
      'option2',
      'option3',
      'option4',
      'correctanswer',
    ];

    const missing = requiredHeaders.filter((header) => !headerRow.includes(header));
    if (missing.length) {
      throw new Error(`Missing required columns: ${missing.join(', ')}`);
    }

    const now = Date.now();
    return rows.slice(1).reduce<Question[]>((result, row, rowIndex) => {
      if (row.every((cell) => cell.trim() === '')) return result;

      const rowData: Record<string, string> = {};
      row.forEach((value, index) => {
        rowData[headerRow[index]] = value?.toString() ?? '';
      });

      const category = rowData.category.trim();
      const subcategory = rowData.subcategory.trim();
      const question = rowData.question.trim();
      const options = [
        rowData.option1?.trim() ?? '',
        rowData.option2?.trim() ?? '',
        rowData.option3?.trim() ?? '',
        rowData.option4?.trim() ?? '',
      ];
      const correctAnswer = parseCorrectAnswer(rowData.correctanswer || '1');
      const image = rowData.image?.trim() || undefined;

      if (!question || options.some((option) => !option)) {
        throw new Error(`Row ${rowIndex + 2} is missing required fields or options.`);
      }

      result.push({
        id: `q-bulk-${now}-${rowIndex}`,
        category: category as Question['category'],
        subcategory,
        question,
        options,
        correctAnswer,
        image,
        explanation: rowData.explanation?.trim() || '',
        difficulty: 'medium',
        createdAt: now,
        updatedAt: now,
      });

      return result;
    }, []);
  };

  const parseCsvFile = async (file: File) => {
    const text = await file.text();
    const rows = text
      .split(/\r?\n/) 
      .map((line) =>
        line
          .replace(/\s*"\s*$/g, '"')
          .split(/,(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)/)
          .map((cell) => cell.trim().replace(/^"|"$/g, '')),
      )
      .filter((row) => row.length > 0);
    return parseRows(rows);
  };

  const parseExcelFile = async (file: File) => {
    const arrayBuffer = await file.arrayBuffer();
    const XLSX = await import('xlsx');
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows: string[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false });
    return parseRows(rows);
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setBulkErrors([]);
      let parsed: Question[] = [];
      const lowerName = file.name.toLowerCase();
      if (lowerName.endsWith('.csv')) {
        parsed = await parseCsvFile(file);
      } else if (lowerName.endsWith('.xlsx')) {
        parsed = await parseExcelFile(file);
      } else {
        throw new Error('Only .csv and .xlsx files are supported.');
      }

      setBulkPreview(parsed);
    } catch (error) {
      setBulkPreview([]);
      setBulkErrors([error instanceof Error ? error.message : 'Failed to parse file.']);
    }
  };

  const importBulkQuestions = async () => {
    if (bulkPreview.length === 0) return;

    for (const question of bulkPreview) {
      await dbOperations.addQuestion(question);
    }
    resetBulkUpload();
    loadQuestions();
  };

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Question Manager</h1>
            <p className="text-slate-600 mt-2">Create and manage quiz questions</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={openAddPanel}
              className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all"
            >
              <Plus className="w-5 h-5" />
              Add Question
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-all"
            >
              <UploadCloud className="w-5 h-5" />
              Bulk Upload
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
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

        {bulkPreview.length > 0 || bulkErrors.length > 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Bulk upload preview</h2>
                <p className="text-sm text-slate-500 mt-1">
                  Review imported questions before adding them to the bank. Supported file types: .csv, .xlsx.
                </p>
              </div>
              {bulkPreview.length > 0 && (
                <button
                  type="button"
                  onClick={resetBulkUpload}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  Cancel upload
                </button>
              )}
            </div>
            {bulkErrors.length > 0 && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-4 mb-4 text-sm text-red-700">
                <p className="font-medium mb-2">Upload errors</p>
                <ul className="list-disc pl-5 space-y-1">
                  {bulkErrors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            )}
            {bulkPreview.length > 0 && (
              <>
                <div className="grid gap-3 mb-4">
                  {bulkPreview.slice(0, 3).map((question) => (
                    <div key={question.id} className="rounded-lg border border-slate-200 p-4 bg-slate-50">
                      <div className="font-semibold text-slate-900 mb-1">{question.question}</div>
                      <div className="text-sm text-slate-600">{question.category} · {question.subcategory}</div>
                    </div>
                  ))}
                  {bulkPreview.length > 3 && (
                    <div className="text-sm text-slate-500 flex items-center gap-2">
                      <span>And {bulkPreview.length - 3} more questions in preview.</span>
                      <button
                        type="button"
                        onClick={() => setPreviewOpen(true)}
                        className="inline-flex items-center gap-2 text-sm text-emerald-600 hover:underline"
                      >
                        View all
                      </button>
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={importBulkQuestions}
                    className="px-5 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all"
                  >
                    Import {bulkPreview.length} questions
                  </button>
                  <button
                    type="button"
                    onClick={resetBulkUpload}
                    className="px-5 py-3 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        ) : null}

        {previewOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center p-6">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setPreviewOpen(false)}
            />
            <div className="relative max-w-3xl w-full bg-white rounded-xl border border-slate-200 shadow-lg overflow-y-auto max-h-[80vh]">
              <div className="flex items-center justify-between p-4 border-b border-slate-100">
                <h3 className="text-lg font-semibold">Bulk Preview ({bulkPreview.length})</h3>
                <div className="flex items-center gap-2">
                  <button
                    className="px-3 py-1 rounded-md text-sm border border-slate-200 hover:bg-slate-50"
                    onClick={() => setPreviewOpen(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
              <div className="p-4 space-y-3">
                {bulkPreview.map((q) => (
                  <div key={q.id} className="rounded-lg border border-slate-200 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="text-sm text-slate-500 mb-1">{q.category} · {q.subcategory}</div>
                        <div className="font-medium text-slate-900">{q.question}</div>
                        {q.image && (
                          <img src={q.image} alt="preview" className="mt-2 w-full max-w-sm rounded-md border" />
                        )}
                        {expandedPreviewIds.includes(q.id) && (
                          <div className="mt-2 text-sm text-slate-700">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-1">
                              {q.options.map((opt, i) => (
                                <div
                                  key={i}
                                  className={`px-3 py-2 rounded ${i === q.correctAnswer ? 'bg-emerald-50 border border-emerald-200 text-emerald-700 font-medium' : 'bg-slate-50 text-slate-600'}`}
                                >
                                  {opt}
                                </div>
                              ))}
                            </div>
                            {q.explanation && <div className="mt-2 text-xs text-slate-500">{q.explanation}</div>}
                          </div>
                        )}
                      </div>
                      <div className="shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleExpand(q.id)}
                          className="px-3 py-1 text-sm rounded-md border border-slate-200 hover:bg-slate-50"
                        >
                          {expandedPreviewIds.includes(q.id) ? 'Collapse' : 'Expand'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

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
                    {question.image && (
                      <img
                        src={question.image}
                        alt="Question media"
                        className="mb-3 w-full max-w-md rounded-xl border border-slate-200"
                      />
                    )}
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
