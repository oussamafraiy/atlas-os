import type { User, Session } from "@supabase/supabase-js";

export type AuthErrorCode =
  | "invalid_credentials"
  | "email_not_verified"
  | "user_not_found"
  | "weak_password"
  | "email_taken"
  | "rate_limited"
  | "unknown";

export interface AuthResult {
  error: AuthError | null;
  success: boolean;
}

export interface AuthError {
  code: AuthErrorCode;
  message: string;
}

export interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
}

export interface AuthContextValue extends AuthState {
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string, displayName: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<AuthResult>;
  updatePassword: (password: string) => Promise<AuthResult>;
  refreshSession: () => Promise<void>;
}

export type AuthProviderProps = {
  children: React.ReactNode;
  initialUser?: User | null;
};
