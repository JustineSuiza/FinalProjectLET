import { useEffect, useState } from 'react';
import { dbOperations, Question } from '../../../lib/db';
import {
  QUESTION_CATEGORIES,
  getSubjectsForCategory,
  getDefaultSubject,
  type QuestionCategoryId,
} from '../../../lib/subjects';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../ui/dialog';

type QuestionFormData = {
  category: QuestionCategoryId;
  subcategory: string;
  question: string;
  options: string[];
  correctAnswer: number;
};

type QuestionEditPanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingQuestion: Question | null;
  onSaved: () => void;
};

const emptyForm = (): QuestionFormData => ({
  category: 'general-education',
  subcategory: getDefaultSubject('general-education'),
  question: '',
  options: ['', '', '', ''],
  correctAnswer: 0,
});

export function QuestionEditPanel({
  open,
  onOpenChange,
  editingQuestion,
  onSaved,
}: QuestionEditPanelProps) {
  const isNew = !editingQuestion;
  const [formData, setFormData] = useState<QuestionFormData>(emptyForm);

  useEffect(() => {
    if (!open) return;

    if (editingQuestion) {
      const category = editingQuestion.category as QuestionCategoryId;
      const subjects = getSubjectsForCategory(category);
      const subcategory = subjects.includes(editingQuestion.subcategory)
        ? editingQuestion.subcategory
        : getDefaultSubject(category);

      setFormData({
        category,
        subcategory,
        question: editingQuestion.question,
        options: [...editingQuestion.options],
        correctAnswer: editingQuestion.correctAnswer,
      });
    } else {
      setFormData(emptyForm());
    }
  }, [open, editingQuestion]);

  const subjectOptions = getSubjectsForCategory(formData.category);

  const handleCategoryChange = (category: QuestionCategoryId) => {
    setFormData({
      ...formData,
      category,
      subcategory: getDefaultSubject(category),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const questionData: Question = {
      id: editingQuestion?.id || `q${Date.now()}`,
      ...formData,
      explanation: '',
      difficulty: 'medium',
      createdAt: editingQuestion?.createdAt || Date.now(),
      updatedAt: Date.now(),
    };

    if (editingQuestion) {
      await dbOperations.updateQuestion(questionData);
    } else {
      await dbOperations.addQuestion(questionData);
    }

    onOpenChange(false);
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isNew ? 'Add Question' : 'Edit Question'}</DialogTitle>
          <DialogDescription>
            {isNew
              ? 'Create a new quiz question with category, subject, and options.'
              : 'Update this question.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
              <select
                value={formData.category}
                onChange={(e) => handleCategoryChange(e.target.value as QuestionCategoryId)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none text-sm"
                required
              >
                {QUESTION_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Subject</label>
              <select
                value={formData.subcategory}
                onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none text-sm"
                required
              >
                {subjectOptions.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Question</label>
            <textarea
              value={formData.question}
              onChange={(e) => setFormData({ ...formData, question: e.target.value })}
              placeholder="Enter the question"
              rows={3}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Options</label>
            <div className="space-y-2">
              {formData.options.map((option, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correctAnswer"
                    checked={formData.correctAnswer === index}
                    onChange={() => setFormData({ ...formData, correctAnswer: index })}
                    className="w-4 h-4 text-emerald-600 shrink-0"
                  />
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => {
                      const newOptions = [...formData.options];
                      newOptions[index] = e.target.value;
                      setFormData({ ...formData, options: newOptions });
                    }}
                    placeholder={`Option ${index + 1}`}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none text-sm"
                    required
                  />
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-500 mt-1.5">Select the correct answer with the radio button</p>
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="px-4 py-2 text-sm bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all"
            >
              {isNew ? 'Add Question' : 'Save'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
