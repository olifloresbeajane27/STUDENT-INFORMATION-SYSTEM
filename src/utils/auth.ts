import type { AuthSession, PortalRole, UserAccount } from '../types/auth';
import type { Student } from '../types/sis';

const ACCOUNTS_STORAGE_KEY = 'acadcore_accounts_v1';
const SESSION_STORAGE_KEY = 'acadcore_session_v1';

// Seeded behind the scenes for Registrar sign-in
export const DEFAULT_ACCOUNT: UserAccount = {
  id: 'acct-default-registrar',
  fullName: 'Elena Rostova',
  email: 'registrar@acadcore.edu',
  password: 'AcadCore2026!',
  role: 'Registrar Admin',
  createdAt: '2026-08-01T08:00:00.000Z',
  isDefault: true,
};

// Default portal password for seeded students and newly issued accounts
export const DEFAULT_STUDENT_PASSWORD = 'acadcore2026';

function ensureDefaultAccount(accounts: UserAccount[]): UserAccount[] {
  const hasDefault = accounts.some(
    (acct) =>
      acct.id === DEFAULT_ACCOUNT.id ||
      acct.email.toLowerCase() === DEFAULT_ACCOUNT.email.toLowerCase()
  );
  if (hasDefault) {
    return accounts;
  }
  return [DEFAULT_ACCOUNT, ...accounts];
}

export function loadAccounts(): UserAccount[] {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) {
      return [DEFAULT_ACCOUNT];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [DEFAULT_ACCOUNT];
    }
    const valid = parsed.filter(
      (item): item is UserAccount =>
        item &&
        typeof item.id === 'string' &&
        typeof item.fullName === 'string' &&
        typeof item.email === 'string' &&
        typeof item.password === 'string' &&
        typeof item.role === 'string'
    );
    return ensureDefaultAccount(valid);
  } catch {
    return [DEFAULT_ACCOUNT];
  }
}

export function saveAccounts(accounts: UserAccount[]): void {
  try {
    window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getStudentPortalPassword(student: Student): string {
  return student.portalPassword && student.portalPassword.trim().length > 0
    ? student.portalPassword
    : DEFAULT_STUDENT_PASSWORD;
}

export interface ActiveSession {
  role: PortalRole;
  accountId?: string;
  studentRecordId?: string;
}

export function loadSession(
  accounts: UserAccount[],
  students: Student[]
): ActiveSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (!parsed) return null;

    if (parsed.role === 'student' && typeof parsed.studentRecordId === 'string') {
      const exists = students.some((s) => s.id === parsed.studentRecordId);
      return exists ? { role: 'student', studentRecordId: parsed.studentRecordId } : null;
    }

    if (
      (parsed.role === 'registrar' || !parsed.role) &&
      typeof parsed.accountId === 'string'
    ) {
      const exists = accounts.some((a) => a.id === parsed.accountId);
      return exists ? { role: 'registrar', accountId: parsed.accountId } : null;
    }

    return null;
  } catch {
    return null;
  }
}

export function saveRegistrarSession(accountId: string): void {
  try {
    const session: AuthSession = {
      role: 'registrar',
      accountId,
      signedInAt: new Date().toISOString(),
    };
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function saveStudentSession(studentRecordId: string): void {
  try {
    const session: AuthSession = {
      role: 'student',
      studentRecordId,
      signedInAt: new Date().toISOString(),
    };
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearSession(): void {
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
}

export function getAccountInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
