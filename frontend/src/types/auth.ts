import type { User } from './user';

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
  phone?: string;
}

export interface AuthResult {
  user: User;
  /** Access JWT — store in memory (Zustand), NEVER localStorage. */
  accessToken: string;
}

export interface RefreshResult {
  accessToken: string;
}
