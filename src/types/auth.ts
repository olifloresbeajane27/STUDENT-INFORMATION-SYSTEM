export type UserRole = 'Registrar Admin';

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: string;
  isDefault?: boolean;
}

export type PortalRole = 'registrar' | 'student';

export interface AuthSession {
  role: PortalRole;
  accountId?: string;
  studentRecordId?: string;
  signedInAt: string;
}

export type AuthScreen = 'landing' | 'signin';
