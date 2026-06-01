import type { QuizAttempt } from './db';
import { apiUrl } from './apiClient';

export async function fetchQuizAttemptsFromServer(
  userId?: string,
): Promise<QuizAttempt[] | null> {
  try {
    const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
    const res = await fetch(apiUrl(`/quiz-attempts${query}`));
    if (!res.ok) return null;
    return (await res.json()) as QuizAttempt[];
  } catch {
    return null;
  }
}

export async function pushQuizAttemptToServer(
  attempt: QuizAttempt,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await fetch(apiUrl('/quiz-attempts'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(attempt),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return {
        ok: false,
        error: body.error || 'Failed to sync quiz attempt to server.',
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Cannot reach server. Run: npm run dev:all',
    };
  }
}
