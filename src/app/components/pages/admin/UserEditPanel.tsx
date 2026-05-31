import { useEffect, useState } from 'react';
import { dbOperations, Account, UserRole } from '../../../lib/db';
import { useAuth } from '../../../lib/auth';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../ui/dialog';

const MANAGEABLE_ROLES: UserRole[] = ['student', 'teacher'];

const roleLabels: Record<UserRole, string> = {
  'super-admin': 'Super Admin',
  student: 'Student',
  teacher: 'Teacher',
};

type UserEditPanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingAccount: Account | null;
  onSaved: () => void;
};

const emptyForm = {
  name: '',
  email: '',
  password: '',
  role: 'student' as UserRole,
  active: true,
};

export function UserEditPanel({ open, onOpenChange, editingAccount, onSaved }: UserEditPanelProps) {
  const { user: currentUser } = useAuth();
  const isNew = !editingAccount;
  const [error, setError] = useState('');
  const [formData, setFormData] = useState(emptyForm);

  const isOwnSuperAdmin =
    editingAccount?.role === 'super-admin' && editingAccount.id === currentUser?.id;

  useEffect(() => {
    if (!open) return;

    setError('');
    if (editingAccount) {
      setFormData({
        name: editingAccount.name,
        email: editingAccount.email,
        password: '',
        role: editingAccount.role,
        active: editingAccount.active,
      });
    } else {
      setFormData(emptyForm);
    }
  }, [open, editingAccount]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const email = formData.email.trim().toLowerCase();

    if (editingAccount) {
      const existing = await dbOperations.getAccountByEmail(email);
      if (existing && existing.id !== editingAccount.id) {
        setError('An account with this email already exists.');
        return;
      }
    } else {
      const existing = await dbOperations.getAccountByEmail(email);
      if (existing) {
        setError('An account with this email already exists.');
        return;
      }
    }

    const role = isOwnSuperAdmin ? 'super-admin' : formData.role;

    const accountData: Account = {
      id: editingAccount?.id || `acc-${Date.now()}`,
      name: formData.name.trim(),
      email,
      password: formData.password || editingAccount?.password || '',
      role,
      active: formData.active,
      createdAt: editingAccount?.createdAt || Date.now(),
      updatedAt: Date.now(),
    };

    if (!accountData.password) {
      setError('Password is required.');
      return;
    }

    try {
      if (editingAccount) {
        await dbOperations.updateAccount(accountData);
      } else {
        await dbOperations.addAccount(accountData);
      }
      onOpenChange(false);
      onSaved();
    } catch {
      setError('Failed to save user. Email may already be in use.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isNew ? 'Add User' : 'Edit User'}</DialogTitle>
          <DialogDescription>
            {isNew
              ? 'Create a student or teacher account.'
              : isOwnSuperAdmin
                ? 'Update your super admin profile.'
                : `Update ${editingAccount?.name}'s account.`}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Juan Dela Cruz"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="user@example.com"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Password {!isNew && '(leave blank to keep)'}
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder={isNew ? 'Enter password' : '••••••••'}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-sm"
              required={isNew}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Role</label>
            {isOwnSuperAdmin ? (
              <input
                type="text"
                value={roleLabels['super-admin']}
                readOnly
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-sm"
              />
            ) : (
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-sm"
                required
              >
                {MANAGEABLE_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {roleLabels[role]}
                  </option>
                ))}
              </select>
            )}
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.active}
              onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded"
            />
            <span className="text-sm text-slate-700">
              Allow login (uncheck to disable account; usage status updates automatically)
            </span>
          </label>

          {error && <p className="text-sm text-red-600">{error}</p>}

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
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
            >
              {isNew ? 'Add User' : 'Save'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
