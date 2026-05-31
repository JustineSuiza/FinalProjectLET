/** Standard LET categories and subjects — teachers must pick from these lists. */

export const QUESTION_CATEGORIES = [
  { id: 'general-education', label: 'General Education' },
  { id: 'professional-education', label: 'Professional Education' },
  { id: 'major-specialization', label: 'Major/Specialization' },
] as const;

export type QuestionCategoryId = (typeof QUESTION_CATEGORIES)[number]['id'];

export const SUBJECTS_BY_CATEGORY: Record<QuestionCategoryId, readonly string[]> = {
  'general-education': [
    'English',
    'Mathematics',
    'Science',
    'Filipino',
    'Social Studies',
  ],
  'professional-education': [
    'Educational Psychology',
    'Teaching Methods',
    'Curriculum Development',
    'Assessment',
    'Classroom Management',
  ],
  'major-specialization': [
    'Secondary Education',
    'Elementary Education',
    'Values Education',
    'Special Education',
    'Educational Technology',
  ],
};

export const CATEGORY_LABELS: Record<QuestionCategoryId, string> = Object.fromEntries(
  QUESTION_CATEGORIES.map((c) => [c.id, c.label]),
) as Record<QuestionCategoryId, string>;

export function getSubjectsForCategory(category: QuestionCategoryId): readonly string[] {
  return SUBJECTS_BY_CATEGORY[category];
}

export function getDefaultSubject(category: QuestionCategoryId): string {
  return SUBJECTS_BY_CATEGORY[category][0];
}
