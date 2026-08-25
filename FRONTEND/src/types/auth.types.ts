export type UserRole = 'student' | 'admin' | 'faculty';

export interface User {
  id: string;
  name: string;
  email: string;
  studentCode?: string;
  semester?: number;
  role: UserRole;
  createdAt?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  studentCode: string;
  semester: number;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
