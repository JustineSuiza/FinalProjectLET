import { createBrowserRouter, Navigate } from 'react-router';
import { RootLayout } from './components/layouts/RootLayout';
import { StudentLayout } from './components/layouts/StudentLayout';
import { TeacherLayout } from './components/layouts/TeacherLayout';
import { LoginPage } from './components/pages/LoginPage';
import { StudentDashboard } from './components/pages/student/StudentDashboard';
import { QuizCategories } from './components/pages/student/QuizCategories';
import { QuizPage } from './components/pages/student/QuizPage';
import { QuizResult } from './components/pages/student/QuizResult';
import { QuizHistory } from './components/pages/student/QuizHistory';
import { PerformanceInsights } from './components/pages/student/PerformanceInsights';
import { MockExam } from './components/pages/student/MockExam';
import { StudentBadges } from './components/pages/student/StudentBadges';
import { TeacherDashboard } from './components/pages/teacher/TeacherDashboard';
import { QuestionManager } from './components/pages/teacher/QuestionManager';
import { StudentsEnrolled } from './components/pages/teacher/StudentsEnrolled';
import { SuperAdminLayout } from './components/layouts/SuperAdminLayout';
import { UserManager } from './components/pages/admin/UserManager';
import { NotFoundPage } from './components/pages/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: RootLayout,
    children: [
      {
        index: true,
        Component: LoginPage,
      },
      {
        path: 'student',
        Component: StudentLayout,
        children: [
          { index: true, element: <Navigate to="/student/dashboard" replace /> },
          { path: 'dashboard', Component: StudentDashboard },
          { path: 'quiz', Component: QuizCategories },
          { path: 'mock-exam', Component: MockExam },
          { path: 'quiz/random', Component: QuizPage },
          { path: 'quiz/:category', Component: QuizPage },
          { path: 'result/:attemptId', Component: QuizResult },
          { path: 'history', Component: QuizHistory },
          { path: 'performance', Component: PerformanceInsights },
          { path: 'badges', Component: StudentBadges },
        ],
      },
      {
        path: 'teacher',
        Component: TeacherLayout,
        children: [
          { index: true, element: <Navigate to="/teacher/dashboard" replace /> },
          { path: 'dashboard', Component: TeacherDashboard },
          { path: 'questions', Component: QuestionManager },
          { path: 'students', Component: StudentsEnrolled },
        ],
      },
      {
        path: 'admin',
        Component: SuperAdminLayout,
        children: [
          { index: true, element: <Navigate to="/admin/users" replace /> },
          { path: 'users', Component: UserManager },
        ],
      },
      {
        path: '*',
        Component: NotFoundPage,
      },
    ],
  },
]);
