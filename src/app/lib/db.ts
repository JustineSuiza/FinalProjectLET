import { openDB, DBSchema, IDBPDatabase } from 'idb';
import {
  fetchAccountsFromServer,
  pushAccountToServer,
  deleteAccountFromServer,
} from './accountSync';
import {
  fetchQuizAttemptsFromServer,
  pushQuizAttemptToServer,
} from './quizAttemptSync';

async function mergeQuizAttemptsIntoLocal(attempts: QuizAttempt[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('quizAttempts', 'readwrite');
  for (const attempt of attempts) {
    await tx.store.put(attempt);
  }
  await tx.done;
}

async function syncAccountsFromServer(): Promise<boolean> {
  const remote = await fetchAccountsFromServer();
  if (!remote) return false;

  const db = await getDB();
  const tx = db.transaction('accounts', 'readwrite');
  for (const account of remote) {
    await tx.store.put({ ...account, email: account.email.toLowerCase() });
  }
  await tx.done;
  return true;
}

async function syncQuizAttemptsFromServer(): Promise<boolean> {
  const remote = await fetchQuizAttemptsFromServer();
  if (!remote) return false;
  await mergeQuizAttemptsIntoLocal(remote);
  return true;
}

function sortAttempts(attempts: QuizAttempt[]) {
  return [...attempts].sort((a, b) => b.completedAt - a.completedAt);
}

export type UserRole = 'student' | 'teacher' | 'super-admin';

export interface Account {
  id: string;
  email: string;
  name: string;
  password: string;
  role: UserRole;
  active: boolean;
  /** Updated automatically when the user logs in or uses the app. */
  lastActiveAt?: number;
  createdAt: number;
  updatedAt: number;
}

// Database schema
interface LETReviewDB extends DBSchema {
  questions: {
    key: string;
    value: Question;
    indexes: { 'by-category': string };
  };
  quizAttempts: {
    key: string;
    value: QuizAttempt;
    indexes: { 'by-date': number; 'by-category': string };
  };
  userProgress: {
    key: string;
    value: UserProgress;
  };
  settings: {
    key: string;
    value: any;
  };
  accounts: {
    key: string;
    value: Account;
    indexes: { 'by-email': string };
  };
}

export interface Question {
  id: string;
  category: 'general-education' | 'professional-education' | 'major-specialization';
  subcategory: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  image?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  createdAt: number;
  updatedAt: number;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  category: string;
  questions: {
    questionId: string;
    selectedAnswer: number;
    isCorrect: boolean;
    timeSpent: number;
  }[];
  score: number;
  totalQuestions: number;
  mode: 'practice' | 'timed';
  duration?: number;
  completedAt: number;
}

export interface UserProgress {
  userId: string;
  categoryStats: {
    [category: string]: {
      totalAttempts: number;
      averageScore: number;
      bestScore: number;
      totalQuestions: number;
      correctAnswers: number;
      lastAttemptDate: number;
    };
  };
  badges: string[];
  dailyStreak: number;
  lastActiveDate: number;
  totalStudyTime: number;
}

let dbInstance: IDBPDatabase<LETReviewDB> | null = null;

export async function getDB() {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<LETReviewDB>('let-review-db', 2, {
    upgrade(db, oldVersion) {
      if (oldVersion < 1) {
        const questionStore = db.createObjectStore('questions', { keyPath: 'id' });
        questionStore.createIndex('by-category', 'category');

        const attemptStore = db.createObjectStore('quizAttempts', { keyPath: 'id' });
        attemptStore.createIndex('by-date', 'completedAt');
        attemptStore.createIndex('by-category', 'category');

        db.createObjectStore('userProgress', { keyPath: 'userId' });
        db.createObjectStore('settings', { keyPath: 'key' });
      }

      if (oldVersion < 2) {
        const accountStore = db.createObjectStore('accounts', { keyPath: 'id' });
        accountStore.createIndex('by-email', 'email', { unique: true });
      }
    },
  });

  await initializeMockData(dbInstance);
  await initializeAccounts(dbInstance);

  return dbInstance;
}

// Mock data initialization
async function initializeMockData(db: IDBPDatabase<LETReviewDB>) {
  const count = await db.count('questions');
  if (count > 0) return; // Already initialized

  const mockQuestions: Question[] = [
    // General Education
    {
      id: 'q1',
      category: 'general-education',
      subcategory: 'English',
      question: 'Which of the following is a synonym for "ubiquitous"?',
      options: ['Rare', 'Omnipresent', 'Scarce', 'Limited'],
      correctAnswer: 1,
      explanation: 'Ubiquitous means present, appearing, or found everywhere; omnipresent.',
      difficulty: 'medium',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'q2',
      category: 'general-education',
      subcategory: 'Mathematics',
      question: 'What is the value of x in the equation 2x + 5 = 15?',
      options: ['3', '5', '7', '10'],
      correctAnswer: 1,
      explanation: '2x + 5 = 15, therefore 2x = 10, so x = 5.',
      difficulty: 'easy',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'q3',
      category: 'general-education',
      subcategory: 'Science',
      question: 'What is the powerhouse of the cell?',
      options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi apparatus'],
      correctAnswer: 1,
      explanation: 'Mitochondria are known as the powerhouse of the cell because they generate ATP.',
      difficulty: 'easy',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'q4',
      category: 'general-education',
      subcategory: 'Filipino',
      question: 'Sino ang itinuturing na "Ama ng Wikang Pambansa"?',
      options: ['Jose Rizal', 'Manuel L. Quezon', 'Andres Bonifacio', 'Emilio Aguinaldo'],
      correctAnswer: 1,
      explanation: 'Si Manuel L. Quezon ang itinuturing na Ama ng Wikang Pambansa.',
      difficulty: 'medium',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'q5',
      category: 'general-education',
      subcategory: 'Social Studies',
      question: 'When did the Philippines gain independence from the United States?',
      options: ['June 12, 1898', 'July 4, 1946', 'June 12, 1946', 'July 4, 1898'],
      correctAnswer: 1,
      explanation: 'The Philippines gained independence from the United States on July 4, 1946.',
      difficulty: 'medium',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },

    // Professional Education
    {
      id: 'q6',
      category: 'professional-education',
      subcategory: 'Educational Psychology',
      question: 'According to Piaget, at what stage do children develop abstract thinking?',
      options: ['Sensorimotor', 'Preoperational', 'Concrete Operational', 'Formal Operational'],
      correctAnswer: 3,
      explanation: 'The Formal Operational stage (11+ years) is when abstract thinking develops.',
      difficulty: 'medium',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'q7',
      category: 'professional-education',
      subcategory: 'Teaching Methods',
      question: 'Which teaching strategy promotes student-centered learning?',
      options: ['Lecture method', 'Discovery learning', 'Rote memorization', 'Direct instruction'],
      correctAnswer: 1,
      explanation: 'Discovery learning is a student-centered approach where learners construct knowledge.',
      difficulty: 'easy',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'q8',
      category: 'professional-education',
      subcategory: 'Curriculum Development',
      question: 'What is the first step in curriculum development?',
      options: ['Implementation', 'Needs assessment', 'Evaluation', 'Design'],
      correctAnswer: 1,
      explanation: 'Needs assessment identifies what learners need to know and be able to do.',
      difficulty: 'medium',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'q9',
      category: 'professional-education',
      subcategory: 'Assessment',
      question: 'Which assessment is conducted during the learning process?',
      options: ['Summative', 'Formative', 'Diagnostic', 'Placement'],
      correctAnswer: 1,
      explanation: 'Formative assessment occurs during instruction to monitor learning progress.',
      difficulty: 'easy',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'q10',
      category: 'professional-education',
      subcategory: 'Classroom Management',
      question: 'What is the primary goal of classroom management?',
      options: ['Discipline students', 'Create a conducive learning environment', 'Enforce rules', 'Maintain silence'],
      correctAnswer: 1,
      explanation: 'The primary goal is to create an environment that supports learning.',
      difficulty: 'easy',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },

    // Major/Specialization
    {
      id: 'q11',
      category: 'major-specialization',
      subcategory: 'Secondary Education',
      question: 'Which theory emphasizes learning through observation and imitation?',
      options: ['Behaviorism', 'Constructivism', 'Social Learning Theory', 'Cognitivism'],
      correctAnswer: 2,
      explanation: 'Social Learning Theory by Albert Bandura emphasizes observational learning.',
      difficulty: 'medium',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'q12',
      category: 'major-specialization',
      subcategory: 'Elementary Education',
      question: 'What is the recommended teacher-student ratio for elementary education?',
      options: ['1:20', '1:30', '1:40', '1:50'],
      correctAnswer: 2,
      explanation: 'The DepEd recommends a 1:40 ratio for elementary classrooms.',
      difficulty: 'hard',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'q13',
      category: 'major-specialization',
      subcategory: 'Values Education',
      question: 'Which of the following is a core Filipino value?',
      options: ['Individualism', 'Bayanihan', 'Competition', 'Independence'],
      correctAnswer: 1,
      explanation: 'Bayanihan represents the Filipino spirit of communal unity and cooperation.',
      difficulty: 'easy',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'q14',
      category: 'major-specialization',
      subcategory: 'Special Education',
      question: 'What does IEP stand for in special education?',
      options: ['Individual Education Plan', 'Inclusive Education Program', 'Integrated Educational Process', 'Initial Evaluation Protocol'],
      correctAnswer: 0,
      explanation: 'IEP stands for Individual Education Plan, a customized learning plan for students with disabilities.',
      difficulty: 'medium',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
    {
      id: 'q15',
      category: 'major-specialization',
      subcategory: 'Educational Technology',
      question: 'What does TPACK stand for?',
      options: ['Technology Pedagogical And Content Knowledge', 'Teaching Practice And Curriculum Knowledge', 'Technology Planning And Content Knowledge', 'Teaching Pedagogy And Classroom Knowledge'],
      correctAnswer: 0,
      explanation: 'TPACK is the framework for integrating technology, pedagogy, and content knowledge.',
      difficulty: 'hard',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
  ];

  // Add questions to database
  const tx = db.transaction('questions', 'readwrite');
  for (const question of mockQuestions) {
    await tx.store.add(question);
  }
  await tx.done;
}

async function initializeAccounts(db: IDBPDatabase<LETReviewDB>) {
  const count = await db.count('accounts');
  if (count > 0) return;

  const now = Date.now();
  const seedAccounts: Account[] = [
    {
      id: 'acc-superadmin',
      email: 'superadmin@demo.com',
      name: 'Super Admin',
      password: 'admin123',
      role: 'super-admin',
      active: true,
      lastActiveAt: now,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'acc-teacher',
      email: 'teacher@demo.com',
      name: 'Demo Teacher',
      password: 'teacher123',
      role: 'teacher',
      active: true,
      lastActiveAt: now - 2 * 60 * 60 * 1000,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'acc-student',
      email: 'student@demo.com',
      name: 'Demo Student',
      password: 'student123',
      role: 'student',
      active: true,
      lastActiveAt: now - 24 * 60 * 60 * 1000,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const tx = db.transaction('accounts', 'readwrite');
  for (const account of seedAccounts) {
    await tx.store.add(account);
  }
  await tx.done;
}

// Database operations
export const dbOperations = {
  // Questions
  async getAllQuestions(): Promise<Question[]> {
    const db = await getDB();
    return db.getAll('questions');
  },

  async getQuestionsByCategory(category: string): Promise<Question[]> {
    const db = await getDB();
    return db.getAllFromIndex('questions', 'by-category', category);
  },

  async getRandomQuestions(category: string, count: number): Promise<Question[]> {
    const questions = await this.getQuestionsByCategory(category);
    const shuffled = [...questions].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  },

  async addQuestion(question: Question): Promise<void> {
    const db = await getDB();
    await db.add('questions', question);
  },

  async updateQuestion(question: Question): Promise<void> {
    const db = await getDB();
    await db.put('questions', question);
  },

  async deleteQuestion(id: string): Promise<void> {
    const db = await getDB();
    await db.delete('questions', id);
  },

  // Quiz attempts
  async syncQuizAttempts(): Promise<boolean> {
    return syncQuizAttemptsFromServer();
  },

  async uploadLocalQuizAttempts(userId?: string): Promise<void> {
    const db = await getDB();
    let local = await db.getAll('quizAttempts');
    if (userId) {
      local = local.filter((a) => a.userId === userId);
    }
    for (const attempt of local) {
      await pushQuizAttemptToServer(attempt);
    }
  },

  async saveQuizAttempt(attempt: QuizAttempt): Promise<void> {
    const db = await getDB();
    await db.put('quizAttempts', attempt);

    await pushQuizAttemptToServer(attempt);

    await this.updateUserProgress(attempt);
  },

  /** Prefer server data so teachers see mobile student scores. */
  async getStudentQuizAttempts(userId: string): Promise<QuizAttempt[]> {
    const remote = await fetchQuizAttemptsFromServer(userId);
    if (remote !== null) {
      await mergeQuizAttemptsIntoLocal(remote);
      return sortAttempts(remote);
    }
    await syncQuizAttemptsFromServer();
    const db = await getDB();
    const allAttempts = await db.getAll('quizAttempts');
    return sortAttempts(allAttempts.filter((a) => a.userId === userId));
  },

  async getQuizAttempts(userId: string): Promise<QuizAttempt[]> {
    return this.getStudentQuizAttempts(userId);
  },

  async getAllQuizAttempts(): Promise<QuizAttempt[]> {
    const remote = await fetchQuizAttemptsFromServer();
    if (remote !== null) {
      await mergeQuizAttemptsIntoLocal(remote);
      return remote;
    }
    await syncQuizAttemptsFromServer();
    const db = await getDB();
    return db.getAll('quizAttempts');
  },

  async getQuizAttemptsByCategory(userId: string, category: string): Promise<QuizAttempt[]> {
    const db = await getDB();
    const attempts = await db.getAllFromIndex('quizAttempts', 'by-category', category);
    return attempts.filter(a => a.userId === userId);
  },

  // User progress
  async getUserProgress(userId: string): Promise<UserProgress | undefined> {
    const db = await getDB();
    return db.get('userProgress', userId);
  },

  async updateUserProgress(attempt: QuizAttempt): Promise<void> {
    const db = await getDB();
    let progress = await db.get('userProgress', attempt.userId);

    if (!progress) {
      progress = {
        userId: attempt.userId,
        categoryStats: {},
        badges: [],
        dailyStreak: 1,
        lastActiveDate: Date.now(),
        totalStudyTime: 0,
      };
    }

    // Update category stats
    const category = attempt.category;
    if (!progress.categoryStats[category]) {
      progress.categoryStats[category] = {
        totalAttempts: 0,
        averageScore: 0,
        bestScore: 0,
        totalQuestions: 0,
        correctAnswers: 0,
        lastAttemptDate: 0,
      };
    }

    const stats = progress.categoryStats[category];
    stats.totalAttempts += 1;
    stats.totalQuestions += attempt.totalQuestions;
    stats.correctAnswers += attempt.questions.filter(q => q.isCorrect).length;
    stats.averageScore = (stats.correctAnswers / stats.totalQuestions) * 100;
    stats.bestScore = Math.max(stats.bestScore, attempt.score);
    stats.lastAttemptDate = attempt.completedAt;

    // Update streak
    const lastDate = new Date(progress.lastActiveDate);
    const today = new Date();
    const daysDiff = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

    if (daysDiff === 1) {
      progress.dailyStreak += 1;
    } else if (daysDiff > 1) {
      progress.dailyStreak = 1;
    }

    progress.lastActiveDate = Date.now();

    // Calculate total study time
    const attemptDuration = attempt.questions.reduce((sum, q) => sum + q.timeSpent, 0);
    progress.totalStudyTime += attemptDuration;

    // Award badges
    await this.checkAndAwardBadges(progress);

    await db.put('userProgress', progress);
  },

  async checkAndAwardBadges(progress: UserProgress): Promise<void> {
    const badges = new Set(progress.badges);

    // Category mastery badges
    Object.entries(progress.categoryStats).forEach(([category, stats]) => {
      if (stats.averageScore >= 90) {
        badges.add(`${category}-master`);
      }
      if (stats.totalAttempts >= 10) {
        badges.add(`${category}-dedicated`);
      }
    });

    // Streak badges
    if (progress.dailyStreak >= 7) badges.add('week-warrior');
    if (progress.dailyStreak >= 30) badges.add('month-master');

    // Total attempts badges
    const totalAttempts = Object.values(progress.categoryStats).reduce((sum, stat) => sum + stat.totalAttempts, 0);
    if (totalAttempts >= 50) badges.add('quiz-enthusiast');
    if (totalAttempts >= 100) badges.add('quiz-legend');

    progress.badges = Array.from(badges);
  },

  // Settings
  async getSetting(key: string): Promise<any> {
    const db = await getDB();
    const setting = await db.get('settings', key);
    return setting?.value;
  },

  async setSetting(key: string, value: any): Promise<void> {
    const db = await getDB();
    await db.put('settings', { key, value });
  },

  // Accounts (super admin user management)
  async syncAccounts(): Promise<boolean> {
    return syncAccountsFromServer();
  },

  async getAllAccounts(): Promise<Account[]> {
    await syncAccountsFromServer();
    const db = await getDB();
    return db.getAll('accounts');
  },

  async getAccountById(id: string): Promise<Account | undefined> {
    const db = await getDB();
    return db.get('accounts', id);
  },

  async getAccountByEmail(email: string): Promise<Account | undefined> {
    const db = await getDB();
    return db.getFromIndex('accounts', 'by-email', email.toLowerCase());
  },

  async authenticateAccount(email: string, password: string): Promise<Account | null> {
    await syncAccountsFromServer();
    const account = await this.getAccountByEmail(email);
    if (!account || !account.active || account.password !== password) {
      return null;
    }
    await this.recordAccountActivity(account.id);
    return (await this.getAccountById(account.id)) ?? account;
  },

  async recordAccountActivity(id: string): Promise<void> {
    const db = await getDB();
    const account = await db.get('accounts', id);
    if (!account || !account.active) return;

    const now = Date.now();
    const updated: Account = {
      ...account,
      lastActiveAt: now,
      active: true,
      updatedAt: now,
    };
    await db.put('accounts', updated);
    void pushAccountToServer(updated, 'PUT');
  },

  async addAccount(account: Account): Promise<Account> {
    const normalized = { ...account, email: account.email.toLowerCase() };
    const result = await pushAccountToServer(normalized, 'POST');
    if (!result.ok) {
      throw new Error(result.error);
    }
    const db = await getDB();
    const saved = { ...result.account, email: result.account.email.toLowerCase() };
    await db.put('accounts', saved);
    return saved;
  },

  async updateAccount(account: Account): Promise<void> {
    const normalized = { ...account, email: account.email.toLowerCase(), updatedAt: Date.now() };
    const result = await pushAccountToServer(normalized, 'PUT');
    if (!result.ok) {
      throw new Error(result.error);
    }
    const db = await getDB();
    await db.put('accounts', normalized);
  },

  async deleteAccount(id: string): Promise<void> {
    const deleted = await deleteAccountFromServer(id);
    if (!deleted) {
      throw new Error('Failed to delete account from server.');
    }
    const db = await getDB();
    await db.delete('accounts', id);
  },
};
