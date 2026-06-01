import { useEffect, useState } from 'react';
import { dbOperations, Account, UserRole } from '../../../lib/db';
import { useAuth } from '../../../lib/auth';
import { Plus, MoreVertical, Eye, Pencil, Trash2, Search, Shield, GraduationCap, Users } from 'lucide-react';
import { UserEditPanel } from './UserEditPanel';
import { UserViewPanel } from './UserViewPanel';
import { UserStatusBadge } from './UserStatusBadge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../ui/dropdown-menu';

const roleLabels: Record<UserRole, string> = {
  'super-admin': 'Super Admin',
  student: 'Student',
  teacher: 'Teacher',
};

const roleBadgeClass: Record<UserRole, string> = {
  'super-admin': 'bg-purple-100 text-purple-700',
  student: 'bg-blue-100 text-blue-700',
  teacher: 'bg-emerald-100 text-emerald-700',
};

export function UserManager() {
  const { user: currentUser } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [filteredAccounts, setFilteredAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [panelOpen, setPanelOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [viewingAccount, setViewingAccount] = useState<Account | null>(null);
  const [, setStatusTick] = useState(0);

  useEffect(() => {
    loadAccounts();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setStatusTick((t) => t + 1);
      loadAccounts();
    }, 30_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    filterAccounts();
  }, [accounts, searchTerm, roleFilter]);

  const loadAccounts = async () => {
    await dbOperations.syncAccounts();
    const all = await dbOperations.getAllAccounts();
    setAccounts(all.sort((a, b) => b.createdAt - a.createdAt));
    setIsLoading(false);
  };

  const filterAccounts = () => {
    let filtered = accounts;

    if (roleFilter !== 'all') {
      filtered = filtered.filter((a) => a.role === roleFilter);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (a) =>
          a.name.toLowerCase().includes(term) ||
          a.email.toLowerCase().includes(term),
      );
    }

    setFilteredAccounts(filtered);
  };

  const canEdit = (account: Account) =>
    account.role !== 'super-admin' || account.id === currentUser?.id;

  const openAddPanel = () => {
    setEditingAccount(null);
    setPanelOpen(true);
  };

  const handleView = (account: Account) => {
    setViewingAccount(account);
    setViewOpen(true);
  };

  const handleEdit = (account: Account) => {
    if (!canEdit(account)) return;
    setEditingAccount(account);
    setPanelOpen(true);
  };

  const canDelete = (account: Account) =>
    account.role !== 'super-admin' && account.id !== currentUser?.id;

  const handleDelete = async (account: Account) => {
    if (account.role === 'super-admin') return;
    if (account.id === currentUser?.id) return;
    if (!confirm(`Delete account for ${account.name}?`)) return;
    await dbOperations.deleteAccount(account.id);
    loadAccounts();
  };

  const stats = {
    total: accounts.length,
    students: accounts.filter((a) => a.role === 'student').length,
    teachers: accounts.filter((a) => a.role === 'teacher').length,
  };

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">User Management</h1>
            <p className="text-slate-600 mt-2">
              Add and manage accounts. Active status updates automatically when users log in or use the app.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddPanel}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
          >
            <Plus className="w-5 h-5" />
            Add User
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 border border-slate-200 flex items-center gap-4">
            <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-slate-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
              <p className="text-sm text-slate-600">Total Users</p>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 border border-slate-200 flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stats.students}</p>
              <p className="text-sm text-slate-600">Students</p>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 border border-slate-200 flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stats.teachers}</p>
              <p className="text-sm text-slate-600">Teachers</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name or email..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-4 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
            >
              <option value="all">All Roles</option>
              <option value="student">Students</option>
              <option value="teacher">Teachers</option>
              <option value="super-admin">Super Admins</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-slate-600">Loading users...</p>
            </div>
          ) : filteredAccounts.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
              <p className="text-slate-600">No users found</p>
            </div>
          ) : (
            filteredAccounts.map((account) => (
              <div
                key={account.id}
                className="bg-white rounded-xl p-5 border border-slate-200 flex items-center justify-between gap-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1 flex-wrap">
                    <p className="font-semibold text-slate-900">{account.name}</p>
                    <span className={`px-3 py-0.5 rounded-full text-xs font-medium ${roleBadgeClass[account.role]}`}>
                      {roleLabels[account.role]}
                    </span>
                    <UserStatusBadge account={account} />
                  </div>
                  <p className="text-sm text-slate-600">{account.email}</p>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                      aria-label="Actions"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem onClick={() => handleView(account)}>
                      <Eye className="w-4 h-4" />
                      View
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleEdit(account)}
                      disabled={!canEdit(account)}
                    >
                      <Pencil className="w-4 h-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => handleDelete(account)}
                      disabled={!canDelete(account)}
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))
          )}
        </div>
      </div>

      <UserViewPanel
        open={viewOpen}
        onOpenChange={setViewOpen}
        account={viewingAccount}
      />

      <UserEditPanel
        open={panelOpen}
        onOpenChange={setPanelOpen}
        editingAccount={editingAccount}
        onSaved={loadAccounts}
      />
    </div>
  );
}
