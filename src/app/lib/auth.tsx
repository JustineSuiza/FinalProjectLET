import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { isStudentAppAccess } from './device';
import { dbOperations, type UserRole } from './db';

export type { UserRole };

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, options?: { requireRole?: UserRole }) => Promise<User>;
  registerStudent: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('let-user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!user) return;

    const touch = () => {
      dbOperations.recordAccountActivity(user.id).catch(() => {});
    };

    touch();
    const interval = setInterval(touch, 60_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') touch();
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [user?.id]);

  const login = async (
    email: string,
    password: string,
    options?: { requireRole?: UserRole },
  ): Promise<User> => {
    const account = await dbOperations.authenticateAccount(email, password);

    if (!account) {
      throw new Error('Invalid email or password.');
    }

    if (options?.requireRole && account.role !== options.requireRole) {
      throw new Error(`This account is not registered as a ${options.requireRole}.`);
    }

    if (account.role === 'student' && !isStudentAppAccess()) {
      throw new Error('Student login is only available on the mobile app.');
    }

    if (account.role === 'student' && options?.requireRole !== 'student') {
      throw new Error('Students must use the mobile app to log in.');
    }

    const sessionUser: User = {
      id: account.id,
      email: account.email,
      name: account.name,
      role: account.role,
    };

    setUser(sessionUser);
    localStorage.setItem('let-user', JSON.stringify(sessionUser));
    return sessionUser;
  };

  const registerStudent = async (
    name: string,
    email: string,
    password: string,
  ): Promise<User> => {
    if (!isStudentAppAccess()) {
      throw new Error('Student registration is only available on the mobile app.');
    }

    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      throw new Error('Full name is required.');
    }

    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    await dbOperations.syncAccounts();
    const existing = await dbOperations.getAccountByEmail(normalizedEmail);
    if (existing) {
      throw new Error('An account with this email already exists.');
    }

    const now = Date.now();
    const account = {
      id: `acc-${now}`,
      name: trimmedName,
      email: normalizedEmail,
      password,
      role: 'student' as const,
      active: true,
      lastActiveAt: now,
      createdAt: now,
      updatedAt: now,
    };

    const saved = await dbOperations.addAccount(account);

    const sessionUser: User = {
      id: saved.id,
      email: saved.email,
      name: saved.name,
      role: saved.role,
    };

    setUser(sessionUser);
    localStorage.setItem('let-user', JSON.stringify(sessionUser));
    return sessionUser;
  };

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('let-user');
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, registerStudent, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function getRoleHomePath(role: UserRole): string {
  switch (role) {
    case 'super-admin':
      return '/admin/users';
    case 'teacher':
      return '/teacher/dashboard';
    case 'student':
      return '/student/dashboard';
  }
}
