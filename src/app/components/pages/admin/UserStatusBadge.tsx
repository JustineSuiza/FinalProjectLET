import { Account } from '../../../lib/db';
import {
  getAccountUsageStatus,
  usageStatusStyles,
} from '../../../lib/accountActivity';

export function UserStatusBadge({ account }: { account: Account }) {
  const status = getAccountUsageStatus(account);
  const styles = usageStatusStyles[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${styles.badge}`}
    >
      <span className="relative flex h-2 w-2">
        {status === 'online' && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
        )}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${styles.dot}`} />
      </span>
      {styles.label}
    </span>
  );
}
