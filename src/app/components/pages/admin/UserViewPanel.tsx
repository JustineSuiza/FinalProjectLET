import { Account, UserRole } from '../../../lib/db';
import { formatLastActive } from '../../../lib/accountActivity';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../ui/dialog';
import { UserStatusBadge } from './UserStatusBadge';

const roleLabels: Record<UserRole, string> = {
  'super-admin': 'Super Admin',
  student: 'Student',
  teacher: 'Teacher',
};

type UserViewPanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  account: Account | null;
};

function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function UserViewPanel({ open, onOpenChange, account }: UserViewPanelProps) {
  if (!account) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>User Details</DialogTitle>
          <DialogDescription>Account information for {account.name}</DialogDescription>
        </DialogHeader>

        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
            <dt className="text-slate-500">Name</dt>
            <dd className="font-medium text-slate-900 text-right">{account.name}</dd>
          </div>
          <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
            <dt className="text-slate-500">Email</dt>
            <dd className="font-medium text-slate-900 text-right break-all">{account.email}</dd>
          </div>
          <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
            <dt className="text-slate-500">Role</dt>
            <dd className="font-medium text-slate-900">{roleLabels[account.role]}</dd>
          </div>
          <div className="flex justify-between items-center gap-4 py-2 border-b border-slate-100">
            <dt className="text-slate-500">Usage status</dt>
            <dd>
              <UserStatusBadge account={account} />
            </dd>
          </div>
          <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
            <dt className="text-slate-500">Last active</dt>
            <dd className="font-medium text-slate-900">{formatLastActive(account.lastActiveAt)}</dd>
          </div>
          <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
            <dt className="text-slate-500">Created</dt>
            <dd className="font-medium text-slate-900">{formatDate(account.createdAt)}</dd>
          </div>
          <div className="flex justify-between gap-4 py-2">
            <dt className="text-slate-500">Last updated</dt>
            <dd className="font-medium text-slate-900">{formatDate(account.updatedAt)}</dd>
          </div>
        </dl>
      </DialogContent>
    </Dialog>
  );
}
