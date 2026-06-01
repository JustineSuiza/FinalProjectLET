import { useEffect, useState } from 'react';
import { dbOperations, Account } from '../../../lib/db';
import { formatLastActive, getAccountUsageStatus } from '../../../lib/accountActivity';
import { GraduationCap, Search, Users, MoreVertical, Eye, RefreshCcw } from 'lucide-react';
import { UserStatusBadge } from '../admin/UserStatusBadge';
import { StudentQuizPanel } from './StudentQuizPanel';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../ui/dropdown-menu';

export function StudentsEnrolled() {
  const [students, setStudents] = useState<Account[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Account[]>([]);
  const [quizCounts, setQuizCounts] = useState<Record<string, number>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewingStudent, setViewingStudent] = useState<Account | null>(null);

  useEffect(() => {
    loadStudents();
    const interval = setInterval(loadStudents, 15_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    filterStudents();
  }, [students, searchTerm]);

  const loadStudents = async () => {
    await dbOperations.syncAccounts();
    await dbOperations.syncQuizAttempts();
    const [accounts, attempts] = await Promise.all([
      dbOperations.getAllAccounts(),
      dbOperations.getAllQuizAttempts(),
    ]);

    const enrolled = accounts
      .filter((a) => a.role === 'student')
      .sort((a, b) => b.createdAt - a.createdAt);

    const counts: Record<string, number> = {};
    for (const attempt of attempts) {
      counts[attempt.userId] = (counts[attempt.userId] ?? 0) + 1;
    }

    setStudents(enrolled);
    setQuizCounts(counts);
    setIsLoading(false);
  };

  const filterStudents = () => {
    if (!searchTerm) {
      setFilteredStudents(students);
      return;
    }

    const term = searchTerm.toLowerCase();
    setFilteredStudents(
      students.filter(
        (s) =>
          s.name.toLowerCase().includes(term) ||
          s.email.toLowerCase().includes(term),
      ),
    );
  };

  const activeCount = students.filter((s) => getAccountUsageStatus(s) === 'online').length;

  const handleView = (student: Account) => {
    setViewingStudent(student);
    setViewOpen(true);
  };

  const getInitials = (name = '') =>
    name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

  return (
    <div className="p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Students Enrolled</h1>
            <p className="text-slate-600 mt-2">List of students synced from the mobile app.</p>
          </div>
          <button
            type="button"
            onClick={loadStudents}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCcw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 border border-slate-200 flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{students.length}</p>
              <p className="text-sm text-slate-600">Total Enrolled</p>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 border border-slate-200 flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{activeCount}</p>
              <p className="text-sm text-slate-600">Active Accounts</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none"
            />
          </div>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-slate-600">Loading students...</p>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
              <p className="text-slate-600">No students found</p>
            </div>
          ) : (
            filteredStudents.map((student) => (
              <div
                key={student.id}
                className="bg-white rounded-xl p-5 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-lg transition-shadow"
              >
                <div className="flex-1 min-w-0 flex items-start gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 font-semibold">{getInitials(student.name)}</div>
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1 flex-wrap">
                      <p className="font-semibold text-slate-900 truncate">{student.name}</p>
                      <UserStatusBadge account={student} />
                    </div>
                    <p className="text-sm text-slate-600 truncate">{student.email}</p>
                    <p className="text-xs text-slate-500 mt-1">Last active: {formatLastActive(student.lastActiveAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right mr-2">
                    <p className="text-lg font-bold text-slate-900">{quizCounts[student.id] ?? 0}</p>
                    <p className="text-xs text-slate-500">Quizzes / Mock Exams</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        className="p-2 bg-slate-50 text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                        aria-label="Actions"
                      >
                        <MoreVertical className="w-5 h-5" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem onClick={() => handleView(student)}>
                        <Eye className="w-4 h-4" />
                        View Scores
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))
          )}
        </div>

        <p className="text-xs text-slate-500 mt-6">
          Students register on the mobile app and sync to this list automatically when the account
          server is running (npm run dev:api). Super admins can also add students from User Management.
        </p>
      </div>

      <StudentQuizPanel
        open={viewOpen}
        onOpenChange={setViewOpen}
        student={viewingStudent}
      />
    </div>
  );
}
